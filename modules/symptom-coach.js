const SPECIALTY_QUESTIONS = {
  'Primary Care': [
    'Based on this timeline and prior results, what are the most likely explanations we should evaluate first?',
    'Which targeted baseline labs or screenings would give us the clearest next step today?',
    'What specific warning signs or duration thresholds should prompt an earlier follow-up?'
  ],
  'Cardiology': [
    'Do these symptoms or triggers suggest checking resting vitals, an ECG, or ambulatory rhythm or blood pressure monitoring?',
    'Could any current medications, caffeine, exertion levels, or hydration shifts be contributing to these episodes?',
    'What activity boundaries are safe right now, and which symptoms mean I should seek urgent care?'
  ],
  'Dermatology': [
    'Looking at the onset and visible changes, does this area warrant dermoscopy, baseline measurements, or a biopsy?',
    'Could topical products, sun exposure, medications, or contact irritants be aggravating this?',
    'What specific changes in size, border, color, or symptoms should trigger an earlier recheck?'
  ],
  'Endocrinology': [
    'Given the timing with meals, energy, or daily patterns, which metabolic or hormone labs (such as thyroid, glucose, or A1c) are most informative?',
    'Should any recommended labs be timed to fasting windows or a specific time of day?',
    'How long should we track daily patterns before repeating labs or adjusting the plan?'
  ],
  'Gastroenterology': [
    'Based on meal triggers and prior test results, which targeted stool, breath, lab, or imaging checks make sense next?',
    'Would a structured food and symptom log or reviewing current medications and supplements help narrow down triggers?',
    'Which red-flag symptoms (such as unintended weight loss, persistent pain, or bleeding) require prompt contact?'
  ]
};

const SYMPTOM_PRESETS = {
  fatigue: {
    specialty: 'Primary Care',
    concern: 'Afternoon fatigue and brain fog for 3 months',
    severity: 6,
    pattern: 'After meals',
    details: 'Worse 60 to 90 minutes after heavy lunches, improves slightly with a short walk, normal CBC and CMP 10 months ago, wondering about TSH, ferritin, vitamin D, or glucose patterns.'
  },
  'gi-bloating': {
    specialty: 'Gastroenterology',
    concern: 'Recurring post-meal bloating and upper abdominal fullness for 6 weeks',
    severity: 5,
    pattern: 'After meals',
    details: 'Starts 30 minutes after dairy or high-fiber meals, eases after walking or rest, no unintended weight loss or fever, tried simethicone with partial relief.'
  },
  'cardio-check': {
    specialty: 'Cardiology',
    concern: 'Shortness of breath climbing stairs for 4 weeks',
    severity: 7,
    pattern: 'Intermittent',
    details: 'Triggered when walking briskly uphill or carrying groceries, settles within 3 minutes of resting, no chest pain at rest, normal home pulse oximeter reading, taking Lisinopril 10 mg daily.'
  }
};

function describeSeverity(val) {
  const n = Math.min(10, Math.max(1, Number(val) || 5));
  if (n <= 3) return { value: n, label: 'Mild', tone: 'mild' };
  if (n <= 6) return { value: n, label: 'Moderate', tone: 'moderate' };
  if (n <= 8) return { value: n, label: 'Severe', tone: 'severe' };
  return { value: n, label: 'Very severe', tone: 'critical' };
}

export const symptomCoachModule = {
  meta: {
    id: 'symptom-coach',
    title: 'Pre-Visit Symptom Coach',
    subtitle: 'Shape your timeline, severity, and specialty questions into a crisp 1-page clinician handout in seconds.',
    backdrop: 'clinical',
    isPro: false
  },
  scenarioHandler: null,
  mountId: 0,

  render(root, ctx) {
    this.mountId += 1;
    const currentMountId = this.mountId;
    const isPro = ctx.licensing.isPro();

    root.innerHTML = `
      <style>
        :where(.howto-disclosure) {
          margin-bottom: 18px;
          border-top: 1px solid var(--border, #d4dcd5);
          border-bottom: 1px solid var(--border, #d4dcd5);
        }
        :where(.howto-disclosure summary) {
          list-style: none;
          cursor: pointer;
          padding: 12px 2px;
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--ink, #10201b);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        :where(.howto-disclosure summary::-webkit-details-marker) {
          display: none;
        }
        :where(.howto-disclosure summary::after) {
          content: "+";
          font-size: var(--text-body, 0.9375rem);
          font-weight: 600;
          color: var(--accent, #145c4b);
          line-height: 1;
        }
        :where(.howto-disclosure[open] summary::after) {
          content: "-";
        }
        :where(.howto-steps) {
          margin: 0;
          padding: 0 2px 14px 20px;
          font-size: var(--text-body, 0.9375rem);
          line-height: 1.6;
          color: var(--muted, #42564f);
          max-width: 65ch;
        }
        :where(.howto-steps li + li) {
          margin-top: 4px;
        }
        :where(.preset-bar) {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px 18px;
          padding: 10px 0 12px;
          margin-bottom: 18px;
          border-bottom: 1px solid var(--border, #d4dcd5);
          font-size: var(--text-sm, 0.8125rem);
          color: var(--muted, #42564f);
        }
        :where(.preset-bar-label) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--muted, #42564f);
        }
        :where(.split-workbench) {
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
          gap: 28px;
          align-items: start;
        }
        :where(.workbench-controls),
        :where(.workbench-preview) {
          min-width: 0;
        }
        :where(.workbench-preview .output-section) {
          margin-top: 0;
          padding-top: 0;
          border-top: none;
        }
        :where(.severity-header) {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 6px;
        }
        :where(.severity-header label) {
          margin-bottom: 0;
        }
        :where(.severity-readout) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: var(--accent, #145c4b);
          transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        :where(.severity-readout[data-tone="severe"]) {
          color: var(--pro, #a85513);
        }
        :where(.severity-readout[data-tone="critical"]) {
          color: var(--danger, #a62626);
        }
        :where(.range-ticks) {
          display: flex;
          justify-content: space-between;
          font-size: var(--text-sm, 0.8125rem);
          color: var(--muted, #42564f);
          margin-top: 6px;
          font-variant-numeric: tabular-nums;
        }
        .workbench-controls .segmented-control {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: 100%;
          gap: 4px;
        }
        button.seg-option {
          appearance: none;
          background: transparent;
          border: none;
          font-family: var(--font-ui, inherit);
          justify-content: center;
          text-align: center;
        }
        button.seg-option.active,
        button.seg-option.is-selected {
          background: #ffffff;
          color: var(--accent, #145c4b);
          font-weight: 600;
          box-shadow: 0 1px 2px rgba(11, 21, 18, 0.08);
        }
        button.seg-option:focus-visible {
          outline: 2px solid var(--accent, #145c4b);
          outline-offset: 1px;
        }
        :where(.meta-note.is-confirmed) {
          color: var(--accent, #145c4b);
          font-weight: 600;
        }
        :where(.agency-callout) {
          background: var(--accent-soft, #dfeee8);
          border: none;
          border-left: 3px solid var(--accent, #145c4b);
          padding: 14px 16px;
          margin: 0 0 16px;
          max-width: none;
          font-variant-numeric: tabular-nums;
        }
        :where(.agency-callout-title) {
          margin: 0 0 4px;
          font-size: var(--text-body, 0.9375rem);
          font-weight: 600;
          color: var(--ink, #10201b);
        }
        :where(.agency-callout-sub) {
          margin: 0 0 10px;
          font-size: var(--text-sm, 0.8125rem);
          color: var(--muted, #42564f);
          line-height: 1.45;
        }
        :where(.agenda-bar) {
          display: grid;
          grid-template-columns: 3fr 7fr 5fr;
          gap: 2px;
          background: var(--border, #d4dcd5);
          border-radius: 6px;
          overflow: hidden;
        }
        :where(.agenda-segment) {
          padding: 10px 10px;
          background: #ffffff;
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }
        :where(.agenda-segment.is-lead) {
          background: var(--paper-2, #f0f3ee);
        }
        :where(.agenda-segment.is-close) {
          background: var(--paper, #fafbf8);
        }
        :where(.agenda-time) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--accent, #145c4b);
          font-variant-numeric: tabular-nums;
        }
        :where(.agenda-task) {
          font-size: var(--text-sm, 0.8125rem);
          color: var(--ink, #10201b);
          line-height: 1.35;
        }
        @media (max-width: 840px) {
          :where(.split-workbench) {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 579px) {
          .workbench-controls .segmented-control {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          :where(.agenda-bar) {
            grid-template-columns: 1fr;
          }
        }
      </style>
      <section class="module-panel">
        <div class="module-header">
          <h2>Pre-visit symptom and question coach</h2>
          <p class="module-desc no-print">Shape your timeline, severity, and specialty questions into a crisp 1-page clinician handout in seconds.</p>
        </div>

        <details class="howto-disclosure no-print">
          <summary>How to use Pre-Visit Symptom Coach</summary>
          <ol class="howto-steps">
            <li>Pick your visit specialty, enter your primary concern, and set severity and timing below (or load a realistic scenario).</li>
            <li>Review the live 1-page OLDCARTS handout and 15-minute appointment agenda budget on the right.</li>
            <li>Hand the printed brief to your clinician at minute 1 to save 8+ minutes of intake repetition and focus on testing and next steps.</li>
          </ol>
        </details>

        <div class="preset-bar no-print" role="group" aria-label="Sample symptom scenarios">
          <span class="preset-bar-label">Sample scenarios:</span>
          <button type="button" class="preset-link" data-preset="fatigue">3-month afternoon fatigue</button>
          <button type="button" class="preset-link" data-preset="gi-bloating">Recurring post-meal bloating</button>
          <button type="button" class="preset-link" data-preset="cardio-check">Exertional shortness of breath</button>
        </div>

        <div class="split-workbench">
          <div class="workbench-controls no-print">
            <div class="field-group">
              <label for="spec-sel">Specialty</label>
              <select id="spec-sel">
                <option>Primary Care</option>
                <option>Cardiology</option>
                <option>Dermatology</option>
                <option>Endocrinology</option>
                <option>Gastroenterology</option>
              </select>
            </div>

            <div class="field-group">
              <label for="cc-in">Primary concern and duration</label>
              <input id="cc-in" placeholder="e.g., Afternoon fatigue for 3 months" />
            </div>

            <div class="field-group">
              <div class="severity-header">
                <label for="sym-severity">Symptom severity</label>
                <span class="severity-readout" id="sym-severity-readout" data-tone="moderate">5 / 10, Moderate</span>
              </div>
              <input id="sym-severity" type="range" min="1" max="10" step="1" value="5" aria-describedby="sym-severity-readout" />
              <div class="range-ticks" aria-hidden="true">
                <span>1 Mild</span>
                <span>5 Moderate</span>
                <span>10 Very severe</span>
              </div>
            </div>

            <div class="field-group">
              <label id="sym-pattern-label">Timing pattern</label>
              <div class="segmented-control" role="group" aria-labelledby="sym-pattern-label" id="sym-pattern-group">
                <button type="button" class="seg-option active is-selected" data-pattern="Intermittent" aria-pressed="true">Intermittent</button>
                <button type="button" class="seg-option" data-pattern="Constant" aria-pressed="false">Constant</button>
                <button type="button" class="seg-option" data-pattern="After meals" aria-pressed="false">After meals</button>
                <button type="button" class="seg-option" data-pattern="Evening" aria-pressed="false">Evening</button>
              </div>
            </div>

            <div class="field-group">
              <label for="sym-in">Triggers, relieving factors, and prior tests</label>
              <textarea id="sym-in" placeholder="Worse after heavy lunches, improves with short walk, normal CBC last year..."></textarea>
            </div>

            <div class="action-bar">
              <button type="button" class="btn" id="prep-btn">Build clinician visit brief</button>
            </div>

            ${isPro ? `
              <div class="pro-inline-note">
                <span>Pro active: clicking Build clinician visit brief refines your OLDCARTS handout locally when MedGemma E4B weights are loaded.</span>
              </div>
            ` : `
              <div class="pro-inline-note" id="prep-upgrade-banner">
                <span>Free tier builds instant offline OLDCARTS briefs. Unlock Pro for unlimited on-device MedGemma refinement across all modules.</span>
                <button type="button" id="prep-upgrade-btn">Unlock Pro ($29 lifetime)</button>
              </div>
            `}
          </div>

          <div class="workbench-preview">
            <div class="agency-callout no-print" aria-label="15-minute appointment agenda budget">
              <h3 class="agency-callout-title">15-minute appointment agenda budget</h3>
              <p class="agency-callout-sub">Lead with your 1-page brief so most of your visit goes to clinical reasoning and clear next steps.</p>
              <div class="agenda-bar">
                <div class="agenda-segment is-lead">
                  <span class="agenda-time">Min 0 to 3</span>
                  <span class="agenda-task">Hand over 1-page OLDCARTS brief</span>
                </div>
                <div class="agenda-segment">
                  <span class="agenda-time">Min 3 to 10</span>
                  <span class="agenda-task">Exam and differential discussion</span>
                </div>
                <div class="agenda-segment is-close">
                  <span class="agenda-time">Min 10 to 15</span>
                  <span class="agenda-task">Confirm tests, red flags, and next steps</span>
                </div>
              </div>
            </div>

            <div class="output-section" id="prep-out-section">
              <div class="output-toolbar no-print">
                <span class="meta-note" id="prep-out-meta">Live 1-page OLDCARTS preview (updates as you type)</span>
                <button type="button" class="btn-secondary" id="print-prep-btn">Print handout</button>
              </div>
              <pre class="output" id="prep-out"></pre>
            </div>
          </div>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench (consumer-health-bench.pages.dev). Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Visit preparation organizer only. Share directly with your licensed clinician.</div>
      </section>
    `;

    const specSel = root.querySelector('#spec-sel');
    const ccInput = root.querySelector('#cc-in');
    const severityInput = root.querySelector('#sym-severity');
    const severityReadout = root.querySelector('#sym-severity-readout');
    const patternButtons = Array.from(root.querySelectorAll('#sym-pattern-group .seg-option'));
    const symInput = root.querySelector('#sym-in');
    const outSection = root.querySelector('#prep-out-section');
    const out = root.querySelector('#prep-out');
    const outMeta = root.querySelector('#prep-out-meta');
    const printBtn = root.querySelector('#print-prep-btn');
    const upgradeBtn = root.querySelector('#prep-upgrade-btn');
    const presetButtons = Array.from(root.querySelectorAll('.preset-bar [data-preset]'));

    let activePattern = 'Intermittent';

    if (upgradeBtn) {
      upgradeBtn.onclick = () => ctx.licensing.openCheckout('pro');
    }

    const updateSeverityReadout = () => {
      const info = describeSeverity(severityInput.value);
      severityReadout.textContent = `${info.value} / 10, ${info.label}`;
      severityReadout.dataset.tone = info.tone;
      return info;
    };

    const setPatternSelection = (patternValue) => {
      activePattern = patternValue || 'Intermittent';
      for (const btn of patternButtons) {
        const isSelected = btn.dataset.pattern === activePattern;
        btn.classList.toggle('active', isSelected);
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      }
    };

    const readFormState = () => ({
      specialty: specSel.value,
      concern: ccInput.value.trim(),
      severity: updateSeverityReadout(),
      pattern: activePattern,
      details: symInput.value.trim()
    });

    const renderLivePreview = () => {
      const state = readFormState();
      outSection.style.display = 'block';
      printBtn.style.display = 'inline-flex';
      out.textContent = buildOldcartsBrief(state);
      outMeta.classList.remove('is-confirmed');
      outMeta.textContent = 'Live 1-page OLDCARTS preview (updates as you type)';
    };

    const applyPreset = (presetId) => {
      const preset = SYMPTOM_PRESETS[presetId];
      if (!preset) return false;
      for (const btn of presetButtons) {
        btn.classList.toggle('is-active', btn.dataset.preset === presetId);
      }
      specSel.value = preset.specialty;
      ccInput.value = preset.concern;
      severityInput.value = String(preset.severity);
      setPatternSelection(preset.pattern);
      symInput.value = preset.details;
      renderLivePreview();
      return true;
    };

    for (const btn of presetButtons) {
      btn.addEventListener('click', () => {
        applyPreset(btn.dataset.preset);
      });
    }

    specSel.addEventListener('change', renderLivePreview);
    ccInput.addEventListener('input', renderLivePreview);
    symInput.addEventListener('input', renderLivePreview);
    severityInput.addEventListener('input', renderLivePreview);

    for (const btn of patternButtons) {
      btn.addEventListener('click', () => {
        setPatternSelection(btn.dataset.pattern || 'Intermittent');
        renderLivePreview();
      });
    }

    const initialScenario = ctx.consumeScenario?.(this.meta.id)
      || (ctx.pendingScenario?.moduleId === this.meta.id ? ctx.pendingScenario.preset : null);
    if (initialScenario) {
      const id = typeof initialScenario === 'string'
        ? initialScenario
        : (initialScenario.preset || initialScenario.scenario || initialScenario.id || '');
      if (!applyPreset(id)) {
        renderLivePreview();
      }
    } else {
      renderLivePreview();
    }

    this.scenarioHandler = (event) => {
      if (!root.isConnected || this.mountId !== currentMountId) return;
      const detail = event?.detail || {};
      const targetModule = detail.moduleId || detail.module || detail.target;
      if (targetModule && targetModule !== this.meta.id) return;
      const presetId = detail.preset || detail.scenario || detail.id || '';
      if (SYMPTOM_PRESETS[presetId]) {
        applyPreset(presetId);
      }
    };
    window.addEventListener('chb:scenario', this.scenarioHandler);

    root.querySelector('#prep-btn').onclick = async () => {
      const state = readFormState();
      const { specialty, concern, severity, pattern, details } = state;

      const res = await ctx.inference.generate({
        systemPrompt: 'Format a concise 1-page Clinician Visit Brief using OLDCARTS and list the top 3 high-leverage questions to ask. Use sentence-case headers and zero em-dashes.',
        userPrompt: [
          `Specialty: ${specialty}`,
          `Concern: ${concern || 'Not specified'}`,
          `Severity: ${severity.value} / 10 (${severity.label})`,
          `Timing pattern: ${pattern}`,
          `Details: ${details || 'None provided'}`
        ].join('\n'),
        tier0Fallback: () => buildOldcartsBrief(state)
      });

      if (!root.isConnected || this.mountId !== currentMountId) return;

      if (res === 'LIMIT_REACHED') {
        outSection.style.display = 'block';
        out.textContent = buildOldcartsBrief(state);
        outMeta.classList.remove('is-confirmed');
        outMeta.textContent = 'Daily free AI limit reached (showing offline Tier-0 brief)';
        printBtn.style.display = 'inline-flex';
        ctx.licensing.openCheckout('pro');
        return;
      }

      outSection.style.display = 'block';
      out.textContent = res;
      printBtn.style.display = 'inline-flex';

      await ctx.vault.save('symptoms', {
        specialty,
        concern,
        severity: severity.value,
        pattern,
        details,
        handout: res
      });

      if (!root.isConnected || this.mountId !== currentMountId) return;
      outMeta.classList.add('is-confirmed');
      outMeta.textContent = `${specialty} visit brief saved to local vault (ready to print)`;
    };

    printBtn.onclick = () => window.print();
  },

  onUnmount() {
    this.mountId += 1;
    if (this.scenarioHandler) {
      window.removeEventListener('chb:scenario', this.scenarioHandler);
      this.scenarioHandler = null;
    }
  }
};

function sanitizeDashes(text) {
  return String(text || '').replace(/\u2014/g, ', ').replace(/\s\u2013\s/g, ', ').trim();
}

function splitDetailClauses(details) {
  return String(details || '')
    .split(/(?:\r?\n|;\s*|(?<!\d)\.(?!\d)\s*|,\s+)/)
    .map((s) => s.trim().replace(/^[•\-*]\s*/, ''))
    .filter(Boolean);
}

function buildOldcartsBrief({ specialty, concern, severity, pattern, details }) {
  const cleanConcern = sanitizeDashes(concern);
  const cleanDetails = sanitizeDashes(details);
  const today = new Date().toISOString().slice(0, 10);
  const sevInfo = severity && typeof severity === 'object' ? severity : describeSeverity(severity);
  const patternText = pattern || 'Intermittent';

  const durationMatch = cleanConcern.match(/\b(for\s+[^,;]+|since\s+[^,;]+|\d+\s+(?:days?|weeks?|months?|years?))\b/i);
  const onsetText = durationMatch
    ? `Reported timeline: ${durationMatch[0]}; timing pattern: ${patternText}`
    : `Timing pattern: ${patternText} (add approximate start date and whether onset was sudden or gradual)`;

  const clauses = splitDetailClauses(cleanDetails);
  const triggerRegex = /\b(worse|aggravat|trigger|after|when|during|morning|afternoon|evening|night|meal|stress|exertion|exercise|standing|lying)\b/i;
  const reliefRegex = /\b(better|improv|relief|reliev|helps?|eases?|rest|sleep|water|walk|ice|heat|medication|ibuprofen|tylenol)\b/i;
  const priorRegex = /\b(cbc|cmp|a1c|tsh|ekg|ecg|x-?ray|mri|ct|ultrasound|biopsy|lab|test|panel|normal|abnormal|prior|last\s+(?:week|month|year)|tried|taking|history)\b/i;

  const triggers = clauses.filter((c) => triggerRegex.test(c));
  const relieving = clauses.filter((c) => reliefRegex.test(c));
  const priorTests = clauses.filter((c) => priorRegex.test(c));
  const unmatched = clauses.filter((c) => !triggers.includes(c) && !relieving.includes(c) && !priorTests.includes(c));

  const questions = SPECIALTY_QUESTIONS[specialty] || SPECIALTY_QUESTIONS['Primary Care'];

  const lines = [
    '1-page OLDCARTS clinician visit brief',
    `Date prepared: ${today}`,
    `Specialty: ${specialty}`,
    '',
    'Chief concern, severity, and pattern',
    `- Primary concern: ${cleanConcern || 'Not specified yet (add your main symptom and duration before your appointment)'}`,
    `- Severity rating: ${sevInfo.value} / 10 (${sevInfo.label})`,
    `- Timing pattern: ${patternText}`,
    '',
    'Structured OLDCARTS summary',
    `- Onset and timing (O, T): ${onsetText}`,
    `- Location and character (L, C, R, S): ${cleanConcern ? `${cleanConcern} (rated ${sevInfo.value} / 10, ${sevInfo.label}; note exact site and sensation)` : `Severity rated ${sevInfo.value} / 10 (${sevInfo.label}); note exact body site, sensation, and radiation.`}`,
    `- Triggers and aggravating factors (A): ${triggers.length ? triggers.join('; ') : 'None entered yet (note foods, activities, time of day, or exposures that worsen symptoms).'}`,
    `- Relieving factors (A): ${relieving.length ? relieving.join('; ') : 'None entered yet (note rest, posture, hydration, or remedies that ease symptoms).'}`,
    `- Prior tests and context (T, S): ${priorTests.length ? priorTests.join('; ') : (unmatched.length ? unmatched.join('; ') : 'No prior labs or imaging listed yet (bring recent test dates or medication list).')}`,
    ...(unmatched.length && priorTests.length ? [`- Additional context: ${unmatched.join('; ')}`] : []),
    '',
    `Top 3 questions for ${specialty}`,
    `1. ${questions[0]}`,
    `2. ${questions[1]}`,
    `3. ${questions[2]}`
  ];

  return lines.join('\n');
}
