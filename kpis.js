/* ===========================================================
   kpis.js — Global KPI rollup across all A3s
   =========================================================== */
const KpisPage = (() => {

  let statusFilter = '';

  function allKpis() {
    const rows = [];
    Store.getAll().forEach(a3 => {
      (a3.kpis || []).forEach(k => rows.push(Object.assign({}, k, { a3Id: a3.id, a3Title: a3.initiative, objective: a3.strategicObjective })));
    });
    return rows;
  }

  function render() {
    const rows = allKpis();
    const filtered = statusFilter ? rows.filter(r => r.status === statusFilter) : rows;
    const content = document.getElementById('content');

    content.innerHTML = `
      <div class="filter-chip-row" id="kpiChips">
        <button class="filter-chip ${statusFilter === '' ? 'active' : ''}" data-status="">All (${rows.length})</button>
        ${Utils.STATUS_LIST.map(s => {
          const n = rows.filter(r => r.status === s).length;
          return `<button class="filter-chip ${statusFilter === s ? 'active' : ''}" data-status="${s}">${s} (${n})</button>`;
        }).join('')}
      </div>

      ${filtered.length ? `
      <div class="card a3-table-wrap">
        <table class="a3-table">
          <thead>
            <tr>
              <th>KPI</th>
              <th>A3</th>
              <th>Objective</th>
              <th>Baseline</th>
              <th>Current</th>
              <th>Target</th>
              <th>Progress</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(k => `
              <tr data-a3="${k.a3Id}">
                <td class="cell-title">${Utils.escapeHtml(k.name)}</td>
                <td><span class="cell-id">${k.a3Id}</span><div class="cell-sub">${Utils.escapeHtml(k.a3Title)}</div></td>
                <td style="max-width:180px; font-size:12.5px; color:var(--text-secondary);">${Utils.escapeHtml(k.objective)}</td>
                <td class="cell-id">${Utils.escapeHtml(k.baseline)}</td>
                <td class="cell-id">${Utils.escapeHtml(k.current)} ${Utils.escapeHtml(k.unit || '')}</td>
                <td class="cell-id">${Utils.escapeHtml(k.target)}</td>
                <td style="width:120px;">${Utils.progressBar(Utils.kpiProgressPct(k), k.status)}</td>
                <td>${Utils.badge(k.status)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ` : `<div class="card"><div class="empty-state"><div class="empty-icon">&#128202;</div><h3>No KPIs found</h3><p>Try a different status filter, or add KPIs from an A3's KPIs tab.</p></div></div>`}
    `;

    document.querySelectorAll('#kpiChips .filter-chip').forEach(chip => {
      chip.addEventListener('click', () => { statusFilter = chip.dataset.status; render(); });
    });
    content.querySelectorAll('tbody tr').forEach(tr => {
      tr.addEventListener('click', () => { location.hash = `#a3/${tr.dataset.a3}`; });
    });
  }

  return { render };
})();
