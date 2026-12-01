/* Administrator sign-in. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function showError(message) {
    const alert = $('adminLoginAlert');
    if (!alert) return;
    alert.textContent = message;
    alert.classList.remove('d-none');
  }

  function safeRedirect() {
    const target = new URLSearchParams(window.location.search).get('redirect') || '';
    if (target.startsWith('/admin') && !target.startsWith('//')) return target;
    return '/admin/dashboard';
  }

  SS.ready(() => {
    const form = $('adminLoginForm');
    if (form) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const alert = $('adminLoginAlert');
        if (alert) alert.classList.add('d-none');
        const email = $('adminEmail')?.value.trim();
        const password = $('adminPassword')?.value || '';
        if (!email || !password) {
          showError('Email and password are required.');
          return;
        }
        const button = $('adminLoginSubmit');
        const original = button ? button.innerHTML : '';
        if (button) {
          button.disabled = true;
          button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Signing in…';
        }
        try {
          await SS.api('/admin/login', { method: 'POST', body: { email, password } });
          window.location.href = safeRedirect();
        } catch (error) {
          showError(error.message || 'Sign-in failed.');
          if (button) {
            button.disabled = false;
            button.innerHTML = original;
          }
        }
      });
    }

    const toggle = $('toggleAdminPassword');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const input = $('adminPassword');
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        toggle.querySelector('i').className = `bi ${show ? 'bi-eye-slash' : 'bi-eye'}`;
      });
    }
  });
})();
