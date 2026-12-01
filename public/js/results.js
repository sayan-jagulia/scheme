/* Browse and eligibility result rendering. */
(function () {
  'use strict';

  const RESULT_KEY = 'schemeseeker.results';
  const PAGE_SIZE = 12;
  const VALID_SCOPES = ['central', 'state'];
  const VALID_STATUS = ['active', 'closed', 'announced', 'replaced', 'suspended', 'discontinued'];
  const VALID_VERIFICATION = ['verified', 'partially_verified', 'stale'];
  const VALID_SORTS = ['relevance', 'updated', 'name'];

  const query = {
    mode: SS.getQueryParam('mode') === 'eligibility' ? 'eligibility' : 'browse',
    search: SS.getQueryParam('search', ''),
    scope: VALID_SCOPES.includes(SS.getQueryParam('scope', '')) ? SS.getQueryParam('scope', '') : '',
    state: SS.getQueryParam('state', ''),
    category: SS.getQueryParam('category', ''),
    beneficiary: SS.getQueryParam('beneficiary', ''),
    status: VALID_STATUS.includes(SS.getQueryParam('status', '')) ? SS.getQueryParam('status', '') : '',
    verification: VALID_VERIFICATION.includes(SS.getQueryParam('verification', '')) ? SS.getQueryParam('verification', '') : '',
    sort: VALID_SORTS.includes(SS.getQueryParam('sort', '')) ? SS.getQueryParam('sort', '') : 'relevance',
    page: Math.max(1, Number(SS.getQueryParam('page', 1)) || 1)
  };

  let categories = [];
  let lastBrowse = null;
  let eligibility = null;
  let activeTab = 'eligible';
  let loading = false;

  const $ = (id) => document.getElementById(id);

  function setHero() {
    const title = $('resultsTitle');
    const subtitle = $('resultsSubtitle');
    const crumb = $('breadcrumbCurrent');
    if (!title || !subtitle) return;

    if (query.mode === 'eligibility') {
      title.textContent = SS.t('eligibilityResultsTitle');
      subtitle.textContent = SS.t('eligibilityResultsSubtitle');
      if (crumb) crumb.textContent = SS.t('navCheck');
      document.title = `${SS.t('eligibilityResultsTitle')} — SchemeSeeker`;
      return;
    }

    let heading = SS.t('resultsTitleBrowse');
    let description = SS.t('resultsSubtitleBrowse');
    if (query.search) {
      heading = SS.t('searchResultsFor', { query: query.search });
      description = SS.t('resultsSubtitleBrowse');
    } else if (query.scope === 'central') {
      heading = SS.t('centralSchemesTitle');
    } else if (query.scope === 'state') {
      heading = SS.t('stateSchemesTitle');
    }
    title.textContent = heading;
    subtitle.textContent = description;
    if (crumb) crumb.textContent = SS.t('navBrowse');
    document.title = `${heading} — SchemeSeeker`;
  }

  function updateUrl() {
    const updates = {
      mode: null,
      browse: 'all',
      search: query.search || null,
      scope: query.scope || null,
      state: query.state || null,
      category: query.category || null,
      beneficiary: query.beneficiary || null,
      status: query.status || null,
      verification: query.verification || null,
      sort: query.sort && query.sort !== 'relevance' ? query.sort : null,
      page: query.page > 1 ? query.page : null
    };
    SS.setQueryParams(updates);
  }

  function populateFilters() {
    const stateSelect = $('stateFilter');
    if (stateSelect) {
      const current = query.state;
      stateSelect.innerHTML = `<option value="">${SS.escapeHtml(SS.t('all'))}</option>` +
        SS.stateNames.map((state) => {
          const value = state.toLowerCase();
          return `<option value="${SS.escapeHtml(value)}" ${value === current ? 'selected' : ''}>${SS.escapeHtml(state)}</option>`;
        }).join('');
      stateSelect.value = current;
    }

    const categorySelect = $('categoryFilter');
    if (categorySelect) {
      categorySelect.innerHTML = `<option value="">${SS.escapeHtml(SS.t('all'))}</option>` +
        categories.map((category) => `<option value="${SS.escapeHtml(category.slug)}" ${category.slug === query.category ? 'selected' : ''}>${SS.escapeHtml(SS.categoryName(category))} (${Number(category.scheme_count || 0)})</option>`).join('');
      categorySelect.value = query.category;
    }

    document.querySelectorAll('input[name="scopeFilter"]').forEach((radio) => {
      radio.checked = radio.value === query.scope;
    });
    if ($('beneficiaryFilter')) $('beneficiaryFilter').value = query.beneficiary;
    if ($('statusFilter')) $('statusFilter').value = query.status;
    if ($('verificationFilter')) $('verificationFilter').value = query.verification;
    if ($('sortSelect')) $('sortSelect').value = query.sort;
    if ($('resultsSearch')) $('resultsSearch').value = query.search;
  }

  function labelForFilter(key) {
    if (key === 'search') return `${SS.t('search')}: ${query.search}`;
    if (key === 'scope') return query.scope === 'central' ? SS.t('central') : SS.t('state');
    if (key === 'state') return query.state.replace(/\b\w/g, (letter) => letter.toUpperCase());
    if (key === 'category') {
      const category = categories.find((item) => item.slug === query.category);
      return category ? SS.categoryName(category) : query.category;
    }
    if (key === 'beneficiary') return query.beneficiary.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    if (key === 'status') return SS.t(query.status);
    if (key === 'verification') {
      return query.verification === 'partially_verified' ? SS.t('partiallyVerified') : SS.t(query.verification);
    }
    return key;
  }

  function renderChips() {
    const container = $('activeChips');
    if (!container) return;
    const keys = ['search', 'scope', 'state', 'category', 'beneficiary', 'status', 'verification'];
    const chips = keys.filter((key) => query[key]).map((key) => `
      <button class="chip" type="button" data-clear-filter="${key}">
        ${SS.escapeHtml(labelForFilter(key))}<span class="remove" aria-hidden="true">×</span>
        <span class="visually-hidden">${SS.escapeHtml(SS.t('clearFilters'))}</span>
      </button>`);
    container.innerHTML = chips.join('');
  }

  function renderPagination(pagination) {
    const container = $('resultsPagination');
    if (!container) return;
    const pages = pagination.pages || 1;
    if (pages <= 1) { container.innerHTML = ''; return; }
    const page = pagination.page || 1;
    const windowStart = Math.max(1, Math.min(page - 2, pages - 4));
    const windowEnd = Math.min(pages, Math.max(page + 2, 5));
    const buttons = [];
    buttons.push(`<li class="page-item ${page <= 1 ? 'disabled' : ''}"><button class="page-link" type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="${SS.escapeHtml(SS.t('previous'))}"><i class="bi bi-chevron-left"></i></button></li>`);
    for (let index = windowStart; index <= windowEnd; index += 1) {
      buttons.push(`<li class="page-item ${index === page ? 'active' : ''}"><button class="page-link" type="button" data-page="${index}" ${index === page ? 'aria-current="page"' : ''}>${index}</button></li>`);
    }
    buttons.push(`<li class="page-item ${page >= pages ? 'disabled' : ''}"><button class="page-link" type="button" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="${SS.escapeHtml(SS.t('next'))}"><i class="bi bi-chevron-right"></i></button></li>`);
    container.innerHTML = `<nav aria-label="Scheme results pages"><ul class="pagination">${buttons.join('')}</ul><span class="visually-hidden">${SS.escapeHtml(SS.t('pageOf', { page, pages }))}</span></nav>`;
  }

  function renderBrowse(data) {
    lastBrowse = data;
    const grid = $('resultsGrid');
    const count = $('resultCount');
    if (!grid) return;
    const pagination = data.pagination || { page: 1, pages: 1, total: 0 };
    if (count) {
      const start = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
      const end = Math.min(pagination.total, pagination.page * pagination.limit);
      count.innerHTML = pagination.total === 0
        ? SS.escapeHtml(SS.t('resultsCount', { count: 0 }))
        : `${SS.formatNumber(start)}–${SS.formatNumber(end)} / <strong>${SS.formatNumber(pagination.total)}</strong>`;
    }
    renderChips();
    if (!data.schemes || !data.schemes.length) {
      grid.innerHTML = SS.emptyState(SS.t('noResults'), SS.t('noResultsText'), `<button class="btn btn-ss-primary" type="button" id="emptyClear">${SS.escapeHtml(SS.t('clearFilters'))}</button>`);
      const emptyClear = $('emptyClear');
      if (emptyClear) emptyClear.addEventListener('click', clearFilters);
      renderPagination(pagination);
      return;
    }
    SS.renderSchemeCards(grid, data.schemes);
    renderPagination(pagination);
  }

  async function loadBrowse() {
    if (loading) return;
    loading = true;
    const grid = $('resultsGrid');
    if (grid) SS.loadingCards(grid, 6);
    const count = $('resultCount');
    if (count) count.textContent = SS.t('loadingSchemes');
    const params = new URLSearchParams();
    params.set('limit', String(PAGE_SIZE));
    params.set('page', String(query.page));
    params.set('sort', query.sort);
    if (query.search) params.set('search', query.search);
    if (query.scope) params.set('scope', query.scope);
    if (query.state) params.set('state', query.state);
    if (query.category) params.set('category', query.category);
    if (query.beneficiary) params.set('beneficiary', query.beneficiary);
    if (query.status) params.set('status', query.status);
    if (query.verification) params.set('verification', query.verification);

    try {
      const data = await SS.api(`/schemes?${params.toString()}`);
      renderBrowse(data);
      updateUrl();
      setHero();
    } catch (error) {
      if (grid) {
        grid.innerHTML = SS.errorState(SS.t('error'), error.message || SS.t('noResultsText'), `<button class="btn btn-ss-primary" type="button" onclick="location.reload()">${SS.escapeHtml(SS.t('tryAgain'))}</button>`);
      }
      if (count) count.textContent = '';
    } finally {
      loading = false;
    }
  }

  function clearFilters() {
    query.search = '';
    query.scope = '';
    query.state = '';
    query.category = '';
    query.beneficiary = '';
    query.status = '';
    query.verification = '';
    query.sort = 'relevance';
    query.page = 1;
    populateFilters();
    loadBrowse();
  }

  function setFilter(key, value) {
    query[key] = value;
    query.page = 1;
    loadBrowse();
  }

  function renderEligibilitySummary(data) {
    const summary = $('eligibilitySummary');
    if (!summary) return;
    const profile = data.profile || {};
    const chips = [];
    const add = (label, value) => {
      if (value !== null && value !== undefined && value !== '') chips.push(`<span class="profile-chip">${SS.escapeHtml(label)}: ${SS.escapeHtml(value)}</span>`);
    };
    add(SS.t('stateLabel'), profile.state ? profile.state.replace(/\b\w/g, (letter) => letter.toUpperCase()) : '');
    add(SS.t('ageLabel'), profile.age != null ? `${profile.age} ${SS.t('years')}` : '');
    add(SS.t('genderLabel'), profile.gender ? SS.t(profile.gender) : '');
    add(SS.t('incomeLabel'), profile.income != null ? SS.formatCurrency(profile.income) : '');
    if (profile.occupation && SS.occupationLabels[profile.occupation]) add(SS.t('occupationLabel'), SS.occupationLabels[profile.occupation][SS.getLang()] || SS.occupationLabels[profile.occupation].en);
    if (profile.education && SS.educationLabels[profile.education]) add(SS.t('educationLabel'), SS.educationLabels[profile.education][SS.getLang()] || SS.educationLabels[profile.education].en);
    if (profile.caste && SS.casteLabels[profile.caste]) add(SS.t('casteLabel'), SS.casteLabels[profile.caste][SS.getLang()] || SS.casteLabels[profile.caste].en);
    add(SS.t('areaLabel'), profile.area ? SS.t(profile.area) : '');
    add(SS.t('disabilityLabel'), profile.disability === true ? SS.t('yes') : profile.disability === false ? SS.t('no') : '');
    if (profile.beneficiaryStatus) add(SS.t('beneficiaryLabel'), profile.beneficiaryStatus.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()));

    const counts = data.summary || { eligible: 0, potentiallyEligible: 0, notEligible: 0 };
    summary.innerHTML = `
      <div class="d-flex justify-content-end mb-2">
        <a href="/form" class="btn btn-ss-outline btn-sm"><i class="bi bi-pencil-square me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('editDetails'))}</a>
      </div>
      <div class="summary-counts">
        <div class="summary-count eligible"><div class="num">${SS.formatNumber(counts.eligible)}</div><div class="lbl">${SS.escapeHtml(SS.t('eligible'))}</div></div>
        <div class="summary-count potential"><div class="num">${SS.formatNumber(counts.potentiallyEligible)}</div><div class="lbl">${SS.escapeHtml(SS.t('potentiallyEligible'))}</div></div>
        <div class="summary-count not-eligible"><div class="num">${SS.formatNumber(counts.notEligible)}</div><div class="lbl">${SS.escapeHtml(SS.t('notEligible'))}</div></div>
      </div>
      <div class="profile-chips" aria-label="${SS.escapeHtml(SS.t('profileSummary'))}">${chips.join('')}</div>`;
    const disclaimer = $('eligibilityDisclaimer');
    if (disclaimer && data.disclaimer) disclaimer.textContent = data.disclaimer;
    if ($('eligibleCount')) $('eligibleCount').textContent = SS.formatNumber(counts.eligible);
    if ($('potentialCount')) $('potentialCount').textContent = SS.formatNumber(counts.potentiallyEligible);
    if ($('notCount')) $('notCount').textContent = SS.formatNumber(counts.notEligible);
  }

  function matchCard(scheme, group) {
    const name = SS.escapeHtml(SS.schemeName(scheme));
    const url = `/scheme/${encodeURIComponent(scheme.slug)}`;
    const reasons = (scheme.match?.reasons || []).map((reason) => `<li>${SS.escapeHtml(reason)}</li>`).join('');
    const caveats = (scheme.match?.caveats || []).length
      ? `<div class="match-caveats"><strong>${SS.escapeHtml(SS.t('detailRules'))}:</strong><ul>${scheme.match.caveats.map((item) => `<li>${SS.escapeHtml(item)}</li>`).join('')}</ul></div>`
      : '';
    const missing = (scheme.match?.missing || []).length
      ? `<div class="match-missing"><strong>${SS.escapeHtml(SS.t('missingInfo'))}:</strong> ${scheme.match.missing.map((item) => SS.escapeHtml(item)).join(', ')}</div>`
      : '';
    const benefit = scheme.benefits_summary
      ? `<div class="scheme-benefit"><i class="bi bi-stars"></i><span>${SS.escapeHtml(SS.truncate(scheme.benefits_summary, 130))}</span></div>`
      : '';
    const official = scheme.application_url || scheme.source_url;
    const saved = SS.isSaved(scheme.id);
    return `
      <article class="match-card ${group}">
        <div class="scheme-badges mb-2">
          ${SS.scopeBadge(scheme.scope)}
          ${SS.statusBadge(scheme.scheme_status)}
          ${SS.verificationBadge(scheme.verification_status)}
        </div>
        <h3><a href="${url}">${name}</a></h3>
        <div class="scheme-dept">${SS.escapeHtml(SS.truncate(scheme.department || '', 90))}</div>
        <div class="match-reason">
          <strong>${SS.escapeHtml(SS.t('reasons'))}</strong>
          <ul>${reasons || `<li>${SS.escapeHtml(SS.t('notProvided'))}</li>`}</ul>
        </div>
        ${caveats}
        ${missing}
        ${benefit}
        <div class="match-actions">
          <a class="btn btn-ss-primary btn-sm" href="${url}">${SS.escapeHtml(SS.t('viewDetails'))}</a>
          ${official ? `<a class="btn btn-ss-outline btn-sm" href="${SS.escapeHtml(official)}" target="_blank" rel="noopener noreferrer">${SS.escapeHtml(SS.t('officialLink'))} <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i></a>` : ''}
          <button class="scheme-save ${saved ? 'is-saved' : ''}" type="button" data-save-scheme="${Number(scheme.id)}" data-save-name="${name}" aria-label="${saved ? SS.escapeHtml(SS.t('savedLabel')) : SS.escapeHtml(SS.t('save'))}: ${name}" aria-pressed="${saved}">
            <i class="bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
          </button>
        </div>
      </article>`;
  }

  function renderTab(tab) {
    activeTab = tab;
    document.querySelectorAll('[data-match-tab]').forEach((button) => {
      const active = button.dataset.matchTab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    const grid = $('eligibilityGrid');
    if (!grid || !eligibility) return;
    const group = tab === 'eligible' ? 'eligible' : tab === 'potential' ? 'potential' : 'not-eligible';
    const list = tab === 'eligible' ? eligibility.eligible : tab === 'potential' ? eligibility.potentiallyEligible : eligibility.notEligible;
    if (!list || !list.length) {
      const titleKey = tab === 'eligible' ? 'noEligibleMatches' : tab === 'potential' ? 'noPotentialMatches' : 'noNotEligibleMatches';
      const textKey = tab === 'eligible' ? 'noEligibleMatchesText' : tab === 'potential' ? 'noPotentialMatchesText' : 'noNotEligibleMatchesText';
      grid.innerHTML = SS.emptyState(SS.t(titleKey), SS.t(textKey));
      return;
    }
    grid.innerHTML = list.map((scheme) => matchCard(scheme, group)).join('');
  }

  function showEligibility() {
    const browse = $('browseView');
    const view = $('eligibilityView');
    if (browse) browse.hidden = true;
    if (view) view.hidden = false;
    setHero();
    let data = null;
    try { data = JSON.parse(sessionStorage.getItem(RESULT_KEY) || 'null'); } catch (_) { data = null; }
    eligibility = data;
    const summary = $('eligibilitySummary');
    const disclaimer = $('eligibilityDisclaimer');
    const tabs = document.querySelector('.match-tabs');
    const grid = $('eligibilityGrid');
    if (!data) {
      if (summary) summary.innerHTML = SS.emptyState(SS.t('noEligibilityData'), SS.t('noEligibilityDataText'), `<a class="btn btn-ss-primary" href="/form">${SS.escapeHtml(SS.t('startCheck'))}</a>`);
      if (disclaimer) disclaimer.parentElement.classList.add('d-none');
      if (tabs) tabs.classList.add('d-none');
      if (grid) grid.innerHTML = '';
      return;
    }
    if (disclaimer) disclaimer.parentElement.classList.remove('d-none');
    if (tabs) tabs.classList.remove('d-none');
    renderEligibilitySummary(data);
    renderTab(activeTab);
  }

  function showBrowse() {
    const browse = $('browseView');
    const view = $('eligibilityView');
    if (browse) browse.hidden = false;
    if (view) view.hidden = true;
    setHero();
    populateFilters();
    loadBrowse();
  }

  function bindEvents() {
    const form = $('resultsSearchForm');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        query.search = $('resultsSearch').value.trim();
        query.page = 1;
        loadBrowse();
      });
    }

    document.querySelectorAll('input[name="scopeFilter"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (radio.checked) setFilter('scope', radio.value);
      });
    });

    [['stateFilter', 'state'], ['categoryFilter', 'category'], ['beneficiaryFilter', 'beneficiary'], ['statusFilter', 'status'], ['verificationFilter', 'verification']].forEach(([id, key]) => {
      const element = $(id);
      if (element) element.addEventListener('change', () => setFilter(key, element.value));
    });

    const sort = $('sortSelect');
    if (sort) {
      sort.addEventListener('change', () => {
        query.sort = sort.value;
        query.page = 1;
        loadBrowse();
      });
    }

    const clear = $('clearFilters');
    if (clear) clear.addEventListener('click', clearFilters);

    document.addEventListener('click', (event) => {
      const clearChip = event.target.closest('[data-clear-filter]');
      if (clearChip) {
        const key = clearChip.dataset.clearFilter;
        query[key] = key === 'sort' ? 'relevance' : '';
        query.page = 1;
        populateFilters();
        loadBrowse();
        return;
      }
      const pageButton = event.target.closest('[data-page]');
      if (pageButton && !pageButton.disabled) {
        query.page = Number(pageButton.dataset.page);
        loadBrowse();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const tab = event.target.closest('[data-match-tab]');
      if (tab) renderTab(tab.dataset.matchTab);
    });

    const toggle = $('filterToggle');
    const panel = $('filterPanel');
    if (toggle && panel) {
      toggle.addEventListener('click', () => {
        const collapsed = panel.classList.toggle('collapsed');
        toggle.setAttribute('aria-expanded', String(!collapsed));
      });
    }
  }

  async function init() {
    bindEvents();

    // Eligibility results are already in sessionStorage: render them without
    // waiting for the session and filter metadata requests.
    if (query.mode === 'eligibility') {
      showEligibility();
      SS.loadSession()
        .then(() => SS.loadSavedIds())
        .then(() => { if (eligibility) renderTab(activeTab); })
        .catch(() => {});
      Promise.allSettled([SS.api('/schemes/categories/all'), SS.api('/schemes/filters')])
        .then((results) => {
          categories = results[0].status === 'fulfilled' ? results[0].value.categories || [] : [];
          populateFilters();
        })
        .catch(() => {});
      return;
    }

    const [, results] = await Promise.all([
      SS.loadSession().then(() => SS.loadSavedIds()),
      Promise.allSettled([SS.api('/schemes/categories/all'), SS.api('/schemes/filters')])
    ]);
    categories = results[0].status === 'fulfilled' ? results[0].value.categories || [] : [];
    populateFilters();
    showBrowse();
  }

  window.addEventListener('ss:language', () => {
    setHero();
    populateFilters();
    if (query.mode === 'eligibility' && eligibility) {
      renderEligibilitySummary(eligibility);
      renderTab(activeTab);
    } else if (lastBrowse) {
      renderBrowse(lastBrowse);
    }
  });

  SS.ready(init);
})();
