/* Eligibility form: validation, option labels and result hand-off. */
(function () {
  'use strict';

  const RESULT_KEY = 'schemeseeker.results';
  let submitting = false;

  function field(id) { return document.getElementById(id); }

  function setError(id, show) {
    const input = field(id);
    const error = field(`${id}Error`);
    if (input) input.classList.toggle('is-invalid', show);
    if (error) error.classList.toggle('show', show);
  }

  function clearErrors() {
    ['state', 'age', 'gender', 'income'].forEach((id) => setError(id, false));
    const alert = field('formAlert');
    if (alert) { alert.classList.add('d-none'); alert.textContent = ''; }
  }

  function populateSelects() {
    const state = field('state');
    if (state) {
      const value = state.value || 'west bengal';
      state.innerHTML = SS.stateOptionsHtml(value, false);
      state.value = value;
    }

    const occupation = field('occupation');
    if (occupation) {
      const value = occupation.value;
      occupation.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectOccupation'))}</option>` +
        SS.selectOptions(SS.occupationLabels, value, false);
      occupation.value = value;
    }

    const education = field('education');
    if (education) {
      const value = education.value;
      education.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectEducation'))}</option>` +
        SS.selectOptions(SS.educationLabels, value, false);
      education.value = value;
    }

    const caste = field('caste');
    if (caste) {
      const value = caste.value;
      caste.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectCaste'))}</option>` +
        SS.selectOptions(SS.casteLabels, value, false);
      caste.value = value;
    }

    const beneficiary = field('beneficiaryStatus');
    if (beneficiary) {
      const value = beneficiary.value;
      beneficiary.innerHTML = SS.beneficiaryOptionsHtml(value);
      beneficiary.value = value;
    }
  }

  function validate() {
    clearErrors();
    let valid = true;
    const state = field('state');
    const age = field('age');
    const gender = field('gender');
    const income = field('income');

    if (!state || !state.value) { setError('state', true); valid = false; }
    if (!age || age.value === '' || Number(age.value) < 0 || Number(age.value) > 120 || !Number.isFinite(Number(age.value))) {
      setError('age', true);
      valid = false;
    }
    if (!gender || !gender.value) { setError('gender', true); valid = false; }
    if (income && income.value !== '' && (Number(income.value) < 0 || !Number.isFinite(Number(income.value)))) {
      setError('income', true);
      valid = false;
    }
    if (!valid) {
      const first = document.querySelector('.is-invalid');
      if (first) first.focus();
    }
    return valid;
  }

  function slimScheme(scheme) {
    const fields = [
      'id', 'slug', 'name', 'name_hi', 'name_bn', 'description', 'department',
      'scope', 'state', 'scheme_status', 'status_notes', 'verification_status',
      'benefits_summary', 'benefit_details', 'eligibility_summary',
      'category_name', 'category_icon', 'min_age', 'max_age', 'gender',
      'max_income', 'occupation', 'education_level', 'caste_category', 'area',
      'disability_required', 'application_url', 'source_url', 'match'
    ];
    const output = {};
    for (const key of fields) output[key] = scheme[key];
    return output;
  }

  function storeResults(data) {
    const slim = {
      profile: data.profile,
      summary: data.summary,
      disclaimer: data.disclaimer,
      eligible: (data.eligible || []).map(slimScheme),
      potentiallyEligible: (data.potentiallyEligible || []).map(slimScheme),
      notEligible: (data.notEligible || []).map(slimScheme),
      savedAt: new Date().toISOString()
    };
    try {
      sessionStorage.setItem(RESULT_KEY, JSON.stringify(slim));
    } catch (_) {
      sessionStorage.removeItem(RESULT_KEY);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting || !validate()) return;
    submitting = true;
    const button = field('submitBtn');
    const original = button ? button.innerHTML : '';
    if (button) {
      button.disabled = true;
      button.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${SS.escapeHtml(SS.t('checking'))}`;
    }

    const body = {
      state: field('state').value,
      age: Number(field('age').value),
      gender: field('gender').value,
      income: field('income').value === '' ? null : Number(field('income').value),
      occupation: field('occupation').value || null,
      education: field('education').value || null,
      caste: field('caste').value || null,
      area: field('area').value || null,
      disability: field('disability').value === '' ? null : field('disability').value === 'true',
      beneficiaryStatus: field('beneficiaryStatus').value || null
    };

    try {
      const data = await SS.api('/schemes/find', { method: 'POST', body });
      storeResults(data);
      window.location.href = '/results?mode=eligibility';
    } catch (error) {
      const alert = field('formAlert');
      if (alert) {
        alert.textContent = error.message || SS.t('formError');
        alert.classList.remove('d-none');
        alert.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      submitting = false;
      if (button) { button.disabled = false; button.innerHTML = original; }
    }
  }

  SS.ready(() => {
    populateSelects();
    const form = field('eligibilityForm');
    if (form) form.addEventListener('submit', submit);
    const reset = field('resetBtn');
    if (reset) {
      reset.addEventListener('click', () => {
        setTimeout(() => {
          clearErrors();
          populateSelects();
          const state = field('state');
          if (state) state.value = 'west bengal';
        }, 10);
      });
    }
    window.addEventListener('ss:language', populateSelects);
  });
})();
