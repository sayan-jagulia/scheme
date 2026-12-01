const db = require('../config/db');
const cache = require('./cache');

const JSON_FIELDS = [
  'beneficiary_types', 'tags', 'beneficiary_status', 'eligibility_rules',
  'documents_required', 'faqs'
];

const PUBLIC_VERIFICATION = ['verified', 'partially_verified', 'stale'];

// Card/list queries only need the fields rendered in the UI. Trimming long
// TEXT columns in SQL keeps the TiDB result set small and the page fast.
const CARD_COLUMNS = `
  s.id, s.slug, s.name, s.name_hi, s.name_bn, s.short_name,
  LEFT(s.description, 260) AS description,
  LEFT(s.description_hi, 260) AS description_hi,
  LEFT(s.description_bn, 260) AS description_bn,
  s.department, s.department_hi, s.department_bn,
  s.category_id, s.scope, s.state, s.beneficiary_types, s.tags,
  LEFT(s.eligibility_summary, 300) AS eligibility_summary,
  s.benefits_summary,
  s.min_age, s.max_age, s.gender, s.max_income, s.occupation,
  s.education_level, s.caste_category, s.area, s.disability_required,
  s.beneficiary_status, s.scheme_status, LEFT(s.status_notes, 300) AS status_notes,
  s.application_url, s.source_url, s.source_type, s.deadline,
  s.benefit_frequency, s.benefit_duration, s.launched_on,
  s.verification_status, LEFT(s.verification_notes, 300) AS verification_notes,
  s.last_verified_at, s.next_review_at, s.data_version, s.is_featured, s.is_active,
  s.created_at, s.updated_at,
  c.name AS category_name, c.name_hi AS category_name_hi, c.name_bn AS category_name_bn,
  c.slug AS category_slug, c.icon AS category_icon`;

function parseJson(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function mapScheme(row) {
  if (!row) return null;
  const scheme = { ...row };
  for (const field of JSON_FIELDS) {
    scheme[field] = parseJson(scheme[field], field === 'eligibility_rules' ? { extra: [], excludeStates: [] } : []);
  }
  scheme.max_income = scheme.max_income == null ? null : Number(scheme.max_income);
  scheme.min_age = Number(scheme.min_age || 0);
  scheme.max_age = Number(scheme.max_age || 120);
  scheme.disability_required = Boolean(scheme.disability_required);
  scheme.is_featured = Boolean(scheme.is_featured);
  scheme.is_active = Boolean(scheme.is_active);
  return scheme;
}

function clampInt(value, min, max, fallback) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function buildListQuery(query) {
  const where = ['s.is_active = 1'];
  const params = [];

  if (!query.includeUnverified) {
    where.push(`s.verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})`);
    params.push(...PUBLIC_VERIFICATION);
  }

  if (query.scope && ['central', 'state'].includes(query.scope)) {
    where.push('s.scope = ?');
    params.push(query.scope);
  }

  if (query.state) {
    where.push("(s.state = 'all' OR s.state = ?)");
    params.push(String(query.state).toLowerCase());
  }

  if (query.category) {
    if (/^\d+$/.test(String(query.category))) {
      where.push('s.category_id = ?');
      params.push(Number(query.category));
    } else {
      where.push('c.slug = ?');
      params.push(String(query.category));
    }
  }

  if (query.status) {
    const statuses = String(query.status).split(',').filter((status) =>
      ['active', 'closed', 'announced', 'replaced', 'suspended', 'discontinued'].includes(status)
    );
    if (statuses.length) {
      where.push(`s.scheme_status IN (${statuses.map(() => '?').join(', ')})`);
      params.push(...statuses);
    }
  }

  if (query.verification) {
    where.push('s.verification_status = ?');
    params.push(String(query.verification));
  }

  if (query.beneficiary) {
    const term = `%${String(query.beneficiary).toLowerCase()}%`;
    where.push('(LOWER(s.beneficiary_types) LIKE ? OR LOWER(s.beneficiary_status) LIKE ? OR LOWER(s.tags) LIKE ?)');
    params.push(term, term, term);
  }

  let searchTerm = null;
  if (query.search && String(query.search).trim()) {
    searchTerm = `%${String(query.search).trim().toLowerCase()}%`;
    where.push(`(
      LOWER(s.name) LIKE ? OR LOWER(s.short_name) LIKE ? OR LOWER(s.description) LIKE ?
      OR LOWER(s.department) LIKE ? OR LOWER(s.eligibility_summary) LIKE ?
      OR LOWER(s.benefits_summary) LIKE ? OR LOWER(s.tags) LIKE ?
      OR LOWER(s.beneficiary_types) LIKE ? OR LOWER(c.name) LIKE ?
    )`);
    params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
  }

  return { where, params, searchTerm };
}

function orderBy(sort, searchTerm) {
  if (sort === 'name') return 's.name ASC';
  if (sort === 'updated') return 's.updated_at DESC, s.name ASC';
  if (sort === 'benefit') return 's.is_featured DESC, s.name ASC';
  if (searchTerm) {
    return `CASE
      WHEN LOWER(s.name) LIKE ? THEN 0
      WHEN LOWER(s.short_name) LIKE ? THEN 1
      WHEN LOWER(s.department) LIKE ? THEN 2
      ELSE 3 END ASC,
      s.is_featured DESC, s.updated_at DESC`;
  }
  return 's.is_featured DESC, s.updated_at DESC, s.name ASC';
}

async function listSchemes(query = {}) {
  const cacheKey = `list:${JSON.stringify(query)}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;
  const page = clampInt(query.page, 1, 10000, 1);
  const limit = clampInt(query.limit, 1, 50, 12);
  const offset = (page - 1) * limit;
  const sort = ['relevance', 'updated', 'name', 'benefit'].includes(query.sort) ? query.sort : 'relevance';
  const { where, params, searchTerm } = buildListQuery(query);
  const whereSql = where.join(' AND ');
  const orderSql = orderBy(sort, searchTerm);
  const orderParams = searchTerm ? [searchTerm, searchTerm, searchTerm] : [];

  const [rows] = await db.query(
    `SELECT ${CARD_COLUMNS}
     FROM schemes s
     JOIN scheme_categories c ON s.category_id = c.id
     WHERE ${whereSql}
     ORDER BY ${orderSql}
     LIMIT ? OFFSET ?`,
    [...params, ...orderParams, limit, offset]
  );

  const [[countRow]] = await db.query(
    `SELECT COUNT(*) AS total
     FROM schemes s
     JOIN scheme_categories c ON s.category_id = c.id
     WHERE ${whereSql}`,
    params
  );

  return cache.set(cacheKey, {
    schemes: rows.map(mapScheme),
    pagination: {
      page,
      limit,
      total: Number(countRow.total),
      pages: Math.max(1, Math.ceil(Number(countRow.total) / limit))
    }
  }, 30 * 1000);
}

async function getScheme(idOrSlug, options = {}) {
  const cacheKey = `scheme:${options.includeInactive ? 'all' : 'public'}:${idOrSlug}`;
  const cached = cache.get(cacheKey);
  if (cached !== undefined) return cached;
  const numeric = /^\d+$/.test(String(idOrSlug));
  let where = numeric ? 's.id = ?' : 's.slug = ?';
  const params = [numeric ? Number(idOrSlug) : String(idOrSlug)];
  if (!options.includeInactive) where += ' AND s.is_active = 1';
  const [rows] = await db.query(
    `SELECT s.*, c.name AS category_name, c.slug AS category_slug, c.icon AS category_icon
     FROM schemes s
     JOIN scheme_categories c ON s.category_id = c.id
     WHERE ${where}
     LIMIT 1`,
    params
  );
  return cache.set(cacheKey, rows.length ? mapScheme(rows[0]) : null, 60 * 1000);
}

async function getRelated(scheme, limit = 4) {
  const [rows] = await db.query(
    `SELECT ${CARD_COLUMNS}
     FROM schemes s
     JOIN scheme_categories c ON s.category_id = c.id
     WHERE s.category_id = ? AND s.id <> ? AND s.is_active = 1
       AND s.verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})
     ORDER BY s.is_featured DESC, s.updated_at DESC
     LIMIT ?`,
    [scheme.category_id, scheme.id, ...PUBLIC_VERIFICATION, limit]
  );
  return rows.map(mapScheme);
}

async function getCategories() {
  return cache.remember('categories', 60 * 1000, async () => {
    const [rows] = await db.query(
      `SELECT c.*, COUNT(s.id) AS scheme_count
       FROM scheme_categories c
       LEFT JOIN schemes s ON s.category_id = c.id AND s.is_active = 1
         AND s.verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})
       GROUP BY c.id
       ORDER BY c.sort_order, c.name`,
      PUBLIC_VERIFICATION
    );
    return rows;
  });
}

async function getStats() {
  return cache.remember('stats', 30 * 1000, async () => {
    const [[row]] = await db.query(
      `SELECT COUNT(*) AS total,
              SUM(scope = 'central') AS central,
              SUM(scope = 'state') AS state,
              SUM(scheme_status = 'active') AS active,
              SUM(verification_status = 'verified') AS verified,
              SUM(verification_status = 'partially_verified') AS partially_verified,
              SUM(next_review_at IS NOT NULL AND next_review_at < CURDATE()) AS review_due
       FROM schemes
       WHERE is_active = 1 AND verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})`,
      PUBLIC_VERIFICATION
    );
    return {
      total: Number(row.total || 0),
      central: Number(row.central || 0),
      state: Number(row.state || 0),
      active: Number(row.active || 0),
      verified: Number(row.verified || 0),
      partially_verified: Number(row.partially_verified || 0),
      review_due: Number(row.review_due || 0)
    };
  });
}

async function getPopular(limit = 6) {
  return cache.remember(`popular:${limit}`, 60 * 1000, async () => {
    const [rows] = await db.query(
      `SELECT ${CARD_COLUMNS},
              (SELECT COUNT(*) FROM saved_schemes ss WHERE ss.scheme_id = s.id) AS save_count
       FROM schemes s
       JOIN scheme_categories c ON s.category_id = c.id
       WHERE s.is_active = 1 AND s.scheme_status IN ('active', 'announced')
         AND s.verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})
       ORDER BY s.is_featured DESC, save_count DESC, s.updated_at DESC
       LIMIT ?`,
      [...PUBLIC_VERIFICATION, limit]
    );
    return rows.map(mapScheme);
  });
}

async function getRecent(limit = 6) {
  return cache.remember(`recent:${limit}`, 60 * 1000, async () => {
    const [rows] = await db.query(
      `SELECT ${CARD_COLUMNS}
       FROM schemes s
       JOIN scheme_categories c ON s.category_id = c.id
       WHERE s.is_active = 1 AND s.scheme_status IN ('active', 'announced')
         AND s.verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})
       ORDER BY s.last_verified_at DESC, s.updated_at DESC
       LIMIT ?`,
      [...PUBLIC_VERIFICATION, limit]
    );
    return rows.map(mapScheme);
  });
}

async function suggest(term, limit = 8) {
  const search = `%${String(term || '').trim().toLowerCase()}%`;
  if (search === '%%') return [];
  const [rows] = await db.query(
    `SELECT s.id, s.slug, s.name, s.short_name, s.scope, s.state, s.scheme_status,
            c.name AS category_name
     FROM schemes s
     JOIN scheme_categories c ON s.category_id = c.id
     WHERE s.is_active = 1 AND s.verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})
       AND (LOWER(s.name) LIKE ? OR LOWER(s.short_name) LIKE ? OR LOWER(s.department) LIKE ? OR LOWER(c.name) LIKE ?)
     ORDER BY CASE WHEN LOWER(s.name) LIKE ? THEN 0 ELSE 1 END, s.is_featured DESC, s.name ASC
     LIMIT ?`,
    [...PUBLIC_VERIFICATION, search, search, search, search, search, limit]
  );
  return rows;
}

async function getFilterOptions() {
  const [states] = await db.query(
    `SELECT DISTINCT state FROM schemes WHERE is_active = 1 AND state <> 'all' ORDER BY state`
  );
  const [occupations] = await db.query(
    `SELECT DISTINCT occupation FROM schemes WHERE is_active = 1 AND occupation <> 'all' ORDER BY occupation`
  );
  return {
    states: states.map((row) => row.state),
    occupations: occupations.map((row) => row.occupation)
  };
}

module.exports = {
  listSchemes,
  getScheme,
  getRelated,
  getCategories,
  getStats,
  getPopular,
  getRecent,
  suggest,
  getFilterOptions,
  mapScheme,
  parseJson,
  PUBLIC_VERIFICATION,
  CARD_COLUMNS
};
