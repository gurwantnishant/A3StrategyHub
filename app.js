/* ===========================================================
   app.js — router + shell wiring + Reviews / Reports / Settings
   =========================================================== */
const App = (() => {

  const ROUTE_META = {
    dashboard: { title: 'Dashboard', sub: 'FY26 strategy overview' },
    a3s: { title: 'A3s', sub: 'Search, filter, and manage every A3 in the portfolio' },
    kpis: { title: 'KPIs', sub: 'All key performance indicators across the portfolio' },
    reviews: { title: 'Reviews', sub: 'Upcoming target dates and review cadence' },
    reports: { title: 'Reports', sub: 'Portfolio summary and exports' },
    settings: { title: 'Settings', sub: 'Data management for this workspace' }
  };

  function parseRoute() {
    const hash = location.hash.replace(/^#/, '') || 'dashboard';
    if (hash.startsWith('a3/')) return { route: 'a3detail', id: hash.slice(3) };
    if (ROUTE_META[hash]) return { route: hash };
    return { route: 'dashboard' };
  }

  function setActiveNav(route) {
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.route === route || (route === 'a3detail' && el.dataset.route === 'a3s'));
    });
  }

  function setHeader(route, id) {
    const titleEl = document.getElementById('pageTitle');
    const subEl = document.getElementById('pageSubtitle');
    if (route === 'a3detail') {
      const a3 = Store.getById(id);
      titleEl.textContent = a3 ? a3.id : 'A3 Detail';
      subEl.textContent = a3 ? a3.initiative : 'A3 not found';
    } else {
      const meta = ROUTE_META[route] || ROUTE_META.dashboard;
      titleEl.textContent = meta.title;
      subEl.textContent = meta.sub;
    }
  }

  function renderRoute() {
    const { route, id } = parseRoute();
    setActiveNav(route);
    setHeader(route, id);

    document.getElementById('sidebar').closest('.app-shell').classList.remove('mobile-open');

    switch (route) {
      case 'dashboard': Dashboard.render(); break;
      case 'a3s': A3List.render(); break;
      case 'a3detail': A3Detail.render(id); break;
      case 'kpis': KpisPage.render(); break;
      case 'reviews': renderReviews(); break;
      case 'reports': renderReports(); break;
      case 'settings': renderSettings(); break;
      default: Dashboard.render();
    }
  }

  function rerender() { renderRoute(); }

  // ---- Reviews ----
  function renderReviews() {
    const a3s = Store.getAll().filter(a => a.status !== 'Complete');
    const withDates = a3s.filter(a => a.targetDate).sort((a, b) => a.targetDate.localeCompare(b.targetDate));
    const content = document.getElementById('content');

    if (!withDates.length) {
      content.innerHTML = `<div class="page-placeholder"><div class="pp-icon">&#128337;</div><h2>No upcoming reviews</h2><p>A3s without a target date, or already marked Complete, won't appear here. Set a target date from the A3's Edit form to schedule it into the review cadence.</p></div>`;
      return;
    }

    const overdue = withDates.filter(a => Utils.daysUntil(a.targetDate) < 0);
    const upcoming = withDates.filter(a => Utils.daysUntil(a.targetDate) >= 0);

    content.innerHTML = `
      <div class="section-heading" style="margin-top:0;"><h2>Overdue (${overdue.length})</h2></div>
      ${overdue.length ? overdue.map(reviewRow).join('') : `<div class="card card-pad" style="margin-bottom:20px;"><p style="font-size:13px; color:var(--text-secondary);">Nothing overdue.</p></div>`}
      <div class="section-heading"><h2>Upcoming (${upcoming.length})</h2></div>
      ${upcoming.length ? upcoming.map(reviewRow).join('') : `<div class="card card-pad"><p style="font-size:13px; color:var(--text-secondary);">No upcoming target dates.</p></div>`}
    `;
    content.querySelectorAll('[data-review-id]').forEach(el => {
      el.addEventListener('click', () => { location.hash = `#a3/${el.dataset.reviewId}`; });
    });
  }

  function reviewRow(a3) {
    const days = Utils.daysUntil(a3.targetDate);
    const dueLabel = days < 0 ? `${Math.abs(days)} days overdue` : (days === 0 ? 'Due today' : `Due in ${days} days`);
    return `
      <div class="card card-pad" data-review-id="${a3.id}" style="margin-bottom:10px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;">
        <div>
          <div style="font-size:11px; color:var(--accent-dark); font-weight:700; text-transform:uppercase;">${Utils.escapeHtml(a3.strategicObjective)}</div>
          <div style="font-weight:700; font-size:14px; margin-top:2px;">${Utils.escapeHtml(a3.initiative)}</div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">${a3.id} &middot; ${Utils.escapeHtml(a3.lead)} &middot; Target ${Utils.formatDate(a3.targetDate)} &middot; ${dueLabel}</div>
        </div>
        ${Utils.badge(a3.status)}
      </div>
    `;
  }

  // ---- Reports ----
  function renderReports() {
    const a3s = Store.getAll();
    const content = document.getElementById('content');
    const byObjective = STRATEGIC_OBJECTIVES.map(obj => {
      const items = a3s.filter(a => a.strategicObjective === obj);
      const counts = {};
      Utils.STATUS_LIST.forEach(s => counts[s] = items.filter(i => i.status === s).length);
      return { obj, total: items.length, counts };
    });

    content.innerHTML = `
      <div class="card card-pad" style="margin-bottom:20px;">
        <div class="subsection-head" style="margin-bottom:6px;">
          <h3>Portfolio Summary</h3>
          <button class="btn btn-secondary btn-sm" id="exportCsvBtn">Export Summary (CSV)</button>
        </div>
        <p style="font-size:12.5px; color:var(--text-secondary);">Snapshot of all ${a3s.length} A3s in the FY26 portfolio, by strategic objective and status.</p>
      </div>
      <div class="card a3-table-wrap">
        <table class="a3-table">
          <thead>
            <tr><th>Strategic Objective</th><th>Total</th>${Utils.STATUS_LIST.map(s => `<th>${s}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${byObjective.map(o => `
              <tr>
                <td class="cell-title" style="max-width:260px;">${Utils.escapeHtml(o.obj)}</td>
                <td class="cell-id">${o.total}</td>
                ${Utils.STATUS_LIST.map(s => `<td class="cell-id">${o.counts[s]}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);
  }

  function exportCsv() {
    const a3s = Store.getAll();
    const headers = ['A3 ID', 'Strategic Objective', 'Initiative', 'Goal', 'Lead', 'Sponsor', 'Status', 'Start Date', 'Target Date', 'Goals', 'KPIs', 'Notes', 'Resource Risks'];
    const rows = a3s.map(a => [
      a.id, a.strategicObjective, a.initiative, a.goal, a.lead, a.sponsor, a.status, a.startDate, a.targetDate,
      (a.goals || []).length, (a.kpis || []).length, a.notes, a.resourceRisks
    ]);
    const csv = [headers, ...rows].map(r => r.map(csvEscape).join(',')).join('\n');
    downloadBlob(csv, 'a3-portfolio-summary.csv', 'text/csv');
    Utils.toast('Portfolio summary exported', 'success');
  }

  function csvEscape(val) {
    const s = String(val === undefined || val === null ? '' : val);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  // ---- Settings ----
  function renderSettings() {
    const a3s = Store.getAll();
    const totalKpis = a3s.reduce((sum, a) => sum + (a.kpis || []).length, 0);
    const totalGoals = a3s.reduce((sum, a) => sum + (a.goals || []).length, 0);
    const content = document.getElementById('content');
    content.innerHTML = `
      <div class="settings-grid">
        <div class="card card-pad">
          <div class="subsection-head"><h3>Workspace Data</h3></div>
          <div class="settings-row"><div><div class="sr-label">A3s</div><div class="sr-sub">Total records in this workspace</div></div><div style="font-family:var(--font-mono); font-weight:700;">${a3s.length}</div></div>
          <div class="settings-row"><div><div class="sr-label">Goals</div><div class="sr-sub">Across all A3s</div></div><div style="font-family:var(--font-mono); font-weight:700;">${totalGoals}</div></div>
          <div class="settings-row"><div><div class="sr-label">KPIs</div><div class="sr-sub">Across all A3s</div></div><div style="font-family:var(--font-mono); font-weight:700;">${totalKpis}</div></div>
          <div class="settings-row"><div><div class="sr-label">Storage</div><div class="sr-sub">Data persists locally in this browser</div></div><div style="font-size:12.5px; color:var(--text-muted);">localStorage</div></div>
        </div>
        <div class="card card-pad">
          <div class="subsection-head"><h3>Data Management</h3></div>
          <div class="settings-row">
            <div><div class="sr-label">Import from Excel</div><div class="sr-sub">Upload your existing A3 tracker workbook</div></div>
            <button class="btn btn-secondary btn-sm" id="settingsImportBtn">Import</button>
          </div>
          <div class="settings-row">
            <div><div class="sr-label">Export all data</div><div class="sr-sub">Download a full JSON backup</div></div>
            <button class="btn btn-secondary btn-sm" id="exportJsonBtn">Export JSON</button>
          </div>
          <div class="settings-row">
            <div><div class="sr-label">Reset to sample data</div><div class="sr-sub">Replace current data with FY26 sample A3s</div></div>
            <button class="btn btn-secondary btn-sm" id="resetSeedBtn">Reset</button>
          </div>
          <div class="settings-row">
            <div><div class="sr-label">Clear all data</div><div class="sr-sub">Permanently remove every A3</div></div>
            <button class="btn btn-danger btn-sm" id="clearAllBtn">Clear All</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('settingsImportBtn').addEventListener('click', () => ImportExcel.open());
    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      downloadBlob(JSON.stringify({ version: 1, a3s }, null, 2), 'a3-strategy-hub-backup.json', 'application/json');
      Utils.toast('Backup exported', 'success');
    });
    document.getElementById('resetSeedBtn').addEventListener('click', () => {
      confirmAction('Reset to sample data?', 'This replaces all current A3s with the FY26 PEXNA sample dataset. This cannot be undone.', 'Reset Data', () => {
        Store.resetToSeed();
        Utils.toast('Workspace reset to sample data', 'success');
        rerender();
      });
    });
    document.getElementById('clearAllBtn').addEventListener('click', () => {
      confirmAction('Clear all data?', 'This permanently deletes every A3, goal, KPI, and roadmap entry in this workspace.', 'Clear All Data', () => {
        Store.getAll().slice().forEach(a => Store.remove(a.id));
        Utils.toast('All data cleared', 'success');
        rerender();
      });
    });
  }

  function confirmAction(title, body, confirmLabel, onConfirm) {
    const html = `
      <div class="modal-head"><h3>${title}</h3><button class="modal-close" data-close-modal>&times;</button></div>
      <div class="modal-body"><p class="confirm-text">${body}</p></div>
      <div class="modal-foot">
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-danger" id="confirmActionBtn">${confirmLabel}</button>
      </div>`;
    Utils.openModal(html);
    document.getElementById('confirmActionBtn').addEventListener('click', () => { Utils.closeModal(); onConfirm(); });
  }

  // ---- Shell wiring ----
  function initShell() {
    const shell = document.querySelector('.app-shell') || wrapShell();

    document.getElementById('sidebarToggle').addEventListener('click', () => {
      if (window.innerWidth <= 900) {
        document.querySelector('.app-shell').classList.toggle('mobile-open');
      } else {
        document.querySelector('.app-shell').classList.toggle('collapsed');
      }
    });

    document.getElementById('topImportBtn').addEventListener('click', () => ImportExcel.open());
    document.getElementById('topNewA3Btn').addEventListener('click', () => A3List.openEditModal(null));

    window.addEventListener('hashchange', renderRoute);
  }

  function wrapShell() {
    return document.querySelector('.app-shell');
  }

  function init() {
    initShell();
    renderRoute();
  }

  return { init, rerender };
})();

document.addEventListener('DOMContentLoaded', App.init);
