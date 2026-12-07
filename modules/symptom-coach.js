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

export const symptomCoachModule = {
  meta: { id: 'symptom-coach', title: 'Pre-Visit Symptom Coach', isPro: false },

  render(root, ctx) {
    const isPro = ctx.licensing.isPro();

    root.innerHTML = `
      <section class="module-panel">
        <div class="module-header">
          <h2>Pre-visit symptom and question coach</h2>
          <p class="module-desc no-print">Build a crisp 1-page OLDCARTS clinician visit brief in seconds so you maximize your 15-minute appointment.</p>
        </div>

        <div class="field-grid">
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
        </div>

        <div class="field-group">
          <label for="sym-in">Triggers, relieving factors, and prior tests</label>
          <textarea id="sym-in" placeholder="Worse after heavy lunches, improves with short walk, normal CBC last year..."></textarea>
        </div>

        <div class="action-bar no-print">
          <button type="button" class="btn" id="prep-btn">Build clinician visit brief</button>
        </div>

        ${isPro ? '' : `
          <div class="upgrade-banner no-print">
            <span>Free tier builds instant offline OLDCARTS briefs. Unlock Pro for unlimited on-device MedGemma refinement across all modules.</span>
            <button type="button" class="btn btn-pro" id="prep-upgrade-btn">Unlock Pro ($29 lifetime)</button>
          </div>
        `}

        <div class="output-section" id="prep-out-section" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="prep-out-meta">1-page OLDCARTS clinician visit brief</span>
            <button type="button" class="btn btn-secondary" id="print-prep-btn" style="display:none;">Print handout</button>
          </div>
          <pre class="output" id="prep-out"></pre>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench. Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Visit preparation organizer only. Share directly with your licensed clinician.</div>
      </section>
    `;

    const specSel = root.querySelector('#spec-sel');
    const ccInput = root.querySelector('#cc-in');
    const symInput = root.querySelector('#sym-in');
    const outSection = root.querySelector('#prep-out-section');
    const out = root.querySelector('#prep-out');
    const outMeta = root.querySelector('#prep-out-meta');
    const printBtn = root.querySelector('#print-prep-btn');
    const upgradeBtn = root.querySelector('#prep-upgrade-btn');

    if (upgradeBtn) {
      upgradeBtn.onclick = () => ctx.licensing.openCheckout('pro');
    }

    root.querySelector('#prep-btn').onclick = async () => {
      const specialty = specSel.value;
      const concern = ccInput.value.trim();
      const details = symInput.value.trim();

      const res = await ctx.inference.generate({
        systemPrompt: 'Format a concise 1-page Clinician Visit Brief using OLDCARTS and list the top 3 high-leverage questions to ask. Use sentence-case headers and zero em-dashes.',
        userPrompt: `Specialty: ${specialty}\nConcern: ${concern || 'Not specified'}\nDetails: ${details || 'None provided'}`,
        tier0Fallback: () => buildOldcartsBrief({ specialty, concern, details })
      });

      if (res === 'LIMIT_REACHED') {
        outSection.style.display = 'block';
        out.textContent = buildOldcartsBrief({ specialty, concern, details });
        outMeta.textContent = 'Daily free AI limit reached (showing offline Tier-0 brief)';
        printBtn.style.display = 'inline-block';
        ctx.licensing.openCheckout('pro');
        return;
      }

      outSection.style.display = 'block';
      out.textContent = res;
      outMeta.textContent = `${specialty} visit brief (ready to print)`;
      printBtn.style.display = 'inline-block';

      await ctx.vault.save('symptoms', {
        specialty,
        concern,
        details,
        handout: res
      });
    };

    printBtn.onclick = () => window.print();
  }
};

function sanitizeDashes(text) {
  return String(text || '').replace(/\u2014/g, ', ').replace(/\s\u2013\s/g, ', ').trim();
}

function splitDetailClauses(details) {
  return details
    .split(/(?:\r?\n|;\s*|(?<!\d)\.(?!\d)\s*|,\s+)/)
    .map((s) => s.trim().replace(/^[•\-*]\s*/, ''))
    .filter(Boolean);
}

function buildOldcartsBrief({ specialty, concern, details }) {
  const cleanConcern = sanitizeDashes(concern);
  const cleanDetails = sanitizeDashes(details);
  const today = new Date().toISOString().slice(0, 10);

  const durationMatch = cleanConcern.match(/\b(for\s+[^,;]+|since\s+[^,;]+|\d+\s+(?:days?|weeks?|months?|years?))\b/i);
  const onsetText = durationMatch
    ? `Reported timeline: ${durationMatch[0]} (confirm exact start date with clinician)`
    : 'Timeline not yet entered (add approximate start date and whether onset was sudden or gradual).';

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
    'Chief concern and duration',
    `- Primary concern: ${cleanConcern || 'Not specified yet (add your main symptom and duration before your appointment)'}`,
    '',
    'Structured OLDCARTS summary',
    `- Onset and duration (O, T): ${onsetText}`,
    `- Location and character (L, C, R, S): ${cleanConcern ? `${cleanConcern} (note exact location, quality, and 1 to 10 severity)` : 'Note exact body site, sensation, radiation, and 1 to 10 severity.'}`,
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
