const db = require('../config/db');
const cache = require('./cache');
const { mapScheme, PUBLIC_VERIFICATION } = require('./schemes');

const EDUCATION_RANK = {
  none: 0,
  class_5: 1,
  class_8: 2,
  class_10: 3,
  class_12: 4,
  graduate: 5,
  post_graduate: 6
};

const OCCUPATION_ALIASES = {
  farmer: ['farmer', 'cultivator', 'agricultural_worker'],
  student: ['student'],
  unemployed: ['unemployed', 'unemployed_youth'],
  salaried: ['salaried', 'government_employee', 'private_employee'],
  self_employed: ['self_employed', 'entrepreneur', 'business'],
  daily_wage: ['daily_wage', 'labourer', 'unorganised_worker', 'construction_worker'],
  homemaker: ['homemaker', 'housewife'],
  retired: ['retired'],
  artisan: ['artisan', 'craftsperson'],
  entrepreneur: ['entrepreneur', 'self_employed', 'business'],
  unorganised_worker: ['unorganised_worker', 'daily_wage', 'labourer', 'construction_worker'],
  other: ['other']
};

const CASTE_ALIASES = {
  sc: ['sc'],
  st: ['st'],
  obc: ['obc'],
  ews: ['ews'],
  minority: ['minority'],
  general: ['general']
};

function text(value) {
  return value == null ? '' : String(value).trim().toLowerCase();
}

function numberOrNull(value) {
  if (value === '' || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function normalizeProfile(body = {}) {
  const gender = ['male', 'female', 'other'].includes(text(body.gender)) ? text(body.gender) : null;
  const area = ['rural', 'urban'].includes(text(body.area)) ? text(body.area) : null;
  const education = Object.prototype.hasOwnProperty.call(EDUCATION_RANK, text(body.education))
    ? text(body.education) : null;
  const caste = Object.prototype.hasOwnProperty.call(CASTE_ALIASES, text(body.caste))
    ? text(body.caste) : null;
  const occupation = Object.prototype.hasOwnProperty.call(OCCUPATION_ALIASES, text(body.occupation))
    ? text(body.occupation) : null;

  let disability = null;
  if (body.disability === true || body.disability === 'true' || body.disability === 'yes' || body.disability === '1') {
    disability = true;
  } else if (body.disability === false || body.disability === 'false' || body.disability === 'no' || body.disability === '0') {
    disability = false;
  }

  return {
    state: text(body.state) || 'west bengal',
    age: numberOrNull(body.age),
    gender,
    income: numberOrNull(body.income),
    occupation,
    education,
    caste,
    area,
    disability,
    beneficiaryStatus: text(body.beneficiaryStatus || body.beneficiary_status) || null
  };
}

function occupationMatches(required, profile) {
  if (!required || required === 'all') return true;
  if (!profile.occupation) return null;
  const allowed = OCCUPATION_ALIASES[profile.occupation] || [profile.occupation];
  if (required === 'unorganised_worker') {
    return allowed.includes('unorganised_worker') || allowed.includes('daily_wage') || allowed.includes('labourer');
  }
  return allowed.includes(required) || required === profile.occupation;
}

function casteMatches(required, profile) {
  if (!required || required === 'all') return true;
  if (!profile.caste) return null;
  if (required === 'sc_st_or_woman') {
    return profile.caste === 'sc' || profile.caste === 'st' || profile.gender === 'female';
  }
  if (required === 'sc_st_obc') {
    return ['sc', 'st', 'obc'].includes(profile.caste);
  }
  return CASTE_ALIASES[required]?.includes(profile.caste) || required === profile.caste;
}

function educationMatches(required, profile) {
  if (!required || required === 'all') return true;
  if (!profile.education) return null;
  return (EDUCATION_RANK[profile.education] ?? 0) >= (EDUCATION_RANK[required] ?? 0);
}

function evaluateScheme(scheme, profile) {
  const reasons = [];
  const missing = [];
  const extra = scheme.eligibility_rules?.extra || [];
  const excludeStates = (scheme.eligibility_rules?.excludeStates || []).map(text);
  let failed = false;

  if (['closed', 'replaced', 'suspended', 'discontinued'].includes(scheme.scheme_status)) {
    failed = true;
    reasons.push(`This scheme is ${scheme.scheme_status}. ${scheme.status_notes || 'Check the official source for current status.'}`);
  }

  if (excludeStates.includes(profile.state)) {
    failed = true;
    reasons.push(`This scheme is not implemented in ${profile.state.replace(/\b\w/g, (letter) => letter.toUpperCase())}.`);
  }

  if (scheme.scope === 'state' && text(scheme.state) !== profile.state) {
    failed = true;
    reasons.push(`This is a ${scheme.state.replace(/\b\w/g, (letter) => letter.toUpperCase())} scheme; your selected state is ${profile.state.replace(/\b\w/g, (letter) => letter.toUpperCase())}.`);
  }

  const hasAgeRule = scheme.min_age > 0 || scheme.max_age < 120;
  if (hasAgeRule) {
    if (profile.age == null) {
      missing.push('Age');
    } else if (profile.age < scheme.min_age || profile.age > scheme.max_age) {
      failed = true;
      reasons.push(`Age ${profile.age} is outside the eligible range (${scheme.min_age}–${scheme.max_age} years).`);
    }
  }

  if (scheme.gender !== 'all') {
    if (!profile.gender) {
      missing.push('Gender');
    } else if (profile.gender !== scheme.gender) {
      failed = true;
      reasons.push(`This scheme is for ${scheme.gender === 'female' ? 'women/girls' : scheme.gender} applicants.`);
    }
  }

  if (scheme.max_income != null) {
    if (profile.income == null) {
      missing.push('Annual household income');
    } else if (profile.income > Number(scheme.max_income)) {
      failed = true;
      reasons.push(`Annual income ₹${profile.income.toLocaleString('en-IN')} exceeds the scheme limit of ₹${Number(scheme.max_income).toLocaleString('en-IN')}.`);
    }
  }

  const occupationMatch = occupationMatches(scheme.occupation, profile);
  if (occupationMatch === null) {
    missing.push('Occupation');
  } else if (!occupationMatch) {
    failed = true;
    reasons.push(`The scheme is intended for ${String(scheme.occupation).replace(/_/g, ' ')} applicants.`);
  }

  const educationMatch = educationMatches(scheme.education_level, profile);
  if (educationMatch === null) {
    missing.push('Education level');
  } else if (!educationMatch) {
    failed = true;
    reasons.push(`The scheme requires at least ${String(scheme.education_level).replace(/_/g, ' ')} education.`);
  }

  const casteMatch = casteMatches(scheme.caste_category, profile);
  if (casteMatch === null) {
    missing.push('Social category');
  } else if (!casteMatch) {
    failed = true;
    reasons.push(`The scheme is restricted to ${String(scheme.caste_category).replace(/_/g, ' ').toUpperCase()} applicants.`);
  }

  if (scheme.area !== 'all') {
    if (!profile.area) {
      missing.push('Rural/urban residence');
    } else if (profile.area !== scheme.area) {
      failed = true;
      reasons.push(`The scheme is for ${scheme.area} residents.`);
    }
  }

  if (scheme.disability_required) {
    if (profile.disability == null) {
      missing.push('Disability status');
    } else if (!profile.disability) {
      failed = true;
      reasons.push('The scheme requires a disability certificate (40% or more where specified).');
    }
  }

  if (failed) {
    return { status: 'not_eligible', reasons, caveats: [], missing, score: 0 };
  }

  if (missing.length) {
    return {
      status: 'potentially_eligible',
      reasons: [...reasons, 'Some information needed for a full check is missing.'],
      caveats: [],
      missing,
      score: 70 - missing.length * 5
    };
  }

  const caveats = [...extra];
  const recordUncertain = scheme.verification_status !== 'verified';
  if (recordUncertain) {
    caveats.push('This scheme record is partially verified; confirm the latest rules with the official department.');
  }

  if (caveats.length) {
    return {
      // A verified record whose structured rules all pass stays eligible; the
      // extra published conditions are shown separately so the user can
      // confirm them on the official portal. Partially verified records stay
      // in the "potentially eligible" group.
      status: recordUncertain ? 'potentially_eligible' : 'eligible',
      reasons: ['Your profile matches the published eligibility rules.'],
      caveats,
      missing: [],
      score: recordUncertain ? 85 - Math.min(20, caveats.length * 3) : 95 - Math.min(10, caveats.length)
    };
  }

  return { status: 'eligible', reasons: ['Your profile matches the published eligibility rules.'], caveats: [], missing: [], score: 100 };
}

const MATCH_COLUMNS = `
  s.id, s.slug, s.name, s.name_hi, s.name_bn, s.scope, s.state, s.department,
  s.scheme_status, LEFT(s.status_notes, 300) AS status_notes,
  s.verification_status, s.benefits_summary,
  s.min_age, s.max_age, s.gender, s.max_income, s.occupation,
  s.education_level, s.caste_category, s.area, s.disability_required,
  s.application_url, s.source_url, s.eligibility_rules,
  c.name AS category_name, c.icon AS category_icon`;

function validateEligibilityInput(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, message: 'Please provide your eligibility details.' };
  }

  const state = text(body.state);
  if (!state || state.length > 80) {
    return { valid: false, message: 'Please select a valid state.' };
  }

  const age = Number(body.age);
  if (body.age === '' || body.age == null || !Number.isFinite(age) || age < 0 || age > 120) {
    return { valid: false, message: 'Please enter an age between 0 and 120.' };
  }

  const gender = text(body.gender);
  if (!['male', 'female', 'other'].includes(gender)) {
    return { valid: false, message: 'Please select a valid gender.' };
  }

  if (body.income !== '' && body.income != null) {
    const income = Number(body.income);
    if (!Number.isFinite(income) || income < 0) {
      return { valid: false, message: 'Annual income must be a non-negative number.' };
    }
  }

  return { valid: true };
}

async function findEligibleSchemes(body) {
  const profile = normalizeProfile(body);
  const rows = await cache.remember('eligibility-catalogue', 60 * 1000, async () => {
    const [catalogue] = await db.query(
      `SELECT ${MATCH_COLUMNS}
       FROM schemes s
       JOIN scheme_categories c ON s.category_id = c.id
       WHERE s.is_active = 1
         AND s.verification_status IN (${PUBLIC_VERIFICATION.map(() => '?').join(', ')})
       ORDER BY s.is_featured DESC, s.name ASC`,
      PUBLIC_VERIFICATION
    );
    return catalogue;
  });

  const results = rows.map(mapScheme).map((scheme) => ({
    ...scheme,
    match: evaluateScheme(scheme, profile)
  }));

  const eligible = results.filter((scheme) => scheme.match.status === 'eligible');
  const potential = results.filter((scheme) => scheme.match.status === 'potentially_eligible');
  const notEligible = results.filter((scheme) => scheme.match.status === 'not_eligible');

  const byScore = (a, b) => b.match.score - a.match.score || Number(b.is_featured) - Number(a.is_featured) || a.name.localeCompare(b.name);
  eligible.sort(byScore);
  potential.sort(byScore);
  notEligible.sort(byScore);

  return {
    success: true,
    profile,
    eligible,
    potentiallyEligible: potential,
    notEligible,
    summary: {
      eligible: eligible.length,
      potentiallyEligible: potential.length,
      notEligible: notEligible.length,
      total: results.length
    },
    disclaimer: 'This is an informational eligibility check based on the rules published in this catalogue. It is not an approval or a guarantee. The implementing department or bank verifies documents and makes the final decision. Never share Aadhaar, bank details or passwords with this tool.'
  };
}

module.exports = { findEligibleSchemes, normalizeProfile, evaluateScheme, validateEligibilityInput };
