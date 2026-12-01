#!/usr/bin/env node
/**
 * SchemeSeeker smoke test.
 *
 * Exercises the public pages, the JSON API, the eligibility engine and the
 * administrator API against a running server. Read-only: it never creates
 * schemes or citizen accounts.
 *
 * Usage:
 *   npm test
 *   SMOKE_BASE_URL=https://your-deployment.vercel.app npm test
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const BASE = (process.env.SMOKE_BASE_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const results = [];
let cookie = '';

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const status = ok ? 'PASS' : 'FAIL';
  console.log(`${status}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function request(urlPath, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (cookie) headers.Cookie = cookie;
  const response = await fetch(BASE + urlPath, { ...options, headers, redirect: 'manual' });
  const setCookies = typeof response.headers.getSetCookie === 'function'
    ? response.headers.getSetCookie()
    : (response.headers.get('set-cookie') ? [response.headers.get('set-cookie')] : []);
  if (setCookies.length) {
    cookie = setCookies.map((value) => String(value).split(';')[0]).join('; ');
  }
  const contentType = response.headers.get('content-type') || '';
  let body;
  if (contentType.includes('application/json')) {
    body = await response.json().catch(() => null);
  } else {
    body = await response.text();
  }
  return { status: response.status, body, headers: response.headers };
}

async function check(name, fn) {
  try {
    const detail = await fn();
    record(name, true, detail);
    return true;
  } catch (error) {
    record(name, false, error.message);
    return false;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

(async () => {
  console.log(`\nSchemeSeeker smoke test — ${BASE}\n${'='.repeat(60)}`);

  await check('health endpoint reports a connected database', async () => {
    const { status, body } = await request('/api/health');
    assert(status === 200, `expected 200, got ${status}`);
    assert(body && body.database === 'connected', `database=${body && body.database}`);
    return `database=${body.database}`;
  });

  await check('home page renders the required hero heading', async () => {
    const { status, body } = await request('/');
    assert(status === 200, `expected 200, got ${status}`);
    assert(String(body).includes('Find Government Schemes You Are Eligible For'), 'hero heading missing');
    assert(!String(body).includes('{{'), 'unreplaced template placeholder found');
    return 'heading and placeholders verified';
  });

  for (const page of ['/form', '/results', '/about', '/privacy', '/disclaimer']) {
    await check(`page ${page} renders`, async () => {
      const { status, body } = await request(page);
      assert(status === 200, `expected 200, got ${status}`);
      assert(!String(body).includes('{{'), 'unreplaced template placeholder found');
      return '200, no placeholders';
    });
  }

  await check('robots.txt and sitemap.xml are available', async () => {
    const robots = await request('/robots.txt');
    const sitemap = await request('/sitemap.xml');
    assert(robots.status === 200, `robots.txt ${robots.status}`);
    assert(sitemap.status === 200, `sitemap.xml ${sitemap.status}`);
    assert(String(sitemap.body).includes('<urlset'), 'sitemap has no urlset');
    return 'both 200';
  });

  await check('unknown page returns the branded 404 page', async () => {
    const { status, body } = await request('/this-page-does-not-exist');
    assert(status === 404, `expected 404, got ${status}`);
    assert(String(body).toLowerCase().includes('not found'), 'no not-found copy');
    return '404';
  });

  await check('unknown API route returns JSON 404', async () => {
    const { status, body } = await request('/api/does-not-exist');
    assert(status === 404, `expected 404, got ${status}`);
    assert(body && body.success === false, 'expected success=false');
    return 'JSON 404';
  });

  let stats;
  await check('scheme statistics are internally consistent', async () => {
    const { status, body } = await request('/api/schemes/stats');
    assert(status === 200, `expected 200, got ${status}`);
    stats = body.stats;
    assert(stats && stats.total > 0, 'no schemes in the database');
    assert(Number(stats.central) + Number(stats.state) === Number(stats.total), 'central + state != total');
    return `${stats.total} schemes (${stats.central} central, ${stats.state} West Bengal)`;
  });

  await check('categories endpoint returns the catalogue categories', async () => {
    const { status, body } = await request('/api/schemes/categories/all');
    assert(status === 200, `expected 200, got ${status}`);
    assert(Array.isArray(body.categories) && body.categories.length > 0, 'no categories');
    return `${body.categories.length} categories`;
  });

  let firstScheme;
  await check('scheme list, search and filters respond', async () => {
    const list = await request('/api/schemes?limit=5&sort=name');
    assert(list.status === 200, `list ${list.status}`);
    assert(Array.isArray(list.body.schemes) && list.body.schemes.length > 0, 'empty scheme list');
    firstScheme = list.body.schemes[0];

    const search = await request('/api/schemes?search=pension&limit=5');
    assert(search.status === 200, `search ${search.status}`);
    assert(search.body.schemes.length > 0, 'no pension results');

    const filtered = await request('/api/schemes?scope=central&limit=5');
    assert(filtered.status === 200, `filter ${filtered.status}`);
    assert(filtered.body.schemes.every((scheme) => scheme.scope === 'central'), 'scope filter leaked other levels');

    const suggest = await request('/api/schemes/suggest?q=pen');
    assert(suggest.status === 200, `suggest ${suggest.status}`);
    assert(Array.isArray(suggest.body.suggestions), 'suggestions missing');

    const filters = await request('/api/schemes/filters');
    assert(filters.status === 200, `filters ${filters.status}`);
    assert(Array.isArray(filters.body.filters.states), 'filter options missing');
    return `first=${firstScheme.slug}`;
  });

  await check('popular and recently updated feeds respond', async () => {
    const popular = await request('/api/schemes/popular?limit=6');
    const recent = await request('/api/schemes/recent?limit=6');
    assert(popular.status === 200 && popular.body.schemes.length > 0, `popular ${popular.status}`);
    assert(recent.status === 200 && recent.body.schemes.length > 0, `recent ${recent.status}`);
    return `${popular.body.schemes.length} popular, ${recent.body.schemes.length} recent`;
  });

  await check('scheme detail API and page render with an official source URL', async () => {
    assert(firstScheme, 'no scheme available');
    const api = await request(`/api/schemes/${encodeURIComponent(firstScheme.slug)}`);
    assert(api.status === 200, `API ${api.status}`);
    assert(/^https:\/\//i.test(api.body.scheme.source_url || ''), 'source_url is not https');
    const page = await request(`/scheme/${encodeURIComponent(firstScheme.slug)}`);
    assert(page.status === 200, `page ${page.status}`);
    assert(String(page.body).includes(api.body.scheme.name), 'scheme name missing from page');
    assert(!String(page.body).includes('{{'), 'unreplaced template placeholder found');
    return firstScheme.slug;
  });

  await check('every published scheme detail API returns an official HTTPS source', async () => {
    const list = await request('/api/schemes?limit=50');
    assert(list.status === 200, `list ${list.status}`);
    const schemes = list.body.schemes || [];
    assert(schemes.length > 0, 'no schemes in the catalogue');
    for (const scheme of schemes) {
      const detail = await request(`/api/schemes/${encodeURIComponent(scheme.slug)}`);
      assert(detail.status === 200, `${scheme.slug} returned ${detail.status}`);
      assert(detail.body && detail.body.scheme, `${scheme.slug} returned no scheme`);
      assert(/^https:\/\//i.test(detail.body.scheme.source_url || ''), `${scheme.slug} source_url is not https`);
    }
    return `${schemes.length} detail APIs`;
  });

  await check('eligibility checker returns a complete, reasoned result set', async () => {
    const profile = {
      state: 'west bengal', age: 35, gender: 'female', income: 120000,
      occupation: 'homemaker', education: 'class_10', caste: 'general',
      area: 'rural', disability: false, beneficiaryStatus: 'woman'
    };
    const { status, body } = await request('/api/schemes/find', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    assert(status === 200, `expected 200, got ${status}`);
    const total = Number(body.summary ? body.summary.total : 0)
      || (body.eligible.length + body.potentiallyEligible.length + body.notEligible.length);
    assert(total > 0, 'no schemes evaluated');
    assert(body.eligible.length + body.potentiallyEligible.length + body.notEligible.length === total, 'result buckets do not add up');
    assert(body.eligible.length > 0, 'no eligible schemes for the standard test profile');
    const sample = body.eligible[0];
    const reasonList = (sample.match && sample.match.reasons) || sample.reasons || [];
    assert(Array.isArray(reasonList) && reasonList.length > 0, 'eligible scheme has no reasons');
    return `${body.eligible.length} eligible / ${body.potentiallyEligible.length} potential / ${body.notEligible.length} not eligible`;
  });

  await check('invalid eligibility input is rejected', async () => {
    const { status, body } = await request('/api/schemes/find', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: 'west bengal', age: 'not-a-number', gender: 'female' })
    });
    assert(status === 400, `expected 400, got ${status}`);
    assert(body && body.success === false && body.message, 'expected a JSON validation error');
    return body.message;
  });

  await check('security headers and unauthenticated admin API are safe', async () => {
    const health = await request('/api/health');
    assert(health.headers.get('content-security-policy'), 'CSP header missing');
    assert(health.headers.get('x-content-type-options') === 'nosniff', 'nosniff header missing');
    assert(!health.headers.get('x-powered-by'), 'x-powered-by should be disabled');

    const admin = await request('/api/admin/schemes?limit=1');
    assert(admin.status === 401, `expected 401, got ${admin.status}`);
    assert(admin.body && admin.body.success === false, 'admin API did not return JSON 401');
    return 'CSP, nosniff and JSON 401 verified';
  });

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    await check('administrator login and read-only dashboard APIs respond', async () => {
      const login = await request('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      });
      assert(login.status === 200, `login ${login.status}: ${login.body && login.body.message}`);

      const me = await request('/api/admin/me');
      assert(me.status === 200 && me.body.admin, 'admin session missing');

      const statsResponse = await request('/api/admin/stats');
      assert(statsResponse.status === 200 && statsResponse.body.stats, 'admin stats missing');

      const schemes = await request('/api/admin/schemes?limit=5');
      assert(schemes.status === 200 && schemes.body.schemes.length > 0, 'admin scheme list empty');

      for (const endpoint of ['/api/admin/verification-queue', '/api/admin/pending-updates', '/api/admin/users', '/api/admin/audit?limit=5']) {
        const response = await request(endpoint);
        assert(response.status === 200, `${endpoint} returned ${response.status}`);
      }

      const logout = await request('/api/admin/logout', { method: 'POST' });
      assert(logout.status === 200, `logout ${logout.status}`);
      return 'login, stats, catalogue, queue, users, audit, logout';
    });
  } else {
    record('administrator API checks', true, 'skipped (ADMIN_EMAIL/ADMIN_PASSWORD not set)');
  }

  const failures = results.filter((result) => !result.ok);
  console.log(`${'='.repeat(60)}\n${results.length - failures.length}/${results.length} checks passed.`);
  if (failures.length) {
    console.log(`\nFailed checks:\n${failures.map((failure) => `  - ${failure.name}: ${failure.detail}`).join('\n')}`);
    process.exit(1);
  }
})().catch((error) => {
  console.error('\nSmoke test crashed:', error);
  process.exit(1);
});
