const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mysql = require('mysql2/promise');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const db = require('./config/db');
const { databaseOptions } = require('./config/db-options');
const { requireUserPage, requireAdminPage } = require('./middleware/auth');
const { getScheme } = require('./services/schemes');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const localSiteUrl = `http://localhost:${PORT}`;
const configuredSiteUrl = process.env.SITE_URL;
const usableConfiguredUrl = configuredSiteUrl && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(configuredSiteUrl)
  ? configuredSiteUrl
  : null;
const SITE_URL = (usableConfiguredUrl || (vercelHost ? `https://${vercelHost}` : localSiteUrl)).replace(/\/+$/, '');
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must be set to a random value of at least 32 characters. See .env.example.');
}

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Per-request CSP nonce for the JSON-LD block on scheme detail pages.
app.use((req, res, next) => {
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    `script-src 'self' 'nonce-${res.locals.cspNonce}'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'"
  ].join('; '));
  next();
});

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// Reject cross-site state-changing API requests. Same-origin requests and
// non-browser clients (no Origin header) are allowed; session cookies remain
// SameSite=Lax and HttpOnly.
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return next();
  try {
    const parsed = new URL(origin);
    if (parsed.host === req.get('host')) return next();
  } catch {
    // fall through to rejection
  }
  return res.status(403).json({ success: false, message: 'Cross-site request rejected.' });
});

// express-mysql-session only forwards a small set of connection options to
// mysql2 and drops `ssl`, which TiDB Cloud requires. Create the pool here with
// the same TLS settings as the application pool and hand it to the store.
const sessionPool = mysql.createPool({
  ...databaseOptions(),
  waitForConnections: true,
  connectionLimit: 2,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

const sessionStore = new MySQLStore({
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 24 * 60 * 60 * 1000,
  createDatabaseTable: true,
  schema: {
    tableName: 'sessions',
    columnNames: { session_id: 'session_id', expires: 'expires', data: 'data' }
  }
}, sessionPool);

// TiDB Cloud serverless may reset idle connections. The store's cleanup timer
// does not attach a rejection handler, so a single reset would otherwise crash
// the process. Keep the timer alive and retry one transient failure.
const clearExpiredSessions = sessionStore.clearExpiredSessions.bind(sessionStore);
sessionStore.clearExpiredSessions = () => clearExpiredSessions().catch((error) => {
  console.error('Session cleanup error:', error.message);
  return null;
});

const sessionQuery = sessionStore.query.bind(sessionStore);
sessionStore.query = (sql, params) => sessionQuery(sql, params).catch((error) => {
  if (error.code === 'ECONNRESET' || error.fatal) {
    return sessionQuery(sql, params);
  }
  throw error;
});
sessionStore.on('error', (error) => console.error('Session store error:', error.message));

app.use(session({
  name: 'schemeseeker.sid',
  secret: SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProduction,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  }
}));

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again shortly.' }
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many sign-in attempts. Please wait and try again.' }
});
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' }
});

app.use('/api', globalLimiter);
app.use(['/api/users/login', '/api/users/register', '/api/admin/login', '/api/admin/setup'], authLimiter);
app.use('/api/schemes/find', writeLimiter);
app.use(['/api/admin/schemes', '/api/admin/pending-updates'], writeLimiter);

// Static assets only. The views directory is never exposed directly.
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: isProduction ? '7d' : 0,
  etag: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  }
}));

const partials = {
  header: fs.readFileSync(path.join(__dirname, 'views', 'partials', 'header.html'), 'utf8'),
  footer: fs.readFileSync(path.join(__dirname, 'views', 'partials', 'footer.html'), 'utf8')
};

function injectLayout(html) {
  return html
    .replace('<!-- @header -->', partials.header)
    .replace('<!-- @footer -->', partials.footer);
}

function sendView(res, fileName) {
  const filePath = path.join(__dirname, 'views', fileName);
  const html = fs.readFileSync(filePath, 'utf8');
  const withNonce = injectLayout(html)
    .split('{{NONCE}}').join(res.locals.cspNonce)
    .split('{{SITE_URL}}').join(SITE_URL);
  return res.type('html').send(withNonce);
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncate(value, length = 155) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > length ? `${text.slice(0, length - 1).trim()}…` : text;
}

function detailPage(scheme, res) {
  const templatePath = path.join(__dirname, 'views', 'scheme-detail.html');
  let html = injectLayout(fs.readFileSync(templatePath, 'utf8'));
  const title = `${scheme.name} – Eligibility, Benefits & How to Apply`;
  const description = truncate(scheme.benefits_summary || scheme.description);
  const canonical = `${SITE_URL}/scheme/${scheme.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentService',
    name: scheme.name,
    description: truncate(scheme.description, 300),
    url: canonical,
    serviceType: scheme.category_name,
    provider: {
      '@type': 'GovernmentOrganization',
      name: scheme.department
    },
    areaServed: scheme.scope === 'central' ? 'India' : 'West Bengal, India',
    audience: scheme.beneficiary_types?.length
      ? { '@type': 'Audience', audienceType: scheme.beneficiary_types.join(', ') }
      : undefined
  };
  const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  const replacements = {
    '{{TITLE}}': escapeHtml(title),
    '{{DESCRIPTION}}': escapeHtml(description),
    '{{CANONICAL}}': escapeHtml(canonical),
    '{{OG_TITLE}}': escapeHtml(title),
    '{{OG_DESCRIPTION}}': escapeHtml(description),
    '{{OG_URL}}': escapeHtml(canonical),
    '{{SCHEME_NAME}}': escapeHtml(scheme.name),
    '{{SCHEME_SLUG}}': escapeHtml(scheme.slug),
    '{{JSON_LD}}': json,
    '{{NONCE}}': res.locals.cspNonce
  };
  for (const [key, value] of Object.entries(replacements)) {
    html = html.split(key).join(value);
  }
  res.type('html').send(html);
}

app.get('/', (req, res) => sendView(res, 'index.html'));
app.get('/form', (req, res) => sendView(res, 'form.html'));
app.get('/results', (req, res) => sendView(res, 'results.html'));
app.get('/login', (req, res) => sendView(res, 'login.html'));
app.get('/register', (req, res) => sendView(res, 'register.html'));
app.get('/profile', requireUserPage, (req, res) => sendView(res, 'profile.html'));
app.get('/saved', requireUserPage, (req, res) => sendView(res, 'saved.html'));
app.get('/admin', (req, res) => sendView(res, 'admin/login.html'));
app.get('/admin/dashboard', requireAdminPage, (req, res) => sendView(res, 'admin/dashboard.html'));
app.get('/about', (req, res) => sendView(res, 'about.html'));
app.get('/privacy', (req, res) => sendView(res, 'privacy.html'));
app.get('/disclaimer', (req, res) => sendView(res, 'disclaimer.html'));

app.get('/scheme/:slug', async (req, res, next) => {
  try {
    const scheme = await getScheme(req.params.slug);
    if (!scheme) return sendView(res.status(404), '404.html');
    return detailPage(scheme, res);
  } catch (error) {
    return next(error);
  }
});

app.get('/sitemap.xml', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT slug, updated_at FROM schemes
       WHERE is_active = 1 AND verification_status IN ('verified', 'partially_verified', 'stale')
       ORDER BY updated_at DESC`
    );
    const staticPages = ['', '/form', '/results', '/about', '/privacy', '/disclaimer'];
    const urls = [
      ...staticPages.map((page) => ({ loc: `${SITE_URL}${page}`, lastmod: null })),
      ...rows.map((row) => ({ loc: `${SITE_URL}/scheme/${row.slug}`, lastmod: String(row.updated_at).slice(0, 10) }))
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${escapeHtml(url.loc)}</loc>${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  } catch (error) {
    next(error);
  }
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /profile\nDisallow: /saved\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  );
});

app.get('/api/session', (req, res) => {
  if (req.session?.userId) {
    return res.json({ loggedIn: true, userId: req.session.userId, userName: req.session.userName });
  }
  if (req.session?.adminId) {
    return res.json({
      loggedIn: true,
      isAdmin: true,
      adminId: req.session.adminId,
      adminName: req.session.adminName,
      adminRole: req.session.adminRole
    });
  }
  return res.json({ loggedIn: false });
});

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'OK', database: 'connected', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: 'DEGRADED', database: 'unavailable', message: 'Database check failed.' });
  }
});

app.use('/api/schemes', require('./routes/schemes'));
app.use('/api/users', require('./routes/users'));
app.use('/api/admin', require('./routes/admin'));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found.' });
  }
  return sendView(res.status(404), '404.html');
});

app.use((error, req, res, next) => {
  console.error('Server error:', error.message);
  if (res.headersSent) return next(error);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
  return sendView(res.status(500), '500.html');
});

module.exports = app;
