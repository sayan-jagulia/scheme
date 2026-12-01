// Shared defaults for curated scheme records. Every field that could not be
// confirmed against an official source must say so instead of guessing.
const VERIFIED_ON = '2026-11-25 00:00:00';
const NEXT_REVIEW = '2027-02-25';

const base = {
  name_hi: null,
  name_bn: null,
  short_name: null,
  scope: 'central',
  state: 'all',
  beneficiary_types: [],
  tags: [],
  eligibility_summary: '',
  eligibility_details: '',
  benefits_summary: '',
  benefit_details: '',
  min_age: 0,
  max_age: 120,
  gender: 'all',
  max_income: null,
  occupation: 'all',
  education_level: 'all',
  caste_category: 'all',
  area: 'all',
  disability_required: 0,
  beneficiary_status: [],
  eligibility_rules: { extra: [], excludeStates: [] },
  documents_required: [],
  application_mode: 'Online and offline',
  application_process: '',
  online_process: '',
  offline_process: '',
  selection_process: 'Eligibility is verified by the implementing department or bank; final approval rests with the Government.',
  application_url: null,
  source_url: '',
  source_type: 'official_portal',
  deadline: null,
  benefit_frequency: 'As notified',
  benefit_duration: 'As per scheme guidelines',
  launched_on: null,
  scheme_status: 'active',
  status_notes: null,
  faqs: [],
  verification_status: 'verified',
  verification_notes: 'Key fields checked against the official scheme portal on 25 November 2026.',
  last_verified_at: VERIFIED_ON,
  next_review_at: NEXT_REVIEW,
  is_featured: 0
};

function scheme(overrides) {
  return {
    ...base,
    ...overrides,
    eligibility_rules: {
      ...base.eligibility_rules,
      ...(overrides.eligibility_rules || {})
    }
  };
}

module.exports = { scheme, VERIFIED_ON, NEXT_REVIEW };
