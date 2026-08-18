/* ===========================================================
   import.js — Excel import: upload -> parse -> preview -> confirm
   =========================================================== */
const ImportExcel = (() => {

  const EXPECTED = ['Strategic Objective', 'A3 #', 'Initiative', 'Goal', 'Lead', 'KPI', 'Q1', 'Q2', 'Q3', 'Q4', 'Notes', 'Resource Risks'];

  let parsedRows = [];
  let mapping = {};

  function open() {
    const html = `
      <div class="modal-head">
        <h3>Import from Excel</h3>
        <button class="modal-close" data-close-modal aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <p style="font-size:13px; color:var(--text-secondary); margin-bottom:14px; line-height:1.6;">
          Upload your existing A3 tracker workbook. We'll map these columns where available: <b>Strategic Objective, A3 #, Initiative, Goal, Lead, KPI, Q1, Q2, Q3, Q4, Notes, Resource Risks</b>. Nothing is imported until you confirm.
        </p>
        <div class="dropzone" id="dropzone">
          <div class="dz-icon">&#128193;</div>
          <p><strong>Click to choose a file</strong> or drag it here</p>
          <p style="font-size:12px; margin-top:4px;">.xlsx, .xls, or .csv</p>
        </div>
        <input type="file" id="fileInput" accept=".xlsx,.xls,.csv" style="display:none;" />
        <div id="importPreviewArea"></div>
      </div>
      <div class="modal-foot" id="importFoot">
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
      </div>
    `;
    Utils.openModal(html, { wide: true });
    const dz = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');
    dz.addEventListener('click', () => fileInput.click());
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault(); dz.classList.remove('dragover');
      if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFile(e.target.files[0]); });
  }

  function normalizeHeader(h) {
    return String(h || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function buildMapping(headers) {
    const targets = {
      strategicObjective: ['strategicobjective', 'objective'],
      a3num: ['a3', 'a3num', 'a3id', 'a3#'],
      initiative: ['initiative'],
      goal: ['goal'],
      lead: ['lead', 'owner', 'leadowner'],
      kpi: ['kpi', 'kpiname'],
      q1: ['q1'], q2: ['q2'], q3: ['q3'], q4: ['q4'],
      notes: ['notes'],
      resourceRisks: ['resourcerisks', 'risks', 'resourcerisk']
    };
    const map = {};
    headers.forEach(h => {
      const norm = normalizeHeader(h);
      Object.keys(targets).forEach(key => {
        if (targets[key].includes(norm) && map[key] === undefined) map[key] = h;
      });
    });
    return map;
  }

  function normalizeStatus(val) {
    if (!val) return 'Not Started';
    const v = String(val).trim().toLowerCase();
    if (['on track', 'green', 'ontrack'].includes(v)) return 'On Track';
    if (['at risk', 'yellow', 'amber', 'atrisk'].includes(v)) return 'At Risk';
    if (['off track', 'red', 'offtrack'].includes(v)) return 'Off Track';
    if (['complete', 'completed', 'done', 'blue'].includes(v)) return 'Complete';
    if (['not started', 'gray', 'grey', 'na', 'n/a', ''].includes(v)) return 'Not Started';
    // fuzzy contains
    if (v.includes('risk')) return 'At Risk';
    if (v.includes('off') || v.includes('red')) return 'Off Track';
    if (v.includes('complete') || v.includes('done')) return 'Complete';
    if (v.includes('track') || v.includes('green')) return 'On Track';
    return 'Not Started';
  }

  function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const sheetName = wb.SheetNames[0];
        const ws = wb.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!rows.length) {
          Utils.toast('No rows found in the first sheet.', 'error');
          return;
        }
        parsedRows = rows;
        mapping = buildMapping(Object.keys(rows[0]));
        renderPreview(file.name);
      } catch (err) {
        console.error(err);
        Utils.toast('Could not read that file. Please check the format.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function renderPreview(filename) {
    const area = document.getElementById('importPreviewArea');
    const mappedCount = Object.keys(mapping).length;
    const previewRows = parsedRows.slice(0, 8);
    const cols = Object.keys(parsedRows[0]);

    area.innerHTML = `
      <div class="import-summary">
        <span class="isum">File: <b>${Utils.escapeHtml(filename)}</b></span>
        <span class="isum">Rows detected: <b>${parsedRows.length}</b></span>
        <span class="isum">Columns mapped: <b>${mappedCount} / ${EXPECTED.length}</b></span>
      </div>
      <div class="import-preview-wrap" style="margin-top:10px;">
        <table class="import-preview-table">
          <thead><tr>${cols.map(c => `<th>${Utils.escapeHtml(c)}</th>`).join('')}</tr></thead>
          <tbody>
            ${previewRows.map(r => `<tr>${cols.map(c => `<td>${Utils.escapeHtml(r[c])}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
      ${parsedRows.length > 8 ? `<p style="font-size:11.5px; color:var(--text-muted); margin-top:6px;">Showing first 8 of ${parsedRows.length} rows.</p>` : ''}
    `;

    const foot = document.getElementById('importFoot');
    foot.innerHTML = `
      <button class="btn btn-secondary" data-close-modal>Cancel</button>
      <button class="btn btn-primary" id="confirmImportBtn">Import ${parsedRows.length} A3${parsedRows.length === 1 ? '' : 's'}</button>
    `;
    document.getElementById('confirmImportBtn').addEventListener('click', doImport);
  }

  function doImport() {
    const records = parsedRows.map(row => {
      const get = (key) => mapping[key] ? row[mapping[key]] : '';
      const roadmap = emptyRoadmap('Not Started');
      ['q1', 'q2', 'q3', 'q4'].forEach((qk, idx) => {
        const qLabel = `Q${idx + 1}`;
        const status = normalizeStatus(get(qk));
        Object.keys(roadmap[qLabel].months).forEach(m => { roadmap[qLabel].months[m].status = status; });
      });
      const kpiName = get('kpi');
      const kpis = kpiName ? [{ id: Utils.uid(), name: String(kpiName), baseline: '', target: '', current: '', unit: '', frequency: 'Monthly', status: 'Not Started' }] : [];
      const objective = String(get('strategicObjective') || '').trim();
      return {
        strategicObjective: STRATEGIC_OBJECTIVES.includes(objective) ? objective : (objective || STRATEGIC_OBJECTIVES[0]),
        initiative: String(get('initiative') || 'Untitled Initiative').trim(),
        goal: String(get('goal') || '').trim(),
        lead: String(get('lead') || '').trim(),
        sponsor: '',
        status: 'Not Started',
        startDate: '',
        targetDate: '',
        notes: String(get('notes') || '').trim(),
        resourceRisks: String(get('resourceRisks') || '').trim(),
        goals: [],
        kpis,
        roadmap
      };
    });
    Store.bulkImport(records);
    Utils.closeModal();
    Utils.toast(`Imported ${records.length} A3${records.length === 1 ? '' : 's'}`, 'success');
    App.rerender();
  }

  return { open };
})();
