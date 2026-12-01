/* Citizen sign-in and registration. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function safeRedirect() {
    const target = SS.getQueryParam('redirect', '');
    if (target && target.startsWith('/') && !target.startsWith('//')) return target;
    return '/';
  }

  function showAlert(message) {
    const alert = $('authAlert');
    if (!alert) return;
    alert.textContent = message;
    alert.classList.remove('d-none');
    alert.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function hideAlert() {
    const alert = $('authAlert');
    if (alert) {
      alert.classList.add('d-none');
      alert.textContent = '';
    }
  }

  function setBusy(button, busy, label) {
    if (!button) return;
    if (busy) {
      button.dataset.original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${SS.escapeHtml(label)}`;
    } else {
      button.disabled = false;
      if (button.dataset.original) button.innerHTML = button.dataset.original;
    }
  }

  function populateRegisterSelects() {
    const state = $('registerState');
    if (state) {
      const current = state.value || 'west bengal';
      state.innerHTML = SS.stateOptionsHtml(current, false);
      state.value = current;
    }

    const gender = $('registerGender');
    if (gender) {
      const current = gender.value;
      gender.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectGender'))}</option>
        <option value="male">${SS.escapeHtml(SS.t('male'))}</option>
        <option value="female">${SS.escapeHtml(SS.t('female'))}</option>
        <option value="other">${SS.escapeHtml(SS.t('other'))}</option>`;
      gender.value = current;
    }

    const occupation = $('registerOccupation');
    if (occupation) {
      const current = occupation.value;
      occupation.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectOccupation'))}</option>` +
        SS.selectOptions(SS.occupationLabels, current, false);
      occupation.value = current;
    }

    const education = $('registerEducation');
    if (education) {
      const current = education.value;
      education.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectEducation'))}</option>` +
        SS.selectOptions(SS.educationLabels, current, false);
      education.value = current;
    }

    const caste = $('registerCaste');
    if (caste) {
      const current = caste.value;
      caste.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectCaste'))}</option>` +
        SS.selectOptions(SS.casteLabels, current, false);
      caste.value = current;
    }

    const beneficiary = $('registerBeneficiary');
    if (beneficiary) {
      const current = beneficiary.value;
      beneficiary.innerHTML = SS.beneficiaryOptionsHtml(current);
      beneficiary.value = current;
    }
  }

  async function submitLogin(event) {
    event.preventDefault();
    hideAlert();
    const email = $('loginEmail');
    const password = $('loginPassword');
    if (!email || !email.value.trim() || !password || !password.value) {
      showAlert(SS.t('loginError'));
      return;
    }
    const button = $('loginSubmit');
    setBusy(button, true, SS.t('loading'));
    try {
      await SS.api('/users/login', {
        method: 'POST',
        body: { email: email.value.trim(), password: password.value }
      });
      window.location.href = safeRedirect();
    } catch (error) {
      showAlert(error.message || SS.t('loginError'));
      setBusy(button, false);
    }
  }

  function collectRegistration() {
    const password = $('registerPassword');
    const confirm = $('registerConfirm');
    const name = $('registerName');
    const email = $('registerEmail');

    if (!name || name.value.trim().length < 2) throw new Error(SS.t('requiredField'));
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) throw new Error(SS.t('email') + ' — ' + SS.t('requiredField'));
    if (!password || password.value.length < 8) throw new Error(SS.t('passwordMin'));
    if (!confirm || password.value !== confirm.value) throw new Error(SS.t('passwordMismatch'));

    const age = $('registerAge')?.value;
    if (age && (Number(age) < 0 || Number(age) > 120 || !Number.isFinite(Number(age)))) {
      throw new Error(SS.t('invalidAge'));
    }
    const income = $('registerIncome')?.value;
    if (income && (Number(income) < 0 || !Number.isFinite(Number(income)))) {
      throw new Error(SS.t('invalidIncome'));
    }

    const disability = $('registerDisability')?.value;
    return {
      name: name.value.trim(),
      email: email.value.trim(),
      password: password.value,
      age: age === '' ? null : Number(age),
      gender: $('registerGender')?.value || null,
      annual_income: income === '' || income == null ? null : Number(income),
      occupation: $('registerOccupation')?.value || null,
      education_level: $('registerEducation')?.value || null,
      caste_category: $('registerCaste')?.value || null,
      district: $('registerDistrict')?.value.trim() || null,
      state: $('registerState')?.value || 'west bengal',
      area: $('registerArea')?.value || null,
      disability: disability === 'true' ? true : disability === 'false' ? false : null,
      beneficiary_status: $('registerBeneficiary')?.value || null
    };
  }

  async function submitRegister(event) {
    event.preventDefault();
    hideAlert();
    const button = $('registerSubmit');
    let body;
    try {
      body = collectRegistration();
    } catch (error) {
      showAlert(error.message);
      return;
    }
    setBusy(button, true, SS.t('loading'));
    try {
      await SS.api('/users/register', { method: 'POST', body });
      window.location.href = safeRedirect();
    } catch (error) {
      showAlert(error.message || SS.t('registerError'));
      setBusy(button, false);
    }
  }

  function bindPasswordToggles() {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-toggle-password]');
      if (!button) return;
      const input = document.getElementById(button.dataset.togglePassword);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      const icon = button.querySelector('i');
      if (icon) icon.className = `bi ${show ? 'bi-eye-slash' : 'bi-eye'}`;
      button.setAttribute('aria-label', show ? SS.t('hidePassword') : SS.t('showPassword'));
    });
  }

  SS.ready(() => {
    populateRegisterSelects();
    bindPasswordToggles();
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', submitLogin);
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', submitRegister);
    window.addEventListener('ss:language', populateRegisterSelects);
  });
})();
