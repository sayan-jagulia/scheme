const db = require('../config/db');

function wantsJson(req) {
  const url = req.originalUrl || `${req.baseUrl || ''}${req.path || ''}`;
  return url.startsWith('/api/') ||
    req.xhr ||
    (req.headers.accept || '').includes('application/json');
}

const requireUser = (req, res, next) => {
  if (req.session && req.session.userId) return next();
  if (wantsJson(req)) {
    return res.status(401).json({ success: false, message: 'Please sign in to access this feature.' });
  }
  return res.redirect('/login?redirect=' + encodeURIComponent(req.originalUrl));
};

const requireUserPage = (req, res, next) => {
  if (req.session && req.session.userId) return next();
  return res.redirect('/login?redirect=' + encodeURIComponent(req.originalUrl));
};

const requireAdminPage = (req, res, next) => {
  if (req.session && req.session.adminId) return next();
  return res.redirect('/admin?redirect=' + encodeURIComponent(req.originalUrl));
};

async function loadAdmin(req) {
  if (!req.session || !req.session.adminId) return null;
  const [rows] = await db.query(
    'SELECT id, name, email, role, is_active FROM admins WHERE id = ? LIMIT 1',
    [req.session.adminId]
  );
  if (!rows.length || !rows[0].is_active) return null;
  return rows[0];
}

const requireAdmin = async (req, res, next) => {
  try {
    const admin = await loadAdmin(req);
    if (!admin) {
      if (req.session) req.session.adminId = null;
      if (wantsJson(req)) {
        return res.status(401).json({ success: false, message: 'Administrator sign-in required.' });
      }
      return res.redirect('/admin');
    }
    req.admin = admin;
    return next();
  } catch (error) {
    console.error('Admin auth error:', error.message);
    return res.status(503).json({ success: false, message: 'Authentication service unavailable.' });
  }
};

function requireRole(...roles) {
  return async (req, res, next) => {
    try {
      const admin = req.admin || await loadAdmin(req);
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Administrator sign-in required.' });
      }
      if (!roles.includes(admin.role)) {
        return res.status(403).json({ success: false, message: 'Your role does not permit this action.' });
      }
      req.admin = admin;
      return next();
    } catch (error) {
      console.error('Role check error:', error.message);
      return res.status(503).json({ success: false, message: 'Authorization service unavailable.' });
    }
  };
}

const optionalAuth = (req, res, next) => next();

module.exports = {
  requireUser,
  requireUserPage,
  requireAdmin,
  requireAdminPage,
  requireRole,
  optionalAuth,
  wantsJson
};
