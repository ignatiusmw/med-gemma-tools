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

  render(root, ctx) {
    const isPro = ctx.licensing.isPro();

    root.innerHTML = `
      <style>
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
        @media (max-width: 840px) {
          :where(.split-workbench) {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 579px) {
          .workbench-controls .segmented-control {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      </style>
      <section class="module-panel">
        <div class="module-header">
          <h2>Pre-visit symptom and question coach</h2>
          <p class="module-desc no-print">Shape your timeline, severity, and specialty questions into a crisp 1-page clinician handout in seconds.</p>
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

            ${isPro ? '' : `
              <div class="upgrade-banner">
                <span>Free tier builds instant offline OLDCARTS briefs. Unlock Pro for unlimited on-device MedGemma refinement across all modules.</span>
                <button type="button" class="btn btn-pro" id="prep-upgrade-btn">Unlock Pro ($29 lifetime)</button>
              </div>
            `}
          </div>

          <div class="workbench-preview">
            <div class="output-section" id="prep-out-section">
              <div class="output-toolbar no-print">
                <span class="meta-note" id="prep-out-meta">Live 1-page OLDCARTS preview (updates as you type)</span>
                <button type="button" class="btn btn-secondary" id="print-prep-btn">Print handout</button>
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
      printBtn.style.display = 'inline-block';
      out.textContent = buildOldcartsBrief(state);
      outMeta.classList.remove('is-confirmed');
      outMeta.textContent = 'Live 1-page OLDCARTS preview (updates as you type)';
    };

    specSel.addEventListener('change', renderLivePreview);
    ccInput.addEventListener('input', renderLivePreview);
    symInput.addEventListener('input', renderLivePreview);
    severityInput.addEventListener('input', renderLivePreview);

    for (const btn of patternButtons) {
      btn.addEventListener('click', () => {
        activePattern = btn.dataset.pattern || 'Intermittent';
        for (const other of patternButtons) {
          const isSelected = other === btn;
          other.classList.toggle('active', isSelected);
          other.classList.toggle('is-selected', isSelected);
          other.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        }
        renderLivePreview();
      });
    }

    renderLivePreview();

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

      if (!root.isConnected) return;

      if (res === 'LIMIT_REACHED') {
        outSection.style.display = 'block';
        out.textContent = buildOldcartsBrief(state);
        outMeta.classList.remove('is-confirmed');
        outMeta.textContent = 'Daily free AI limit reached (showing offline Tier-0 brief)';
        printBtn.style.display = 'inline-block';
        ctx.licensing.openCheckout('pro');
        return;
      }

      outSection.style.display = 'block';
      out.textContent = res;
      printBtn.style.display = 'inline-block';

      await ctx.vault.save('symptoms', {
        specialty,
        concern,
        severity: severity.value,
        pattern,
        details,
        handout: res
      });

      if (!root.isConnected) return;
      outMeta.classList.add('is-confirmed');
      outMeta.textContent = `${specialty} visit brief saved to local vault (ready to print)`;
    };

    printBtn.onclick = () => window.print();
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
