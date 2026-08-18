/* ===========================================================
   data.js — data model, seed data, and localStorage Store
   =========================================================== */

const STRATEGIC_OBJECTIVES = [
  'Serve as a High Performance Team',
  'Modernize Supply Chain Capabilities',
  'Deliver Operational Excellence',
  'Establish North American Supply Chain Governance Program'
];

const QUARTER_MONTHS = {
  Q1: ['Jan', 'Feb', 'Mar'],
  Q2: ['Apr', 'May', 'Jun'],
  Q3: ['Jul', 'Aug', 'Sep'],
  Q4: ['Oct', 'Nov', 'Dec']
};

function emptyRoadmap(defaultStatus) {
  const rm = {};
  Object.keys(QUARTER_MONTHS).forEach(q => {
    rm[q] = { months: {} };
    QUARTER_MONTHS[q].forEach(m => { rm[q].months[m] = { status: defaultStatus || 'Not Started' }; });
  });
  return rm;
}

function seedData() {
  const a3s = [
    {
      id: 'A3-001',
      strategicObjective: 'Modernize Supply Chain Capabilities',
      initiative: 'Data Team Automation',
      goal: 'Automate manual, repetitive data workflows across the PEXNA analytics team to free up capacity for higher-value analysis.',
      lead: 'Neeshant Sharma',
      sponsor: 'R. Alvarez, Director Supply Chain Analytics',
      status: 'On Track',
      startDate: '2026-01-05',
      targetDate: '2026-09-30',
      notes: 'Power Automate flows are live for 4 of 7 target reports. VBA macros being ported to Python for the SSRS refresh pipeline.',
      resourceRisks: 'Dependent on IT for Python package approvals on shared servers; may slow Phase 2 rollout.',
      goals: [
        { id: Utils_uid(), description: 'Automate top 10 manual Excel/VBA reports', target: '10 of 10 automated by Q3', status: 'On Track' },
        { id: Utils_uid(), description: 'Reduce manual report prep hours', target: '80% reduction vs FY25 baseline', status: 'On Track' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'Reports Automated', baseline: 0, target: 10, current: 6, unit: 'reports', frequency: 'Monthly', status: 'On Track' },
        { id: Utils_uid(), name: 'Manual Prep Hours / Week', baseline: 22, target: 4, current: 9, unit: 'hrs', frequency: 'Weekly', status: 'On Track' }
      ],
      roadmap: (() => {
        const r = emptyRoadmap('Not Started');
        r.Q1.months.Jan.status = 'Complete'; r.Q1.months.Feb.status = 'Complete'; r.Q1.months.Mar.status = 'Complete';
        r.Q2.months.Apr.status = 'On Track'; r.Q2.months.May.status = 'On Track'; r.Q2.months.Jun.status = 'On Track';
        r.Q3.months.Jul.status = 'On Track'; r.Q3.months.Aug.status = 'Not Started'; r.Q3.months.Sep.status = 'Not Started';
        return r;
      })()
    },
    {
      id: 'A3-002',
      strategicObjective: 'Modernize Supply Chain Capabilities',
      initiative: 'Self-Service Data Access',
      goal: 'Give warehouse and transportation leads direct, governed access to key operational data without waiting on ad-hoc analyst pulls.',
      lead: 'Priya Nair',
      sponsor: 'R. Alvarez, Director Supply Chain Analytics',
      status: 'At Risk',
      startDate: '2026-02-01',
      targetDate: '2026-11-15',
      notes: 'Pilot dashboard shipped to 3 DCs. Adoption behind plan pending training sessions.',
      resourceRisks: 'No dedicated BI licensing budget; using free-tier tooling limits refresh frequency.',
      goals: [
        { id: Utils_uid(), description: 'Launch self-service dashboards for top 5 report requests', target: '5 dashboards live', status: 'At Risk' },
        { id: Utils_uid(), description: 'Cut ad-hoc data request tickets', target: '50% reduction', status: 'At Risk' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'Dashboards Live', baseline: 0, target: 5, current: 2, unit: 'dashboards', frequency: 'Monthly', status: 'At Risk' },
        { id: Utils_uid(), name: 'Ad-hoc Data Tickets / Month', baseline: 48, target: 24, current: 39, unit: 'tickets', frequency: 'Monthly', status: 'At Risk' }
      ],
      roadmap: (() => {
        const r = emptyRoadmap('Not Started');
        r.Q1.months.Jan.status = 'Complete'; r.Q1.months.Feb.status = 'On Track'; r.Q1.months.Mar.status = 'At Risk';
        r.Q2.months.Apr.status = 'At Risk'; r.Q2.months.May.status = 'At Risk'; r.Q2.months.Jun.status = 'Not Started';
        return r;
      })()
    },
    {
      id: 'A3-003',
      strategicObjective: 'Deliver Operational Excellence',
      initiative: 'WMS Implementation',
      goal: 'Deploy the new Warehouse Management System at the two highest-volume DCs to improve pick accuracy and throughput.',
      lead: 'Marcus Webb',
      sponsor: 'T. Iyer, VP Distribution Operations',
      status: 'Off Track',
      startDate: '2026-01-15',
      targetDate: '2026-12-20',
      notes: 'Go-live for DC1 slipped 6 weeks due to integration testing with legacy ERP. DC2 timeline under review.',
      resourceRisks: 'Vendor implementation team understaffed during integration testing; escalated to procurement.',
      goals: [
        { id: Utils_uid(), description: 'Go-live WMS at DC1 (Dallas)', target: 'Live by end of Q2', status: 'Off Track' },
        { id: Utils_uid(), description: 'Go-live WMS at DC2 (Reno)', target: 'Live by end of Q4', status: 'At Risk' },
        { id: Utils_uid(), description: 'Improve pick accuracy post-launch', target: '99.5% pick accuracy', status: 'Not Started' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'Pick Accuracy', baseline: 96.2, target: 99.5, current: 96.2, unit: '%', frequency: 'Weekly', status: 'Off Track' },
        { id: Utils_uid(), name: 'Integration Test Cases Passed', baseline: 0, target: 120, current: 61, unit: 'cases', frequency: 'Weekly', status: 'Off Track' }
      ],
      roadmap: (() => {
        const r = emptyRoadmap('Not Started');
        r.Q1.months.Jan.status = 'On Track'; r.Q1.months.Feb.status = 'At Risk'; r.Q1.months.Mar.status = 'At Risk';
        r.Q2.months.Apr.status = 'Off Track'; r.Q2.months.May.status = 'Off Track'; r.Q2.months.Jun.status = 'Off Track';
        return r;
      })()
    },
    {
      id: 'A3-004',
      strategicObjective: 'Deliver Operational Excellence',
      initiative: 'Routine Report Delivery',
      goal: 'Standardize and stabilize the cadence of recurring operational reports so leadership gets consistent, on-time data.',
      lead: 'Dana Whitfield',
      sponsor: 'T. Iyer, VP Distribution Operations',
      status: 'On Track',
      startDate: '2026-01-05',
      targetDate: '2026-06-30',
      notes: 'All Tier-1 reports now on a fixed weekly schedule. Tier-2 report backlog cleared.',
      resourceRisks: 'None currently — coverage plan in place for reporting analyst PTO.',
      goals: [
        { id: Utils_uid(), description: 'Move all Tier-1 reports to a fixed schedule', target: '100% on fixed cadence', status: 'Complete' },
        { id: Utils_uid(), description: 'Publish reporting SLA to stakeholders', target: 'SLA published and adopted', status: 'On Track' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'On-Time Report Delivery', baseline: 71, target: 98, current: 95, unit: '%', frequency: 'Weekly', status: 'On Track' },
        { id: Utils_uid(), name: 'Late Reports / Month', baseline: 14, target: 1, current: 2, unit: 'reports', frequency: 'Monthly', status: 'On Track' }
      ],
      roadmap: (() => {
        const r = emptyRoadmap('Complete');
        r.Q2.months.Apr.status = 'On Track'; r.Q2.months.May.status = 'On Track'; r.Q2.months.Jun.status = 'On Track';
        return r;
      })()
    },
    {
      id: 'A3-005',
      strategicObjective: 'Serve as a High Performance Team',
      initiative: 'Team Engagement',
      goal: 'Raise team engagement and retention through structured growth paths, recognition, and workload balance.',
      lead: 'Neeshant Sharma',
      sponsor: 'R. Alvarez, Director Supply Chain Analytics',
      status: 'On Track',
      startDate: '2026-01-10',
      targetDate: '2026-12-15',
      notes: 'Quarterly skip-levels started. Engagement pulse survey scheduled for end of Q2.',
      resourceRisks: 'None identified.',
      goals: [
        { id: Utils_uid(), description: 'Launch quarterly skip-level check-ins', target: '4 cycles completed', status: 'On Track' },
        { id: Utils_uid(), description: 'Improve engagement survey score', target: '+15 pts vs FY25', status: 'On Track' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'Engagement Survey Score', baseline: 62, target: 77, current: 68, unit: 'pts', frequency: 'Quarterly', status: 'On Track' },
        { id: Utils_uid(), name: 'Voluntary Attrition', baseline: 18, target: 8, current: 11, unit: '%', frequency: 'Quarterly', status: 'On Track' }
      ],
      roadmap: (() => {
        const r = emptyRoadmap('Not Started');
        r.Q1.months.Jan.status = 'Complete'; r.Q1.months.Feb.status = 'Complete'; r.Q1.months.Mar.status = 'On Track';
        r.Q2.months.Apr.status = 'On Track'; r.Q2.months.May.status = 'Not Started'; r.Q2.months.Jun.status = 'Not Started';
        return r;
      })()
    },
    {
      id: 'A3-006',
      strategicObjective: 'Establish North American Supply Chain Governance Program',
      initiative: 'Regional Governance Framework',
      goal: 'Stand up a unified governance structure across US, Canada and Mexico supply chain functions with shared KPIs and cadence.',
      lead: 'Carlos Reyes',
      sponsor: 'M. Chen, SVP North America Supply Chain',
      status: 'At Risk',
      startDate: '2026-02-15',
      targetDate: '2027-01-31',
      notes: 'Charter approved. Mexico region alignment meetings delayed due to leadership transition.',
      resourceRisks: 'Mexico region lacks a dedicated governance lead; interim coverage from HQ team.',
      goals: [
        { id: Utils_uid(), description: 'Publish unified governance charter', target: 'Charter signed by all 3 regions', status: 'On Track' },
        { id: Utils_uid(), description: 'Stand up monthly tri-region steering cadence', target: '12 sessions/year', status: 'At Risk' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'Regions Onboarded', baseline: 0, target: 3, current: 1, unit: 'regions', frequency: 'Quarterly', status: 'At Risk' },
        { id: Utils_uid(), name: 'Steering Sessions Held', baseline: 0, target: 12, current: 2, unit: 'sessions', frequency: 'Monthly', status: 'At Risk' }
      ],
      roadmap: (() => {
        const r = emptyRoadmap('Not Started');
        r.Q1.months.Feb.status = 'Complete'; r.Q1.months.Mar.status = 'On Track';
        r.Q2.months.Apr.status = 'At Risk'; r.Q2.months.May.status = 'At Risk'; r.Q2.months.Jun.status = 'Not Started';
        return r;
      })()
    },
    {
      id: 'A3-007',
      strategicObjective: 'Establish North American Supply Chain Governance Program',
      initiative: 'KPI Standardization',
      goal: 'Define a single set of standardized supply chain KPIs and definitions to be used consistently across all NA sites.',
      lead: 'Dana Whitfield',
      sponsor: 'M. Chen, SVP North America Supply Chain',
      status: 'Not Started',
      startDate: '2026-05-01',
      targetDate: '2026-12-31',
      notes: 'Kickoff scheduled for early Q2 pending governance charter sign-off (A3-006).',
      resourceRisks: 'Sequenced behind A3-006; slippage there will delay this initiative.',
      goals: [
        { id: Utils_uid(), description: 'Publish standardized KPI dictionary', target: 'Dictionary v1 approved', status: 'Not Started' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'KPIs Standardized', baseline: 0, target: 25, current: 0, unit: 'KPIs', frequency: 'Quarterly', status: 'Not Started' }
      ],
      roadmap: emptyRoadmap('Not Started')
    },
    {
      id: 'A3-008',
      strategicObjective: 'Deliver Operational Excellence',
      initiative: 'Transportation Cost Reduction',
      goal: 'Reduce inbound and outbound freight cost per unit through carrier mix optimization and load consolidation.',
      lead: 'Marcus Webb',
      sponsor: 'T. Iyer, VP Distribution Operations',
      status: 'Complete',
      startDate: '2025-10-01',
      targetDate: '2026-03-31',
      notes: 'Program closed out under budget. Savings validated by finance; playbook handed to transportation team for BAU.',
      resourceRisks: 'None — initiative closed.',
      goals: [
        { id: Utils_uid(), description: 'Reduce freight cost per unit', target: '-12% vs FY25 baseline', status: 'Complete' }
      ],
      kpis: [
        { id: Utils_uid(), name: 'Freight Cost / Unit', baseline: 4.35, target: 3.83, current: 3.79, unit: '$', frequency: 'Monthly', status: 'Complete' }
      ],
      roadmap: (() => {
        const r = emptyRoadmap('Complete');
        return r;
      })()
    }
  ];
  return { version: 1, a3s };
}

// Small helper used only during seed construction (Utils not yet guaranteed at parse time in all environments)
function Utils_uid() {
  return 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

const Store = (() => {
  const KEY = 'a3StrategyHub_data_v1';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const seeded = seedData();
        localStorage.setItem(KEY, JSON.stringify(seeded));
        return seeded;
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error('Store load failed, reseeding', e);
      const seeded = seedData();
      localStorage.setItem(KEY, JSON.stringify(seeded));
      return seeded;
    }
  }

  let state = load();

  function persist() {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function getAll() {
    return state.a3s;
  }

  function getById(id) {
    return state.a3s.find(a => a.id === id) || null;
  }

  function nextId() {
    return Utils.genId('A3-', state.a3s.map(a => a.id));
  }

  function create(a3) {
    const record = Object.assign({
      id: nextId(),
      status: 'Not Started',
      goals: [],
      kpis: [],
      roadmap: emptyRoadmap('Not Started'),
      notes: '',
      resourceRisks: ''
    }, a3);
    state.a3s.unshift(record);
    persist();
    return record;
  }

  function update(id, patch) {
    const a3 = getById(id);
    if (!a3) return null;
    Object.assign(a3, patch);
    persist();
    return a3;
  }

  function remove(id) {
    state.a3s = state.a3s.filter(a => a.id !== id);
    persist();
  }

  // Goals
  function addGoal(a3Id, goal) {
    const a3 = getById(a3Id);
    if (!a3) return null;
    const g = Object.assign({ id: Utils.uid(), status: 'Not Started' }, goal);
    a3.goals.push(g);
    persist();
    return g;
  }
  function updateGoal(a3Id, goalId, patch) {
    const a3 = getById(a3Id);
    if (!a3) return null;
    const g = a3.goals.find(x => x.id === goalId);
    if (!g) return null;
    Object.assign(g, patch);
    persist();
    return g;
  }
  function removeGoal(a3Id, goalId) {
    const a3 = getById(a3Id);
    if (!a3) return;
    a3.goals = a3.goals.filter(x => x.id !== goalId);
    persist();
  }

  // KPIs
  function addKpi(a3Id, kpi) {
    const a3 = getById(a3Id);
    if (!a3) return null;
    const k = Object.assign({ id: Utils.uid(), status: 'Not Started' }, kpi);
    a3.kpis.push(k);
    persist();
    return k;
  }
  function updateKpi(a3Id, kpiId, patch) {
    const a3 = getById(a3Id);
    if (!a3) return null;
    const k = a3.kpis.find(x => x.id === kpiId);
    if (!k) return null;
    Object.assign(k, patch);
    persist();
    return k;
  }
  function removeKpi(a3Id, kpiId) {
    const a3 = getById(a3Id);
    if (!a3) return;
    a3.kpis = a3.kpis.filter(x => x.id !== kpiId);
    persist();
  }

  // Roadmap
  function setMonthStatus(a3Id, quarter, month, status) {
    const a3 = getById(a3Id);
    if (!a3) return;
    if (!a3.roadmap[quarter]) a3.roadmap[quarter] = { months: {} };
    if (!a3.roadmap[quarter].months[month]) a3.roadmap[quarter].months[month] = {};
    a3.roadmap[quarter].months[month].status = status;
    persist();
  }

  function resetToSeed() {
    state = seedData();
    persist();
  }

  function bulkImport(records) {
    records.forEach(r => {
      const record = Object.assign({
        id: nextId(),
        status: 'Not Started',
        goals: [],
        kpis: [],
        roadmap: emptyRoadmap('Not Started'),
        notes: '',
        resourceRisks: ''
      }, r);
      state.a3s.unshift(record);
    });
    persist();
  }

  return {
    getAll, getById, create, update, remove,
    addGoal, updateGoal, removeGoal,
    addKpi, updateKpi, removeKpi,
    setMonthStatus, resetToSeed, bulkImport, nextId
  };
})();
