export const skinTrackerModule = {
  meta: { id: 'skin-tracker', title: 'Private Skin Tracker', isPro: true },

  render(root, ctx) {
    const isPro = ctx.licensing.isPro();

    root.innerHTML = `
      <section class="module-panel">
        <div class="module-header">
          <h2>Private skin and mole tracker</h2>
          <p class="module-desc no-print">Log objective ABCDE visual notes in your local browser vault. Your skin photos never touch a server.</p>
        </div>

        <div class="field-grid">
          <div class="field-group">
            <label for="skin-loc">Body location</label>
            <input id="skin-loc" placeholder="e.g., Left forearm, upper outer" />
          </div>
          <div class="field-group">
            <label for="skin-size">Approximate size in mm (optional)</label>
            <input id="skin-size" type="number" min="0" step="0.5" placeholder="e.g., 5" />
          </div>
          <div class="field-group">
            <label for="skin-notes">Duration, border, color, or changes noted</label>
            <input id="skin-notes" placeholder="e.g., Noticed 3 weeks ago, slightly darker edge" />
          </div>
          <div class="field-group">
            <label for="skin-file">Local photo (Pro vision)</label>
            <input type="file" id="skin-file" accept="image/*" />
          </div>
        </div>

        <div class="action-bar no-print">
          <button type="button" class="btn" id="skin-free-btn">Log ABCDE note locally</button>
          <button type="button" class="btn btn-pro" id="skin-pro-btn">Analyze photo with MedGemma Vision (Pro)</button>
        </div>

        ${isPro ? '' : `
          <div class="upgrade-banner no-print">
            <span>Free tier logs unlimited objective ABCDE dermatologist briefs locally in your browser vault. Unlock Pro for on-device MedGemma Vision photo notes.</span>
            <button type="button" class="btn btn-pro" id="skin-upgrade-btn">Unlock Pro ($29 lifetime)</button>
          </div>
        `}

        <div class="output-section" id="skin-out-section" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="skin-out-meta">Dermatologist visit note</span>
            <button type="button" class="btn btn-secondary" id="print-skin-btn" style="display:none;">Print dermatologist brief</button>
          </div>
          <pre class="output" id="skin-out"></pre>
        </div>

        <div class="history-list no-print" id="skin-history">
          <div class="meta-note">Loading local skin vault history...</div>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench. Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Descriptive tracking for dermatologist visits only. Never diagnoses skin conditions.</div>
      </section>
    `;

    const locInput = root.querySelector('#skin-loc');
    const sizeInput = root.querySelector('#skin-size');
    const notesInput = root.querySelector('#skin-notes');
    const fileInput = root.querySelector('#skin-file');
    const outSection = root.querySelector('#skin-out-section');
    const out = root.querySelector('#skin-out');
    const outMeta = root.querySelector('#skin-out-meta');
    const printBtn = root.querySelector('#print-skin-btn');
    const historyEl = root.querySelector('#skin-history');
    const upgradeBtn = root.querySelector('#skin-upgrade-btn');

    if (upgradeBtn) {
      upgradeBtn.onclick = () => ctx.licensing.openCheckout('pro');
    }

    const renderHistory = async () => {
      try {
        const entries = await ctx.vault.getAll('skin');
        historyEl.innerHTML = '';

        const heading = document.createElement('div');
        heading.className = 'meta-note';
        heading.textContent = entries.length
          ? `Local browser vault (${entries.length} saved ${entries.length === 1 ? 'entry' : 'entries'})`
          : 'Local browser vault: no skin entries logged yet.';
        historyEl.appendChild(heading);

        for (const item of entries.slice(0, 6)) {
          const row = document.createElement('div');
          row.className = 'history-item';

          const dateLabel = item.createdAt ? item.createdAt.slice(0, 10) : 'Saved locally';
          const locLabel = item.location ? item.location : 'Location not specified';
          const modeLabel = item.mode === 'pro-vision' ? 'MedGemma Vision (Pro)' : 'Local ABCDE log';
          const snippet = item.notes || (item.report ? item.report.split('\n').find(Boolean) : '') || 'Brief saved locally';

          const titleEl = document.createElement('strong');
          titleEl.textContent = `${dateLabel}: ${locLabel} (${modeLabel})`;

          const detailEl = document.createElement('div');
          detailEl.className = 'meta-note';
          detailEl.textContent = snippet.length > 110 ? `${snippet.slice(0, 107)}...` : snippet;

          row.appendChild(titleEl);
          row.appendChild(detailEl);
          historyEl.appendChild(row);
        }
      } catch {
        historyEl.innerHTML = '';
        const errEl = document.createElement('div');
        errEl.className = 'meta-note';
        errEl.textContent = 'Local vault history unavailable in this browser context.';
        historyEl.appendChild(errEl);
      }
    };

    root.querySelector('#skin-free-btn').onclick = async () => {
      const location = sanitizeDashes(locInput.value);
      const sizeMm = sanitizeDashes(sizeInput.value);
      const notes = sanitizeDashes(notesInput.value);

      const report = buildAbcdeVisitNote({ location, sizeMm, notes, hasPhoto: false });

      outSection.style.display = 'block';
      out.textContent = report;
      outMeta.textContent = 'Local ABCDE dermatologist brief (saved to vault)';
      printBtn.style.display = 'inline-block';

      await ctx.vault.save('skin', {
        location,
        sizeMm,
        notes,
        report,
        mode: 'tier0'
      });
      await renderHistory();
    };

    root.querySelector('#skin-pro-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) {
        ctx.licensing.openCheckout('pro');
        return;
      }

      const location = sanitizeDashes(locInput.value);
      const sizeMm = sanitizeDashes(sizeInput.value);
      const notes = sanitizeDashes(notesInput.value);
      const file = fileInput.files[0];
      let images = [];
      if (file) {
        try {
          images = [await ctx.preprocessImage(file)];
        } catch {
          outSection.style.display = 'block';
          outMeta.textContent = 'Image read error';
          out.textContent = 'Could not read the selected photo. Please choose a valid JPEG, PNG, or WebP image.';
          printBtn.style.display = 'none';
          return;
        }
      }

      outSection.style.display = 'block';
      out.textContent = 'Analyzing local photo and ABCDE notes on-device...';
      outMeta.textContent = 'On-device MedGemma Vision (Pro)';
      printBtn.style.display = 'none';

      const res = await ctx.inference.generate({
        systemPrompt: 'Generate objective, non-diagnostic ABCDE visual observation notes and 3 questions for a dermatologist. Use sentence-case headings and zero em-dashes. Do not diagnose.',
        userPrompt: `Location: ${location || 'Not specified'}\nSize (mm): ${sizeMm || 'Not recorded'}\nNotes: ${notes || 'None provided'}`,
        images,
        tier0Fallback: () => buildAbcdeVisitNote({
          location,
          sizeMm,
          notes,
          hasPhoto: Boolean(file)
        })
      });

      if (res === 'LIMIT_REACHED') {
        out.textContent = buildAbcdeVisitNote({ location, sizeMm, notes, hasPhoto: Boolean(file) });
        outMeta.textContent = 'Daily free AI limit reached (showing offline ABCDE brief)';
        printBtn.style.display = 'inline-block';
        ctx.licensing.openCheckout('pro');
        return;
      }

      out.textContent = res;
      outMeta.textContent = 'MedGemma Vision dermatologist brief (saved to vault)';
      printBtn.style.display = 'inline-block';

      await ctx.vault.save('skin', {
        location,
        sizeMm,
        notes,
        hasPhoto: Boolean(file),
        report: res,
        mode: 'pro-vision'
      });
      await renderHistory();
    };

    printBtn.onclick = () => window.print();
    renderHistory();
  }
};

function sanitizeDashes(text) {
  return String(text || '').replace(/\u2014/g, ', ').replace(/\s\u2013\s/g, ', ').trim();
}

function buildAbcdeVisitNote({ location, sizeMm, notes, hasPhoto }) {
  const today = new Date().toISOString().slice(0, 10);
  const sizeText = sizeMm ? `${sizeMm} mm` : 'Not measured yet';
  const noteText = notes || 'No duration or change notes entered yet.';
  const photoLine = hasPhoto
    ? 'Local photo status: Staged locally in browser memory for MedGemma Vision once E4B weights are downloaded (never uploaded).'
    : 'Local photo status: Text-only log (no image uploaded).';

  const lines = [
    'Objective ABCDE dermatologist visit note',
    `Date logged: ${today}`,
    `Body location: ${location || 'Not specified'}`,
    `Recorded size, duration, and changes: Size ${sizeText}; ${noteText}`,
    photoLine,
    '',
    'Objective ABCDE observation prompts (non-diagnostic)',
    '- A (Asymmetry): Compare both halves for differences in shape or contour.',
    '- B (Border): Note whether margins look smooth and even, or scalloped, notched, or indistinct.',
    '- C (Color): Record whether pigment is uniform or includes multiple shades (tan, brown, black, red, white, or pink).',
    `- D (Diameter): Current measurement noted as ${sizeText} (a standard pencil eraser is roughly 6 mm for reference).`,
    '- E (Evolving): Note any change over recent weeks or months in size, shape, color, elevation, itching, or bleeding.',
    '',
    'Questions for your dermatologist',
    '1. Based on this body location and timeline, does this spot warrant baseline dermoscopy or serial photo tracking?',
    '2. Which specific changes in size, border, color, or symptoms should prompt an earlier recheck before my next routine visit?',
    '3. Are there benign look-alikes or sun-protection steps I should focus on for this area?'
  ];

  return lines.join('\n');
}
