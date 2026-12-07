const STYLE_ID = 'chb-longevity-dashboard-styles';

const LAB_PRESETS = {
  optimal: {
    glu: 88,
    ins: 5.0,
    tg: 76,
    hdl: 64,
    scr: 0.88,
    apo: '80, 158',
    fib: '38, 21, 22, 245',
    sex: 'female'
  },
  'metabolic-watch': {
    glu: 108,
    ins: 11.4,
    tg: 165,
    hdl: 44,
    scr: 0.95,
    apo: '112, 135',
    fib: '44, 28, 34, 230',
    sex: 'female'
  },
  'lipid-check': {
    glu: 96,
    ins: 7.8,
    tg: 195,
    hdl: 41,
    scr: 1.15,
    apo: '128, 128',
    fib: '52, 44, 52, 190',
    sex: 'male'
  }
};

function injectScopedStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #longevity-dashboard-panel .howto-disclosure {
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      padding: 12px 0;
      margin-bottom: 16px;
      background: transparent;
    }
    #longevity-dashboard-panel .howto-disclosure summary {
      cursor: pointer;
      font-family: var(--font-ui);
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--ink, #10201b);
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    #longevity-dashboard-panel .howto-disclosure summary::-webkit-details-marker {
      display: none;
    }
    #longevity-dashboard-panel .howto-steps {
      margin: 10px 0 2px;
      padding-left: 20px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
      line-height: 1.55;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    #longevity-dashboard-panel .preset-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
      padding: 10px 0;
      margin-bottom: 16px;
      border-bottom: 1px solid var(--border, #d4dcd5);
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
    }
    #longevity-dashboard-panel .preset-bar-label {
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #longevity-dashboard-panel .preset-link {
      appearance: none;
      background: transparent;
      border: none;
      padding: 2px 0;
      font-family: var(--font-ui);
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--accent, #145c4b);
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
    }
    #longevity-dashboard-panel .preset-link:hover {
      color: var(--accent-hover, #0d4538);
    }
    #longevity-dashboard-panel .preset-link.is-active {
      color: var(--ink, #10201b);
      text-decoration-thickness: 2px;
    }
    #longevity-dashboard-panel .split-workbench {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
      gap: 24px;
      align-items: start;
    }
    #longevity-dashboard-panel .workbench-col {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 0;
    }
    #longevity-dashboard-panel .slider-card,
    #longevity-dashboard-panel .slider-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 14px 0;
      background: transparent;
      border: none;
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
    }
    #longevity-dashboard-panel .slider-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    #longevity-dashboard-panel .slider-head label {
      margin: 0;
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #longevity-dashboard-panel .slider-pair {
      display: grid;
      grid-template-columns: 1fr 86px;
      gap: 10px;
      align-items: center;
    }
    #longevity-dashboard-panel .slider-pair input[type="range"] {
      padding: 0;
      margin: 0;
      border: none;
      background: transparent;
      accent-color: var(--accent, #145c4b);
      cursor: pointer;
      height: 24px;
      box-shadow: none;
    }
    #longevity-dashboard-panel .slider-pair input[type="number"] {
      padding: 6px 8px;
      font-size: var(--text-sm, 0.8125rem);
      text-align: right;
      background: var(--paper, #fafbf8);
      font-variant-numeric: tabular-nums;
    }
    #longevity-dashboard-panel .seg-toggle {
      display: inline-flex;
      width: 100%;
      border: none;
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      background: var(--paper-2, #f0f3ee);
      padding: 4px;
      gap: 4px;
    }
    #longevity-dashboard-panel .seg-btn {
      flex: 1;
      border: none;
      border-radius: 6px;
      padding: 8px 12px;
      font-family: var(--font-ui);
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--muted, #42564f);
      background: transparent;
      cursor: pointer;
      transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #longevity-dashboard-panel .seg-btn.active {
      background: var(--paper, #fafbf8);
      color: var(--accent, #145c4b);
    }
    #longevity-dashboard-panel .gauges-stack {
      display: flex;
      flex-direction: column;
      gap: 0;
      border-top: 1px solid var(--border, #d4dcd5);
    }
    #longevity-dashboard-panel .gauge-card {
      background: transparent;
      border: none;
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      padding: 14px 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    #longevity-dashboard-panel .gauge-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }
    #longevity-dashboard-panel .gauge-name {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #longevity-dashboard-panel .gauge-readout {
      display: flex;
      align-items: baseline;
      gap: 10px;
      font-variant-numeric: tabular-nums;
    }
    #longevity-dashboard-panel .gauge-value {
      font-size: var(--text-body, 0.9375rem);
      font-weight: 700;
      color: var(--ink, #10201b);
    }
    #longevity-dashboard-panel .gauge-status {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      white-space: nowrap;
    }
    #longevity-dashboard-panel .gauge-status.optimal {
      color: #145c4b;
    }
    #longevity-dashboard-panel .gauge-status.watch {
      color: #a85513;
    }
    #longevity-dashboard-panel .gauge-status.discuss {
      color: #a62626;
    }
    #longevity-dashboard-panel .gauge-status.na {
      color: var(--muted, #42564f);
    }
    #longevity-dashboard-panel .gauge-track {
      position: relative;
      height: 10px;
      border-radius: 99px;
      display: flex;
      overflow: visible;
      background: var(--paper-2, #f0f3ee);
    }
    #longevity-dashboard-panel .gauge-seg {
      height: 100%;
    }
    #longevity-dashboard-panel .gauge-seg,
    #longevity-dashboard-panel .gauge-marker {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    #longevity-dashboard-panel .gauge-seg:first-child {
      border-top-left-radius: 99px;
      border-bottom-left-radius: 99px;
    }
    #longevity-dashboard-panel .gauge-seg.last-band {
      border-top-right-radius: 99px;
      border-bottom-right-radius: 99px;
    }
    #longevity-dashboard-panel .gauge-seg.optimal {
      background: #10b981;
    }
    #longevity-dashboard-panel .gauge-seg.watch {
      background: #f59e0b;
    }
    #longevity-dashboard-panel .gauge-seg.discuss {
      background: #ef4444;
    }
    #longevity-dashboard-panel .gauge-marker {
      position: absolute;
      top: 50%;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #10201b;
      border: 2.5px solid #ffffff;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
      transform: translate(-50%, -50%);
      left: 50%;
      transition: left 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
      pointer-events: none;
    }
    #longevity-dashboard-panel .gauge-scale {
      display: flex;
      justify-content: space-between;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
      font-variant-numeric: tabular-nums;
    }
    #longevity-dashboard-panel .agency-callout {
      background: var(--paper-2, #f0f3ee);
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    #longevity-dashboard-panel .agency-callout-title {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 700;
      color: var(--ink, #10201b);
    }
    #longevity-dashboard-panel .agency-callout-sub {
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
      line-height: 1.45;
    }
    #longevity-dashboard-panel .agency-question-list {
      margin: 2px 0 0;
      padding-left: 20px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
      line-height: 1.5;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    #longevity-dashboard-panel .trend-chart-wrap {
      background: var(--paper-2, #f0f3ee);
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 0;
    }
    #longevity-dashboard-panel .trend-chart-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    #longevity-dashboard-panel .trend-chart-title {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #longevity-dashboard-panel .trend-legend {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
    }
    #longevity-dashboard-panel .trend-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 4px;
    }
    #longevity-dashboard-panel .trend-svg {
      width: 100%;
      height: auto;
      display: block;
    }
    #longevity-dashboard-panel .trend-line-anim {
      stroke-dasharray: 1200;
      stroke-dashoffset: 1200;
      animation: chb-draw-line 650ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    #longevity-dashboard-panel .pro-inline-note {
      background: var(--pro-soft, #f8ece0);
      border: none;
      border-top: 1px solid #ebc9a5;
      border-bottom: 1px solid #ebc9a5;
      padding: 14px 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
      line-height: 1.5;
    }
    #longevity-dashboard-panel pre.output {
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      font-family: var(--font-ui);
    }
    @keyframes chb-draw-line {
      to {
        stroke-dashoffset: 0;
      }
    }
    @media (max-width: 900px) {
      #longevity-dashboard-panel .split-workbench {
        grid-template-columns: 1fr;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      #longevity-dashboard-panel .trend-line-anim {
        animation: none;
        stroke-dashoffset: 0;
      }
    }
    @media print {
      #longevity-dashboard-panel .split-workbench {
        display: block;
      }
      #longevity-dashboard-panel .workbench-col:first-child,
      #longevity-dashboard-panel .pro-inline-note {
        display: none !important;
      }
      #longevity-dashboard-panel .gauge-card,
      #longevity-dashboard-panel .agency-callout,
      #longevity-dashboard-panel .trend-chart-wrap {
        break-inside: avoid;
        margin-bottom: 10px;
      }
    }
  `;
  document.head.appendChild(style);
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function extractPresetKey(payload, moduleId) {
  if (!payload) return null;
  if (typeof payload === 'string') return payload;
  if (typeof payload === 'object') {
    if (payload.moduleId && payload.moduleId !== moduleId) return null;
    if (payload.module && payload.module !== moduleId) return null;
    return payload.preset || payload.presetId || payload.scenario || payload.scenarioId || payload.key || null;
  }
  return null;
}

export function calcHomaIr(glu, ins) {
  const g = Number(glu);
  const i = Number(ins);
  if (!Number.isFinite(g) || !Number.isFinite(i) || g <= 0 || i < 0) return null;
  return round2((g * i) / 405.0);
}

export function calcFib4(age, ast, alt, plt) {
  const ag = Number(age);
  const as = Number(ast);
  const al = Number(alt);
  const pl = Number(plt);
  if (!Number.isFinite(ag) || !Number.isFinite(as) || !Number.isFinite(al) || !Number.isFinite(pl)) return null;
  if (ag <= 0 || as < 0 || al <= 0 || pl <= 0) return null;
  return round2((ag * as) / (pl * Math.sqrt(al)));
}

export function calcLipidRatios(apob, apoa1, tg, hdl) {
  const b = Number(apob);
  const a1 = Number(apoa1);
  const t = Number(tg);
  const h = Number(hdl);
  return {
    apob_apoa1: Number.isFinite(b) && Number.isFinite(a1) && b > 0 && a1 > 0 ? round2(b / a1) : null,
    tg_hdl: Number.isFinite(t) && Number.isFinite(h) && t > 0 && h > 0 ? round2(t / h) : null
  };
}

export function calcEgfr2021(scr, age, sex) {
  const s = Number(scr), a = Number(age);
  if (!Number.isFinite(s) || !Number.isFinite(a) || s <= 0 || a <= 0) return null;
  const isFemale = String(sex || '').toLowerCase().startsWith('f');
  const k = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const mult = isFemale ? 1.012 : 1.0;
  const val = 142 * (Math.min(s / k, 1) ** alpha) * (Math.max(s / k, 1) ** -1.2) * (0.9938 ** a) * mult;
  return Number(val.toFixed(1));
}

function formatRatio(val, decimals = 2) {
  return val === null || val === undefined ? 'N/A' : Number(val).toFixed(decimals);
}

function formatBiomarkerReport(metrics) {
  return [
    'Biomarker ratio summary',
    `HOMA-IR: ${formatRatio(metrics.HOMA_IR)} (Optimal reference: < 1.50; insulin resistance screen: >= 2.50)`,
    `FIB-4: ${formatRatio(metrics.FIB_4)} (Low fibrosis risk reference: < 1.30 for age under 65)`,
    `eGFR 2021: ${formatRatio(metrics.eGFR_2021, 1)} mL/min/1.73m2 (Optimal filtration reference: >= 90.0)`,
    `ApoB/ApoA1: ${formatRatio(metrics.Lipid_Ratios.apob_apoa1)} (Optimal reference: < 0.70)`,
    `TG/HDL: ${formatRatio(metrics.Lipid_Ratios.tg_hdl)} (Optimal metabolic reference: < 1.50; standard: < 2.00)`
  ].join('\n');
}

function buildClinicianActionItems(metrics, inputs) {
  const items = [];
  const homa = metrics.HOMA_IR;
  const fib4 = metrics.FIB_4;
  const egfr = metrics.eGFR_2021;
  const apobRatio = metrics.Lipid_Ratios?.apob_apoa1;
  const tgHdl = metrics.Lipid_Ratios?.tg_hdl;

  if (homa !== null && homa >= 1.5) {
    items.push(
      `HOMA-IR is ${homa.toFixed(2)} (Watch/Discuss >= 1.50): Ask your clinician whether pairing fasting insulin with HbA1c or reviewing post-meal glucose spikes can catch early insulin resistance.`
    );
  }

  if ((tgHdl !== null && tgHdl >= 2.0) || (apobRatio !== null && apobRatio >= 0.7)) {
    const parts = [];
    if (apobRatio !== null && apobRatio >= 0.7) {
      parts.push(`ApoB/ApoA1 ${apobRatio.toFixed(2)}`);
    }
    if (tgHdl !== null && tgHdl >= 2.0) {
      parts.push(`TG/HDL ${tgHdl.toFixed(2)}`);
    }
    if (Number.isFinite(inputs?.apob)) {
      parts.push(`ApoB ${inputs.apob} mg/dL`);
    }
    items.push(
      `Lipid balance flagged (${parts.join(', ')}): Ask about ordering a one-time Lp(a) test and setting an individualized ApoB particle target.`
    );
  } else if (tgHdl !== null && tgHdl >= 1.5) {
    items.push(
      `TG/HDL is ${tgHdl.toFixed(2)} (Watch >= 1.50): Ask how carbohydrate timing, omega-3 intake, and repeat fasting triglycerides fit your preventive plan.`
    );
  }

  if (fib4 !== null && fib4 >= 1.3) {
    items.push(
      `FIB-4 is ${fib4.toFixed(2)} (Watch/Discuss >= 1.30): Ask whether repeat liver enzymes (AST/ALT) or transient elastography (FibroScan) is appropriate to check for fatty liver.`
    );
  }

  if (egfr !== null && egfr < 60) {
    items.push(
      `eGFR 2021 is ${egfr.toFixed(1)} mL/min (Discuss < 60): Ask about confirming filtration with a cystatin C blood test, a urine albumin-to-creatinine check, and reviewing kidney-cleared medications.`
    );
  } else if (egfr !== null && egfr < 90) {
    items.push(
      `eGFR 2021 is ${egfr.toFixed(1)} mL/min (Watch 60 to 89): Ask whether a cystatin C confirmation helps separate muscle mass or hydration effects from true filtration changes.`
    );
  }

  if (items.length === 0) {
    items.push(
      'All calculated ratios currently sit in the Optimal range: Ask your clinician how often to repeat fasting insulin, ApoB, and a standard metabolic panel as a baseline.'
    );
    items.push(
      'Ask whether a one-time Lp(a) lipoprotein check has been documented alongside your favorable ApoB/ApoA1 balance.'
    );
    items.push(
      'Confirm whether current nutrition, strength training, and sleep habits support keeping HOMA-IR below 1.50 over time.'
    );
  } else if (items.length < 3) {
    items.push(
      'Bring prior lab dates to compare longitudinal direction across HOMA-IR, ApoB, liver enzymes, and eGFR rather than a single snapshot alone.'
    );
  }

  return items.slice(0, 4);
}

function buildTier0QuestionSheet(metrics, inputs) {
  const notes = buildClinicianActionItems(metrics, inputs);
  return [
    formatBiomarkerReport(metrics),
    '',
    'Preventive clinician question sheet',
    ...notes.map((n, idx) => `${idx + 1}. ${n}`)
  ].join('\n');
}

const GAUGE_CONFIGS = [
  {
    key: 'HOMA_IR',
    label: 'HOMA-IR',
    min: 0,
    max: 4.5,
    decimals: 2,
    unit: '',
    scaleLabels: ['0', '1.5', '2.5', '4.5+'],
    bands: [
      { tone: 'optimal', to: 1.5 },
      { tone: 'watch', to: 2.5 },
      { tone: 'discuss', to: 4.5 }
    ],
    classify: v => (v < 1.5 ? { tone: 'optimal', label: 'Optimal' } : v < 2.5 ? { tone: 'watch', label: 'Watch' } : { tone: 'discuss', label: 'Discuss' })
  },
  {
    key: 'FIB_4',
    label: 'FIB-4',
    min: 0,
    max: 3.5,
    decimals: 2,
    unit: '',
    scaleLabels: ['0', '1.3', '2.67', '3.5+'],
    bands: [
      { tone: 'optimal', to: 1.3 },
      { tone: 'watch', to: 2.67 },
      { tone: 'discuss', to: 3.5 }
    ],
    classify: v => (v < 1.3 ? { tone: 'optimal', label: 'Optimal' } : v < 2.67 ? { tone: 'watch', label: 'Watch' } : { tone: 'discuss', label: 'Discuss' })
  },
  {
    key: 'eGFR_2021',
    label: 'eGFR 2021',
    min: 20,
    max: 130,
    decimals: 1,
    unit: ' mL/min',
    scaleLabels: ['20', '60', '90', '130'],
    bands: [
      { tone: 'discuss', to: 60 },
      { tone: 'watch', to: 90 },
      { tone: 'optimal', to: 130 }
    ],
    classify: v => (v >= 90 ? { tone: 'optimal', label: 'Optimal' } : v >= 60 ? { tone: 'watch', label: 'Watch' } : { tone: 'discuss', label: 'Discuss' })
  },
  {
    key: 'apob_apoa1',
    label: 'ApoB / ApoA1',
    min: 0.2,
    max: 1.4,
    decimals: 2,
    unit: '',
    scaleLabels: ['0.2', '0.7', '0.9', '1.4+'],
    bands: [
      { tone: 'optimal', to: 0.7 },
      { tone: 'watch', to: 0.9 },
      { tone: 'discuss', to: 1.4 }
    ],
    classify: v => (v < 0.7 ? { tone: 'optimal', label: 'Optimal' } : v < 0.9 ? { tone: 'watch', label: 'Watch' } : { tone: 'discuss', label: 'Discuss' })
  },
  {
    key: 'tg_hdl',
    label: 'TG / HDL',
    min: 0,
    max: 4.5,
    decimals: 2,
    unit: '',
    scaleLabels: ['0', '1.5', '2.5', '4.5+'],
    bands: [
      { tone: 'optimal', to: 1.5 },
      { tone: 'watch', to: 2.5 },
      { tone: 'discuss', to: 4.5 }
    ],
    classify: v => (v < 1.5 ? { tone: 'optimal', label: 'Optimal' } : v < 2.5 ? { tone: 'watch', label: 'Watch' } : { tone: 'discuss', label: 'Discuss' })
  }
];

export const longevityDashboardModule = {
  meta: {
    id: 'longevity-dashboard',
    title: 'Longevity Lab Dashboard',
    subtitle: 'Adjust biomarkers interactively to visualize insulin resistance, liver fibrosis, kidney filtration, and lipid risk ratios locally.',
    backdrop: 'sanctuary',
    isPro: true
  },
  mountId: 0,
  _pyDebounceTimer: null,
  _scenarioHandler: null,
  _clearPyTimer() {
    if (this._pyDebounceTimer !== null) {
      clearTimeout(this._pyDebounceTimer);
      this._pyDebounceTimer = null;
    }
  },
  onUnmount() {
    this.mountId += 1;
    this._clearPyTimer();
    if (typeof window !== 'undefined' && this._scenarioHandler) {
      window.removeEventListener('chb:scenario', this._scenarioHandler);
      this._scenarioHandler = null;
    }
  },
  render(root, ctx) {
    this.onUnmount();
    const currentMountId = ++this.mountId;
    injectScopedStyles();

    root.innerHTML = `
      <section class="module-panel" id="longevity-dashboard-panel">
        <header class="module-header">
          <h2>Personal biomarker and longevity lab dashboard</h2>
          <p class="module-desc no-print">Instant deterministic ratios (HOMA-IR, FIB-4, eGFR 2021, ApoB/ApoA1, TG/HDL) calculated locally with optional Pyodide Wasm cross-verification. Save local snapshots to chart longitudinal trends.</p>
        </header>

        <details class="howto-disclosure no-print">
          <summary>How to use this longevity biomarker dashboard</summary>
          <ol class="howto-steps">
            <li>Slide or enter values from any Quest or LabCorp PDF, or load a sample profile below.</li>
            <li>Read the 5 clinical range gauges (Optimal, Watch, Discuss) updated instantaneously on your device.</li>
            <li>Review the targeted clinician question brief and print your scorecard for an annual physical.</li>
          </ol>
        </details>

        <div class="preset-bar no-print" aria-label="Realistic lab sample profiles">
          <span class="preset-bar-label">Sample lab panels:</span>
          <button type="button" class="preset-link" data-preset="optimal">Optimal preventive profile</button>
          <button type="button" class="preset-link" data-preset="metabolic-watch">Early insulin resistance</button>
          <button type="button" class="preset-link" data-preset="lipid-check">Elevated lipid &amp; liver check</button>
        </div>

        <div class="split-workbench">
          <div class="workbench-col no-print">
            <div class="slider-field">
              <div class="slider-head">
                <label for="lab-glu">Fasting glucose (mg/dL)</label>
              </div>
              <div class="slider-pair">
                <input id="lab-glu-range" type="range" min="60" max="200" step="1" value="88" aria-label="Fasting glucose slider" />
                <input id="lab-glu" type="number" min="40" max="400" step="any" value="88" />
              </div>
            </div>

            <div class="slider-field">
              <div class="slider-head">
                <label for="lab-ins">Fasting insulin (uIU/mL)</label>
              </div>
              <div class="slider-pair">
                <input id="lab-ins-range" type="range" min="1" max="35" step="0.1" value="5.0" aria-label="Fasting insulin slider" />
                <input id="lab-ins" type="number" min="0.5" max="100" step="any" value="5.0" />
              </div>
            </div>

            <div class="slider-field">
              <div class="slider-head">
                <label for="lab-tg">Triglycerides (mg/dL)</label>
              </div>
              <div class="slider-pair">
                <input id="lab-tg-range" type="range" min="30" max="400" step="1" value="76" aria-label="Triglycerides slider" />
                <input id="lab-tg" type="number" min="10" max="1500" step="any" value="76" />
              </div>
            </div>

            <div class="slider-field">
              <div class="slider-head">
                <label for="lab-hdl">HDL (mg/dL)</label>
              </div>
              <div class="slider-pair">
                <input id="lab-hdl-range" type="range" min="20" max="120" step="1" value="64" aria-label="HDL slider" />
                <input id="lab-hdl" type="number" min="10" max="200" step="any" value="64" />
              </div>
            </div>

            <div class="slider-field">
              <div class="slider-head">
                <label for="lab-scr">Serum creatinine (mg/dL)</label>
              </div>
              <div class="slider-pair">
                <input id="lab-scr-range" type="range" min="0.4" max="2.5" step="0.05" value="0.88" aria-label="Serum creatinine slider" />
                <input id="lab-scr" type="number" min="0.2" max="10" step="any" value="0.88" />
              </div>
            </div>

            <div class="field-grid">
              <div class="field-group">
                <label for="lab-apo">ApoB, ApoA1 (comma-separated)</label>
                <input id="lab-apo" value="80, 158" />
              </div>
              <div class="field-group">
                <label for="lab-fib">Age, AST, ALT, Platelets (comma-separated)</label>
                <input id="lab-fib" value="38, 21, 22, 245" />
              </div>
            </div>

            <div class="field-group">
              <label>Sex (for CKD-EPI eGFR 2021)</label>
              <div class="seg-toggle" id="lab-sex-group" role="radiogroup" aria-label="Sex for eGFR 2021">
                <button type="button" class="seg-btn active" data-sex="female" aria-pressed="true">Female</button>
                <button type="button" class="seg-btn" data-sex="male" aria-pressed="false">Male</button>
              </div>
            </div>

            <div class="action-bar">
              <button type="button" class="btn" id="save-lab-btn">Save snapshot to local trend</button>
              <button type="button" class="btn-secondary" id="calc-free-btn">Compute biomarker ratios</button>
            </div>

            <div class="pro-inline-note no-print">
              <span>Want plain-English MedGemma 2 E4B narrative decoding across all biomarkers?</span>
              <button type="button" id="decode-pro-btn">Decode with MedGemma 2 (Pro)</button>
            </div>
          </div>

          <div class="workbench-col">
            <div class="gauges-stack" id="lab-gauges"></div>
            <div class="agency-callout" id="lab-agency-callout" aria-live="polite">
              <span class="agency-callout-title">Preventive action and clinician question brief</span>
              <span class="agency-callout-sub" id="lab-agency-sub">Updates live as you adjust biomarkers.</span>
              <ol class="agency-question-list" id="lab-agency-questions"></ol>
            </div>
            <div class="trend-chart-wrap" id="lab-trend-wrap"></div>
          </div>
        </div>

        <div class="output-section" id="lab-out-wrap" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="lab-meta-note">Computed locally in browser (Tier-0)</span>
            <button type="button" class="btn btn-secondary" id="print-lab-btn">Print scorecard</button>
          </div>
          <pre class="output" id="lab-out"></pre>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench (consumer-health-bench.pages.dev). Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Deterministic biomarker math for educational wellness tracking only. Discuss lab results with a licensed clinician.</div>
      </section>
    `;

    const gaugesEl = root.querySelector('#lab-gauges');
    const agencySubEl = root.querySelector('#lab-agency-sub');
    const agencyQuestionsEl = root.querySelector('#lab-agency-questions');
    const trendWrap = root.querySelector('#lab-trend-wrap');
    const outWrap = root.querySelector('#lab-out-wrap');
    const out = root.querySelector('#lab-out');
    const metaNote = root.querySelector('#lab-meta-note');
    const printBtn = root.querySelector('#print-lab-btn');
    const presetLinks = Array.from(root.querySelectorAll('.preset-link[data-preset]'));

    let selectedSex = 'female';
    let verifyRunId = 0;
    const gaugeRefs = new Map();

    // Build 5 clinical range gauges once so marker CSS transitions glide smoothly on slider updates
    GAUGE_CONFIGS.forEach(cfg => {
      const card = document.createElement('div');
      card.className = 'gauge-card';

      const top = document.createElement('div');
      top.className = 'gauge-top';

      const nameEl = document.createElement('span');
      nameEl.className = 'gauge-name';
      nameEl.textContent = cfg.label;

      const readout = document.createElement('div');
      readout.className = 'gauge-readout';

      const valEl = document.createElement('span');
      valEl.className = 'gauge-value';
      valEl.textContent = 'N/A';

      const statusEl = document.createElement('span');
      statusEl.className = 'gauge-status na';
      statusEl.textContent = 'N/A';

      readout.appendChild(valEl);
      readout.appendChild(statusEl);
      top.appendChild(nameEl);
      top.appendChild(readout);

      const track = document.createElement('div');
      track.className = 'gauge-track';

      const span = cfg.max - cfg.min;
      let prev = cfg.min;
      cfg.bands.forEach((band, idx) => {
        const seg = document.createElement('div');
        seg.className = `gauge-seg ${band.tone}${idx === cfg.bands.length - 1 ? ' last-band' : ''}`;
        const widthPct = ((band.to - prev) / span) * 100;
        seg.style.width = `${widthPct.toFixed(2)}%`;
        track.appendChild(seg);
        prev = band.to;
      });

      const marker = document.createElement('div');
      marker.className = 'gauge-marker';
      track.appendChild(marker);

      const scale = document.createElement('div');
      scale.className = 'gauge-scale';
      cfg.scaleLabels.forEach(lbl => {
        const s = document.createElement('span');
        s.textContent = lbl;
        scale.appendChild(s);
      });

      card.appendChild(top);
      card.appendChild(track);
      card.appendChild(scale);
      gaugesEl.appendChild(card);

      gaugeRefs.set(cfg.key, { cfg, valEl, statusEl, marker });
    });

    function readInputsAndCompute() {
      const glu = Number(root.querySelector('#lab-glu').value);
      const ins = Number(root.querySelector('#lab-ins').value);
      const tg = Number(root.querySelector('#lab-tg').value);
      const hdl = Number(root.querySelector('#lab-hdl').value);
      const scr = Number(root.querySelector('#lab-scr').value);
      const [apob, apoa1] = root.querySelector('#lab-apo').value.split(',').map(v => Number(v.trim()));
      const [age, ast, alt, plt] = root.querySelector('#lab-fib').value.split(',').map(v => Number(v.trim()));

      const metrics = {
        HOMA_IR: calcHomaIr(glu, ins),
        FIB_4: calcFib4(age, ast, alt, plt),
        eGFR_2021: calcEgfr2021(scr, age, selectedSex),
        Lipid_Ratios: calcLipidRatios(apob, apoa1, tg, hdl)
      };

      return {
        inputs: { glu, ins, tg, hdl, scr, sex: selectedSex, apob, apoa1, age, ast, alt, plt },
        metrics
      };
    }

    function updateGauges(metrics) {
      const values = {
        HOMA_IR: metrics.HOMA_IR,
        FIB_4: metrics.FIB_4,
        eGFR_2021: metrics.eGFR_2021,
        apob_apoa1: metrics.Lipid_Ratios.apob_apoa1,
        tg_hdl: metrics.Lipid_Ratios.tg_hdl
      };

      for (const [key, ref] of gaugeRefs.entries()) {
        const val = values[key];
        const { cfg, valEl, statusEl, marker } = ref;

        if (val === null || val === undefined || !Number.isFinite(val)) {
          valEl.textContent = 'N/A';
          statusEl.className = 'gauge-status na';
          statusEl.textContent = 'Incomplete';
          marker.style.opacity = '0.25';
          marker.style.left = '50%';
          continue;
        }

        valEl.textContent = `${val.toFixed(cfg.decimals)}${cfg.unit}`;
        const status = cfg.classify(val);
        statusEl.className = `gauge-status ${status.tone}`;
        statusEl.textContent = status.label;

        const pct = ((val - cfg.min) / (cfg.max - cfg.min)) * 100;
        const clamped = Math.max(2, Math.min(98, pct));
        marker.style.opacity = '1';
        marker.style.left = `${clamped.toFixed(1)}%`;
      }
    }

    function updateClinicianBrief(metrics, inputs) {
      const actionItems = buildClinicianActionItems(metrics, inputs);
      const flaggedCount = [
        metrics.HOMA_IR !== null && metrics.HOMA_IR >= 1.5,
        metrics.FIB_4 !== null && metrics.FIB_4 >= 1.3,
        metrics.eGFR_2021 !== null && metrics.eGFR_2021 < 90,
        metrics.Lipid_Ratios?.apob_apoa1 !== null && metrics.Lipid_Ratios.apob_apoa1 >= 0.7,
        metrics.Lipid_Ratios?.tg_hdl !== null && metrics.Lipid_Ratios.tg_hdl >= 1.5
      ].filter(Boolean).length;

      agencySubEl.textContent =
        flaggedCount > 0
          ? `${flaggedCount} biomarker ratio${flaggedCount === 1 ? '' : 's'} currently in Watch or Discuss range. Bring these tailored questions to your annual physical:`
          : 'All 5 calculated ratios sit in Optimal range. Baseline preventive questions for your clinician:';

      agencyQuestionsEl.textContent = '';
      for (const q of actionItems) {
        const li = document.createElement('li');
        li.textContent = q;
        agencyQuestionsEl.appendChild(li);
      }
    }

    const verifyWithPyodideInBackground = (inputs, metrics, runId) => {
      if (!ctx.python || typeof ctx.python.run !== 'function') return;
      const { glu, ins, tg, hdl, scr, sex, apob, apoa1, age, ast, alt, plt } = inputs;
      const allValid = [glu, ins, tg, hdl, scr, apob, apoa1, age, ast, alt, plt].every(
        n => Number.isFinite(n) && n > 0
      );
      if (!allValid) return;

      const safeSex = sex === 'male' ? 'male' : 'female';

      Promise.resolve()
        .then(() =>
          ctx.python.run(
            `json.dumps({"HOMA_IR": calc_homa_ir(${glu},${ins}), "FIB_4": calc_fib4(${age},${ast},${alt},${plt}), "eGFR_2021": calc_egfr_2021(${scr},${age},"${safeSex}"), "Lipid_Ratios": calc_lipid_ratios(${apob},${apoa1},${tg},${hdl})})`
          )
        )
        .then(raw => {
          if (!root.isConnected || this.mountId !== currentMountId || runId !== verifyRunId) return;
          const pyMetrics = JSON.parse(raw);
          const matches =
            pyMetrics.HOMA_IR === metrics.HOMA_IR &&
            pyMetrics.FIB_4 === metrics.FIB_4 &&
            pyMetrics.eGFR_2021 === metrics.eGFR_2021 &&
            pyMetrics.Lipid_Ratios?.apob_apoa1 === metrics.Lipid_Ratios.apob_apoa1 &&
            pyMetrics.Lipid_Ratios?.tg_hdl === metrics.Lipid_Ratios.tg_hdl;
          if (matches) {
            metaNote.textContent = 'Verified locally with Pyodide Wasm';
          }
        })
        .catch(() => {
          if (!root.isConnected || this.mountId !== currentMountId || runId !== verifyRunId) return;
          metaNote.textContent = 'Computed locally with Tier-0 JS math';
        });
    };

    const renderTrendChart = async () => {
      trendWrap.textContent = '';

      const header = document.createElement('div');
      header.className = 'trend-chart-header';

      const title = document.createElement('span');
      title.className = 'trend-chart-title';
      title.textContent = 'Longitudinal biomarker trends (local vault)';

      const legend = document.createElement('div');
      legend.className = 'trend-legend';

      const homaLeg = document.createElement('span');
      const homaDot = document.createElement('span');
      homaDot.className = 'trend-dot';
      homaDot.style.background = '#145c4b';
      homaLeg.appendChild(homaDot);
      homaLeg.appendChild(document.createTextNode('HOMA-IR'));

      const tgLeg = document.createElement('span');
      const tgDot = document.createElement('span');
      tgDot.className = 'trend-dot';
      tgDot.style.background = '#a85513';
      tgLeg.appendChild(tgDot);
      tgLeg.appendChild(document.createTextNode('TG / HDL'));

      legend.appendChild(homaLeg);
      legend.appendChild(tgLeg);
      header.appendChild(title);
      header.appendChild(legend);
      trendWrap.appendChild(header);

      let entries = [];
      try {
        entries = await ctx.vault.getAll('labs');
      } catch {
        entries = [];
      }

      if (!root.isConnected || this.mountId !== currentMountId) return;

      const points = entries
        .filter(
          item =>
            item?.metrics &&
            (Number.isFinite(item.metrics.HOMA_IR) || Number.isFinite(item.metrics.Lipid_Ratios?.tg_hdl))
        )
        .slice(0, 12)
        .reverse();

      if (points.length < 2) {
        const note = document.createElement('p');
        note.className = 'meta-note';
        note.textContent =
          points.length === 1
            ? '1 snapshot saved locally. Save 1 more snapshot to plot longitudinal HOMA-IR and TG/HDL trends.'
            : 'Click "Save snapshot to local trend" to store lab panels in your browser vault and plot longitudinal trends.';
        trendWrap.appendChild(note);
        return;
      }

      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 520 175');
      svg.setAttribute('class', 'trend-svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Longitudinal HOMA-IR and TG/HDL chart');

      const padL = 40;
      const padR = 18;
      const padT = 18;
      const padB = 30;
      const plotW = 520 - padL - padR;
      const plotH = 175 - padT - padB;

      const allVals = [];
      points.forEach(p => {
        if (Number.isFinite(p.metrics.HOMA_IR)) allVals.push(p.metrics.HOMA_IR);
        if (Number.isFinite(p.metrics.Lipid_Ratios?.tg_hdl)) allVals.push(p.metrics.Lipid_Ratios.tg_hdl);
      });
      const yMax = Math.max(3, Math.ceil(Math.max(...allVals, 2) * 1.15));

      const xFor = idx => (points.length === 1 ? padL + plotW / 2 : padL + (idx / (points.length - 1)) * plotW);
      const yFor = val => padT + plotH - (Math.min(yMax, Math.max(0, val)) / yMax) * plotH;

      [0, yMax / 2, yMax].forEach(tick => {
        const y = yFor(tick);
        const line = document.createElementNS(ns, 'line');
        line.setAttribute('x1', String(padL));
        line.setAttribute('x2', String(520 - padR));
        line.setAttribute('y1', y.toFixed(1));
        line.setAttribute('y2', y.toFixed(1));
        line.setAttribute('stroke', '#d4dcd5');
        line.setAttribute('stroke-width', '1');
        if (tick > 0) line.setAttribute('stroke-dasharray', '3 3');
        svg.appendChild(line);

        const txt = document.createElementNS(ns, 'text');
        txt.setAttribute('x', String(padL - 6));
        txt.setAttribute('y', (y + 4).toFixed(1));
        txt.setAttribute('text-anchor', 'end');
        txt.setAttribute('font-size', '13');
        txt.setAttribute('fill', '#42564f');
        txt.textContent = tick.toFixed(1);
        svg.appendChild(txt);
      });

      const drawSeries = (extractor, color) => {
        const coords = [];
        points.forEach((p, idx) => {
          const val = extractor(p);
          if (Number.isFinite(val)) {
            coords.push({ x: xFor(idx), y: yFor(val), val });
          }
        });
        if (coords.length >= 2) {
          const poly = document.createElementNS(ns, 'polyline');
          poly.setAttribute('fill', 'none');
          poly.setAttribute('stroke', color);
          poly.setAttribute('stroke-width', '2.5');
          poly.setAttribute('stroke-linecap', 'round');
          poly.setAttribute('stroke-linejoin', 'round');
          poly.setAttribute('class', 'trend-line-anim');
          poly.setAttribute('points', coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '));
          svg.appendChild(poly);
        }
        coords.forEach(c => {
          const dot = document.createElementNS(ns, 'circle');
          dot.setAttribute('cx', c.x.toFixed(1));
          dot.setAttribute('cy', c.y.toFixed(1));
          dot.setAttribute('r', '4');
          dot.setAttribute('fill', color);
          dot.setAttribute('stroke', '#ffffff');
          dot.setAttribute('stroke-width', '1.5');
          svg.appendChild(dot);
        });
      };

      drawSeries(p => p.metrics.HOMA_IR, '#145c4b');
      drawSeries(p => p.metrics.Lipid_Ratios?.tg_hdl, '#a85513');

      const labelIndices =
        points.length <= 4
          ? points.map((_, i) => i)
          : [0, Math.floor((points.length - 1) / 2), points.length - 1];

      labelIndices.forEach(idx => {
        const p = points[idx];
        const dateLabel = p.createdAt ? p.createdAt.slice(5, 10) : `#${idx + 1}`;
        const txt = document.createElementNS(ns, 'text');
        txt.setAttribute('x', xFor(idx).toFixed(1));
        txt.setAttribute('y', String(175 - 8));
        txt.setAttribute('text-anchor', idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle');
        txt.setAttribute('font-size', '13');
        txt.setAttribute('fill', '#42564f');
        txt.textContent = dateLabel;
        svg.appendChild(txt);
      });

      trendWrap.appendChild(svg);
    };

    const runLiveComputation = ({ schedulePyodide = true } = {}) => {
      const { inputs, metrics } = readInputsAndCompute();
      updateGauges(metrics);
      updateClinicianBrief(metrics, inputs);

      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      out.textContent = formatBiomarkerReport(metrics);
      metaNote.textContent = 'Computed instantaneously in browser (Tier-0 deterministic math)';

      const runId = ++verifyRunId;
      if (schedulePyodide) {
        this._clearPyTimer();
        this._pyDebounceTimer = setTimeout(() => {
          this._pyDebounceTimer = null;
          if (!root.isConnected || this.mountId !== currentMountId) return;
          verifyWithPyodideInBackground(inputs, metrics, runId);
        }, 180);
      } else {
        verifyWithPyodideInBackground(inputs, metrics, runId);
      }

      return { inputs, metrics };
    };

    function setSliderAndNumber(rangeSel, numSel, value) {
      const rangeEl = root.querySelector(rangeSel);
      const numEl = root.querySelector(numSel);
      numEl.value = String(value);
      const v = Number(value);
      if (Number.isFinite(v)) {
        rangeEl.value = String(Math.min(Number(rangeEl.max), Math.max(Number(rangeEl.min), v)));
      }
    }

    function setSexSelection(sex) {
      selectedSex = sex === 'male' ? 'male' : 'female';
      root.querySelectorAll('#lab-sex-group .seg-btn').forEach(b => {
        const active = b.dataset.sex === selectedSex;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function applyPreset(presetKey) {
      const preset = LAB_PRESETS[presetKey];
      if (!preset) return false;
      setSliderAndNumber('#lab-glu-range', '#lab-glu', preset.glu);
      setSliderAndNumber('#lab-ins-range', '#lab-ins', preset.ins);
      setSliderAndNumber('#lab-tg-range', '#lab-tg', preset.tg);
      setSliderAndNumber('#lab-hdl-range', '#lab-hdl', preset.hdl);
      setSliderAndNumber('#lab-scr-range', '#lab-scr', preset.scr);
      root.querySelector('#lab-apo').value = preset.apo;
      root.querySelector('#lab-fib').value = preset.fib;
      if (preset.sex) {
        setSexSelection(preset.sex);
      }
      presetLinks.forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.preset === presetKey);
      });
      runLiveComputation({ schedulePyodide: false });
      return true;
    }

    const clearActivePreset = () => {
      presetLinks.forEach(btn => btn.classList.remove('is-active'));
    };

    // Bind paired range sliders + number inputs bidirectionally
    [
      ['#lab-glu-range', '#lab-glu'],
      ['#lab-ins-range', '#lab-ins'],
      ['#lab-tg-range', '#lab-tg'],
      ['#lab-hdl-range', '#lab-hdl'],
      ['#lab-scr-range', '#lab-scr']
    ].forEach(([rangeSel, numSel]) => {
      const rangeEl = root.querySelector(rangeSel);
      const numEl = root.querySelector(numSel);
      rangeEl.addEventListener('input', () => {
        clearActivePreset();
        numEl.value = rangeEl.value;
        runLiveComputation({ schedulePyodide: true });
      });
      numEl.addEventListener('input', () => {
        clearActivePreset();
        const v = Number(numEl.value);
        if (Number.isFinite(v)) {
          rangeEl.value = String(Math.min(Number(rangeEl.max), Math.max(Number(rangeEl.min), v)));
        }
        runLiveComputation({ schedulePyodide: true });
      });
    });

    root.querySelector('#lab-apo').addEventListener('input', () => {
      clearActivePreset();
      runLiveComputation({ schedulePyodide: true });
    });
    root.querySelector('#lab-fib').addEventListener('input', () => {
      clearActivePreset();
      runLiveComputation({ schedulePyodide: true });
    });

    root.querySelectorAll('#lab-sex-group .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        clearActivePreset();
        setSexSelection(btn.dataset.sex);
        runLiveComputation({ schedulePyodide: false });
      });
    });

    presetLinks.forEach(btn => {
      btn.addEventListener('click', () => {
        applyPreset(btn.dataset.preset);
      });
    });

    root.querySelector('#calc-free-btn').onclick = () => {
      runLiveComputation({ schedulePyodide: false });
    };

    root.querySelector('#save-lab-btn').onclick = async () => {
      const { inputs, metrics } = runLiveComputation({ schedulePyodide: false });
      await ctx.vault.save('labs', {
        inputs,
        metrics,
        summary: formatBiomarkerReport(metrics),
        savedMode: 'snapshot'
      });
      if (!root.isConnected || this.mountId !== currentMountId) return;
      metaNote.textContent = 'Snapshot saved locally to browser vault';
      await renderTrendChart();
    };

    root.querySelector('#decode-pro-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) {
        ctx.licensing.openCheckout('pro');
        return;
      }

      const { inputs, metrics } = readInputsAndCompute();
      updateGauges(metrics);
      updateClinicianBrief(metrics, inputs);
      const runId = ++verifyRunId;

      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = 'Generating preventive clinician brief locally...';
      out.textContent = 'Decoding biomarker ratios locally with MedGemma 2 E4B...';

      const summary = await ctx.inference.generate({
        systemPrompt:
          'Explain these biomarker ratios (HOMA-IR, FIB-4, eGFR 2021, ApoB/ApoA1, TG/HDL) in plain English and list 3 high-leverage questions for a preventive physician. Use sentence-case headings and zero em-dashes.',
        userPrompt: JSON.stringify(metrics, null, 2),
        tier0Fallback: () => buildTier0QuestionSheet(metrics, inputs)
      });
      if (!root.isConnected || this.mountId !== currentMountId) return;

      if (summary === 'LIMIT_REACHED') {
        metaNote.textContent = 'Daily free AI limit reached (showing offline Tier-0 summary)';
        out.textContent = buildTier0QuestionSheet(metrics, inputs);
        ctx.licensing.openCheckout('pro');
        return;
      }

      out.textContent = summary.includes('Biomarker ratio summary')
        ? summary
        : `${formatBiomarkerReport(metrics)}\n\nMedGemma 2 preventive summary\n${summary}`;
      metaNote.textContent = 'Computed locally (Tier-0 + preventive summary)';
      verifyWithPyodideInBackground(inputs, metrics, runId);

      await ctx.vault.save('labs', { inputs, metrics, summary });
      if (!root.isConnected || this.mountId !== currentMountId) return;
      await renderTrendChart();
    };

    printBtn.onclick = () => window.print();

    const scenarioListener = (e) => {
      if (!root.isConnected || this.mountId !== currentMountId) return;
      const key = extractPresetKey(e?.detail, 'longevity-dashboard');
      if (key) applyPreset(key);
    };
    this._scenarioHandler = scenarioListener;
    if (typeof window !== 'undefined') {
      window.addEventListener('chb:scenario', scenarioListener);
    }

    const pendingScenario = extractPresetKey(ctx.consumeScenario?.('longevity-dashboard'), 'longevity-dashboard');
    if (!pendingScenario || !applyPreset(pendingScenario)) {
      applyPreset('optimal');
    }
    renderTrendChart();
  }
};
