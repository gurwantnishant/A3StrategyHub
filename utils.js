/* ===========================================================
   utils.js — shared helpers used across all modules
   =========================================================== */
const Utils = (() => {

  const STATUS_LIST = ['On Track', 'At Risk', 'Off Track', 'Complete', 'Not Started'];

  function statusClass(status) {
    switch (status) {
      case 'On Track': return 'on-track';
      case 'At Risk': return 'at-risk';
      case 'Off Track': return 'off-track';
      case 'Complete': return 'complete';
      case 'Not Started': return 'not-started';
      default: return 'not-started';
    }
  }

  function badge(status) {
    const cls = statusClass(status);
    return `<span class="badge badge-${cls}">${escapeHtml(status || 'Not Started')}</span>`;
  }

  function progressBar(pct, status) {
    const cls = statusClass(status);
    const clamped = Math.max(0, Math.min(100, pct));
    return `<div class="progress-track"><div class="progress-fill ${cls}" style="width:${clamped}%"></div></div>`;
  }

  function genId(prefix, existingIds) {
    let n = 1;
    const nums = existingIds
      .filter(id => id && id.startsWith(prefix))
      .map(id => parseInt(id.replace(prefix, ''), 10))
      .filter(n => !isNaN(n));
    if (nums.length) n = Math.max(...nums) + 1;
    return `${prefix}${String(n).padStart(3, '0')}`;
  }

  function uid() {
    return 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function daysUntil(iso) {
    if (!iso) return null;
    const target = new Date(iso + 'T00:00:00');
    const now = new Date();
    now.setHours(0,0,0,0);
    return Math.round((target - now) / 86400000);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function debounce(fn, wait) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  function kpiProgressPct(kpi) {
    const base = parseFloat(kpi.baseline);
    const target = parseFloat(kpi.target);
    const current = parseFloat(kpi.current);
    if (isNaN(base) || isNaN(target) || isNaN(current) || target === base) return 0;
    const pct = ((current - base) / (target - base)) * 100;
    return Math.max(0, Math.min(100, Math.round(pct)));
  }

  function toast(message, type = 'info') {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'all .2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  // ---- Modal ----
  function openModal(html, opts = {}) {
    const overlay = document.getElementById('modalOverlay');
    const root = document.getElementById('modalRoot');
    root.innerHTML = html;
    root.classList.toggle('modal-wide', !!opts.wide);
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    const closeBtn = root.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    document.getElementById('modalOverlay').onclick = (e) => {
      if (e.target.id === 'modalOverlay') closeModal();
    };
    const firstInput = root.querySelector('input, select, textarea');
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  }

  function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    setTimeout(() => { document.getElementById('modalRoot').innerHTML = ''; }, 200);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  function statusOptions(selected) {
    return STATUS_LIST.map(s => `<option value="${s}" ${s === selected ? 'selected' : ''}>${s}</option>`).join('');
  }

  return {
    STATUS_LIST, statusClass, badge, progressBar, genId, uid,
    formatDate, daysUntil, escapeHtml, debounce, kpiProgressPct,
    toast, openModal, closeModal, statusOptions
  };
})();
