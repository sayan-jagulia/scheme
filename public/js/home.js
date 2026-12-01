/* Homepage data rendering. */
(function () {
  'use strict';

  let data = null;

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function renderStats(stats, categories) {
    setText('statTotal', SS.formatNumber(stats.total));
    setText('statCentral', SS.formatNumber(stats.central));
    setText('statState', SS.formatNumber(stats.state));
    setText('statCategories', SS.formatNumber(categories.length));
    setText('heroStatTotal', SS.formatNumber(stats.total));
    setText('heroStatCentral', SS.formatNumber(stats.central));
    setText('heroStatState', SS.formatNumber(stats.state));
    setText('centralCount', SS.formatNumber(stats.central));
    setText('stateCount', SS.formatNumber(stats.state));
  }

  function renderCategories(categories) {
    const container = document.getElementById('categoriesGrid');
    if (!container) return;
    if (!categories.length) {
      container.innerHTML = SS.emptyState(SS.t('noResults'), SS.t('noResultsText'));
      return;
    }
    container.innerHTML = categories.map((category) => {
      const name = SS.escapeHtml(SS.categoryName(category));
      const description = SS.escapeHtml(SS.truncate(category.description || '', 92));
      const icon = SS.categoryIcon(category.icon);
      return `
        <a class="category-card" href="/results?browse=all&amp;category=${encodeURIComponent(category.slug)}">
          <span class="category-icon"><i class="bi ${icon}" aria-hidden="true"></i></span>
          <h3>${name}</h3>
          <p>${description}</p>
          <span class="category-count"><i class="bi bi-arrow-right" aria-hidden="true"></i>${SS.formatNumber(category.scheme_count)} ${SS.t('navBrowse').toLowerCase()}</span>
        </a>`;
    }).join('');
  }

  function renderPopular(schemes) {
    const container = document.getElementById('popularGrid');
    if (!container) return;
    if (!schemes.length) {
      container.innerHTML = SS.emptyState(SS.t('noResults'), SS.t('noResultsText'));
      return;
    }
    container.innerHTML = schemes.map((scheme) => SS.schemeCard(scheme)).join('');
  }

  function renderRecent(schemes) {
    const container = document.getElementById('recentList');
    if (!container) return;
    if (!schemes.length) {
      container.innerHTML = SS.emptyState(SS.t('noResults'), SS.t('noResultsText'));
      return;
    }
    container.innerHTML = schemes.map((scheme) => {
      const name = SS.escapeHtml(SS.schemeName(scheme));
      const category = SS.escapeHtml(scheme.category_name || '');
      const date = SS.formatDate(scheme.last_verified_at || scheme.updated_at);
      const icon = SS.categoryIcon(scheme.category_icon);
      return `
        <a class="recent-item" href="/scheme/${encodeURIComponent(scheme.slug)}">
          <span class="recent-icon"><i class="bi ${icon}" aria-hidden="true"></i></span>
          <span class="recent-copy">
            <strong>${name}</strong>
            <span>${category} · ${scheme.scope === 'central' ? SS.t('central') : SS.t('state')}</span>
          </span>
          <span class="recent-date"><i class="bi bi-clock me-1" aria-hidden="true"></i>${SS.escapeHtml(date)}</span>
        </a>`;
    }).join('');
  }

  function renderAll() {
    if (!data) return;
    renderStats(data.stats || { total: 0, central: 0, state: 0 }, data.categories || []);
    renderCategories(data.categories || []);
    renderPopular(data.popular || []);
    renderRecent(data.recent || []);
  }

  async function load() {
    const results = await Promise.allSettled([
      SS.api('/schemes/stats'),
      SS.api('/schemes/categories/all'),
      SS.api('/schemes/popular?limit=6'),
      SS.api('/schemes/recent?limit=6')
    ]);
    data = {
      stats: results[0].status === 'fulfilled' ? results[0].value.stats : { total: 0, central: 0, state: 0 },
      categories: results[1].status === 'fulfilled' ? results[1].value.categories : [],
      popular: results[2].status === 'fulfilled' ? results[2].value.schemes : [],
      recent: results[3].status === 'fulfilled' ? results[3].value.schemes : []
    };
    if (results.every((result) => result.status === 'rejected')) {
      const container = document.getElementById('popularGrid');
      if (container) {
        container.innerHTML = SS.errorState(SS.t('error'), SS.t('noResultsText'), `<button class="btn btn-ss-primary" type="button" onclick="location.reload()">${SS.t('tryAgain')}</button>`);
      }
      return;
    }
    renderAll();
  }

  window.addEventListener('ss:language', renderAll);
  SS.ready(load);
})();
