/* ===========================================================
   dashboard.js — FY26 overview, stat counts, needs-attention, KPI pulse
   =========================================================== */
const Dashboard = (() => {

  function computeStats(a3s) {
    const total = a3s.length;
    const counts = { 'On Track': 0, 'At Risk': 0, 'Off Track': 0, 'Complete': 0, 'Not Started': 0 };
    a3s.forEach(a => { counts[a.status] = (counts[a.status] || 0) + 1; });
    return { total, counts };
  }

  function allKpis(a3s) {
    const rows = [];
    a3s.forEach(a3 => {
      (a3.kpis || []).forEach(k => rows.push(Object.assign({}, k, { a3Id: a3.id, a3Title: a3.initiative })));
    });
    return rows;
  }

  function render() {
    const a3s = Store.getAll();
    const { total, counts } = computeStats(a3s);
    const kpis = allKpis(a3s);
    const needsAttention = a3s
      .filter(a => a.status === 'At Risk' || a.status === 'Off Track')
      .sort((a, b) => (a.status === 'Off Track' ? -1 : 1) - (b.status === 'Off Track' ? -1 : 1));

    const objectiveBreakdown = STRATEGIC_OBJECTIVES.map(obj => {
      const items = a3s.filter(a => a.strategicObjective === obj);
      const onTrack = items.filter(i => i.status === 'On Track' || i.status === 'Complete').length;
      const pct = items.length ? Math.round((onTrack / items.length) * 100) : 0;
      return { obj, count: items.length, pct };
    });

    const html = `
      <div class="stat-grid">
        <div class="stat-card total accent-bar">
          <div class="stat-label">Total A3s · FY26</div>
          <div class="stat-value">${total}</div>
          <div class="stat-foot">Across ${STRATEGIC_OBJECTIVES.length} strategic objectives</div>
        </div>
        <div class="stat-card on-track accent-bar" style="animation-delay:.03s">
          <div class="stat-label">On Track</div>
          <div class="stat-value">${counts['On Track']}</div>
          <div class="stat-foot">${pctOf(counts['On Track'], total)}% of active portfolio</div>
        </div>
        <div class="stat-card at-risk accent-bar" style="animation-delay:.06s">
          <div class="stat-label">At Risk</div>
          <div class="stat-value">${counts['At Risk']}</div>
          <div class="stat-foot">Needs leadership attention</div>
        </div>
        <div class="stat-card off-track accent-bar" style="animation-delay:.09s">
          <div class="stat-label">Off Track</div>
          <div class="stat-value">${counts['Off Track']}</div>
          <div class="stat-foot">Escalation candidates</div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="card card-pad">
          <div class="section-heading" style="margin-top:0;">
            <h2>Needs Attention</h2>
            <span class="link-action" id="viewAllAttn">View all A3s &rarr;</span>
          </div>
          ${needsAttention.length ? needsAttention.map(attnRow).join('') : emptyAttn()}

          <div class="section-heading">
            <h2>Strategic Objective Health</h2>
          </div>
          ${objectiveBreakdown.map(objRow).join('')}
        </div>

        <div class="card card-pad">
          <div class="section-heading" style="margin-top:0;">
            <h2>KPI Pulse</h2>
            <span class="link-action" id="viewAllKpis">View all KPIs &rarr;</span>
          </div>
          ${kpis.length ? kpis.slice(0, 8).map(kpiMiniRow).join('') : emptyKpis()}
        </div>
      </div>
    `;

    const content = document.getElementById('content');
    content.innerHTML = html;

    content.querySelectorAll('.attn-item').forEach(el => {
      el.addEventListener('click', () => { location.hash = `#a3/${el.dataset.id}`; });
    });
    const viewAllAttn = document.getElementById('viewAllAttn');
    if (viewAllAttn) viewAllAttn.addEventListener('click', () => { location.hash = '#a3s'; });
    const viewAllKpis = document.getElementById('viewAllKpis');
    if (viewAllKpis) viewAllKpis.addEventListener('click', () => { location.hash = '#kpis'; });
  }

  function pctOf(n, total) {
    if (!total) return 0;
    return Math.round((n / total) * 100);
  }

  function attnRow(a3) {
    const days = Utils.daysUntil(a3.targetDate);
    let dueText = '';
    if (days !== null) {
      dueText = days < 0 ? `${Math.abs(days)}d overdue` : `${days}d to target`;
    }
    return `
      <div class="attn-item" data-id="${a3.id}">
        <div class="attn-main">
          <div class="attn-title">${Utils.escapeHtml(a3.initiative)}</div>
          <div class="attn-sub"><span class="attn-id">${a3.id}</span> &middot; ${Utils.escapeHtml(a3.lead)} &middot; ${Utils.escapeHtml(dueText)}</div>
        </div>
        ${Utils.badge(a3.status)}
      </div>
    `;
  }

  function emptyAttn() {
    return `<div class="empty-state"><div class="empty-icon">&#10003;</div><h3>Nothing needs attention</h3><p>Every A3 is currently On Track or Complete. Great work.</p></div>`;
  }

  function emptyKpis() {
    return `<div class="empty-state"><div class="empty-icon">&#9673;</div><h3>No KPIs yet</h3><p>Add KPIs from an A3's KPIs tab to see them tracked here.</p></div>`;
  }

  function objRow(o) {
    const cls = o.pct >= 66 ? 'on-track' : (o.pct >= 33 ? 'at-risk' : 'off-track');
    return `
      <div style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:6px;">
          <span style="font-weight:600;">${Utils.escapeHtml(o.obj)}</span>
          <span style="color:var(--text-muted); font-family:var(--font-mono);">${o.count} A3${o.count === 1 ? '' : 's'}</span>
        </div>
        <div class="progress-track"><div class="progress-fill ${cls}" style="width:${o.pct}%"></div></div>
      </div>
    `;
  }

  function kpiMiniRow(k) {
    const pct = Utils.kpiProgressPct(k);
    return `
      <div class="kpi-mini-row">
        <div class="kpi-mini-name">
          ${Utils.escapeHtml(k.name)}
          <span class="kpi-mini-a3">${Utils.escapeHtml(k.a3Title)}</span>
        </div>
        <div style="width:90px;">${Utils.progressBar(pct, k.status)}</div>
        <div class="kpi-mini-val">${Utils.escapeHtml(k.current)}${Utils.escapeHtml(k.unit ? ' ' + k.unit : '')}</div>
      </div>
    `;
  }

  return { render };
})();
