/* Administrator dashboard: catalogue CRUD, verification and audit. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const today = () => new Date().toISOString().slice(0, 10);

  const state = {
    admin: null,
    categories: [],
    view: 'overview',
    schemes: {
      page: 1,
      search: '',
      scope: '',
      status: '',
      verification: '',
      active: '',
      category: ''
    },
    currentScheme: null,
    lastSchemes: null
  };

  function value(id) {
    const element = $(id);
    return element ? String(element.value || '').trim() : '';
  }

  function checked(id) {
    const element = $(id);
    return Boolean(element && element.checked);
  }

  function setValue(id, next) {
    const element = $(id);
    if (!element) return;
    element.value = next == null ? '' : String(next);
  }

  function setChecked(id, next) {
    const element = $(id);
    if (element) element.checked = Boolean(next);
  }

  function csv(value) {
    return String(value || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function lines(value) {
    return String(value || '')
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function numberOrNull(value) {
    if (value === '' || value == null) return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function dateOrNull(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
  }

  function truncate(value, length = 90) {
    const text = String(value == null ? '' : value);
    return text.length > length ? `${text.slice(0, length - 1)}…` : text;
  }

  function showAlert(id, message, type) {
    const alert = $(id);
    if (!alert) return;
    alert.className = `alert alert-${type || 'danger'}`;
    alert.textContent = message;
    alert.classList.remove('d-none');
  }

  function hideAlert(id) {
    const alert = $(id);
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
      button.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${SS.escapeHtml(label || 'Working…')}`;
    } else {
      button.disabled = false;
      if (button.dataset.original) button.innerHTML = button.dataset.original;
    }
  }

  function formatDateTime(value) {
    return SS.formatDate(value, {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  function parseJson(value, fallback) {
    if (value == null) return fallback;
    if (typeof value === 'object') return value;
    try { return JSON.parse(value); } catch (_) { return fallback; }
  }

  function categoryOptions(selected) {
    return state.categories.map((category) => `
      <option value="${Number(category.id)}" ${Number(category.id) === Number(selected) ? 'selected' : ''}>${SS.escapeHtml(category.name)}</option>`).join('');
  }

  function populateEnums() {
    const categoryFilter = $('adminCategoryFilter');
    if (categoryFilter) {
      const current = categoryFilter.value;
      categoryFilter.innerHTML = `<option value="">All categories</option>` + state.categories.map((category) =>
        `<option value="${Number(category.id)}">${SS.escapeHtml(category.name)}</option>`).join('');
      categoryFilter.value = current;
    }

    const schemeCategory = $('schemeCategory');
    if (schemeCategory) schemeCategory.innerHTML = categoryOptions(schemeCategory.value);

    const stateSelect = $('schemeState');
    if (stateSelect) {
      const current = stateSelect.value || 'all';
      stateSelect.innerHTML = `<option value="all">All India</option>` + SS.stateNames.map((name) =>
        `<option value="${SS.escapeHtml(name.toLowerCase())}">${SS.escapeHtml(name)}</option>`).join('');
      stateSelect.value = current;
    }

    const occupation = $('schemeOccupation');
    if (occupation) {
      occupation.innerHTML = `<option value="all">All occupations</option>` + SS.selectOptions(SS.occupationLabels, occupation.value, false);
    }

    const education = $('schemeEducation');
    if (education) {
      education.innerHTML = `<option value="all">All education levels</option>` + SS.selectOptions(SS.educationLabels, education.value, false);
    }

    const caste = $('schemeCaste');
    if (caste) {
      caste.innerHTML = `<option value="all">All social categories</option>
        <option value="sc_st_or_woman">SC / ST / Women</option>
        <option value="sc_st_obc">SC / ST / OBC</option>` + SS.selectOptions(SS.casteLabels, caste.value, false);
    }
  }

  function showView(view) {
    const names = ['overview', 'schemes', 'queue', 'pending', 'users', 'audit'];
    const target = names.includes(view) ? view : 'overview';
    state.view = target;
    document.querySelectorAll('[data-view-panel]').forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.viewPanel === target);
    });
    document.querySelectorAll('[data-admin-view]').forEach((button) => {
      button.classList.toggle('active', button.dataset.adminView === target);
    });
    const titles = {
      overview: 'Overview',
      schemes: 'Scheme catalogue',
      queue: 'Verification queue',
      pending: 'Pending updates',
      users: 'Citizen accounts',
      audit: 'Audit history'
    };
    if ($('adminViewTitle')) $('adminViewTitle').textContent = titles[target];
    try { history.replaceState({}, '', `${window.location.pathname}#${target}`); } catch (_) { /* ignore */ }

    if (target === 'overview') loadOverview();
    if (target === 'schemes') loadSchemes();
    if (target === 'queue') loadQueue();
    if (target === 'pending') loadPending();
    if (target === 'users') loadUsers();
    if (target === 'audit') loadAudit();
  }

  async function loadOverview() {
    try {
      const data = await SS.api('/admin/stats');
      const stats = data.stats;
      const set = (id, next) => { if ($(id)) $(id).textContent = next; };
      set('statTotalSchemes', SS.formatNumber(stats.totalSchemes));
      set('statActiveSchemes', `${SS.formatNumber(stats.activeSchemes)} published`);
      set('statVerified', SS.formatNumber(stats.verified));
      set('statPartial', `${SS.formatNumber(stats.partiallyVerified)} partially verified`);
      set('statReviewDue', SS.formatNumber(stats.reviewDue));
      set('statStale', `${SS.formatNumber(stats.stale)} marked stale`);
      set('statUsers', SS.formatNumber(stats.totalUsers));
      set('statSaves', `${SS.formatNumber(stats.totalSaves)} saved schemes`);
      set('statCentral', SS.formatNumber(stats.centralSchemes));
      set('statState', SS.formatNumber(stats.stateSchemes));
      set('statPending', SS.formatNumber(stats.pendingUpdates));
      set('statUnverified', SS.formatNumber(stats.unverified));

      const queueBadge = $('queueBadge');
      if (queueBadge) {
        queueBadge.hidden = stats.reviewDue === 0;
        queueBadge.textContent = String(stats.reviewDue);
      }
      const pendingBadge = $('pendingBadge');
      if (pendingBadge) {
        pendingBadge.hidden = stats.pendingUpdates === 0;
        pendingBadge.textContent = String(stats.pendingUpdates);
      }

      const categoryBody = $('categoryStats');
      if (categoryBody) {
        categoryBody.innerHTML = (stats.categoryStats || []).map((category) => `
          <tr><td>${SS.escapeHtml(category.name)}</td><td class="text-end">${SS.formatNumber(category.scheme_count)}</td></tr>`).join('')
          || `<tr><td colspan="2" class="admin-empty">No categories yet.</td></tr>`;
      }

      const recent = $('recentHistory');
      if (recent) {
        const rows = stats.recentHistory || [];
        recent.innerHTML = rows.length ? rows.map((row) => `
          <div class="admin-history-item">
            <div class="meta">${SS.escapeHtml(formatDateTime(row.created_at))} · ${SS.escapeHtml(row.admin_name || 'System')}</div>
            <div class="fields"><strong>${SS.escapeHtml(row.action)}</strong> · ${SS.escapeHtml(row.scheme_name || 'Scheme deleted')}${row.changed_fields ? ` · ${SS.escapeHtml(truncate(parseJson(row.changed_fields, []).join(', '), 90))}` : ''}</div>
          </div>`).join('') : '<p class="admin-empty">No changes recorded yet.</p>';
      }
    } catch (error) {
      if (error.status === 401) return window.location.href = '/admin';
      SS.showToast(error.message || 'Could not load dashboard statistics.', 'error');
    }
  }

  function renderSchemeRows(schemes) {
    const body = $('schemesTable');
    if (!body) return;
    if (!schemes.length) {
      body.innerHTML = '<tr><td colspan="8" class="admin-empty">No schemes match these filters.</td></tr>';
      return;
    }
    const due = today();
    body.innerHTML = schemes.map((scheme) => {
      const reviewDue = scheme.next_review_at && String(scheme.next_review_at).slice(0, 10) <= due;
      return `
        <tr>
          <td>
            <div class="scheme-title"><a href="/scheme/${encodeURIComponent(scheme.slug)}" target="_blank" rel="noopener">${SS.escapeHtml(scheme.name)}</a></div>
            <div class="text-muted small">${SS.escapeHtml(scheme.category_name || '')} · ${SS.escapeHtml(scheme.slug)}</div>
          </td>
          <td>${SS.scopeBadge(scheme.scope)}</td>
          <td>${SS.statusBadge(scheme.scheme_status)}</td>
          <td>${SS.verificationBadge(scheme.verification_status)}</td>
          <td class="small">${SS.escapeHtml(SS.formatDate(scheme.last_verified_at))}</td>
          <td class="small ${reviewDue ? 'text-danger fw-semibold' : ''}">${SS.escapeHtml(SS.formatDate(scheme.next_review_at))}</td>
          <td>${scheme.is_active ? '<span class="badge-soft badge-active">Published</span>' : '<span class="badge-soft badge-unverified">Unpublished</span>'}</td>
          <td>
            <div class="actions">
              <button class="btn btn-ss-outline" type="button" data-edit-scheme="${Number(scheme.id)}"><i class="bi bi-pencil" aria-hidden="true"></i> Edit</button>
              <button class="btn btn-ss-outline" type="button" data-verify-scheme="${Number(scheme.id)}"><i class="bi bi-patch-check" aria-hidden="true"></i> Verify</button>
              <button class="btn btn-ss-outline" type="button" data-history-scheme="${Number(scheme.id)}"><i class="bi bi-clock-history" aria-hidden="true"></i> History</button>
              <button class="btn btn-ss-outline" type="button" data-toggle-scheme="${Number(scheme.id)}" data-toggle-active="${scheme.is_active ? '1' : '0'}"><i class="bi ${scheme.is_active ? 'bi-eye-slash' : 'bi-eye'}" aria-hidden="true"></i> ${scheme.is_active ? 'Unpublish' : 'Publish'}</button>
              ${state.admin && state.admin.role === 'super_admin' ? `<button class="btn btn-ss-danger" type="button" data-delete-scheme="${Number(scheme.id)}"><i class="bi bi-trash" aria-hidden="true"></i></button>` : ''}
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function renderSchemePagination(pagination) {
    const container = $('schemesPagination');
    const info = $('schemesPageInfo');
    const count = $('schemesCount');
    if (count) count.textContent = `${SS.formatNumber(pagination.total)} record(s)`;
    if (info) info.textContent = `Page ${pagination.page} of ${pagination.pages}`;
    if (!container) return;
    if (pagination.pages <= 1) { container.innerHTML = ''; return; }
    container.innerHTML = `
      <button class="btn btn-ss-outline btn-sm" type="button" data-admin-page="${pagination.page - 1}" ${pagination.page <= 1 ? 'disabled' : ''}>Previous</button>
      <button class="btn btn-ss-outline btn-sm" type="button" data-admin-page="${pagination.page + 1}" ${pagination.page >= pagination.pages ? 'disabled' : ''}>Next</button>`;
  }

  async function loadSchemes() {
    const params = new URLSearchParams();
    params.set('page', String(state.schemes.page));
    params.set('limit', '25');
    if (state.schemes.search) params.set('search', state.schemes.search);
    if (state.schemes.scope) params.set('scope', state.schemes.scope);
    if (state.schemes.status) params.set('status', state.schemes.status);
    if (state.schemes.verification) params.set('verification', state.schemes.verification);
    if (state.schemes.active !== '') params.set('active', state.schemes.active);
    if (state.schemes.category) params.set('category', state.schemes.category);

    const body = $('schemesTable');
    if (body) body.innerHTML = '<tr><td colspan="8" class="admin-empty">Loading…</td></tr>';
    try {
      const data = await SS.api(`/admin/schemes?${params.toString()}`);
      state.lastSchemes = data;
      renderSchemeRows(data.schemes || []);
      renderSchemePagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (error) {
      if (error.status === 401) return window.location.href = '/admin';
      if (body) body.innerHTML = `<tr><td colspan="8" class="admin-empty text-danger">${SS.escapeHtml(error.message || 'Could not load schemes.')}</td></tr>`;
    }
  }

  async function loadQueue() {
    const body = $('queueTable');
    if (body) body.innerHTML = '<tr><td colspan="6" class="admin-empty">Loading…</td></tr>';
    try {
      const data = await SS.api('/admin/verification-queue');
      if (!body) return;
      if (!data.queue || !data.queue.length) {
        body.innerHTML = '<tr><td colspan="6" class="admin-empty">Nothing is due for review.</td></tr>';
        return;
      }
      body.innerHTML = data.queue.map((scheme) => `
        <tr>
          <td><div class="scheme-title"><a href="/scheme/${encodeURIComponent(scheme.slug)}" target="_blank" rel="noopener">${SS.escapeHtml(scheme.name)}</a></div><div class="text-muted small">${SS.escapeHtml(scheme.category_name || '')}</div></td>
          <td>${SS.scopeBadge(scheme.scope)}</td>
          <td>${SS.verificationBadge(scheme.verification_status)}</td>
          <td class="small">${SS.escapeHtml(SS.formatDate(scheme.last_verified_at))}</td>
          <td class="small">${SS.escapeHtml(SS.formatDate(scheme.next_review_at))}</td>
          <td><div class="actions">
            <button class="btn btn-ss-outline" type="button" data-verify-scheme="${Number(scheme.id)}"><i class="bi bi-patch-check" aria-hidden="true"></i> Verify</button>
            <button class="btn btn-ss-outline" type="button" data-history-scheme="${Number(scheme.id)}"><i class="bi bi-clock-history" aria-hidden="true"></i> History</button>
          </div></td>
        </tr>`).join('');
    } catch (error) {
      if (error.status === 401) return window.location.href = '/admin';
      if (body) body.innerHTML = `<tr><td colspan="6" class="admin-empty text-danger">${SS.escapeHtml(error.message || 'Could not load the queue.')}</td></tr>`;
    }
  }

  async function loadPending() {
    const body = $('pendingTable');
    if (body) body.innerHTML = '<tr><td colspan="6" class="admin-empty">Loading…</td></tr>';
    try {
      const data = await SS.api('/admin/pending-updates');
      if (!body) return;
      if (!data.updates || !data.updates.length) {
        body.innerHTML = '<tr><td colspan="6" class="admin-empty">No pending source-change reviews.</td></tr>';
        return;
      }
      body.innerHTML = data.updates.map((update) => `
        <tr>
          <td><div class="scheme-title">${SS.escapeHtml(update.scheme_name || 'Unknown scheme')}</div><div class="text-muted small">${SS.escapeHtml(update.scheme_slug || '')}</div></td>
          <td>${SS.escapeHtml(update.change_type || '')}</td>
          <td class="small">${SS.escapeHtml(truncate(update.old_data || '', 80))}</td>
          <td class="small">${SS.escapeHtml(truncate(update.new_data || '', 80))}</td>
          <td class="small">${SS.escapeHtml(formatDateTime(update.created_at))}</td>
          <td><div class="actions">
            <button class="btn btn-ss-primary" type="button" data-pending-action="approve" data-pending-id="${Number(update.id)}">Approve</button>
            <button class="btn btn-ss-outline" type="button" data-pending-action="reject" data-pending-id="${Number(update.id)}">Reject</button>
          </div></td>
        </tr>`).join('');
    } catch (error) {
      if (error.status === 401) return window.location.href = '/admin';
      if (body) body.innerHTML = `<tr><td colspan="6" class="admin-empty text-danger">${SS.escapeHtml(error.message || 'Could not load pending updates.')}</td></tr>`;
    }
  }

  async function loadUsers() {
    const body = $('usersTable');
    if (body) body.innerHTML = '<tr><td colspan="7" class="admin-empty">Loading…</td></tr>';
    try {
      const data = await SS.api('/admin/users');
      if (!body) return;
      if (!data.users || !data.users.length) {
        body.innerHTML = '<tr><td colspan="7" class="admin-empty">No citizen accounts yet.</td></tr>';
        return;
      }
      body.innerHTML = data.users.map((user) => `
        <tr>
          <td>${SS.escapeHtml(user.name || '')}</td>
          <td class="small">${SS.escapeHtml(user.email || '')}</td>
          <td>${user.age == null ? '—' : SS.escapeHtml(String(user.age))}</td>
          <td>${user.gender ? SS.escapeHtml(SS.t(user.gender)) : '—'}</td>
          <td>${SS.escapeHtml(user.district || '—')}</td>
          <td>${SS.escapeHtml(SS.titleCase(user.state || ''))}</td>
          <td class="small">${SS.escapeHtml(SS.formatDate(user.created_at))}</td>
        </tr>`).join('');
    } catch (error) {
      if (error.status === 401) return window.location.href = '/admin';
      if (body) body.innerHTML = `<tr><td colspan="7" class="admin-empty text-danger">${SS.escapeHtml(error.message || 'Could not load users.')}</td></tr>`;
    }
  }

  async function loadAudit() {
    const body = $('auditTable');
    if (body) body.innerHTML = '<tr><td colspan="6" class="admin-empty">Loading…</td></tr>';
    try {
      const data = await SS.api('/admin/audit?limit=100');
      if (!body) return;
      if (!data.history || !data.history.length) {
        body.innerHTML = '<tr><td colspan="6" class="admin-empty">No audit records yet.</td></tr>';
        return;
      }
      body.innerHTML = data.history.map((row) => {
        const changed = parseJson(row.changed_fields, []);
        const previous = parseJson(row.previous_values, {});
        const next = parseJson(row.new_values, {});
        return `
          <tr>
            <td class="small">${SS.escapeHtml(formatDateTime(row.created_at))}</td>
            <td class="small">${SS.escapeHtml(row.admin_name || 'System')}<br><span class="text-muted">${SS.escapeHtml(row.admin_email || '')}</span></td>
            <td><span class="badge-soft badge-neutral">${SS.escapeHtml(row.action)}</span></td>
            <td class="small">${SS.escapeHtml(row.scheme_name || '—')}</td>
            <td class="small">${Array.isArray(changed) && changed.length ? changed.map((field) => `<code>${SS.escapeHtml(field)}</code>`).join(' ') : '—'}
              ${Array.isArray(changed) && changed.length ? `<details class="mt-1"><summary>Old / new values</summary><pre class="small mb-0 mt-1">${SS.escapeHtml(JSON.stringify({ previous, next }, null, 2))}</pre></details>` : ''}
            </td>
            <td class="small">${SS.escapeHtml(row.note || '—')}</td>
          </tr>`;
      }).join('');
    } catch (error) {
      if (error.status === 401) return window.location.href = '/admin';
      if (body) body.innerHTML = `<tr><td colspan="6" class="admin-empty text-danger">${SS.escapeHtml(error.message || 'Could not load audit history.')}</td></tr>`;
    }
  }

  function formatBytes(bytes) {
    const value = Number(bytes || 0);
    if (value < 1024) return `${value} B`;
    if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
    return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  }

  function renderDocuments(documents) {
    const container = $('schemeDocumentsList');
    if (!container) return;
    if (!documents || !documents.length) {
      container.innerHTML = '<p class="admin-empty">No documents uploaded.</p>';
      return;
    }
    const canDelete = state.admin && ['super_admin', 'admin'].includes(state.admin.role);
    container.innerHTML = `<div class="table-responsive"><table class="table admin-table align-middle mb-0">
      <thead><tr><th scope="col">Document</th><th scope="col">Size</th><th scope="col">Uploaded</th><th scope="col">SHA-256</th><th scope="col">Actions</th></tr></thead>
      <tbody>${documents.map((document) => `
        <tr>
          <td><div class="scheme-title">${SS.escapeHtml(document.original_name)}</div><div class="text-muted small">${SS.escapeHtml(document.mime_type)}</div></td>
          <td class="small">${SS.escapeHtml(formatBytes(document.file_size))}</td>
          <td class="small">${SS.escapeHtml(SS.formatDate(document.created_at))}<div class="text-muted small">${SS.escapeHtml(document.uploaded_by_name || 'Administrator')}</div></td>
          <td class="small"><code>${SS.escapeHtml(String(document.sha256 || '').slice(0, 16))}…</code></td>
          <td><div class="actions">
            <a class="btn btn-ss-outline" href="/api/admin/documents/${Number(document.id)}/download"><i class="bi bi-download" aria-hidden="true"></i> Download</a>
            ${canDelete ? `<button class="btn btn-ss-danger" type="button" data-delete-document="${Number(document.id)}"><i class="bi bi-trash" aria-hidden="true"></i></button>` : ''}
          </div></td>
        </tr>`).join('')}</tbody></table></div>`;
  }

  async function refreshDocuments(id) {
    if (!id) return;
    try {
      const data = await SS.api(`/admin/schemes/${id}/documents`);
      renderDocuments(data.documents || []);
    } catch (error) {
      const container = $('schemeDocumentsList');
      if (container) container.innerHTML = `<p class="admin-empty text-danger">${SS.escapeHtml(error.message || 'Could not load documents.')}</p>`;
    }
  }

  async function uploadDocument() {
    const id = value('schemeId');
    const input = $('schemeDocumentFile');
    if (!id) return;
    if (!input || !input.files || !input.files.length) {
      showAlert('documentAlert', 'Choose a PDF, PNG, JPEG or WebP file first.', 'danger');
      return;
    }
    const button = $('schemeDocumentUpload');
    const formData = new FormData();
    formData.append('document', input.files[0]);
    setBusy(button, true, 'Uploading…');
    hideAlert('documentAlert');
    try {
      const response = await fetch(`/api/admin/schemes/${id}/documents`, {
        method: 'POST', body: formData, credentials: 'same-origin', headers: { Accept: 'application/json' }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Upload failed (${response.status}).`);
      input.value = '';
      showAlert('documentAlert', data.message || 'Document uploaded.', 'success');
      await refreshDocuments(id);
      SS.showToast('Document uploaded.', 'success');
    } catch (error) {
      showAlert('documentAlert', error.message || 'Could not upload the document.', 'danger');
    } finally {
      setBusy(button, false);
    }
  }

  async function deleteDocument(id) {
    if (!window.confirm('Delete this verification document? This is recorded in the audit trail.')) return;
    try {
      const response = await fetch(`/api/admin/documents/${id}`, {
        method: 'DELETE', credentials: 'same-origin', headers: { Accept: 'application/json' }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Delete failed (${response.status}).`);
      SS.showToast('Document deleted.', 'success');
      await refreshDocuments(value('schemeId'));
    } catch (error) {
      SS.showToast(error.message || 'Could not delete the document.', 'error');
    }
  }

  function resetSchemeForm() {
    const form = $('schemeForm');
    if (form) form.reset();
    setValue('schemeId', '');
    setValue('schemeScope', 'central');
    setValue('schemeState', 'all');
    setValue('schemeGender', 'all');
    setValue('schemeArea', 'all');
    setValue('schemeStatus', 'active');
    setValue('schemeVerification', 'unverified');
    setValue('schemeSourceType', 'official_portal');
    setValue('schemeMinAge', '0');
    setValue('schemeMaxAge', '120');
    setValue('schemeBenefitFrequency', 'As notified');
    setValue('schemeBenefitDuration', 'As per scheme guidelines');
    setValue('schemeDataVersion', '1');
    setChecked('schemeActive', true);
    setChecked('schemeFeatured', false);
    setChecked('schemeDisability', false);
    if (state.categories.length && $('schemeCategory')) $('schemeCategory').value = String(state.categories[0].id);
    if ($('schemeDocumentsSection')) $('schemeDocumentsSection').hidden = true;
    if ($('schemeDocumentsList')) $('schemeDocumentsList').innerHTML = '<p class="admin-empty">No documents uploaded.</p>';
    if ($('schemeDocumentFile')) $('schemeDocumentFile').value = '';
    hideAlert('schemeFormAlert');
    hideAlert('documentAlert');
  }

  function fillSchemeForm(scheme) {
    setValue('schemeId', scheme.id);
    setValue('schemeName', scheme.name);
    setValue('schemeSlug', scheme.slug);
    setValue('schemeShortName', scheme.short_name);
    setValue('schemeNameHi', scheme.name_hi);
    setValue('schemeNameBn', scheme.name_bn);
    setValue('schemeDescription', scheme.description);
    setValue('schemeDescriptionHi', scheme.description_hi);
    setValue('schemeDescriptionBn', scheme.description_bn);
    setValue('schemeDepartment', scheme.department);
    setValue('schemeDepartmentHi', scheme.department_hi);
    setValue('schemeDepartmentBn', scheme.department_bn);
    setValue('schemeCategory', scheme.category_id);
    setValue('schemeScope', scheme.scope);
    setValue('schemeState', scheme.state || 'all');
    setValue('schemeBeneficiaryTypes', (scheme.beneficiary_types || []).join(', '));
    setValue('schemeTags', (scheme.tags || []).join(', '));
    setValue('schemeEligibilitySummary', scheme.eligibility_summary);
    setValue('schemeEligibilityDetails', scheme.eligibility_details);
    setValue('schemeMinAge', scheme.min_age);
    setValue('schemeMaxAge', scheme.max_age);
    setValue('schemeGender', scheme.gender || 'all');
    setValue('schemeMaxIncome', scheme.max_income);
    setValue('schemeOccupation', scheme.occupation || 'all');
    setValue('schemeEducation', scheme.education_level || 'all');
    setValue('schemeCaste', scheme.caste_category || 'all');
    setValue('schemeArea', scheme.area || 'all');
    setValue('schemeBeneficiaryStatus', (scheme.beneficiary_status || []).join(', '));
    setChecked('schemeDisability', scheme.disability_required);
    setValue('schemeRulesExtra', ((scheme.eligibility_rules || {}).extra || []).join('\n'));
    setValue('schemeRulesExclude', ((scheme.eligibility_rules || {}).excludeStates || []).join(', '));
    setValue('schemeBenefitsSummary', scheme.benefits_summary);
    setValue('schemeBenefitDetails', scheme.benefit_details);
    setValue('schemeBenefitFrequency', scheme.benefit_frequency);
    setValue('schemeBenefitDuration', scheme.benefit_duration);
    setValue('schemeDeadline', scheme.deadline);
    setValue('schemeDocuments', (scheme.documents_required || []).join(', '));
    setValue('schemeApplicationMode', scheme.application_mode);
    setValue('schemeApplicationUrl', scheme.application_url);
    setValue('schemeSourceUrl', scheme.source_url);
    setValue('schemeSourceType', scheme.source_type);
    setValue('schemeApplicationProcess', scheme.application_process);
    setValue('schemeOnlineProcess', scheme.online_process);
    setValue('schemeOfflineProcess', scheme.offline_process);
    setValue('schemeSelectionProcess', scheme.selection_process);
    setValue('schemeStatus', scheme.scheme_status);
    setValue('schemeVerification', scheme.verification_status);
    setValue('schemeStatusNotes', scheme.status_notes);
    setValue('schemeVerificationNotes', scheme.verification_notes);
    setValue('schemeLaunchedOn', scheme.launched_on ? String(scheme.launched_on).slice(0, 10) : '');
    setValue('schemeNextReview', scheme.next_review_at ? String(scheme.next_review_at).slice(0, 10) : '');
    setValue('schemeDataVersion', scheme.data_version || 1);
    setChecked('schemeFeatured', scheme.is_featured);
    setChecked('schemeActive', scheme.is_active);
    setValue('schemeChangeNote', '');
    setValue('schemeFaqs', (scheme.faqs || []).map((faq) => `${faq.q} | ${faq.a}`).join('\n'));
    hideAlert('schemeFormAlert');
  }

  async function openNewScheme() {
    resetSchemeForm();
    if ($('schemeModalTitle')) $('schemeModalTitle').textContent = 'New scheme';
    const modal = bootstrap.Modal.getOrCreateInstance($('schemeModal'));
    modal.show();
  }

  async function openEditScheme(id) {
    try {
      const data = await SS.api(`/admin/schemes/${id}`);
      state.currentScheme = data.scheme;
      fillSchemeForm(data.scheme);
      if ($('schemeModalTitle')) $('schemeModalTitle').textContent = `Edit: ${data.scheme.name}`;
      if ($('schemeDocumentsSection')) $('schemeDocumentsSection').hidden = false;
      renderDocuments(data.documents || []);
      bootstrap.Modal.getOrCreateInstance($('schemeModal')).show();
    } catch (error) {
      SS.showToast(error.message || 'Could not load the scheme.', 'error');
    }
  }

  function collectScheme() {
    const scope = value('schemeScope');
    const faqs = lines(value('schemeFaqs')).map((line) => {
      const index = line.indexOf('|');
      if (index < 1) return null;
      return { q: line.slice(0, index).trim(), a: line.slice(index + 1).trim() };
    }).filter((faq) => faq && faq.q && faq.a);

    return {
      slug: value('schemeSlug') || undefined,
      name: value('schemeName'),
      short_name: value('schemeShortName') || null,
      name_hi: value('schemeNameHi') || null,
      name_bn: value('schemeNameBn') || null,
      description: value('schemeDescription'),
      description_hi: value('schemeDescriptionHi') || null,
      description_bn: value('schemeDescriptionBn') || null,
      department: value('schemeDepartment'),
      department_hi: value('schemeDepartmentHi') || null,
      department_bn: value('schemeDepartmentBn') || null,
      category_id: Number(value('schemeCategory')),
      scope,
      state: scope === 'central' ? 'all' : (value('schemeState') || 'west bengal'),
      beneficiary_types: csv(value('schemeBeneficiaryTypes')),
      tags: csv(value('schemeTags')),
      eligibility_summary: value('schemeEligibilitySummary') || null,
      eligibility_details: value('schemeEligibilityDetails') || null,
      benefits_summary: value('schemeBenefitsSummary') || null,
      benefit_details: value('schemeBenefitDetails') || null,
      min_age: numberOrNull(value('schemeMinAge')) ?? 0,
      max_age: numberOrNull(value('schemeMaxAge')) ?? 120,
      gender: value('schemeGender') || 'all',
      max_income: numberOrNull(value('schemeMaxIncome')),
      occupation: value('schemeOccupation') || 'all',
      education_level: value('schemeEducation') || 'all',
      caste_category: value('schemeCaste') || 'all',
      area: value('schemeArea') || 'all',
      disability_required: checked('schemeDisability'),
      beneficiary_status: csv(value('schemeBeneficiaryStatus')),
      eligibility_rules: {
        extra: lines(value('schemeRulesExtra')),
        excludeStates: csv(value('schemeRulesExclude'))
      },
      documents_required: csv(value('schemeDocuments')),
      application_mode: value('schemeApplicationMode') || null,
      application_process: value('schemeApplicationProcess') || null,
      online_process: value('schemeOnlineProcess') || null,
      offline_process: value('schemeOfflineProcess') || null,
      selection_process: value('schemeSelectionProcess') || null,
      application_url: value('schemeApplicationUrl') || null,
      source_url: value('schemeSourceUrl'),
      source_type: value('schemeSourceType') || 'official_portal',
      deadline: value('schemeDeadline') || null,
      benefit_frequency: value('schemeBenefitFrequency') || 'As notified',
      benefit_duration: value('schemeBenefitDuration') || 'As per scheme guidelines',
      launched_on: dateOrNull(value('schemeLaunchedOn')),
      scheme_status: value('schemeStatus') || 'active',
      status_notes: value('schemeStatusNotes') || null,
      faqs,
      verification_status: value('schemeVerification') || 'unverified',
      verification_notes: value('schemeVerificationNotes') || null,
      next_review_at: dateOrNull(value('schemeNextReview')),
      is_featured: checked('schemeFeatured'),
      is_active: checked('schemeActive'),
      note: value('schemeChangeNote') || null
    };
  }

  async function saveScheme(event) {
    event.preventDefault();
    hideAlert('schemeFormAlert');
    const id = value('schemeId');
    const body = collectScheme();
    if (!body.name || !body.description || !body.department || !body.category_id || !body.source_url) {
      showAlert('schemeFormAlert', 'Name, description, department, category and official source URL are required.');
      return;
    }
    if (body.min_age > body.max_age) {
      showAlert('schemeFormAlert', 'Minimum age cannot exceed maximum age.');
      return;
    }
    const button = $('schemeSaveBtn');
    setBusy(button, true, 'Saving…');
    try {
      if (id) {
        await SS.api(`/admin/schemes/${id}`, { method: 'PUT', body });
        SS.showToast('Scheme updated.', 'success');
      } else {
        await SS.api('/admin/schemes', { method: 'POST', body });
        SS.showToast('Scheme created.', 'success');
      }
      bootstrap.Modal.getOrCreateInstance($('schemeModal')).hide();
      await loadSchemes();
      loadOverview();
    } catch (error) {
      showAlert('schemeFormAlert', error.message || 'Could not save the scheme.');
    } finally {
      setBusy(button, false);
    }
  }

  async function toggleScheme(id, active) {
    const action = active ? 'unpublish' : 'publish';
    if (!window.confirm(`Are you sure you want to ${action} this scheme? The change is recorded in the audit trail.`)) return;
    try {
      if (active) {
        await SS.api(`/admin/schemes/${id}`, { method: 'DELETE', body: { note: 'Unpublished from the admin catalogue.' } });
        SS.showToast('Scheme unpublished.', 'success');
      } else {
        const data = await SS.api(`/admin/schemes/${id}`);
        const scheme = data.scheme;
        const body = {
          ...scheme,
          is_active: true,
          note: 'Republished from the admin catalogue.'
        };
        await SS.api(`/admin/schemes/${id}`, { method: 'PUT', body });
        SS.showToast('Scheme republished.', 'success');
      }
      await loadSchemes();
      loadOverview();
    } catch (error) {
      SS.showToast(error.message || 'Could not update the scheme.', 'error');
    }
  }

  async function hardDelete(id) {
    if (!window.confirm('Permanently delete this scheme? This cannot be undone.')) return;
    if (!window.confirm('Final confirmation: permanently delete the scheme and its verification history?')) return;
    try {
      await SS.api(`/admin/schemes/${id}?hard=1`, { method: 'DELETE' });
      SS.showToast('Scheme permanently deleted.', 'success');
      await loadSchemes();
      loadOverview();
    } catch (error) {
      SS.showToast(error.message || 'Could not delete the scheme.', 'error');
    }
  }

  async function openVerify(id) {
    try {
      const data = await SS.api(`/admin/schemes/${id}`);
      const scheme = data.scheme;
      state.currentScheme = scheme;
      setValue('verifySchemeId', scheme.id);
      if ($('verifySchemeName')) $('verifySchemeName').textContent = scheme.name;
      setValue('verifySourceUrl', scheme.source_url);
      setValue('verifyHttpStatus', '');
      setValue('verifyResult', 'manual');
      setValue('verifyStatus', scheme.verification_status === 'unverified' ? 'partially_verified' : scheme.verification_status);
      setValue('verifyNotes', scheme.verification_notes || '');
      setValue('verifyNextReview', new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
      hideAlert('verifyAlert');
      bootstrap.Modal.getOrCreateInstance($('verifyModal')).show();
    } catch (error) {
      SS.showToast(error.message || 'Could not load the scheme.', 'error');
    }
  }

  async function runSourceCheck() {
    const id = value('verifySchemeId');
    if (!id) return;
    const button = $('runSourceCheck');
    setBusy(button, true, 'Checking source…');
    hideAlert('verifyAlert');
    try {
      const data = await SS.api(`/admin/schemes/${id}/check-source`, {
        method: 'POST',
        body: { source_url: value('verifySourceUrl') }
      });
      setValue('verifyResult', data.result || 'manual');
      setValue('verifyHttpStatus', data.http_status || '');
      setValue('verifyNextReview', data.next_review_at || '');
      setValue('verifyNotes', data.notes || '');
      if (data.result === 'changed') {
        showAlert('verifyAlert', 'Source content changed. Review the official page and record the correct values before marking the record verified.', 'warning');
      } else {
        showAlert('verifyAlert', data.notes || 'Source check completed.', 'success');
      }
    } catch (error) {
      showAlert('verifyAlert', error.message || 'Could not reach the official source. Record the check manually.');
    } finally {
      setBusy(button, false);
    }
  }

  async function saveVerification(event) {
    event.preventDefault();
    const id = value('verifySchemeId');
    if (!id) return;
    const button = $('verifySaveBtn');
    setBusy(button, true, 'Recording…');
    hideAlert('verifyAlert');
    try {
      await SS.api(`/admin/schemes/${id}/verify`, {
        method: 'POST',
        body: {
          result: value('verifyResult') || 'manual',
          verification_status: value('verifyStatus') || 'partially_verified',
          source_url: value('verifySourceUrl'),
          http_status: numberOrNull(value('verifyHttpStatus')),
          next_review_at: value('verifyNextReview') || null,
          notes: value('verifyNotes') || null
        }
      });
      bootstrap.Modal.getOrCreateInstance($('verifyModal')).hide();
      SS.showToast('Verification recorded.', 'success');
      await loadSchemes();
      loadOverview();
    } catch (error) {
      showAlert('verifyAlert', error.message || 'Could not record verification.');
    } finally {
      setBusy(button, false);
    }
  }

  function renderHistoryItem(item) {
    const changed = parseJson(item.changed_fields, []);
    const previous = parseJson(item.previous_values, {});
    const next = parseJson(item.new_values, {});
    const values = Array.isArray(changed) ? changed.map((field) => {
      const oldValue = truncate(JSON.stringify(previous ? previous[field] : null), 80);
      const newValue = truncate(JSON.stringify(next ? next[field] : null), 80);
      return `<div class="mt-1"><code>${SS.escapeHtml(field)}</code>: ${SS.escapeHtml(oldValue)} → ${SS.escapeHtml(newValue)}</div>`;
    }).join('') : '';
    return `
      <div class="admin-history-item">
        <div class="meta">${SS.escapeHtml(formatDateTime(item.created_at))} · ${SS.escapeHtml(item.admin_name || 'System')}</div>
        <div class="fields"><strong>${SS.escapeHtml(item.action)}</strong>${item.note ? ` · ${SS.escapeHtml(item.note)}` : ''}</div>
        ${values}
      </div>`;
  }

  function renderCheckItem(check) {
    return `
      <div class="admin-history-item">
        <div class="meta">${SS.escapeHtml(formatDateTime(check.checked_at))} · ${SS.escapeHtml(check.checked_by_name || 'System')}</div>
        <div class="fields"><strong>${SS.escapeHtml(check.result)}</strong>${check.http_status ? ` · HTTP ${SS.escapeHtml(String(check.http_status))}` : ''}${check.next_review_at ? ` · next review ${SS.escapeHtml(SS.formatDate(check.next_review_at))}` : ''}</div>
        ${check.notes ? `<div class="small text-muted mt-1">${SS.escapeHtml(check.notes)}</div>` : ''}
        ${check.source_url ? `<div class="small"><a href="${SS.escapeHtml(check.source_url)}" target="_blank" rel="noopener noreferrer">${SS.escapeHtml(check.source_url)}</a></div>` : ''}
      </div>`;
  }

  async function openHistory(id) {
    hideAlert('historyAlert');
    if ($('historyList')) $('historyList').innerHTML = '<p class="text-muted">Loading…</p>';
    if ($('checksList')) $('checksList').innerHTML = '<p class="text-muted">Loading…</p>';
    bootstrap.Modal.getOrCreateInstance($('historyModal')).show();
    try {
      const data = await SS.api(`/admin/schemes/${id}`);
      if ($('historyModalTitle')) $('historyModalTitle').textContent = `Change history: ${data.scheme.name}`;
      const history = data.history || [];
      const checks = data.checks || [];
      if ($('historyList')) {
        $('historyList').innerHTML = history.length ? history.map(renderHistoryItem).join('') : '<p class="text-muted">No changes recorded.</p>';
      }
      if ($('checksList')) {
        $('checksList').innerHTML = checks.length ? checks.map(renderCheckItem).join('') : '<p class="text-muted">No source checks recorded.</p>';
      }
    } catch (error) {
      showAlert('historyAlert', error.message || 'Could not load history.');
    }
  }

  async function pendingAction(id, action) {
    try {
      await SS.api(`/admin/pending-updates/${id}/${action}`, { method: 'POST' });
      SS.showToast(`Update ${action === 'approve' ? 'approved' : 'rejected'}.`, 'success');
      await loadPending();
      loadOverview();
    } catch (error) {
      SS.showToast(error.message || 'Could not update the review status.', 'error');
    }
  }

  function bindEvents() {
    document.querySelectorAll('[data-admin-view]').forEach((button) => {
      button.addEventListener('click', () => showView(button.dataset.adminView));
    });

    const logout = document.querySelectorAll('[data-admin-logout]');
    logout.forEach((link) => {
      link.addEventListener('click', async (event) => {
        event.preventDefault();
        try { await SS.api('/admin/logout', { method: 'POST' }); } catch (_) { /* ignore */ }
        window.location.href = '/admin';
      });
    });

    const newButton = $('newSchemeBtn');
    if (newButton) newButton.addEventListener('click', openNewScheme);
    const form = $('schemeForm');
    if (form) form.addEventListener('submit', saveScheme);

    const verifyForm = $('verifyForm');
    if (verifyForm) verifyForm.addEventListener('submit', saveVerification);
    const runCheck = $('runSourceCheck');
    if (runCheck) runCheck.addEventListener('click', runSourceCheck);
    const documentUpload = $('schemeDocumentUpload');
    if (documentUpload) documentUpload.addEventListener('click', uploadDocument);

    const bindFilter = (id, key) => {
      const element = $(id);
      if (!element) return;
      element.addEventListener('change', () => {
        state.schemes[key] = element.value;
        state.schemes.page = 1;
        loadSchemes();
      });
    };
    bindFilter('adminScopeFilter', 'scope');
    bindFilter('adminStatusFilter', 'status');
    bindFilter('adminVerificationFilter', 'verification');
    bindFilter('adminActiveFilter', 'active');
    bindFilter('adminCategoryFilter', 'category');

    const search = $('adminSchemeSearch');
    if (search) {
      let timer = null;
      search.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.schemes.search = search.value.trim();
          state.schemes.page = 1;
          loadSchemes();
        }, 300);
      });
    }

    const refresh = $('adminRefreshSchemes');
    if (refresh) refresh.addEventListener('click', loadSchemes);
    const refreshQueue = $('refreshQueue');
    if (refreshQueue) refreshQueue.addEventListener('click', loadQueue);
    const refreshPending = $('refreshPending');
    if (refreshPending) refreshPending.addEventListener('click', loadPending);
    const refreshUsers = $('refreshUsers');
    if (refreshUsers) refreshUsers.addEventListener('click', loadUsers);
    const refreshAudit = $('refreshAudit');
    if (refreshAudit) refreshAudit.addEventListener('click', loadAudit);

    document.addEventListener('click', (event) => {
      const page = event.target.closest('[data-admin-page]');
      if (page) {
        const next = Number(page.dataset.adminPage);
        if (Number.isInteger(next) && next > 0) {
          state.schemes.page = next;
          loadSchemes();
        }
        return;
      }
      const edit = event.target.closest('[data-edit-scheme]');
      if (edit) { openEditScheme(Number(edit.dataset.editScheme)); return; }
      const verify = event.target.closest('[data-verify-scheme]');
      if (verify) { openVerify(Number(verify.dataset.verifyScheme)); return; }
      const historyButton = event.target.closest('[data-history-scheme]');
      if (historyButton) { openHistory(Number(historyButton.dataset.historyScheme)); return; }
      const toggle = event.target.closest('[data-toggle-scheme]');
      if (toggle) { toggleScheme(Number(toggle.dataset.toggleScheme), toggle.dataset.toggleActive === '1'); return; }
      const remove = event.target.closest('[data-delete-scheme]');
      if (remove) { hardDelete(Number(remove.dataset.deleteScheme)); return; }
      const pending = event.target.closest('[data-pending-action]');
      if (pending) { pendingAction(Number(pending.dataset.pendingId), pending.dataset.pendingAction); return; }
      const documentDelete = event.target.closest('[data-delete-document]');
      if (documentDelete) { deleteDocument(Number(documentDelete.dataset.deleteDocument)); }
    });

    const scopeSelect = $('schemeScope');
    if (scopeSelect) {
      scopeSelect.addEventListener('change', () => {
        if (scopeSelect.value === 'central') setValue('schemeState', 'all');
        else if (value('schemeState') === 'all') setValue('schemeState', 'west bengal');
      });
    }
  }

  async function init() {
    try {
      const data = await SS.api('/admin/me');
      state.admin = data.admin;
    } catch (error) {
      window.location.href = '/admin';
      return;
    }

    if ($('adminUserName')) $('adminUserName').textContent = state.admin.name;
    if ($('adminRoleLabel')) $('adminRoleLabel').textContent = SS.titleCase(state.admin.role);
    if ($('adminSidebarUser')) {
      $('adminSidebarUser').innerHTML = `<strong class="text-white d-block">${SS.escapeHtml(state.admin.name)}</strong><span>${SS.escapeHtml(state.admin.email)}</span>`;
    }

    try {
      const data = await SS.api('/admin/categories');
      state.categories = data.categories || [];
    } catch (_) {
      state.categories = [];
    }
    populateEnums();
    bindEvents();

    const hash = window.location.hash.replace('#', '');
    showView(hash || 'overview');
  }

  SS.ready(init);
})();
