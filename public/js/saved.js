/* Saved schemes list. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  let schemes = [];

  function showAlert(message, type) {
    const alert = $('savedAlert');
    if (!alert) return;
    alert.className = `alert alert-${type || 'danger'}`;
    alert.textContent = message;
    alert.classList.remove('d-none');
  }

  function hideAlert() {
    const alert = $('savedAlert');
    if (alert) alert.classList.add('d-none');
  }

  function renderCard(scheme) {
    const name = SS.escapeHtml(SS.schemeName(scheme));
    const url = `/scheme/${encodeURIComponent(scheme.slug)}`;
    const category = SS.escapeHtml(scheme.category_name || '');
    const benefit = scheme.benefits_summary ? SS.escapeHtml(SS.truncate(scheme.benefits_summary, 130)) : SS.escapeHtml(SS.t('notProvided'));
    return `
      <article class="scheme-card">
        <div class="scheme-card-top">
          <div class="scheme-badges">
            ${SS.scopeBadge(scheme.scope)}
            ${SS.statusBadge(scheme.scheme_status)}
            ${SS.verificationBadge(scheme.verification_status)}
          </div>
          <button class="scheme-save is-saved" type="button" data-remove-scheme="${Number(scheme.id)}" data-scheme-name="${name}" aria-label="${SS.escapeHtml(SS.t('detailRemoved'))}" aria-pressed="true">
            <i class="bi bi-bookmark-fill"></i>
          </button>
        </div>
        <h3><a href="${url}">${name}</a></h3>
        <div class="scheme-dept"><i class="bi bi-grid me-1" aria-hidden="true"></i>${category}</div>
        <div class="scheme-benefit"><i class="bi bi-stars" aria-hidden="true"></i><span>${benefit}</span></div>
        <div class="scheme-card-foot">
          <span class="foot-meta"><i class="bi bi-clock" aria-hidden="true"></i>${SS.escapeHtml(SS.formatDate(scheme.saved_at))}</span>
          <a class="foot-link" href="${url}">${SS.escapeHtml(SS.t('viewDetails'))} <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
        </div>
      </article>`;
  }

  function render() {
    const grid = $('savedGrid');
    const count = $('savedCount');
    if (count) count.textContent = schemes.length ? SS.t('resultsCount', { count: SS.formatNumber(schemes.length) }) : '';
    if (!grid) return;
    if (!schemes.length) {
      grid.classList.remove('cols-2');
      grid.innerHTML = SS.emptyState(SS.t('noSaved'), SS.t('noSavedText'), `<a class="btn btn-ss-primary" href="/results?browse=all">${SS.escapeHtml(SS.t('browseAll'))}</a>`);
      return;
    }
    grid.classList.add('cols-2');
    grid.innerHTML = schemes.map(renderCard).join('');
  }

  async function load() {
    try {
      const data = await SS.api('/users/saved-schemes');
      schemes = data.savedSchemes || [];
      render();
    } catch (error) {
      const grid = $('savedGrid');
      if (grid) grid.innerHTML = SS.errorState(SS.t('error'), error.message || SS.t('serverErrorText'));
    }
  }

  async function remove(id, button) {
    if (!id || !button) return;
    button.disabled = true;
    try {
      await SS.api(`/users/save-scheme/${id}`, { method: 'DELETE' });
      schemes = schemes.filter((scheme) => Number(scheme.id) !== Number(id));
      hideAlert();
      render();
      SS.showToast(SS.t('detailRemoved'), 'success');
    } catch (error) {
      showAlert(error.message || SS.t('serverErrorText'));
      button.disabled = false;
    }
  }

  SS.ready(() => {
    load();
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-remove-scheme]');
      if (!button) return;
      event.preventDefault();
      remove(Number(button.dataset.removeScheme), button);
    });
    window.addEventListener('ss:language', render);
  });
})();
