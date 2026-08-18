/* ===========================================================
   a3detail.js — A3 Detail: tabs for Overview / Goals / KPIs / Roadmap / Notes
   =========================================================== */
const A3Detail = (() => {

  let activeTab = 'overview';
  let currentId = null;

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'goals', label: 'Goals' },
    { key: 'kpis', label: 'KPIs' },
    { key: 'roadmap', label: 'Roadmap' },
    { key: 'notes', label: 'Notes / Risks' }
  ];

  function render(id) {
    const a3 = Store.getById(id);
    const content = document.getElementById('content');
    if (!a3) {
      content.innerHTML = `<div class="card"><div class="empty-state"><div class="empty-icon">&#9888;</div><h3>A3 not found</h3><p>It may have been deleted. <a style="color:var(--accent-dark); font-weight:600; cursor:pointer;" onclick="location.hash='#a3s'">Back to A3 list</a></p></div></div>`;
      return;
    }
    if (currentId !== id) { activeTab = 'overview'; currentId = id; }

    content.innerHTML = `
      <div class="detail-header">
        <div class="detail-breadcrumb"><a onclick="location.hash='#a3s'">A3s</a> / ${a3.id}</div>
        <div class="detail-top">
          <div>
            <div class="detail-obj">${Utils.escapeHtml(a3.strategicObjective)}</div>
            <div class="detail-title-row">
              <h2>${Utils.escapeHtml(a3.initiative)}</h2>
              ${Utils.badge(a3.status)}
            </div>
          </div>
          <div class="detail-actions">
            <button class="btn btn-secondary" id="editA3Btn">Edit A3</button>
            <button class="btn btn-danger" id="deleteA3Btn">Delete</button>
          </div>
        </div>
        <div class="detail-meta-grid">
          <div class="meta-item"><div class="meta-label">A3 ID</div><div class="meta-value" style="font-family:var(--font-mono);">${a3.id}</div></div>
          <div class="meta-item"><div class="meta-label">Lead / Owner</div><div class="meta-value">${Utils.escapeHtml(a3.lead)}</div></div>
          <div class="meta-item"><div class="meta-label">Sponsor</div><div class="meta-value">${Utils.escapeHtml(a3.sponsor) || '—'}</div></div>
          <div class="meta-item"><div class="meta-label">Start Date</div><div class="meta-value">${Utils.formatDate(a3.startDate)}</div></div>
          <div class="meta-item"><div class="meta-label">Target Date</div><div class="meta-value">${Utils.formatDate(a3.targetDate)}</div></div>
        </div>
      </div>

      <div class="tabs" id="detailTabs">
        ${TABS.map(t => `<button class="tab-btn ${activeTab === t.key ? 'active' : ''}" data-tab="${t.key}">${t.label}</button>`).join('')}
      </div>

      <div class="tab-panel" id="tabPanel"></div>
    `;

    document.getElementById('editA3Btn').addEventListener('click', () => A3List.openEditModal(a3.id));
    document.getElementById('deleteA3Btn').addEventListener('click', () => deleteFlow(a3));
    document.querySelectorAll('#detailTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => { activeTab = btn.dataset.tab; render(id); });
    });

    renderTab(a3);
  }

  function deleteFlow(a3) {
    const html = `
      <div class="modal-head"><h3>Delete A3</h3><button class="modal-close" data-close-modal>&times;</button></div>
      <div class="modal-body"><p class="confirm-text">Delete <b>${a3.id} — ${Utils.escapeHtml(a3.initiative)}</b> and all of its goals, KPIs, and roadmap data? This cannot be undone.</p></div>
      <div class="modal-foot">
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-danger" id="confirmDel">Delete A3</button>
      </div>`;
    Utils.openModal(html);
    document.getElementById('confirmDel').addEventListener('click', () => {
      Store.remove(a3.id);
      Utils.closeModal();
      Utils.toast(`${a3.id} deleted`, 'success');
      location.hash = '#a3s';
    });
  }

  function renderTab(a3) {
    const panel = document.getElementById('tabPanel');
    if (activeTab === 'overview') panel.innerHTML = overviewTab(a3);
    if (activeTab === 'goals') { panel.innerHTML = goalsTab(a3); wireGoals(a3); }
    if (activeTab === 'kpis') { panel.innerHTML = kpisTab(a3); wireKpis(a3); }
    if (activeTab === 'roadmap') { panel.innerHTML = roadmapTab(a3); wireRoadmap(a3); }
    if (activeTab === 'notes') { panel.innerHTML = notesTab(a3); wireNotes(a3); }
  }

  // ---- Overview ----
  function overviewTab(a3) {
    const goalsOnTrack = (a3.goals || []).filter(g => g.status === 'On Track' || g.status === 'Complete').length;
    const kpiCount = (a3.kpis || []).length;
    return `
      <div class="dash-grid">
        <div class="card card-pad">
          <div class="subsection-head"><h3>Goal Statement</h3></div>
          <p style="font-size:13.5px; line-height:1.7;">${a3.goal ? Utils.escapeHtml(a3.goal) : '<span style="color:var(--text-muted); font-style:italic;">No goal statement added yet.</span>'}</p>

          <div class="subsection-head" style="margin-top:24px;"><h3>Snapshot</h3></div>
          <div class="detail-meta-grid" style="margin-top:0;">
            <div class="meta-item"><div class="meta-label">Goals On Track</div><div class="meta-value">${goalsOnTrack} / ${(a3.goals || []).length}</div></div>
            <div class="meta-item"><div class="meta-label">KPIs Tracked</div><div class="meta-value">${kpiCount}</div></div>
            <div class="meta-item"><div class="meta-label">Status</div><div class="meta-value">${a3.status}</div></div>
          </div>
        </div>
        <div class="card card-pad">
          <div class="subsection-head"><h3>Resource Risks</h3></div>
          <p style="font-size:13.5px; line-height:1.7; color:var(--text-secondary);">${a3.resourceRisks ? Utils.escapeHtml(a3.resourceRisks) : '<span style="font-style:italic; color:var(--text-muted);">No risks logged.</span>'}</p>
        </div>
      </div>
    `;
  }

  // ---- Goals ----
  function goalsTab(a3) {
    const goals = a3.goals || [];
    return `
      <div class="subsection-head">
        <h3>Goals (${goals.length})</h3>
        <button class="btn btn-accent btn-sm" id="addGoalBtn">+ Add Goal</button>
      </div>
      ${goals.length ? goals.map(g => `
        <div class="goal-item" data-id="${g.id}">
          <div class="goal-item-top">
            <div>
              <div class="goal-desc">${Utils.escapeHtml(g.description)}</div>
              <div class="goal-target">Target: ${Utils.escapeHtml(g.target) || '—'}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${Utils.badge(g.status)}
              <div class="item-actions">
                <button class="item-icon-btn" data-goal-edit="${g.id}" title="Edit">&#9998;</button>
                <button class="item-icon-btn" data-goal-del="${g.id}" title="Delete">&#128465;</button>
              </div>
            </div>
          </div>
        </div>
      `).join('') : `<div class="card"><div class="empty-state"><div class="empty-icon">&#127919;</div><h3>No goals yet</h3><p>Add the first goal for this A3 to start tracking progress.</p></div></div>`}
    `;
  }

  function wireGoals(a3) {
    document.getElementById('addGoalBtn').addEventListener('click', () => goalModal(a3, null));
    document.querySelectorAll('[data-goal-edit]').forEach(b => b.addEventListener('click', () => {
      const g = a3.goals.find(x => x.id === b.dataset.goalEdit);
      goalModal(a3, g);
    }));
    document.querySelectorAll('[data-goal-del]').forEach(b => b.addEventListener('click', () => {
      Store.removeGoal(a3.id, b.dataset.goalDel);
      Utils.toast('Goal deleted', 'success');
      render(a3.id);
    }));
  }

  function goalModal(a3, goal) {
    const isEdit = !!goal;
    const html = `
      <div class="modal-head"><h3>${isEdit ? 'Edit Goal' : 'Add Goal'}</h3><button class="modal-close" data-close-modal>&times;</button></div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="form-field span-2">
            <label>Goal Description *</label>
            <textarea class="textarea-field" id="g_desc" placeholder="What outcome are we aiming for?">${isEdit ? Utils.escapeHtml(goal.description) : ''}</textarea>
          </div>
          <div class="form-field span-2">
            <label>Target</label>
            <input class="text-field" id="g_target" value="${isEdit ? Utils.escapeHtml(goal.target) : ''}" placeholder="e.g. 95% by Q3" />
          </div>
          <div class="form-field">
            <label>Status</label>
            <select class="select-field" id="g_status">${Utils.statusOptions(isEdit ? goal.status : 'Not Started')}</select>
          </div>
        </div>
        <div class="form-error" id="goalErr"></div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveGoalBtn">${isEdit ? 'Save' : 'Add Goal'}</button>
      </div>
    `;
    Utils.openModal(html);
    document.getElementById('saveGoalBtn').addEventListener('click', () => {
      const description = document.getElementById('g_desc').value.trim();
      if (!description) { document.getElementById('goalErr').textContent = 'Goal description is required.'; return; }
      const payload = {
        description,
        target: document.getElementById('g_target').value.trim(),
        status: document.getElementById('g_status').value
      };
      if (isEdit) Store.updateGoal(a3.id, goal.id, payload);
      else Store.addGoal(a3.id, payload);
      Utils.closeModal();
      Utils.toast(isEdit ? 'Goal updated' : 'Goal added', 'success');
      render(a3.id);
    });
  }

  // ---- KPIs ----
  function kpisTab(a3) {
    const kpis = a3.kpis || [];
    return `
      <div class="subsection-head">
        <h3>KPIs (${kpis.length})</h3>
        <button class="btn btn-accent btn-sm" id="addKpiBtn">+ Add KPI</button>
      </div>
      ${kpis.length ? kpis.map(k => {
        const pct = Utils.kpiProgressPct(k);
        return `
        <div class="kpi-item" data-id="${k.id}">
          <div class="kpi-item-top">
            <div class="goal-desc">${Utils.escapeHtml(k.name)}</div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${Utils.badge(k.status)}
              <div class="item-actions">
                <button class="item-icon-btn" data-kpi-edit="${k.id}" title="Edit">&#9998;</button>
                <button class="item-icon-btn" data-kpi-del="${k.id}" title="Delete">&#128465;</button>
              </div>
            </div>
          </div>
          <div class="kpi-item-body">
            <div class="kpi-values-row">
              <span>Baseline: <b>${Utils.escapeHtml(k.baseline)}</b></span>
              <span>Current: <b>${Utils.escapeHtml(k.current)}</b> ${Utils.escapeHtml(k.unit || '')}</span>
              <span>Target: <b>${Utils.escapeHtml(k.target)}</b></span>
              <span>Frequency: <b>${Utils.escapeHtml(k.frequency) || '—'}</b></span>
            </div>
            <div class="kpi-progress-label"><span>Progress to target</span><span>${pct}%</span></div>
            ${Utils.progressBar(pct, k.status)}
          </div>
        </div>
      `; }).join('') : `<div class="card"><div class="empty-state"><div class="empty-icon">&#128202;</div><h3>No KPIs yet</h3><p>Add a KPI to start tracking measurable progress for this A3.</p></div></div>`}
    `;
  }

  function wireKpis(a3) {
    document.getElementById('addKpiBtn').addEventListener('click', () => kpiModal(a3, null));
    document.querySelectorAll('[data-kpi-edit]').forEach(b => b.addEventListener('click', () => {
      const k = a3.kpis.find(x => x.id === b.dataset.kpiEdit);
      kpiModal(a3, k);
    }));
    document.querySelectorAll('[data-kpi-del]').forEach(b => b.addEventListener('click', () => {
      Store.removeKpi(a3.id, b.dataset.kpiDel);
      Utils.toast('KPI deleted', 'success');
      render(a3.id);
    }));
  }

  function kpiModal(a3, kpi) {
    const isEdit = !!kpi;
    const html = `
      <div class="modal-head"><h3>${isEdit ? 'Edit KPI' : 'Add KPI'}</h3><button class="modal-close" data-close-modal>&times;</button></div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="form-field span-2">
            <label>KPI Name *</label>
            <input class="text-field" id="k_name" value="${isEdit ? Utils.escapeHtml(kpi.name) : ''}" placeholder="e.g. On-Time Report Delivery" />
          </div>
          <div class="form-field">
            <label>Baseline</label>
            <input class="text-field" id="k_baseline" value="${isEdit ? Utils.escapeHtml(kpi.baseline) : ''}" placeholder="0" />
          </div>
          <div class="form-field">
            <label>Target</label>
            <input class="text-field" id="k_target" value="${isEdit ? Utils.escapeHtml(kpi.target) : ''}" placeholder="100" />
          </div>
          <div class="form-field">
            <label>Current Value</label>
            <input class="text-field" id="k_current" value="${isEdit ? Utils.escapeHtml(kpi.current) : ''}" placeholder="0" />
          </div>
          <div class="form-field">
            <label>Unit</label>
            <input class="text-field" id="k_unit" value="${isEdit ? Utils.escapeHtml(kpi.unit) : ''}" placeholder="%, $, reports..." />
          </div>
          <div class="form-field">
            <label>Frequency</label>
            <select class="select-field" id="k_freq">
              ${['Weekly', 'Monthly', 'Quarterly'].map(f => `<option ${isEdit && kpi.frequency === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label>Status</label>
            <select class="select-field" id="k_status">${Utils.statusOptions(isEdit ? kpi.status : 'Not Started')}</select>
          </div>
        </div>
        <div class="form-error" id="kpiErr"></div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveKpiBtn">${isEdit ? 'Save' : 'Add KPI'}</button>
      </div>
    `;
    Utils.openModal(html);
    document.getElementById('saveKpiBtn').addEventListener('click', () => {
      const name = document.getElementById('k_name').value.trim();
      if (!name) { document.getElementById('kpiErr').textContent = 'KPI name is required.'; return; }
      const payload = {
        name,
        baseline: numOrRaw(document.getElementById('k_baseline').value),
        target: numOrRaw(document.getElementById('k_target').value),
        current: numOrRaw(document.getElementById('k_current').value),
        unit: document.getElementById('k_unit').value.trim(),
        frequency: document.getElementById('k_freq').value,
        status: document.getElementById('k_status').value
      };
      if (isEdit) Store.updateKpi(a3.id, kpi.id, payload);
      else Store.addKpi(a3.id, payload);
      Utils.closeModal();
      Utils.toast(isEdit ? 'KPI updated' : 'KPI added', 'success');
      render(a3.id);
    });
  }

  function numOrRaw(v) {
    const n = parseFloat(v);
    return v.trim() !== '' && !isNaN(n) ? n : v.trim();
  }

  // ---- Roadmap ----
  function roadmapTab(a3) {
    const rm = a3.roadmap || emptyRoadmap('Not Started');
    return `
      <div class="subsection-head"><h3>Quarterly Roadmap</h3></div>
      <div class="roadmap-quarters">
        ${Object.keys(QUARTER_MONTHS).map(q => `
          <div class="quarter-card">
            <div class="quarter-card-head"><h4>${q} FY26</h4></div>
            ${QUARTER_MONTHS[q].map(m => {
              const status = (rm[q] && rm[q].months[m] && rm[q].months[m].status) || 'Not Started';
              return `
              <div class="month-row">
                <span class="month-name">${m}</span>
                <select class="select-field month-status-select" data-q="${q}" data-m="${m}">
                  ${Utils.statusOptions(status)}
                </select>
              </div>
            `; }).join('')}
          </div>
        `).join('')}
      </div>
    `;
  }

  function wireRoadmap(a3) {
    document.querySelectorAll('.month-status-select').forEach(sel => {
      sel.addEventListener('change', () => {
        Store.setMonthStatus(a3.id, sel.dataset.q, sel.dataset.m, sel.value);
        Utils.toast(`${sel.dataset.m} updated`, 'success');
      });
    });
  }

  // ---- Notes ----
  function notesTab(a3) {
    return `
      <div class="notes-grid">
        <div class="notes-block">
          <h4>Notes</h4>
          <p class="${a3.notes ? '' : 'placeholder'}">${a3.notes ? Utils.escapeHtml(a3.notes) : 'No notes added yet. Use Edit Notes below to add status commentary.'}</p>
        </div>
        <div class="notes-block">
          <h4>Resource Risks</h4>
          <p class="${a3.resourceRisks ? '' : 'placeholder'}">${a3.resourceRisks ? Utils.escapeHtml(a3.resourceRisks) : 'No resource risks logged.'}</p>
        </div>
      </div>
      <div style="margin-top:16px;">
        <button class="btn btn-secondary" id="notesEditBtn">Edit Notes &amp; Risks</button>
      </div>
    `;
  }

  function wireNotes(a3) {
    document.getElementById('notesEditBtn').addEventListener('click', () => A3List.openEditModal(a3.id));
  }

  return { render };
})();
