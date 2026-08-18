/* ===========================================================
   a3list.js — A3 List: search / filter / sort / card-table toggle / CRUD
   =========================================================== */
const A3List = (() => {

  let viewMode = 'table'; // 'table' | 'card'
  let filters = { search: '', objective: '', owner: '', status: '' };
  let sortKey = 'id';
  let sortDir = 'asc';

  function owners(a3s) {
    return [...new Set(a3s.map(a => a.lead).filter(Boolean))].sort();
  }

  function applyFiltersSort(a3s) {
    let rows = a3s.slice();
    const q = filters.search.trim().toLowerCase();
    if (q) {
      rows = rows.filter(a =>
        a.id.toLowerCase().includes(q) ||
        (a.initiative || '').toLowerCase().includes(q) ||
        (a.goal || '').toLowerCase().includes(q) ||
        (a.lead || '').toLowerCase().includes(q) ||
        (a.strategicObjective || '').toLowerCase().includes(q)
      );
    }
    if (filters.objective) rows = rows.filter(a => a.strategicObjective === filters.objective);
    if (filters.owner) rows = rows.filter(a => a.lead === filters.owner);
    if (filters.status) rows = rows.filter(a => a.status === filters.status);

    rows.sort((a, b) => {
      let av = (a[sortKey] || '').toString().toLowerCase();
      let bv = (b[sortKey] || '').toString().toLowerCase();
      if (sortKey === 'startDate' || sortKey === 'targetDate') { av = a[sortKey] || ''; bv = b[sortKey] || ''; }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return rows;
  }

  function render() {
    const a3s = Store.getAll();
    const rows = applyFiltersSort(a3s);

    const html = `
      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon">&#128269;</span>
          <input type="text" id="a3Search" placeholder="Search by ID, initiative, goal, owner..." value="${Utils.escapeHtml(filters.search)}" />
        </div>
        <select class="select-field" id="filterObjective">
          <option value="">All Objectives</option>
          ${STRATEGIC_OBJECTIVES.map(o => `<option value="${Utils.escapeHtml(o)}" ${filters.objective === o ? 'selected' : ''}>${Utils.escapeHtml(o)}</option>`).join('')}
        </select>
        <select class="select-field" id="filterOwner">
          <option value="">All Owners</option>
          ${owners(a3s).map(o => `<option value="${Utils.escapeHtml(o)}" ${filters.owner === o ? 'selected' : ''}>${Utils.escapeHtml(o)}</option>`).join('')}
        </select>
        <select class="select-field" id="filterStatus">
          <option value="">All Statuses</option>
          ${Utils.STATUS_LIST.map(s => `<option value="${s}" ${filters.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
        <div class="view-toggle">
          <button data-mode="table" class="${viewMode === 'table' ? 'active' : ''}">&#9776; Table</button>
          <button data-mode="card" class="${viewMode === 'card' ? 'active' : ''}">&#9638; Cards</button>
        </div>
        <button class="btn btn-primary" id="newA3Btn">+ New A3</button>
      </div>

      <div id="a3CountLine" style="font-size:12.5px; color:var(--text-muted); margin-bottom:12px;">
        Showing <b style="color:var(--text-primary); font-family:var(--font-mono);">${rows.length}</b> of ${a3s.length} A3s
      </div>

      <div id="a3ListBody"></div>
    `;

    const content = document.getElementById('content');
    content.innerHTML = html;
    renderBody(rows);
    wireToolbar(a3s);
  }

  function renderBody(rows) {
    const body = document.getElementById('a3ListBody');
    if (!rows.length) {
      body.innerHTML = `<div class="card"><div class="empty-state"><div class="empty-icon">&#128269;</div><h3>No A3s match your filters</h3><p>Try adjusting search, objective, owner, or status filters, or clear them to see all A3s.</p></div></div>`;
      return;
    }
    body.innerHTML = viewMode === 'table' ? tableView(rows) : cardView(rows);

    if (viewMode === 'table') {
      body.querySelectorAll('thead th[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
          const key = th.dataset.sort;
          if (sortKey === key) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
          else { sortKey = key; sortDir = 'asc'; }
          render();
        });
      });
      body.querySelectorAll('tbody tr').forEach(tr => {
        tr.addEventListener('click', (e) => {
          if (e.target.closest('.row-actions')) return;
          location.hash = `#a3/${tr.dataset.id}`;
        });
      });
    } else {
      body.querySelectorAll('.a3-card').forEach(c => {
        c.addEventListener('click', (e) => {
          if (e.target.closest('.item-actions')) return;
          location.hash = `#a3/${c.dataset.id}`;
        });
      });
    }

    body.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); openEditModal(btn.dataset.edit); }));
    body.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); confirmDelete(btn.dataset.delete); }));
  }

  function sortArrow(key) {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? '&#9650;' : '&#9660;';
  }

  function tableView(rows) {
    return `
      <div class="card a3-table-wrap">
        <table class="a3-table">
          <thead>
            <tr>
              <th data-sort="id">ID <span class="sort-arrow">${sortArrow('id')}</span></th>
              <th data-sort="initiative">Initiative <span class="sort-arrow">${sortArrow('initiative')}</span></th>
              <th data-sort="strategicObjective">Objective <span class="sort-arrow">${sortArrow('strategicObjective')}</span></th>
              <th data-sort="lead">Owner <span class="sort-arrow">${sortArrow('lead')}</span></th>
              <th data-sort="status">Status <span class="sort-arrow">${sortArrow('status')}</span></th>
              <th data-sort="targetDate">Target <span class="sort-arrow">${sortArrow('targetDate')}</span></th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(a3 => `
              <tr data-id="${a3.id}">
                <td class="cell-id">${a3.id}</td>
                <td>
                  <div class="cell-title">${Utils.escapeHtml(a3.initiative)}</div>
                  <div class="cell-sub">${Utils.escapeHtml((a3.goal || '').slice(0, 62))}${(a3.goal || '').length > 62 ? '…' : ''}</div>
                </td>
                <td style="max-width:200px;">${Utils.escapeHtml(a3.strategicObjective)}</td>
                <td>${Utils.escapeHtml(a3.lead)}</td>
                <td>${Utils.badge(a3.status)}</td>
                <td>${Utils.formatDate(a3.targetDate)}</td>
                <td>
                  <div class="row-actions">
                    <button class="item-icon-btn" data-edit="${a3.id}" title="Edit">&#9998;</button>
                    <button class="item-icon-btn" data-delete="${a3.id}" title="Delete">&#128465;</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function cardView(rows) {
    return `
      <div class="a3-card-grid">
        ${rows.map(a3 => `
          <div class="a3-card" data-id="${a3.id}">
            <div class="a3-card-top">
              <div>
                <div class="a3-card-obj">${Utils.escapeHtml(a3.strategicObjective)}</div>
                <div class="a3-card-title">${Utils.escapeHtml(a3.initiative)}</div>
              </div>
              ${Utils.badge(a3.status)}
            </div>
            <div class="a3-card-meta">
              <span><b style="color:var(--text-primary)">${a3.id}</b> &middot; ${Utils.escapeHtml(a3.lead)}</span>
              <span>Target: ${Utils.formatDate(a3.targetDate)}</span>
            </div>
            <div class="a3-card-foot">
              <span style="font-size:12px; color:var(--text-muted);">${(a3.goals || []).length} goals &middot; ${(a3.kpis || []).length} KPIs</span>
              <div class="item-actions">
                <button class="item-icon-btn" data-edit="${a3.id}" title="Edit">&#9998;</button>
                <button class="item-icon-btn" data-delete="${a3.id}" title="Delete">&#128465;</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function wireToolbar(a3s) {
    document.getElementById('a3Search').addEventListener('input', Utils.debounce((e) => {
      filters.search = e.target.value;
      const rows = applyFiltersSort(Store.getAll());
      renderBody(rows);
      const countEl = document.getElementById('a3CountLine');
      if (countEl) countEl.innerHTML = `Showing <b style="color:var(--text-primary); font-family:var(--font-mono);">${rows.length}</b> of ${a3s.length} A3s`;
    }, 180));
    document.getElementById('filterObjective').addEventListener('change', (e) => { filters.objective = e.target.value; render(); });
    document.getElementById('filterOwner').addEventListener('change', (e) => { filters.owner = e.target.value; render(); });
    document.getElementById('filterStatus').addEventListener('change', (e) => { filters.status = e.target.value; render(); });
    document.querySelectorAll('.view-toggle button').forEach(btn => {
      btn.addEventListener('click', () => { viewMode = btn.dataset.mode; render(); });
    });
    document.getElementById('newA3Btn').addEventListener('click', () => openEditModal(null));
  }

  // ---- Add / Edit Modal ----
  function openEditModal(id) {
    const a3 = id ? Store.getById(id) : null;
    const isEdit = !!a3;
    const html = `
      <div class="modal-head">
        <h3>${isEdit ? `Edit ${a3.id}` : 'New A3'}</h3>
        <button class="modal-close" data-close-modal aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <form id="a3Form">
          <div class="form-grid">
            <div class="form-field span-2">
              <label for="f_initiative">Initiative *</label>
              <input class="text-field" id="f_initiative" required value="${isEdit ? Utils.escapeHtml(a3.initiative) : ''}" placeholder="e.g. Data Team Automation" />
            </div>
            <div class="form-field">
              <label for="f_objective">Strategic Objective *</label>
              <select class="select-field" id="f_objective" required>
                ${STRATEGIC_OBJECTIVES.map(o => `<option value="${Utils.escapeHtml(o)}" ${isEdit && a3.strategicObjective === o ? 'selected' : ''}>${Utils.escapeHtml(o)}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label for="f_status">Status</label>
              <select class="select-field" id="f_status">${Utils.statusOptions(isEdit ? a3.status : 'Not Started')}</select>
            </div>
            <div class="form-field">
              <label for="f_lead">Lead / Owner *</label>
              <input class="text-field" id="f_lead" required value="${isEdit ? Utils.escapeHtml(a3.lead) : ''}" placeholder="e.g. Jane Doe" />
            </div>
            <div class="form-field">
              <label for="f_sponsor">Sponsor</label>
              <input class="text-field" id="f_sponsor" value="${isEdit ? Utils.escapeHtml(a3.sponsor) : ''}" placeholder="e.g. VP Distribution Ops" />
            </div>
            <div class="form-field">
              <label for="f_start">Start Date</label>
              <input type="date" class="date-field" id="f_start" value="${isEdit ? a3.startDate || '' : ''}" />
            </div>
            <div class="form-field">
              <label for="f_target">Target Date</label>
              <input type="date" class="date-field" id="f_target" value="${isEdit ? a3.targetDate || '' : ''}" />
            </div>
            <div class="form-field span-2">
              <label for="f_goal">Goal</label>
              <textarea class="textarea-field" id="f_goal" placeholder="What this A3 is trying to achieve...">${isEdit ? Utils.escapeHtml(a3.goal) : ''}</textarea>
            </div>
            <div class="form-field span-2">
              <label for="f_notes">Notes</label>
              <textarea class="textarea-field" id="f_notes" placeholder="Status commentary, context, decisions...">${isEdit ? Utils.escapeHtml(a3.notes) : ''}</textarea>
            </div>
            <div class="form-field span-2">
              <label for="f_risks">Resource Risks</label>
              <textarea class="textarea-field" id="f_risks" placeholder="Staffing, budget, dependency risks...">${isEdit ? Utils.escapeHtml(a3.resourceRisks) : ''}</textarea>
            </div>
          </div>
          <div class="form-error" id="formError"></div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveA3Btn">${isEdit ? 'Save Changes' : 'Create A3'}</button>
      </div>
    `;
    Utils.openModal(html);
    document.getElementById('saveA3Btn').addEventListener('click', () => saveA3(id));
  }

  function saveA3(id) {
    const initiative = document.getElementById('f_initiative').value.trim();
    const lead = document.getElementById('f_lead').value.trim();
    const errEl = document.getElementById('formError');
    if (!initiative || !lead) {
      errEl.textContent = 'Initiative and Lead/Owner are required.';
      return;
    }
    const payload = {
      initiative,
      strategicObjective: document.getElementById('f_objective').value,
      status: document.getElementById('f_status').value,
      lead,
      sponsor: document.getElementById('f_sponsor').value.trim(),
      startDate: document.getElementById('f_start').value,
      targetDate: document.getElementById('f_target').value,
      goal: document.getElementById('f_goal').value.trim(),
      notes: document.getElementById('f_notes').value.trim(),
      resourceRisks: document.getElementById('f_risks').value.trim()
    };
    if (id) {
      Store.update(id, payload);
      Utils.toast('A3 updated', 'success');
    } else {
      const created = Store.create(payload);
      Utils.toast(`${created.id} created`, 'success');
    }
    Utils.closeModal();
    App.rerender();
  }

  function confirmDelete(id) {
    const a3 = Store.getById(id);
    if (!a3) return;
    const html = `
      <div class="modal-head">
        <h3>Delete A3</h3>
        <button class="modal-close" data-close-modal aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <p class="confirm-text">Are you sure you want to delete <b>${a3.id} — ${Utils.escapeHtml(a3.initiative)}</b>? This removes all its goals, KPIs, and roadmap data. This cannot be undone.</p>
      </div>
      <div class="modal-foot">
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-danger" id="confirmDeleteBtn">Delete A3</button>
      </div>
    `;
    Utils.openModal(html);
    document.getElementById('confirmDeleteBtn').addEventListener('click', () => {
      Store.remove(id);
      Utils.closeModal();
      Utils.toast(`${a3.id} deleted`, 'success');
      App.rerender();
    });
  }

  return { render, openEditModal };
})();
