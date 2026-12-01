const db = require('../config/db');

const SCOPES = ['central', 'state'];
const STATUSES = ['active', 'closed', 'announced', 'replaced', 'suspended', 'discontinued'];
const VERIFICATION = ['verified', 'partially_verified', 'unverified', 'stale'];
const GENDERS = ['all', 'male', 'female', 'other'];
const AREAS = ['all', 'rural', 'urban'];
const SOURCE_TYPES = ['official_portal', 'government_order', 'pib', 'state_portal', 'department_portal'];
const CASTES = ['all', 'sc', 'st', 'obc', 'ews', 'minority', 'general', 'sc_st_or_woman', 'sc_st_obc'];
const OCCUPATIONS = ['all', 'farmer', 'student', 'unemployed', 'salaried', 'self_employed', 'daily_wage', 'homemaker', 'retired', 'artisan', 'entrepreneur', 'unorganised_worker', 'other'];
const EDUCATION = ['all', 'none', 'class_5', 'class_8', 'class_10', 'class_12', 'graduate', 'post_graduate'];

function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);
}

function clean(value, max = 5000) {
  if (value == null) return null;
  const string = String(value).trim();
  return string ? string.slice(0, max) : null;
}

function required(value, max = 5000) {
  const string = clean(value, max);
  return string || null;
}

function toArray(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (value == null || value === '') return [];
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.map((item) => String(item).trim()).filter(Boolean) : [];
      } catch {
        return [];
      }
    }
    return trimmed.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function toRules(value) {
  if (!value) return { extra: [], excludeStates: [] };
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return {
        extra: toArray(parsed.extra),
        excludeStates: toArray(parsed.excludeStates)
      };
    } catch {
      return { extra: [], excludeStates: [] };
    }
  }
  return {
    extra: toArray(value.extra),
    excludeStates: toArray(value.excludeStates)
  };
}

function toFaqs(value) {
  if (!value) return [];
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return toFaqs(parsed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && (item.q || item.question) && (item.a || item.answer))
    .map((item) => ({
      q: String(item.q || item.question).trim().slice(0, 500),
      a: String(item.a || item.answer).trim().slice(0, 2000)
    }))
    .slice(0, 20);
}

function validUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(String(value));
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function integer(value, min, max, fallback) {
  if (value === '' || value == null) return fallback;
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < min || number > max) return undefined;
  return number;
}

function decimalOrNull(value, min = 0) {
  if (value === '' || value == null) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < min) return undefined;
  return number;
}

function boolean(value) {
  return value === true || value === 'true' || value === '1' || value === 'on' || value === 1;
}

async function validateSchemeInput(body, existing = null) {
  const errors = [];
  const name = required(body.name, 255);
  const description = required(body.description, 20000);
  const department = required(body.department, 255);
  const categoryId = integer(body.category_id, 1, 2147483647, null);
  const scope = SCOPES.includes(body.scope) ? body.scope : null;
  const sourceUrl = required(body.source_url, 500);
  const applicationUrl = clean(body.application_url, 500);

  if (!name) errors.push('Scheme name is required.');
  if (!description) errors.push('Description is required.');
  if (!department) errors.push('Department is required.');
  if (!categoryId) errors.push('A valid category is required.');
  if (!scope) errors.push('Scope must be central or state.');
  if (!sourceUrl || !validUrl(sourceUrl)) errors.push('A valid official source URL is required.');
  if (applicationUrl && !validUrl(applicationUrl)) errors.push('Application URL must be a valid http(s) URL.');

  if (categoryId) {
    const [categories] = await db.query('SELECT id FROM scheme_categories WHERE id = ? LIMIT 1', [categoryId]);
    if (!categories.length) errors.push('Selected category does not exist.');
  }

  const minAge = integer(body.min_age, 0, 120, 0);
  const maxAge = integer(body.max_age, 0, 120, 120);
  if (minAge === undefined) errors.push('Minimum age must be between 0 and 120.');
  if (maxAge === undefined) errors.push('Maximum age must be between 0 and 120.');
  if (minAge != null && maxAge != null && minAge > maxAge) errors.push('Minimum age cannot exceed maximum age.');

  const maxIncome = decimalOrNull(body.max_income, 0);
  if (maxIncome === undefined) errors.push('Maximum income must be a positive number or blank.');

  const state = clean(body.state, 80) || (scope === 'state' ? null : 'all');
  if (scope === 'state' && (!state || state === 'all')) errors.push('A state name is required for a state scheme.');

  const gender = GENDERS.includes(body.gender) ? body.gender : 'all';
  const area = AREAS.includes(body.area) ? body.area : 'all';
  const caste = CASTES.includes(body.caste_category) ? body.caste_category : 'all';
  const occupation = OCCUPATIONS.includes(body.occupation) ? body.occupation : 'all';
  const education = EDUCATION.includes(body.education_level) ? body.education_level : 'all';
  const status = STATUSES.includes(body.scheme_status) ? body.scheme_status : 'active';
  const verification = VERIFICATION.includes(body.verification_status) ? body.verification_status : 'unverified';
  const sourceType = SOURCE_TYPES.includes(body.source_type) ? body.source_type : 'official_portal';

  const slug = slugify(body.slug || name);
  if (!slug) errors.push('Could not generate a URL slug.');
  if (slug) {
    const [dupes] = await db.query('SELECT id FROM schemes WHERE slug = ? LIMIT 1', [slug]);
    if (dupes.length && (!existing || dupes[0].id !== existing.id)) errors.push('That URL slug is already in use.');
  }

  const launchedOn = clean(body.launched_on, 10);
  if (launchedOn && !/^\d{4}-\d{2}-\d{2}$/.test(launchedOn)) errors.push('Launch date must be YYYY-MM-DD.');
  const nextReview = clean(body.next_review_at, 10);
  if (nextReview && !/^\d{4}-\d{2}-\d{2}$/.test(nextReview)) errors.push('Next review date must be YYYY-MM-DD.');

  const record = {
    slug,
    name,
    name_hi: clean(body.name_hi, 255),
    name_bn: clean(body.name_bn, 255),
    short_name: clean(body.short_name, 120),
    description,
    description_hi: clean(body.description_hi, 20000),
    description_bn: clean(body.description_bn, 20000),
    department,
    department_hi: clean(body.department_hi, 255),
    department_bn: clean(body.department_bn, 255),
    category_id: categoryId,
    scope,
    state,
    beneficiary_types: toArray(body.beneficiary_types),
    tags: toArray(body.tags),
    eligibility_summary: clean(body.eligibility_summary, 10000),
    eligibility_details: clean(body.eligibility_details, 20000),
    benefits_summary: clean(body.benefits_summary, 600),
    benefit_details: clean(body.benefit_details, 20000),
    min_age: minAge,
    max_age: maxAge,
    gender,
    max_income: maxIncome,
    occupation,
    education_level: education,
    caste_category: caste,
    area,
    disability_required: boolean(body.disability_required) ? 1 : 0,
    beneficiary_status: toArray(body.beneficiary_status),
    eligibility_rules: toRules(body.eligibility_rules),
    documents_required: toArray(body.documents_required),
    application_mode: clean(body.application_mode, 120),
    application_process: clean(body.application_process, 10000),
    online_process: clean(body.online_process, 10000),
    offline_process: clean(body.offline_process, 10000),
    selection_process: clean(body.selection_process, 10000),
    application_url: applicationUrl,
    source_url: sourceUrl,
    source_type: sourceType,
    deadline: clean(body.deadline, 160),
    benefit_frequency: clean(body.benefit_frequency, 100) || 'As notified',
    benefit_duration: clean(body.benefit_duration, 140) || 'As per scheme guidelines',
    launched_on: launchedOn || null,
    scheme_status: status,
    status_notes: clean(body.status_notes, 5000),
    faqs: toFaqs(body.faqs),
    verification_status: verification,
    verification_notes: clean(body.verification_notes, 5000),
    next_review_at: nextReview || null,
    is_featured: boolean(body.is_featured) ? 1 : 0,
    is_active: body.is_active === undefined ? 1 : (boolean(body.is_active) ? 1 : 0)
  };

  return { errors, record };
}

const JSON_FIELDS = new Set(['beneficiary_types', 'tags', 'beneficiary_status', 'eligibility_rules', 'documents_required', 'faqs']);

function dbValues(record, columns) {
  return columns.map((column) => {
    const value = record[column];
    if (JSON_FIELDS.has(column)) return value == null ? null : JSON.stringify(value);
    return value === undefined ? null : value;
  });
}

function diffFields(before, after) {
  const changed = [];
  const previous = {};
  const next = {};
  for (const key of Object.keys(after)) {
    const oldValue = before ? before[key] : undefined;
    const newValue = after[key];
    const oldJson = JSON.stringify(oldValue ?? null);
    const newJson = JSON.stringify(newValue ?? null);
    if (oldJson !== newJson) {
      changed.push(key);
      previous[key] = oldValue ?? null;
      next[key] = newValue ?? null;
    }
  }
  return { changed, previous, next };
}

module.exports = {
  validateSchemeInput,
  dbValues,
  diffFields,
  slugify,
  JSON_FIELDS,
  STATUSES,
  VERIFICATION
};
