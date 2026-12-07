const STYLE_ID = 'chb-eldercare-vault-styles';

const MED_PRESETS = {
  'post-surgery': [
    'Tylenol Extra Strength 500mg - every 6 hrs',
    'Percocet 5/325mg (Acetaminophen) - PRN',
    'Atorvastatin 20mg - bedtime'
  ].join('\n'),
  polypharmacy: [
    'Levothyroxine 50mcg - morning',
    'Calcium Carbonate 500mg - morning',
    'Advil PM 200mg - bedtime',
    'Naproxen 220mg - twice daily',
    'Benadryl 25mg - PRN'
  ].join('\n')
};

function injectScopedStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #eldercare-vault-panel .howto-disclosure {
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      padding: 12px 0;
      margin-bottom: 16px;
      background: transparent;
    }
    #eldercare-vault-panel .howto-disclosure summary {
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
    #eldercare-vault-panel .howto-disclosure summary::-webkit-details-marker {
      display: none;
    }
    #eldercare-vault-panel .howto-steps {
      margin: 10px 0 2px;
      padding-left: 20px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
      line-height: 1.55;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    #eldercare-vault-panel .preset-bar {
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
    #eldercare-vault-panel .preset-bar-label {
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .preset-link {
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
    #eldercare-vault-panel .preset-link:hover {
      color: var(--accent-hover, #0d4538);
    }
    #eldercare-vault-panel .preset-link.is-active {
      color: var(--ink, #10201b);
      text-decoration-thickness: 2px;
    }
    #eldercare-vault-panel .med-inputs-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.9fr);
      gap: 16px;
      align-items: start;
    }
    #eldercare-vault-panel .dropzone {
      position: relative;
      border: 1.5px dashed var(--border, #d4dcd5);
      border-radius: 8px;
      background: var(--paper-2, #f0f3ee);
      padding: 16px;
      min-height: 112px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #eldercare-vault-panel .dropzone:hover,
    #eldercare-vault-panel .dropzone.is-dragover {
      border-color: var(--accent, #145c4b);
      background: var(--accent-soft, #dfeee8);
    }
    #eldercare-vault-panel .dropzone input[type="file"] {
      position: absolute;
      inset: 0;
      opacity: 0;
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
    #eldercare-vault-panel .dropzone-title {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .dropzone-sub {
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
    }
    #eldercare-vault-panel .med-alerts-stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 18px;
    }
    #eldercare-vault-panel .conflict-alert {
      background: var(--danger-soft, #faeaea);
      border: none;
      border-top: 1px solid #eababa;
      border-bottom: 1px solid #eababa;
      border-left: 3px solid var(--danger, #a62626);
      border-radius: 0;
      padding: 12px 16px;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
      color: #6b1515;
      animation: chb-alert-enter 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #eldercare-vault-panel .conflict-alert-head {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 700;
      color: #6b1515;
    }
    #eldercare-vault-panel .conflict-matches {
      margin: 0;
      padding-left: 18px;
      font-size: var(--text-sm, 0.8125rem);
      color: #6b1515;
    }
    #eldercare-vault-panel .conflict-guidance {
      font-size: var(--text-sm, 0.8125rem);
      color: #6b1515;
      line-height: 1.45;
    }
    #eldercare-vault-panel .conflict-clear {
      background: var(--accent-soft, #dfeee8);
      border: none;
      border-top: 1px solid #b5d8cb;
      border-bottom: 1px solid #b5d8cb;
      border-left: 3px solid var(--accent, #145c4b);
      border-radius: 0;
      padding: 12px 16px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .agency-callout {
      margin-top: 14px;
      background: var(--paper-2, #f0f3ee);
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    #eldercare-vault-panel .agency-callout-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    #eldercare-vault-panel .agency-callout-title {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 700;
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .agency-question-list {
      margin: 2px 0 0;
      padding-left: 20px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
      line-height: 1.5;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    #eldercare-vault-panel .timeline-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin-top: 16px;
    }
    #eldercare-vault-panel .timeline-col {
      background: var(--paper-2, #f0f3ee);
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 0;
      min-width: 0;
    }
    #eldercare-vault-panel .timeline-col-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
      padding-bottom: 8px;
      margin-bottom: 4px;
      border-bottom: 1px solid var(--border, #d4dcd5);
    }
    #eldercare-vault-panel .timeline-slot-label {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 700;
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .timeline-count {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 500;
      color: var(--muted, #42564f);
      font-variant-numeric: tabular-nums;
    }
    #eldercare-vault-panel .timeline-med-card {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px 0;
      border: none;
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      background: transparent;
      margin: 0;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    #eldercare-vault-panel .timeline-med-card:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    #eldercare-vault-panel .timeline-med-card.has-conflict {
      border: none;
      border-left: 3px solid var(--danger, #a62626);
      background: var(--danger-soft, #faeaea);
      border-radius: 0;
      padding: 8px 10px;
      margin: 4px 0;
    }
    #eldercare-vault-panel .timeline-med-card.has-spacing {
      border: none;
      border-left: 3px solid var(--pro, #a85513);
      background: var(--pro-soft, #f8ece0);
      border-radius: 0;
      padding: 8px 10px;
      margin: 4px 0;
    }
    #eldercare-vault-panel .timeline-med-flag {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--danger, #a62626);
    }
    #eldercare-vault-panel .timeline-med-spacing {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--pro, #a85513);
    }
    #eldercare-vault-panel .timeline-empty {
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
      padding: 8px 0 0;
    }
    #eldercare-vault-panel .prn-strip {
      margin-top: 12px;
      background: var(--paper-2, #f0f3ee);
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    #eldercare-vault-panel .prn-items {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 0 16px;
    }
    #eldercare-vault-panel .prn-items .timeline-med-card {
      border-bottom: 1px solid var(--border, #d4dcd5);
      padding: 8px 0;
    }
    #eldercare-vault-panel .prn-items .timeline-med-card.has-conflict,
    #eldercare-vault-panel .prn-items .timeline-med-card.has-spacing {
      border-bottom: none;
      padding: 8px 10px;
    }
    #eldercare-vault-panel .pro-inline-note {
      margin-top: 16px;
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
    #eldercare-vault-panel pre.output {
      border: none;
      border-top: 1px solid var(--border, #d4dcd5);
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      font-family: var(--font-ui);
    }
    @keyframes chb-alert-enter {
      from {
        opacity: 0;
        transform: translateY(-4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @media (max-width: 900px) {
      #eldercare-vault-panel .med-inputs-grid {
        grid-template-columns: 1fr;
      }
      #eldercare-vault-panel .timeline-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 560px) {
      #eldercare-vault-panel .timeline-grid {
        grid-template-columns: 1fr;
      }
    }
    @media print {
      #eldercare-vault-panel .med-inputs-grid,
      #eldercare-vault-panel .pro-inline-note {
        display: none !important;
      }
      #eldercare-vault-panel .timeline-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      #eldercare-vault-panel .conflict-alert,
      #eldercare-vault-panel .agency-callout {
        break-inside: avoid;
      }
    }
  `;
  document.head.appendChild(style);
}

const OVERLAP_RULES = [
  {
    ingredient: 'Acetaminophen',
    regex: /\b(?:tylenol(?:\s+pm)?|acetaminophen|apap|percocet|norco|vicodin|nyquil|dayquil|exa?cedrin)\b/i,
    guidance: 'Verify total combined daily mg with a pharmacist (standard adult ceiling is commonly 3,000 to 4,000 mg/day, or lower in liver conditions).'
  },
  {
    ingredient: 'NSAID (anti-inflammatory)',
    regex: /\b(?:ibuprofen|advil(?:\s+pm)?|motrin|naproxen|aleve|meloxicam|celecoxib|aspirin)\b/i,
    guidance: 'Taking multiple NSAIDs together can increase stomach, kidney, and blood-pressure risks. Confirm with a pharmacist or prescriber.'
  },
  {
    ingredient: 'Sedating antihistamine (diphenhydramine / doxylamine)',
    regex: /\b(?:diphenhydramine|benadryl|zzzquil|tylenol\s+pm|advil\s+pm|unisom)\b/i,
    guidance: 'Duplicate sedating antihistamines can increase drowsiness, confusion, and fall risk in older adults. Confirm with a pharmacist.'
  }
];

const SPACING_RULES = [
  {
    label: 'Thyroid hormone and mineral absorption spacing',
    drugRegex: /\b(?:levothyroxine|synthroid|liothyronine|armour\s+thyroid|np\s+thyroid)\b/i,
    binderRegex: /\b(?:calcium|iron|ferrous|magnesium|multivitamin|tums|sucralfate|aluminum|zinc)\b/i,
    question: 'Ask pharmacist about spacing thyroid medication 4 hours away from calcium, iron, or magnesium.'
  },
  {
    label: 'Antibiotic and mineral absorption spacing',
    drugRegex: /\b(?:ciprofloxacin|levofloxacin|moxifloxacin|doxycycline|minocycline|tetracycline)\b/i,
    binderRegex: /\b(?:calcium|iron|ferrous|magnesium|multivitamin|tums|zinc|sucralfate)\b/i,
    question: 'Ask pharmacist about spacing this antibiotic 2 to 4 hours apart from calcium, iron, zinc, or magnesium.'
  },
  {
    label: 'Bisphosphonate empty-stomach spacing',
    drugRegex: /\b(?:alendronate|fosamax|risedronate|ibandronate)\b/i,
    binderRegex: /\b(?:calcium|iron|ferrous|magnesium|multivitamin|tums)\b/i,
    question: 'Ask pharmacist about taking bone medication with plain water first thing in the morning, separated from calcium and other pills.'
  }
];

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

function bucketMedications(lines) {
  const buckets = {
    Morning: [],
    Afternoon: [],
    Evening: [],
    Bedtime: [],
    'As-Needed': []
  };

  for (const line of lines) {
    const lower = line.toLowerCase();
    const isPrn = /\b(?:prn|as needed|as-needed)\b/.test(lower);
    const isBedtime = /\b(?:bedtime|night|sleep|qhs|hs|before bed|tylenol\s+pm|advil\s+pm|zzzquil|unisom)\b/.test(lower);
    const isEvery4to6 = /\b(?:every\s*[46]\s*(?:h|hr|hrs|hour|hours)|q4h|q6h|tid)\b/.test(lower);
    const isTwiceDaily = /\b(?:bid|twice daily|2x daily)\b/.test(lower);
    const isMorning = isEvery4to6 || isTwiceDaily || /\b(?:morning|breakfast|am|qday|once daily|daily)\b/.test(lower);
    const isAfternoon = isEvery4to6 || /\b(?:afternoon|noon|lunch|midday)\b/.test(lower);
    const isEvening = isEvery4to6 || isTwiceDaily || /\b(?:evening|dinner|supper)\b/.test(lower);

    let placed = false;
    if (isPrn) {
      buckets['As-Needed'].push(line);
      placed = true;
    }
    if (isBedtime) {
      buckets.Bedtime.push(line);
      placed = true;
    }
    if (isMorning && !isBedtime) {
      buckets.Morning.push(line);
      placed = true;
    }
    if (isAfternoon) {
      buckets.Afternoon.push(line);
      placed = true;
    }
    if (isEvening) {
      buckets.Evening.push(line);
      placed = true;
    }
    if (!placed) {
      buckets.Morning.push(line);
    }
  }

  return buckets;
}

function scanMedOverlaps(text) {
  const lines = String(text || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  const flags = [];
  const lineConflicts = new Map();

  for (const rule of OVERLAP_RULES) {
    const matchedLines = lines.filter(line => rule.regex.test(line));
    if (matchedLines.length >= 2) {
      flags.push({
        ingredient: rule.ingredient,
        matches: matchedLines,
        guidance: rule.guidance,
        message: `Potential duplicate ${rule.ingredient} detected across ${matchedLines.length} entries (${matchedLines.join('; ')}). ${rule.guidance}`
      });
      for (const matched of matchedLines) {
        const list = lineConflicts.get(matched) || [];
        list.push(rule.ingredient);
        lineConflicts.set(matched, list);
      }
    }
  }

  const buckets = bucketMedications(lines);
  const slotEntries = ['Morning', 'Afternoon', 'Evening', 'Bedtime'].map(slot => ({
    slot,
    items: buckets[slot]
  }));

  const spacingTraps = [];
  const lineSpacingNotes = new Map();

  for (const rule of SPACING_RULES) {
    const drugLines = lines.filter(line => rule.drugRegex.test(line));
    const binderLines = lines.filter(line => rule.binderRegex.test(line));
    if (drugLines.length > 0 && binderLines.length > 0) {
      const sameWindowSlots = slotEntries
        .filter(s => s.items.some(l => rule.drugRegex.test(l)) && s.items.some(l => rule.binderRegex.test(l)))
        .map(s => s.slot);

      const windowNote = sameWindowSlots.length
        ? `Both appear in the ${sameWindowSlots.join(' / ')} window`
        : 'Both appear in the daily regimen';

      spacingTraps.push({
        label: rule.label,
        drugs: drugLines,
        binders: binderLines,
        windowNote,
        question: `${windowNote} (${drugLines.join(', ')} with ${binderLines.join(', ')}): ${rule.question}`
      });

      for (const line of [...drugLines, ...binderLines]) {
        lineSpacingNotes.set(line, rule.question);
      }
    }
  }

  return { lines, flags, lineConflicts, buckets, spacingTraps, lineSpacingNotes };
}

function buildPharmacistQuestions({ lines, flags, spacingTraps }) {
  const questions = [];

  for (const trap of spacingTraps) {
    questions.push(trap.question);
  }
  for (const flag of flags) {
    questions.push(
      `Duplicate ${flag.ingredient} check (${flag.matches.join('; ')}): ${flag.guidance}`
    );
  }

  if (questions.length === 0 && lines.length > 0) {
    questions.push(
      'Please verify whether any medications on this list need empty-stomach timing, food, or separation from calcium, iron, or magnesium supplements.'
    );
    questions.push(
      'Are any prescriptions or over-the-counter items on this list eligible for simplification or once-daily synchronization?'
    );
  } else if (lines.length === 0) {
    questions.push('Add medications above to generate tailored pharmacist spacing and safety verification questions.');
  } else {
    questions.push('Confirm total daily milligram limits and whether any extended-release tablets must never be split or crushed.');
  }

  return questions;
}

function buildTier0FridgeSchedule(text) {
  const { lines, flags, buckets, spacingTraps } = scanMedOverlaps(text);

  const formatBucket = (name) => {
    const entries = buckets[name];
    return `${name}:\n${entries.length ? entries.map(e => `  [ ] ${e}`).join('\n') : '  None listed'}`;
  };

  const alertItems = [
    ...flags.map(f => `- ${f.message}`),
    ...spacingTraps.map(t => `- Absorption spacing check: ${t.question}`)
  ];

  const alertSection = alertItems.length
    ? ['Pharmacist verification alerts:', ...alertItems].join('\n')
    : 'Pharmacist verification alerts:\n- No common Acetaminophen, NSAID, sedating antihistamine duplicates, or drug-mineral spacing traps flagged in quick scan. Still confirm timing and food requirements with your pharmacist.';

  return [
    'Caregiver daily medication schedule',
    '',
    formatBucket('Morning'),
    '',
    formatBucket('Afternoon'),
    '',
    formatBucket('Evening'),
    '',
    formatBucket('Bedtime'),
    '',
    formatBucket('As-Needed'),
    '',
    alertSection,
    '',
    'Caregiver safety checklist:',
    '- Confirm exact milligram strengths against current pill bottle labels before dosing.',
    '- Do not crush or split extended-release tablets without pharmacist approval.',
    '- Keep an updated copy on the refrigerator for family caregivers and emergency responders.'
  ].join('\n');
}

async function copyTextSafely(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    await navigator.clipboard.writeText(text);
    return true;
  }
  if (typeof document !== 'undefined') {
    const tmp = document.createElement('textarea');
    tmp.value = text;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(tmp);
    return ok;
  }
  return false;
}

export const eldercareVaultModule = {
  meta: {
    id: 'eldercare-vault',
    title: 'ElderCare Med Vault',
    subtitle: 'Detect hidden duplicate ingredients, flag absorption spacing traps, and organize a clear caregiver schedule.',
    backdrop: 'bill',
    isPro: true
  },
  mountId: 0,
  _scenarioHandler: null,
  _copyResetTimer: null,
  onUnmount() {
    this.mountId += 1;
    if (typeof window !== 'undefined' && this._scenarioHandler) {
      window.removeEventListener('chb:scenario', this._scenarioHandler);
      this._scenarioHandler = null;
    }
    if (this._copyResetTimer !== null) {
      clearTimeout(this._copyResetTimer);
      this._copyResetTimer = null;
    }
  },
  render(root, ctx) {
    this.onUnmount();
    const currentMountId = ++this.mountId;
    injectScopedStyles();

    root.innerHTML = `
      <section class="module-panel" id="eldercare-vault-panel">
        <header class="module-header">
          <h2>ElderCare medication and discharge organizer</h2>
          <p class="module-desc no-print">Instant free duplicate active-ingredient check plus drug-mineral absorption spacing checks. Unlock Pro for pill-bottle camera scanning and large-font fridge-ready schedules.</p>
        </header>

        <details class="howto-disclosure no-print">
          <summary>How to use this caregiver medication organizer</summary>
          <ol class="howto-steps">
            <li>Type or paste prescriptions, over-the-counter drugs, and supplements (one per line), or load a sample regimen below.</li>
            <li>Review hidden active-ingredient duplicates, absorption spacing checks, and the 4-slot daily timeline.</li>
            <li>Copy the pharmacist verification questions before pickup, or print the large-type schedule for the refrigerator.</li>
          </ol>
        </details>

        <div class="preset-bar no-print" aria-label="Caregiver medication presets">
          <span class="preset-bar-label">Caregiver samples:</span>
          <button type="button" class="preset-link" data-preset="post-surgery">Post-surgery hidden acetaminophen</button>
          <button type="button" class="preset-link" data-preset="polypharmacy">Senior polypharmacy &amp; timing check</button>
        </div>

        <div class="med-inputs-grid no-print">
          <div class="field-group" style="margin-bottom:0;">
            <label for="med-list">Current medications (one per line)</label>
            <textarea id="med-list">Tylenol Extra Strength 500mg - every 6 hrs
Percocet 5/325mg (Acetaminophen) - PRN
Atorvastatin 20mg - bedtime</textarea>
          </div>

          <div class="field-group" style="margin-bottom:0;">
            <label for="med-file">Scan pill bottle photo (Pro vision)</label>
            <div class="dropzone" id="med-dropzone">
              <input type="file" id="med-file" accept="image/*" />
              <span class="dropzone-title">Drop pill bottle photo here, or click to select</span>
              <span class="dropzone-sub" id="med-file-status">Processed 100% locally on your device. Zero cloud uploads.</span>
            </div>
          </div>
        </div>

        <div class="action-bar no-print">
          <button type="button" class="btn" id="free-med-btn">Check overlaps and update timeline</button>
        </div>

        <div class="med-alerts-stack" id="med-alerts" aria-live="polite"></div>

        <div class="agency-callout" id="med-agency-callout" aria-live="polite">
          <div class="agency-callout-head">
            <span class="agency-callout-title">Pharmacist absorption and verification questions</span>
            <button type="button" class="btn-secondary no-print" id="copy-med-questions-btn">Copy pharmacist verification questions</button>
          </div>
          <ol class="agency-question-list" id="med-question-list"></ol>
        </div>

        <div class="timeline-grid" id="med-timeline" aria-label="Daily medication timeline"></div>
        <div class="prn-strip" id="med-prn-strip" aria-label="As-needed medications"></div>

        <div class="pro-inline-note no-print">
          <span>Have pill-bottle photos or want a custom MedGemma 2 E4B normalized fridge schedule?</span>
          <button type="button" id="pro-med-btn">Build fridge schedule (Pro)</button>
        </div>

        <div class="output-section med-schedule-print" id="med-out-wrap" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="med-meta-note">Checked locally in browser (Tier-0)</span>
            <button type="button" class="btn btn-secondary" id="print-med-btn">Print schedule</button>
          </div>
          <pre class="output" id="med-out"></pre>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench (consumer-health-bench.pages.dev). Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Caregiver organization tool. Confirm all medication doses, spacing windows, and active ingredients with a licensed pharmacist.</div>
      </section>
    `;

    const textarea = root.querySelector('#med-list');
    const fileInput = root.querySelector('#med-file');
    const dropzone = root.querySelector('#med-dropzone');
    const fileStatus = root.querySelector('#med-file-status');
    const alertsEl = root.querySelector('#med-alerts');
    const questionListEl = root.querySelector('#med-question-list');
    const copyQuestionsBtn = root.querySelector('#copy-med-questions-btn');
    const timelineEl = root.querySelector('#med-timeline');
    const prnStripEl = root.querySelector('#med-prn-strip');
    const outWrap = root.querySelector('#med-out-wrap');
    const out = root.querySelector('#med-out');
    const metaNote = root.querySelector('#med-meta-note');
    const printBtn = root.querySelector('#print-med-btn');
    const presetLinks = Array.from(root.querySelectorAll('.preset-link[data-preset]'));

    let droppedFile = null;
    let proScheduleGenerated = false;
    let latestQuestionsText = '';

    const createMedCard = (entryText, lineConflicts, lineSpacingNotes) => {
      const card = document.createElement('div');
      const conflicts = lineConflicts.get(entryText) || [];
      const spacingNote = lineSpacingNotes.get(entryText) || '';

      if (conflicts.length) {
        card.className = 'timeline-med-card has-conflict';
      } else if (spacingNote) {
        card.className = 'timeline-med-card has-spacing';
      } else {
        card.className = 'timeline-med-card';
      }

      const nameEl = document.createElement('span');
      nameEl.textContent = entryText;
      card.appendChild(nameEl);

      if (conflicts.length) {
        const flagEl = document.createElement('span');
        flagEl.className = 'timeline-med-flag';
        flagEl.textContent = `Overlap alert: ${conflicts.join(', ')}`;
        card.appendChild(flagEl);
      }
      if (spacingNote) {
        const spaceEl = document.createElement('span');
        spaceEl.className = 'timeline-med-spacing';
        spaceEl.textContent = 'Spacing check: separate from minerals';
        card.appendChild(spaceEl);
      }
      return card;
    };

    const renderTimelineAndAlerts = ({ updatePrintable = true } = {}) => {
      const text = textarea.value;
      const scan = scanMedOverlaps(text);
      const { lines, flags, lineConflicts, buckets, spacingTraps, lineSpacingNotes } = scan;

      // 1. Render conflict alert banners
      alertsEl.textContent = '';
      if (flags.length > 0) {
        for (const flag of flags) {
          const banner = document.createElement('div');
          banner.className = 'conflict-alert';
          banner.setAttribute('role', 'alert');

          const head = document.createElement('div');
          head.className = 'conflict-alert-head';
          head.textContent = `Potential duplicate ${flag.ingredient} across ${flag.matches.length} medications`;

          const list = document.createElement('ul');
          list.className = 'conflict-matches';
          for (const match of flag.matches) {
            const li = document.createElement('li');
            li.textContent = match;
            list.appendChild(li);
          }

          const guide = document.createElement('div');
          guide.className = 'conflict-guidance';
          guide.textContent = flag.guidance;

          banner.appendChild(head);
          banner.appendChild(list);
          banner.appendChild(guide);
          alertsEl.appendChild(banner);
        }
      } else {
        const clearBanner = document.createElement('div');
        clearBanner.className = 'conflict-clear';
        clearBanner.textContent =
          lines.length > 0
            ? spacingTraps.length > 0
              ? 'No duplicate Acetaminophen, NSAID, or sedating antihistamine overlaps found, but an absorption spacing check is flagged below.'
              : 'No duplicate Acetaminophen, NSAID, or sedating antihistamine overlaps detected in quick scan. Still confirm timing with your pharmacist.'
            : 'Add medications above (one per line) to check for hidden duplicate active ingredients and absorption timing traps.';
        alertsEl.appendChild(clearBanner);
      }

      // 2. Render free pharmacist absorption & verification callout
      const questions = buildPharmacistQuestions(scan);
      questionListEl.textContent = '';
      questions.forEach(q => {
        const li = document.createElement('li');
        li.textContent = q;
        questionListEl.appendChild(li);
      });
      latestQuestionsText = [
        'Pharmacist medication verification questions',
        ...questions.map((q, idx) => `${idx + 1}. ${q}`),
        '',
        'Current medication list:',
        ...lines.map(l => `- ${l}`)
      ].join('\n');

      // 3. Render 4-slot Day Timeline (Morning, Afternoon, Evening, Bedtime)
      timelineEl.textContent = '';
      ['Morning', 'Afternoon', 'Evening', 'Bedtime'].forEach(slotName => {
        const col = document.createElement('div');
        col.className = 'timeline-col';

        const head = document.createElement('div');
        head.className = 'timeline-col-head';

        const title = document.createElement('span');
        title.className = 'timeline-slot-label';
        title.textContent = slotName;

        const entries = buckets[slotName];
        const count = document.createElement('span');
        count.className = 'timeline-count';
        count.textContent = String(entries.length);

        head.appendChild(title);
        head.appendChild(count);
        col.appendChild(head);

        if (entries.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'timeline-empty';
          empty.textContent = 'None listed';
          col.appendChild(empty);
        } else {
          entries.forEach(entryText => {
            col.appendChild(createMedCard(entryText, lineConflicts, lineSpacingNotes));
          });
        }

        timelineEl.appendChild(col);
      });

      // 4. Render As-Needed strip below
      prnStripEl.textContent = '';
      const prnEntries = buckets['As-Needed'];

      const prnHead = document.createElement('div');
      prnHead.className = 'timeline-col-head';

      const prnTitle = document.createElement('span');
      prnTitle.className = 'timeline-slot-label';
      prnTitle.textContent = 'As-needed (PRN)';

      const prnCount = document.createElement('span');
      prnCount.className = 'timeline-count';
      prnCount.textContent = String(prnEntries.length);

      prnHead.appendChild(prnTitle);
      prnHead.appendChild(prnCount);
      prnStripEl.appendChild(prnHead);

      if (prnEntries.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'timeline-empty';
        empty.textContent = 'No as-needed medications listed';
        prnStripEl.appendChild(empty);
      } else {
        const prnItems = document.createElement('div');
        prnItems.className = 'prn-items';
        prnEntries.forEach(entryText => {
          prnItems.appendChild(createMedCard(entryText, lineConflicts, lineSpacingNotes));
        });
        prnStripEl.appendChild(prnItems);
      }

      // 5. Update printable schedule output if in Tier-0 mode
      if (updatePrintable && !proScheduleGenerated) {
        outWrap.style.display = 'block';
        printBtn.style.display = 'inline-block';
        metaNote.textContent = `Checked ${lines.length} medication entries locally (Tier-0)`;
        out.textContent = buildTier0FridgeSchedule(text);
      }
    };

    const applyPreset = (presetKey) => {
      if (!presetKey || !MED_PRESETS[presetKey]) return false;
      proScheduleGenerated = false;
      textarea.value = MED_PRESETS[presetKey];
      presetLinks.forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.preset === presetKey);
      });
      renderTimelineAndAlerts({ updatePrintable: true });
      return true;
    };

    const updateFileStatus = (file) => {
      if (file) {
        const kb = Math.max(1, Math.round(file.size / 1024));
        fileStatus.textContent = `Selected locally: ${file.name} (${kb} KB). Ready for on-device analysis.`;
      } else {
        fileStatus.textContent = 'Processed 100% locally on your device. Zero cloud uploads.';
      }
    };

    fileInput.addEventListener('change', () => {
      droppedFile = null;
      const f = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      updateFileStatus(f);
    });

    dropzone.addEventListener('dragover', e => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
    });

    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      const f = e.dataTransfer?.files?.[0] || null;
      if (f) {
        fileInput.value = '';
        droppedFile = f;
        updateFileStatus(f);
      }
    });

    textarea.addEventListener('input', () => {
      presetLinks.forEach(btn => btn.classList.remove('is-active'));
      proScheduleGenerated = false;
      renderTimelineAndAlerts({ updatePrintable: true });
    });

    presetLinks.forEach(btn => {
      btn.addEventListener('click', () => {
        applyPreset(btn.dataset.preset);
      });
    });

    copyQuestionsBtn.onclick = async () => {
      const ok = await copyTextSafely(latestQuestionsText);
      if (!root.isConnected || this.mountId !== currentMountId) return;
      if (this._copyResetTimer !== null) {
        clearTimeout(this._copyResetTimer);
      }
      copyQuestionsBtn.textContent = ok ? 'Copied pharmacist questions' : 'Copy unavailable';
      this._copyResetTimer = setTimeout(() => {
        this._copyResetTimer = null;
        if (!root.isConnected || this.mountId !== currentMountId) return;
        copyQuestionsBtn.textContent = 'Copy pharmacist verification questions';
      }, 2000);
    };

    root.querySelector('#free-med-btn').onclick = () => {
      proScheduleGenerated = false;
      renderTimelineAndAlerts({ updatePrintable: false });
      const { lines, flags, spacingTraps } = scanMedOverlaps(textarea.value);
      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = `Checked ${lines.length} medication entries locally (Tier-0)`;
      const alertLines = [
        ...flags.map(f => `- ${f.message}`),
        ...spacingTraps.map(t => `- Absorption spacing: ${t.question}`)
      ];
      out.textContent = [
        'Instant medication overlap and spacing check',
        `Entries scanned: ${lines.length}`,
        alertLines.length
          ? alertLines.join('\n')
          : 'No duplicate Acetaminophen, NSAID, sedating antihistamine overlaps, or drug-mineral spacing traps detected in quick scan.',
        '',
        buildTier0FridgeSchedule(textarea.value)
      ].join('\n');
    };

    root.querySelector('#pro-med-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) {
        ctx.licensing.openCheckout('pro');
        return;
      }

      const medText = textarea.value;
      const file = droppedFile || (fileInput.files && fileInput.files[0]) || null;
      let images = [];
      if (file) {
        try {
          images = [await ctx.preprocessImage(file)];
          if (!root.isConnected || this.mountId !== currentMountId) return;
        } catch {
          if (!root.isConnected || this.mountId !== currentMountId) return;
          outWrap.style.display = 'block';
          metaNote.textContent = 'Image read error';
          out.textContent = 'Could not read the selected photo. Please choose a valid JPEG, PNG, or WebP image.';
          return;
        }
      }

      proScheduleGenerated = true;
      renderTimelineAndAlerts({ updatePrintable: false });
      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = 'Building fridge-ready medication schedule locally...';
      out.textContent = 'Building fridge-ready medication schedule locally with MedGemma 2 E4B...';

      const schedule = await ctx.inference.generate({
        systemPrompt:
          'Normalize brand and generic active ingredients, flag overlaps and absorption spacing issues, and build a clear Morning, Afternoon, Evening, Bedtime, and As-Needed refrigerator schedule with pharmacist verification notes. Use sentence-case headings and zero em-dashes.',
        userPrompt: medText,
        images,
        tier0Fallback: () => buildTier0FridgeSchedule(medText)
      });
      if (!root.isConnected || this.mountId !== currentMountId) return;

      if (schedule === 'LIMIT_REACHED') {
        metaNote.textContent = 'Daily free AI limit reached (showing offline Tier-0 schedule)';
        out.textContent = buildTier0FridgeSchedule(medText);
        ctx.licensing.openCheckout('pro');
        return;
      }

      out.textContent = schedule;
      metaNote.textContent = 'Fridge-ready schedule ready for large-font printing';
      await ctx.vault.save('meds', { meds: medText, schedule });
      if (!root.isConnected || this.mountId !== currentMountId) return;
    };

    printBtn.onclick = () => window.print();

    this._scenarioHandler = (e) => {
      if (!root.isConnected || this.mountId !== currentMountId) return;
      const key = extractPresetKey(e?.detail, 'eldercare-vault');
      if (key) applyPreset(key);
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('chb:scenario', this._scenarioHandler);
    }

    const pendingScenario = extractPresetKey(ctx.consumeScenario?.('eldercare-vault'), 'eldercare-vault');
    if (pendingScenario && applyPreset(pendingScenario)) {
      return;
    }

    applyPreset('post-surgery');
  }
};
