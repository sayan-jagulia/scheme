/* Profile management: details and password. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  let loaded = null;

  function showAlert(id, message, type) {
    const alert = $(id);
    if (!alert) return;
    alert.className = `alert alert-${type || 'danger'}`;
    alert.textContent = message;
    alert.classList.remove('d-none');
    alert.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function hideAlert(id) {
    const alert = $(id);
    if (alert) {
      alert.classList.add('d-none');
      alert.textContent = '';
    }
  }

  function setBusy(button, busy) {
    if (!button) return;
    if (busy) {
      button.dataset.original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${SS.escapeHtml(SS.t('loading'))}`;
    } else {
      button.disabled = false;
      if (button.dataset.original) button.innerHTML = button.dataset.original;
    }
  }

  function populateSelects() {
    const state = $('profileState');
    if (state) {
      const current = state.value || 'west bengal';
      state.innerHTML = SS.stateOptionsHtml(current, false);
      state.value = current;
    }
    const gender = $('profileGender');
    if (gender) {
      const current = gender.value;
      gender.innerHTML = `<option value="">${SS.escapeHtml(SS.t('preferNotSay'))}</option>
        <option value="male">${SS.escapeHtml(SS.t('male'))}</option>
        <option value="female">${SS.escapeHtml(SS.t('female'))}</option>
        <option value="other">${SS.escapeHtml(SS.t('other'))}</option>`;
      gender.value = current;
    }
    const occupation = $('profileOccupation');
    if (occupation) {
      const current = occupation.value;
      occupation.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectOccupation'))}</option>` + SS.selectOptions(SS.occupationLabels, current, false);
      occupation.value = current;
    }
    const education = $('profileEducation');
    if (education) {
      const current = education.value;
      education.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectEducation'))}</option>` + SS.selectOptions(SS.educationLabels, current, false);
      education.value = current;
    }
    const caste = $('profileCaste');
    if (caste) {
      const current = caste.value;
      caste.innerHTML = `<option value="">${SS.escapeHtml(SS.t('selectCaste'))}</option>` + SS.selectOptions(SS.casteLabels, current, false);
      caste.value = current;
    }
    const beneficiary = $('profileBeneficiary');
    if (beneficiary) {
      const current = beneficiary.value;
      beneficiary.innerHTML = SS.beneficiaryOptionsHtml(current);
      beneficiary.value = current;
    }
  }

  function fillForm(user) {
    loaded = user;
    if ($('profileName')) $('profileName').value = user.name || '';
    if ($('profileAge')) $('profileAge').value = user.age ?? '';
    if ($('profileIncome')) $('profileIncome').value = user.annual_income ?? '';
    if ($('profileDistrict')) $('profileDistrict').value = user.district || '';
    if ($('profileGender')) $('profileGender').value = user.gender || '';
    if ($('profileArea')) $('profileArea').value = user.area || '';
    if ($('profileDisability')) $('profileDisability').value = user.disability === 1 || user.disability === true ? 'true' : user.disability === 0 || user.disability === false ? 'false' : '';
    if ($('profileOccupation')) $('profileOccupation').value = user.occupation || '';
    if ($('profileEducation')) $('profileEducation').value = user.education_level || '';
    if ($('profileCaste')) $('profileCaste').value = user.caste_category || '';
    if ($('profileState')) $('profileState').value = user.state || 'west bengal';
    if ($('profileBeneficiary')) $('profileBeneficiary').value = user.beneficiary_status || '';
    if ($('profileEmail')) $('profileEmail').textContent = user.email || '';
    const member = $('profileMember');
    if (member) {
      member.innerHTML = `<i class="bi bi-person-check" aria-hidden="true"></i>${SS.escapeHtml(SS.t('memberSince'))}: ${SS.escapeHtml(SS.formatDate(user.created_at, { month: 'short', year: 'numeric' }))}`;
    }
  }

  async function loadProfile() {
    try {
      const data = await SS.api('/users/profile');
      fillForm(data.user);
      populateSelects();
    } catch (error) {
      showAlert('profileAlert', error.message || SS.t('serverErrorText'));
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    hideAlert('profileAlert');
    const name = $('profileName')?.value.trim() || '';
    if (name.length < 2) {
      showAlert('profileAlert', SS.t('requiredField'));
      return;
    }
    const age = $('profileAge')?.value;
    if (age && (Number(age) < 0 || Number(age) > 120 || !Number.isFinite(Number(age)))) {
      showAlert('profileAlert', SS.t('invalidAge'));
      return;
    }
    const income = $('profileIncome')?.value;
    if (income && (Number(income) < 0 || !Number.isFinite(Number(income)))) {
      showAlert('profileAlert', SS.t('invalidIncome'));
      return;
    }
    const disability = $('profileDisability')?.value;
    const body = {
      name,
      age: age === '' ? null : Number(age),
      gender: $('profileGender')?.value || null,
      annual_income: income === '' ? null : Number(income),
      occupation: $('profileOccupation')?.value || null,
      education_level: $('profileEducation')?.value || null,
      caste_category: $('profileCaste')?.value || null,
      district: $('profileDistrict')?.value.trim() || null,
      state: $('profileState')?.value || 'west bengal',
      area: $('profileArea')?.value || null,
      disability: disability === 'true' ? true : disability === 'false' ? false : null,
      beneficiary_status: $('profileBeneficiary')?.value || null
    };
    const button = $('profileSubmit');
    setBusy(button, true);
    try {
      await SS.api('/users/profile', { method: 'PUT', body });
      showAlert('profileAlert', SS.t('profileUpdated'), 'success');
      await loadProfile();
    } catch (error) {
      showAlert('profileAlert', error.message || SS.t('serverErrorText'));
    } finally {
      setBusy(button, false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    hideAlert('passwordAlert');
    const current = $('currentPassword')?.value || '';
    const next = $('newPassword')?.value || '';
    const confirm = $('confirmNewPassword')?.value || '';
    if (!current) {
      showAlert('passwordAlert', SS.t('requiredField'));
      return;
    }
    if (next.length < 8) {
      showAlert('passwordAlert', SS.t('passwordMin'));
      return;
    }
    if (next !== confirm) {
      showAlert('passwordAlert', SS.t('passwordMismatch'));
      return;
    }
    const button = $('passwordSubmit');
    setBusy(button, true);
    try {
      await SS.api('/users/password', { method: 'PUT', body: { currentPassword: current, newPassword: next } });
      showAlert('passwordAlert', SS.t('passwordUpdated'), 'success');
      const form = $('passwordForm');
      if (form) form.reset();
    } catch (error) {
      showAlert('passwordAlert', error.message || SS.t('serverErrorText'));
    } finally {
      setBusy(button, false);
    }
  }

  SS.ready(() => {
    populateSelects();
    loadProfile();
    const form = $('profileForm');
    if (form) form.addEventListener('submit', saveProfile);
    const passwordForm = $('passwordForm');
    if (passwordForm) passwordForm.addEventListener('submit', savePassword);
    window.addEventListener('ss:language', () => {
      populateSelects();
      if (loaded) fillForm(loaded);
    });
  });
})();
