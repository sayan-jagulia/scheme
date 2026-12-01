/* Scheme detail page rendering. */
(function () {
  'use strict';

  const slug = document.body.dataset.schemeSlug || '';
  let data = null;

  const $ = (id) => document.getElementById(id);

  function has(value) {
    return value !== null && value !== undefined && String(value).trim() !== '';
  }

  function notVerified() {
    return SS.escapeHtml(SS.t('detailNotVerified'));
  }

  function textOr(value, fallback) {
    return has(value) ? SS.escapeHtml(value) : (fallback || notVerified());
  }

  function paragraph(value) {
    if (!has(value)) return `<p class="muted">${notVerified()}</p>`;
    return String(value)
      .split(/\n+/)
      .filter(Boolean)
      .map((line) => `<p>${SS.escapeHtml(line)}</p>`)
      .join('');
  }

  function listOr(value, fallback) {
    const items = Array.isArray(value) ? value.filter(has) : [];
    if (!items.length) return `<p class="muted">${fallback || notVerified()}</p>`;
    return `<ul>${items.map((item) => `<li>${SS.escapeHtml(item)}</li>`).join('')}</ul>`;
  }

  function fact(label, value) {
    return `<div class="fact-row"><dt>${SS.escapeHtml(label)}</dt><dd>${value}</dd></div>`;
  }

  function statusLabel(status) {
    return SS.t(status) || SS.titleCase(status);
  }

  function localisedName(scheme) {
    return SS.schemeName(scheme);
  }

  function localisedDepartment(scheme) {
    return SS.schemeDepartment(scheme);
  }

  function localisedDescription(scheme) {
    return SS.schemeDescription(scheme);
  }

  function genderLabel(value) {
    if (!value || value === 'all') return SS.t('any');
    return SS.t(value) || SS.titleCase(value);
  }

  function educationLabel(value) {
    if (!value || value === 'all') return SS.t('any');
    const entry = SS.educationLabels[value];
    return entry ? (entry[SS.getLang()] || entry.en) : SS.titleCase(value);
  }

  function occupationLabel(value) {
    if (!value || value === 'all') return SS.t('any');
    const entry = SS.occupationLabels[value];
    return entry ? (entry[SS.getLang()] || entry.en) : SS.titleCase(value);
  }

  function casteLabel(value) {
    if (!value || value === 'all') return SS.t('any');
    if (value === 'sc_st_or_woman') return 'SC / ST / Women';
    if (value === 'sc_st_obc') return 'SC / ST / OBC';
    const entry = SS.casteLabels[value];
    return entry ? (entry[SS.getLang()] || entry.en) : SS.titleCase(value);
  }

  function areaLabel(value) {
    if (!value || value === 'all') return SS.t('any');
    return SS.t(value) || SS.titleCase(value);
  }

  function renderHero(scheme) {
    const title = localisedName(scheme);
    const department = localisedDepartment(scheme);
    const description = localisedDescription(scheme);
    const crumb = $('detailCrumb');
    if ($('detailTitle')) $('detailTitle').textContent = title;
    if ($('detailDepartment')) $('detailDepartment').textContent = department || SS.t('notProvided');
    if ($('detailDescription')) $('detailDescription').textContent = description || '';
    if (crumb) crumb.textContent = title;
    document.title = `${title} – ${SS.t('detailEligibility')}, ${SS.t('detailBenefits')} & ${SS.t('detailApply')} — SchemeSeeker`;

    const badges = $('detailBadges');
    if (badges) {
      badges.innerHTML = [
        SS.scopeBadge(scheme.scope),
        SS.statusBadge(scheme.scheme_status),
        SS.verificationBadge(scheme.verification_status),
        scheme.is_featured ? `<span class="badge-soft badge-featured"><i class="bi bi-star-fill"></i>${SS.escapeHtml(SS.t('popularKicker'))}</span>` : ''
      ].join('');
    }

    const apply = $('detailApplyBtn');
    if (apply && /^https?:\/\//i.test(scheme.application_url || '')) {
      apply.href = scheme.application_url;
      apply.hidden = false;
    }
    const source = $('detailSourceBtn');
    if (source && /^https?:\/\//i.test(scheme.source_url || '')) {
      source.href = scheme.source_url;
      source.hidden = false;
    }
    const save = $('detailSaveBtn');
    if (save) {
      save.dataset.saveScheme = String(scheme.id);
      save.dataset.saveName = title;
      const saved = SS.isSaved(scheme.id);
      save.classList.toggle('is-saved', saved);
      save.setAttribute('aria-pressed', String(saved));
      save.innerHTML = `<i class="bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'} me-1" aria-hidden="true"></i><span>${SS.escapeHtml(saved ? SS.t('savedLabel') : SS.t('save'))}</span>`;
    }
    const share = $('detailShareBtn');
    if (share) {
      share.dataset.shareUrl = window.location.href;
      share.dataset.shareTitle = title;
    }
  }

  function renderEligibility(scheme) {
    const container = $('detailEligibilityBody');
    if (!container) return;
    const rules = scheme.eligibility_rules || {};
    const rows = [];
    if (scheme.min_age > 0 || scheme.max_age < 120) {
      rows.push(fact(SS.t('detailAge'), `${scheme.min_age || 0}–${scheme.max_age || 120} ${SS.t('years')}`));
    }
    if (scheme.gender && scheme.gender !== 'all') rows.push(fact(SS.t('detailGender'), genderLabel(scheme.gender)));
    if (scheme.max_income != null) rows.push(fact(SS.t('detailIncome'), SS.formatCurrency(scheme.max_income)));
    if (scheme.occupation && scheme.occupation !== 'all') rows.push(fact(SS.t('detailOccupation'), occupationLabel(scheme.occupation)));
    if (scheme.education_level && scheme.education_level !== 'all') rows.push(fact(SS.t('detailEducation'), educationLabel(scheme.education_level)));
    if (scheme.caste_category && scheme.caste_category !== 'all') rows.push(fact(SS.t('detailCaste'), casteLabel(scheme.caste_category)));
    if (scheme.area && scheme.area !== 'all') rows.push(fact(SS.t('detailArea'), areaLabel(scheme.area)));
    if (scheme.disability_required) rows.push(fact(SS.t('detailDisability'), SS.t('yes')));
    if (scheme.state && scheme.scope === 'state') {
      rows.push(fact(SS.t('detailState'), SS.escapeHtml(SS.titleCase(scheme.state))));
    }
    if (scheme.deadline) rows.push(fact(SS.t('detailDeadline'), SS.escapeHtml(scheme.deadline)));

    container.innerHTML = `
      ${has(scheme.eligibility_summary) ? `<p class="lead-copy">${SS.escapeHtml(scheme.eligibility_summary)}</p>` : ''}
      ${rows.length ? `<dl class="detail-facts">${rows.join('')}</dl>` : ''}
      ${has(scheme.eligibility_details) ? `<h3>${SS.escapeHtml(SS.t('detailRules'))}</h3>${paragraph(scheme.eligibility_details)}` : ''}
      ${Array.isArray(rules.extra) && rules.extra.length ? `<h3>${SS.escapeHtml(SS.t('detailRules'))}</h3>${listOr(rules.extra)}` : ''}
      ${!has(scheme.eligibility_summary) && !has(scheme.eligibility_details) && !rows.length ? `<p class="muted">${notVerified()}</p>` : ''}
      <div class="mt-3">
        <a class="btn btn-ss-outline btn-sm" href="/form"><i class="bi bi-clipboard2-check me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('startCheck'))}</a>
      </div>`;
  }

  function renderBenefits(scheme) {
    const container = $('detailBenefitsBody');
    if (!container) return;
    const rows = [];
    if (scheme.benefit_frequency) rows.push(fact(SS.t('detailBenefitFrequency'), SS.escapeHtml(scheme.benefit_frequency)));
    if (scheme.benefit_duration) rows.push(fact(SS.t('detailBenefitDuration'), SS.escapeHtml(scheme.benefit_duration)));
    container.innerHTML = `
      ${has(scheme.benefits_summary) ? `<p class="lead-copy">${SS.escapeHtml(scheme.benefits_summary)}</p>` : `<p class="muted">${notVerified()}</p>`}
      ${has(scheme.benefit_details) ? paragraph(scheme.benefit_details) : ''}
      ${rows.length ? `<dl class="detail-facts mt-3">${rows.join('')}</dl>` : ''}`;
  }

  function renderDocuments(scheme) {
    const container = $('detailDocumentsBody');
    if (!container) return;
    const docs = Array.isArray(scheme.documents_required) ? scheme.documents_required.filter(has) : [];
    if (!docs.length) {
      container.innerHTML = `<p class="muted">${SS.escapeHtml(SS.t('detailNoDocuments'))}</p>`;
      return;
    }
    container.innerHTML = `<div class="doc-grid">${docs.map((doc) => `
      <div class="doc-item"><i class="bi bi-file-earmark-check" aria-hidden="true"></i><span>${SS.escapeHtml(doc)}</span></div>`).join('')}</div>
      <p class="muted mt-2 mb-0">${SS.escapeHtml(SS.t('applyCheck2'))}</p>`;
  }

  function renderApply(scheme) {
    const container = $('detailApplyBody');
    if (!container) return;
    const links = [];
    if (/^https?:\/\//i.test(scheme.application_url || '')) {
      links.push(`<a class="btn btn-ss-primary btn-sm" href="${SS.escapeHtml(scheme.application_url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('detailApplyOfficial'))}</a>`);
    }
    if (/^https?:\/\//i.test(scheme.source_url || '')) {
      links.push(`<a class="btn btn-ss-outline btn-sm" href="${SS.escapeHtml(scheme.source_url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-patch-check me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('detailOfficialSource'))}</a>`);
    }
    container.innerHTML = `
      ${has(scheme.application_mode) ? `<p><strong>${SS.escapeHtml(SS.t('detailApplication'))}:</strong> ${SS.escapeHtml(scheme.application_mode)}</p>` : ''}
      ${has(scheme.application_process) ? paragraph(scheme.application_process) : ''}
      ${has(scheme.online_process) ? `<h3><i class="bi bi-globe2 me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('detailOnline'))}</h3>${paragraph(scheme.online_process)}` : ''}
      ${has(scheme.offline_process) ? `<h3><i class="bi bi-building me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('detailOffline'))}</h3>${paragraph(scheme.offline_process)}` : ''}
      ${has(scheme.selection_process) ? `<h3>${SS.escapeHtml(SS.t('detailSelection'))}</h3>${paragraph(scheme.selection_process)}` : ''}
      ${links.length ? `<div class="d-flex flex-wrap gap-2 mt-3">${links.join('')}</div>` : `<p class="muted mt-3 mb-0">${notVerified()}</p>`}
      <div class="form-note warn mt-3">
        <i class="bi bi-shield-lock-fill" aria-hidden="true"></i>
        <span>${SS.escapeHtml(SS.t('applyCheck4'))}</span>
      </div>`;
  }

  function renderStatus(scheme) {
    const container = $('detailStatusBody');
    if (!container) return;
    const rows = [
      fact(SS.t('detailStatus'), SS.statusBadge(scheme.scheme_status)),
      fact(SS.t('detailVerification'), SS.verificationBadge(scheme.verification_status)),
      fact(SS.t('detailLastVerified'), SS.escapeHtml(SS.formatDate(scheme.last_verified_at))),
      fact(SS.t('detailNextReview'), SS.escapeHtml(SS.formatDate(scheme.next_review_at))),
      fact(SS.t('detailDataVersion'), SS.escapeHtml(String(scheme.data_version || 1)))
    ];
    if (scheme.launched_on) rows.push(fact(SS.t('detailLaunched'), SS.escapeHtml(SS.formatDate(scheme.launched_on))));
    if (scheme.deadline) rows.push(fact(SS.t('detailDeadline'), SS.escapeHtml(scheme.deadline)));

    let note = '';
    if (scheme.verification_status === 'verified') {
      note = `<div class="verification-note ok"><strong><i class="bi bi-patch-check-fill me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('verified'))}</strong><br>${SS.escapeHtml(scheme.verification_notes || SS.t('detailVerifiedOn') + ' ' + SS.formatDate(scheme.last_verified_at))}</div>`;
    } else if (scheme.verification_status === 'partially_verified') {
      note = `<div class="verification-note"><strong><i class="bi bi-exclamation-diamond-fill me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('partiallyVerified'))}</strong><br><span class="badge-soft badge-partial mb-2"><i class="bi bi-info-circle" aria-hidden="true"></i>${SS.escapeHtml(SS.t('detailNotVerified'))}</span><br>${SS.escapeHtml(SS.t('detailPartiallyVerified'))}${has(scheme.verification_notes) ? `<br>${SS.escapeHtml(scheme.verification_notes)}` : ''}</div>`;
    } else if (scheme.verification_status === 'stale') {
      note = `<div class="verification-note"><strong><i class="bi bi-clock-history me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('stale'))}</strong><br>${SS.escapeHtml(SS.t('detailStale'))}</div>`;
    } else {
      note = `<div class="verification-note"><strong><i class="bi bi-question-circle-fill me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('unverified'))}</strong><br>${SS.escapeHtml(SS.t('detailUnverified'))}</div>`;
    }

    container.innerHTML = `
      ${has(scheme.status_notes) ? `<div class="mb-3"><h3 class="mt-0">${SS.escapeHtml(SS.t('detailStatusNotes'))}</h3><p>${SS.escapeHtml(scheme.status_notes)}</p></div>` : ''}
      <dl class="detail-facts">${rows.join('')}</dl>
      ${note}`;
  }

  function renderSide(scheme) {
    if ($('sideBenefit')) {
      $('sideBenefit').textContent = scheme.benefits_summary || SS.t('notProvided');
    }
    if ($('sideEligibility')) {
      $('sideEligibility').textContent = scheme.eligibility_summary || SS.t('notProvided');
    }
    const facts = $('sideFacts');
    if (facts) {
      const rows = [
        fact(SS.t('detailDepartment'), textOr(localisedDepartment(scheme))),
        fact(SS.t('detailCategory'), textOr(scheme.category_name)),
        fact(SS.t('detailScope'), scheme.scope === 'central' ? SS.t('central') : SS.t('state')),
        fact(SS.t('detailState'), scheme.scope === 'state' ? SS.escapeHtml(SS.titleCase(scheme.state)) : 'All India'),
        fact(SS.t('detailStatus'), statusLabel(scheme.scheme_status)),
        fact(SS.t('detailLastVerified'), SS.escapeHtml(SS.formatDate(scheme.last_verified_at))),
        fact(SS.t('detailNextReview'), SS.escapeHtml(SS.formatDate(scheme.next_review_at)))
      ];
      if (Array.isArray(scheme.beneficiary_types) && scheme.beneficiary_types.length) {
        rows.push(fact(SS.t('detailBeneficiaries'), SS.escapeHtml(scheme.beneficiary_types.join(', '))));
      }
      facts.innerHTML = rows.join('');
    }
    const links = $('sideLinks');
    if (links) {
      const items = [];
      if (/^https?:\/\//i.test(scheme.application_url || '')) {
        items.push(`<a class="btn btn-ss-primary btn-sm" href="${SS.escapeHtml(scheme.application_url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('detailApplication'))}</a>`);
      }
      if (/^https?:\/\//i.test(scheme.source_url || '')) {
        items.push(`<a class="btn btn-ss-outline btn-sm" href="${SS.escapeHtml(scheme.source_url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-patch-check me-1" aria-hidden="true"></i>${SS.escapeHtml(SS.t('detailSource'))}</a>`);
      }
      links.innerHTML = items.length ? items.join('') : `<p class="muted mb-0">${notVerified()}</p>`;
    }
    const verification = $('sideVerification');
    if (verification) {
      const history = Array.isArray(data.history) ? data.history.slice(0, 4) : [];
      verification.innerHTML = `
        <p class="mb-2">${SS.escapeHtml(scheme.verification_notes || SS.t('notProvided'))}</p>
        ${history.length ? `<div class="small text-muted">${history.map((item) => `${SS.escapeHtml(SS.formatDate(item.created_at))} · ${SS.escapeHtml(item.action)}`).join('<br>')}</div>` : ''}`;
    }
  }

  function renderFaqs(scheme) {
    const section = $('sectionFaqs');
    const container = $('detailFaqsBody');
    if (!section || !container) return;
    const faqs = Array.isArray(scheme.faqs) ? scheme.faqs.filter((item) => item && item.q && item.a) : [];
    if (!faqs.length) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    container.innerHTML = faqs.map((item, index) => `
      <div class="faq-item">
        <button class="faq-q" type="button" aria-expanded="false" aria-controls="faqAnswer${index}" data-faq>
          <span>${SS.escapeHtml(item.q)}</span><i class="bi bi-chevron-down" aria-hidden="true"></i>
        </button>
        <div class="faq-a" id="faqAnswer${index}">${SS.escapeHtml(item.a)}</div>
      </div>`).join('');
  }

  function renderRelated(related) {
    const section = $('sectionRelated');
    const container = $('detailRelatedBody');
    if (!section || !container) return;
    if (!related || !related.length) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    SS.renderSchemeCards(container, related, { showSave: false, descriptionLength: 110 });
  }

  function renderAll() {
    if (!data) return;
    const scheme = data.scheme;
    renderHero(scheme);
    renderEligibility(scheme);
    renderBenefits(scheme);
    renderDocuments(scheme);
    renderApply(scheme);
    renderStatus(scheme);
    renderSide(scheme);
    renderFaqs(scheme);
    renderRelated(data.related || []);
    const loading = $('detailLoading');
    if (loading) loading.hidden = true;
    const layout = $('detailLayout');
    if (layout) layout.hidden = false;
    const error = $('detailError');
    if (error) error.hidden = true;
  }

  function showError(message) {
    const loading = $('detailLoading');
    if (loading) loading.hidden = true;
    const layout = $('detailLayout');
    if (layout) layout.hidden = true;
    const error = $('detailError');
    if (!error) return;
    error.hidden = false;
    error.innerHTML = SS.errorState(SS.t('pageNotFound'), message || SS.t('pageNotFoundText'), `<a class="btn btn-ss-primary" href="/results?browse=all">${SS.escapeHtml(SS.t('browseAll'))}</a>`);
  }

  async function load() {
    if (!slug) return showError(SS.t('pageNotFoundText'));
    try {
      data = await SS.api(`/schemes/${encodeURIComponent(slug)}`);
      await SS.loadSession();
      await SS.loadSavedIds();
      renderAll();
    } catch (error) {
      showError(error.status === 404 ? SS.t('pageNotFoundText') : (error.message || SS.t('serverErrorText')));
    }
  }

  function bindEvents() {
    document.addEventListener('click', (event) => {
      const faq = event.target.closest('[data-faq]');
      if (faq) {
        const expanded = faq.getAttribute('aria-expanded') === 'true';
        faq.setAttribute('aria-expanded', String(!expanded));
        const answer = document.getElementById(faq.getAttribute('aria-controls'));
        if (answer) answer.classList.toggle('open', !expanded);
        return;
      }
      if (event.target.closest('#detailPrintBtn')) {
        event.preventDefault();
        window.print();
        return;
      }
      if (event.target.closest('#detailShareBtn')) {
        event.preventDefault();
        SS.shareUrl(window.location.href, data?.scheme ? localisedName(data.scheme) : document.title);
      }
    });

    window.addEventListener('ss:language', () => {
      if (data) renderAll();
    });
  }

  SS.ready(() => {
    bindEvents();
    load();
  });
})();
