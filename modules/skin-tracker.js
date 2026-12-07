const SKIN_PRESETS = {
  'forearm-spot': {
    location: 'Left forearm, upper outer',
    sizeMm: 5.0,
    notes: 'Noticed 3 weeks ago, slightly darker edge, measured next to a millimeter ruler in daylight',
    abcdeFlags: ['Irregular border', 'Recent change / evolving']
  }
};

export const skinTrackerModule = {
  meta: {
    id: 'skin-tracker',
    title: 'Private Skin Tracker',
    subtitle: 'Track objective ABCDE measurements and local photos privately in your browser vault for dermatologist visits.',
    backdrop: 'sanctuary',
    isPro: true
  },
  previewUrl: null,
  scenarioHandler: null,
  mountId: 0,

  revokePreviewUrl() {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
  },

  render(root, ctx) {
    this.mountId += 1;
    const currentMountId = this.mountId;
    this.revokePreviewUrl();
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
        :where(.size-header) {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 6px;
        }
        :where(.size-header label) {
          margin-bottom: 0;
        }
        :where(.size-readout) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          color: var(--accent, #145c4b);
        }
        :where(.spot-stage) {
          position: relative;
          width: 92px;
          height: 92px;
          flex: 0 0 92px;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        :where(.spot-ref-ring) {
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 999px;
          border: 1.5px dashed var(--accent, #145c4b);
          box-shadow: 0 0 0 1px rgba(240, 243, 238, 0.8);
          pointer-events: none;
          z-index: 2;
        }
        :where(.spot-dot) {
          width: 20px;
          height: 20px;
          border-radius: 999px;
          z-index: 1;
        }
        :where(.spot-scale-legend) {
          font-size: var(--text-sm, 0.8125rem);
          color: var(--muted, #42564f);
          line-height: 1.45;
          flex: 1;
        }
        :where(.spot-scale-legend strong) {
          color: var(--ink, #10201b);
          display: block;
          margin-bottom: 2px;
        }
        :where(.abcde-label) {
          display: block;
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--ink, #10201b);
          margin-bottom: 6px;
        }
        :where(.abcde-toggle.is-active) {
          background: var(--accent-soft, #dfeee8);
          border-color: var(--accent, #145c4b);
          color: var(--accent, #145c4b);
        }
        :where(.dropzone-title) {
          font-size: var(--text-body, 0.9375rem);
          font-weight: 600;
          color: var(--ink, #10201b);
        }
        :where(.dropzone-preview) {
          margin-top: 10px;
          display: none;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border: none;
          border-top: 1px solid var(--border, #d4dcd5);
          border-bottom: 1px solid var(--border, #d4dcd5);
          background: var(--paper-2, #f0f3ee);
        }
        :where(.dropzone-preview img) {
          width: 64px;
          height: 64px;
          object-fit: cover;
          border-radius: 6px;
          border: none;
          flex: 0 0 auto;
        }
        :where(.dropzone-preview-meta) {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        :where(.dropzone-preview-name) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--ink, #10201b);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        :where(.agency-callout) {
          background: var(--accent-soft, #dfeee8);
          border: none;
          border-left: 3px solid var(--accent, #145c4b);
          padding: 14px 16px;
          margin: 16px 0 0;
          max-width: none;
          font-variant-numeric: tabular-nums;
        }
        :where(.agency-callout-title) {
          margin: 0 0 4px;
          font-size: var(--text-body, 0.9375rem);
          font-weight: 600;
          color: var(--ink, #10201b);
        }
        :where(.agency-callout-body) {
          margin: 0;
          font-size: var(--text-body, 0.9375rem);
          line-height: 1.55;
          color: var(--ink, #10201b);
        }
        @media (max-width: 840px) {
          :where(.split-workbench) {
            grid-template-columns: 1fr;
          }
        }
      </style>
      <section class="module-panel">
        <div class="module-header">
          <h2>Private skin and mole tracker</h2>
          <p class="module-desc no-print">Track objective ABCDE measurements and local photos privately in your browser vault for dermatologist visits.</p>
        </div>

        <details class="howto-disclosure no-print">
          <summary>How to use Private Skin Tracker</summary>
          <ol class="howto-steps">
            <li>Measure the spot beside a millimeter ruler in consistent natural light and record its exact body location.</li>
            <li>Check any objective ABCDE features you observe and save the log locally to your browser vault.</li>
            <li>Log repeat measurements over time for the same location to see automatic millimeter size deltas before your dermatology visit.</li>
          </ol>
        </details>

        <div class="preset-bar no-print" role="group" aria-label="Sample skin tracker scenarios">
          <span class="preset-bar-label">Sample scenario:</span>
          <button type="button" class="preset-link" data-preset="forearm-spot">Sample forearm spot log</button>
        </div>

        <div class="split-workbench">
          <div class="workbench-controls no-print">
            <div class="field-group">
              <label for="skin-loc">Body location</label>
              <input id="skin-loc" placeholder="e.g., Left forearm, upper outer" />
            </div>

            <div class="field-group">
              <label for="skin-notes">Duration, surface features, or changes noted</label>
              <input id="skin-notes" placeholder="e.g., Noticed 3 weeks ago, slightly darker edge" />
            </div>

            <div class="field-group">
              <div class="size-header">
                <label for="skin-size">Measured diameter (mm)</label>
                <span class="size-readout" id="skin-size-readout">5.0 mm</span>
              </div>
              <input id="skin-size" type="range" min="1" max="20" step="0.5" value="5" aria-describedby="skin-size-readout" />
              <div class="spot-scale-box">
                <div class="spot-stage" aria-hidden="true">
                  <div class="spot-ref-ring" title="6 mm pencil-eraser benchmark"></div>
                  <div class="spot-dot" id="skin-spot-dot"></div>
                </div>
                <div class="spot-scale-legend">
                  <strong>1:1 millimeter scale visualizer</strong>
                  <span>Dashed ring marks 6 mm (standard pencil-eraser benchmark in ABCDE guidelines, objective size reference only, not a diagnosis).</span>
                </div>
              </div>
            </div>

            <div class="field-group">
              <span class="abcde-label">ABCDE observation checklist</span>
              <div class="abcde-grid" id="skin-abcde-grid">
                <label class="abcde-toggle"><input type="checkbox" value="Asymmetry noted" /><span>Asymmetry noted</span></label>
                <label class="abcde-toggle"><input type="checkbox" value="Irregular border" /><span>Irregular border</span></label>
                <label class="abcde-toggle"><input type="checkbox" value="Multiple colors" /><span>Multiple colors</span></label>
                <label class="abcde-toggle"><input type="checkbox" value="Recent change / evolving" /><span>Recent change / evolving</span></label>
              </div>
            </div>

            <div class="field-group">
              <span class="abcde-label">Local photo (Pro vision)</span>
              <label class="dropzone" for="skin-file" id="skin-dropzone">
                <span class="dropzone-title">Drop a local photo here or click to choose</span>
                <span class="meta-note">JPEG, PNG, or WebP. Processed locally in browser memory only.</span>
                <input type="file" id="skin-file" accept="image/*" />
              </label>
              <div class="dropzone-preview" id="skin-preview-wrap">
                <img id="skin-preview-img" alt="Local skin photo thumbnail preview" />
                <div class="dropzone-preview-meta">
                  <span class="dropzone-preview-name" id="skin-preview-name"></span>
                  <span class="meta-note">Preview stays in browser memory only</span>
                </div>
                <button type="button" class="btn-secondary" id="skin-clear-photo-btn">Remove</button>
              </div>
            </div>

            <div class="action-bar">
              <button type="button" class="btn" id="skin-free-btn">Log ABCDE note locally</button>
            </div>

            <div class="pro-inline-note" id="skin-pro-strip">
              <span>${isPro
                ? 'Pro active: analyze a staged local photo on-device alongside your ABCDE measurements.'
                : 'Free tier logs unlimited objective ABCDE dermatologist briefs locally in your browser vault. Pro ($29 lifetime) unlocks on-device MedGemma Vision photo notes.'}</span>
              <button type="button" id="skin-pro-btn">Analyze photo with MedGemma Vision (Pro)</button>
            </div>
          </div>

          <div class="workbench-preview">
            <div class="output-section" id="skin-out-section">
              <div class="output-toolbar no-print">
                <span class="meta-note" id="skin-out-meta">Live ABCDE dermatologist brief preview</span>
                <button type="button" class="btn-secondary" id="print-skin-btn">Print dermatologist brief</button>
              </div>
              <pre class="output" id="skin-out"></pre>
            </div>

            <div class="agency-callout no-print" id="skin-delta-callout" style="display:none;"></div>

            <div class="history-list no-print" id="skin-history">
              <div class="meta-note">Loading local skin vault history...</div>
            </div>
          </div>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench (consumer-health-bench.pages.dev). Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Descriptive tracking for dermatologist visits only. Never diagnoses skin conditions.</div>
      </section>
    `;

    const locInput = root.querySelector('#skin-loc');
    const sizeInput = root.querySelector('#skin-size');
    const sizeReadout = root.querySelector('#skin-size-readout');
    const spotDot = root.querySelector('#skin-spot-dot');
    const notesInput = root.querySelector('#skin-notes');
    const abcdeCheckboxes = Array.from(root.querySelectorAll('#skin-abcde-grid input[type="checkbox"]'));
    const dropzone = root.querySelector('#skin-dropzone');
    const fileInput = root.querySelector('#skin-file');
    const previewWrap = root.querySelector('#skin-preview-wrap');
    const previewImg = root.querySelector('#skin-preview-img');
    const previewName = root.querySelector('#skin-preview-name');
    const clearPhotoBtn = root.querySelector('#skin-clear-photo-btn');
    const outSection = root.querySelector('#skin-out-section');
    const out = root.querySelector('#skin-out');
    const outMeta = root.querySelector('#skin-out-meta');
    const printBtn = root.querySelector('#print-skin-btn');
    const deltaCallout = root.querySelector('#skin-delta-callout');
    const historyEl = root.querySelector('#skin-history');
    const presetButtons = Array.from(root.querySelectorAll('.preset-bar [data-preset]'));

    let selectedFile = null;
    let cachedEntries = [];

    const getCheckedAbcde = () =>
      abcdeCheckboxes.filter((cb) => cb.checked).map((cb) => cb.value);

    const updateDiameterVisual = () => {
      const mm = Math.min(20, Math.max(1, Number(sizeInput.value) || 5));
      const px = mm * 4;
      sizeReadout.textContent = `${mm.toFixed(1)} mm`;
      spotDot.style.width = `${px}px`;
      spotDot.style.height = `${px}px`;
      return mm.toFixed(1);
    };

    const readFormState = () => ({
      location: sanitizeDashes(locInput.value),
      sizeMm: updateDiameterVisual(),
      notes: sanitizeDashes(notesInput.value),
      abcdeFlags: getCheckedAbcde(),
      hasPhoto: Boolean(selectedFile)
    });

    const renderLiveBrief = () => {
      const state = readFormState();
      outSection.style.display = 'block';
      printBtn.style.display = 'inline-flex';
      out.textContent = buildAbcdeVisitNote(state);
      outMeta.textContent = 'Live ABCDE dermatologist brief preview';
    };

    const renderDeltaComparison = (entries) => {
      deltaCallout.innerHTML = '';
      const comparison = computeLongitudinalComparison(entries, locInput.value);
      if (!comparison) {
        deltaCallout.style.display = 'none';
        return;
      }

      const title = document.createElement('h3');
      title.className = 'agency-callout-title';
      title.textContent = comparison.title;

      const body = document.createElement('p');
      body.className = 'agency-callout-body';
      body.textContent = comparison.message;

      deltaCallout.appendChild(title);
      deltaCallout.appendChild(body);
      deltaCallout.style.display = 'block';
    };

    const applyPreset = (presetId) => {
      const preset = SKIN_PRESETS[presetId];
      if (!preset) return false;
      for (const btn of presetButtons) {
        btn.classList.toggle('is-active', btn.dataset.preset === presetId);
      }
      locInput.value = preset.location;
      sizeInput.value = String(preset.sizeMm);
      notesInput.value = preset.notes;
      const flagSet = new Set(preset.abcdeFlags || []);
      for (const cb of abcdeCheckboxes) {
        const checked = flagSet.has(cb.value);
        cb.checked = checked;
        cb.closest('.abcde-toggle')?.classList.toggle('is-active', checked);
      }
      renderLiveBrief();
      if (cachedEntries.length >= 2) {
        renderDeltaComparison(cachedEntries);
      }
      return true;
    };

    for (const btn of presetButtons) {
      btn.addEventListener('click', () => {
        applyPreset(btn.dataset.preset);
      });
    }

    const setPreviewFile = (file) => {
      this.revokePreviewUrl();
      if (!file) {
        selectedFile = null;
        previewImg.removeAttribute('src');
        previewName.textContent = '';
        previewWrap.style.display = 'none';
        renderLiveBrief();
        return;
      }
      selectedFile = file;
      const objUrl = URL.createObjectURL(file);
      this.previewUrl = objUrl;
      previewImg.src = objUrl;
      previewName.textContent = file.name || 'Local photo';
      previewWrap.style.display = 'flex';
      renderLiveBrief();
    };

    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      setPreviewFile(file);
    });

    clearPhotoBtn.addEventListener('click', () => {
      fileInput.value = '';
      setPreviewFile(null);
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      const dropped = e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files[0] : null;
      if (dropped && (!dropped.type || dropped.type.startsWith('image/'))) {
        try {
          const dt = new DataTransfer();
          dt.items.add(dropped);
          fileInput.files = dt.files;
        } catch {}
        setPreviewFile(dropped);
      }
    });

    locInput.addEventListener('input', () => {
      renderLiveBrief();
      if (cachedEntries.length >= 2) {
        renderDeltaComparison(cachedEntries);
      }
    });
    notesInput.addEventListener('input', renderLiveBrief);
    sizeInput.addEventListener('input', renderLiveBrief);
    for (const cb of abcdeCheckboxes) {
      cb.addEventListener('change', () => {
        cb.closest('.abcde-toggle')?.classList.toggle('is-active', cb.checked);
        renderLiveBrief();
      });
    }

    const renderHistory = async () => {
      try {
        const entries = await ctx.vault.getAll('skin');
        if (!root.isConnected || this.mountId !== currentMountId) return;
        cachedEntries = Array.isArray(entries) ? entries : [];
        renderDeltaComparison(cachedEntries);
        historyEl.innerHTML = '';

        const heading = document.createElement('div');
        heading.className = 'meta-note';
        heading.textContent = cachedEntries.length
          ? `Local browser vault (${cachedEntries.length} saved ${cachedEntries.length === 1 ? 'entry' : 'entries'})`
          : 'Local browser vault: no skin entries logged yet.';
        historyEl.appendChild(heading);

        for (const item of cachedEntries.slice(0, 6)) {
          const row = document.createElement('div');
          row.className = 'history-item';

          const dateLabel = item.createdAt ? item.createdAt.slice(0, 10) : 'Saved locally';
          const locLabel = item.location ? item.location : 'Location not specified';
          const sizeTag = item.sizeMm ? `, ${item.sizeMm} mm` : '';
          const modeLabel = item.mode === 'pro-vision' ? 'MedGemma Vision (Pro)' : 'Local ABCDE log';

          const flagsSummary = Array.isArray(item.abcdeFlags) && item.abcdeFlags.length
            ? `Flags: ${item.abcdeFlags.join(', ')}. `
            : '';
          const rawSnippet = item.notes || (item.report ? item.report.split('\n').find(Boolean) : '') || 'Brief saved locally';
          const fullDetail = `${flagsSummary}${rawSnippet}`;

          const titleEl = document.createElement('strong');
          titleEl.textContent = `${dateLabel}: ${locLabel}${sizeTag} (${modeLabel})`;

          const detailEl = document.createElement('div');
          detailEl.className = 'meta-note';
          detailEl.textContent = fullDetail.length > 110 ? `${fullDetail.slice(0, 107)}...` : fullDetail;

          row.appendChild(titleEl);
          row.appendChild(detailEl);
          historyEl.appendChild(row);
        }
      } catch {
        if (!root.isConnected || this.mountId !== currentMountId) return;
        deltaCallout.style.display = 'none';
        historyEl.innerHTML = '';
        const errEl = document.createElement('div');
        errEl.className = 'meta-note';
        errEl.textContent = 'Local vault history unavailable in this browser context.';
        historyEl.appendChild(errEl);
      }
    };

    const initialScenario = ctx.consumeScenario?.(this.meta.id)
      || (ctx.pendingScenario?.moduleId === this.meta.id ? ctx.pendingScenario.preset : null);
    if (initialScenario) {
      const id = typeof initialScenario === 'string'
        ? initialScenario
        : (initialScenario.preset || initialScenario.scenario || initialScenario.id || '');
      if (!applyPreset(id)) {
        renderLiveBrief();
      }
    } else {
      renderLiveBrief();
    }

    this.scenarioHandler = (event) => {
      if (!root.isConnected || this.mountId !== currentMountId) return;
      const detail = event?.detail || {};
      const targetModule = detail.moduleId || detail.module || detail.target;
      if (targetModule && targetModule !== this.meta.id) return;
      const presetId = detail.preset || detail.scenario || detail.id || '';
      if (SKIN_PRESETS[presetId]) {
        applyPreset(presetId);
      }
    };
    window.addEventListener('chb:scenario', this.scenarioHandler);

    root.querySelector('#skin-free-btn').onclick = async () => {
      const state = readFormState();
      const report = buildAbcdeVisitNote(state);

      outSection.style.display = 'block';
      out.textContent = report;
      outMeta.textContent = 'Local ABCDE dermatologist brief (saved to vault)';
      printBtn.style.display = 'inline-flex';

      await ctx.vault.save('skin', {
        location: state.location,
        sizeMm: state.sizeMm,
        notes: state.notes,
        abcdeFlags: state.abcdeFlags,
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

      const state = readFormState();
      const file = (fileInput.files && fileInput.files[0]) || selectedFile;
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

      if (!root.isConnected || this.mountId !== currentMountId) return;

      outSection.style.display = 'block';
      out.textContent = 'Analyzing local photo and ABCDE notes on-device...';
      outMeta.textContent = 'On-device MedGemma Vision (Pro)';
      printBtn.style.display = 'none';

      const res = await ctx.inference.generate({
        systemPrompt: 'Generate objective, non-diagnostic ABCDE visual observation notes and 3 questions for a dermatologist. Use sentence-case headings and zero em-dashes. Do not diagnose.',
        userPrompt: [
          `Location: ${state.location || 'Not specified'}`,
          `Size (mm): ${state.sizeMm}`,
          `ABCDE observations checked: ${state.abcdeFlags.length ? state.abcdeFlags.join(', ') : 'None checked'}`,
          `Notes: ${state.notes || 'None provided'}`
        ].join('\n'),
        images,
        tier0Fallback: () => buildAbcdeVisitNote({
          ...state,
          hasPhoto: Boolean(file)
        })
      });

      if (!root.isConnected || this.mountId !== currentMountId) return;

      if (res === 'LIMIT_REACHED') {
        out.textContent = buildAbcdeVisitNote({ ...state, hasPhoto: Boolean(file) });
        outMeta.textContent = 'Daily free AI limit reached (showing offline ABCDE brief)';
        printBtn.style.display = 'inline-flex';
        ctx.licensing.openCheckout('pro');
        return;
      }

      out.textContent = res;
      outMeta.textContent = 'MedGemma Vision dermatologist brief (saved to vault)';
      printBtn.style.display = 'inline-flex';

      await ctx.vault.save('skin', {
        location: state.location,
        sizeMm: state.sizeMm,
        notes: state.notes,
        abcdeFlags: state.abcdeFlags,
        hasPhoto: Boolean(file),
        report: res,
        mode: 'pro-vision'
      });
      await renderHistory();
    };

    printBtn.onclick = () => window.print();
    renderHistory();
  },

  onUnmount() {
    this.mountId += 1;
    if (this.scenarioHandler) {
      window.removeEventListener('chb:scenario', this.scenarioHandler);
      this.scenarioHandler = null;
    }
    this.revokePreviewUrl();
  }
};

function sanitizeDashes(text) {
  return String(text || '').replace(/\u2014/g, ', ').replace(/\s\u2013\s/g, ', ').trim();
}

function normalizeSkinLocation(loc) {
  return sanitizeDashes(loc).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function computeLongitudinalComparison(entries, activeLocation = '') {
  if (!Array.isArray(entries) || entries.length < 2) return null;

  const measured = entries
    .map((entry, idx) => {
      const mm = parseFloat(entry?.sizeMm);
      if (!Number.isFinite(mm)) return null;
      const dateStr = entry?.createdAt ? String(entry.createdAt).slice(0, 10) : 'Saved locally';
      const ts = entry?.createdAt ? Date.parse(entry.createdAt) : 0;
      const locDisplay = sanitizeDashes(entry?.location || '') || 'Location not specified';
      const normLoc = normalizeSkinLocation(entry?.location || '');
      return {
        idx,
        mm,
        dateStr,
        ts: Number.isFinite(ts) ? ts : 0,
        locDisplay,
        normLoc
      };
    })
    .filter(Boolean);

  if (measured.length < 2) return null;

  measured.sort((a, b) => {
    if (b.ts !== a.ts) return b.ts - a.ts;
    return a.idx - b.idx;
  });

  const groups = new Map();
  for (const item of measured) {
    if (!item.normLoc) continue;
    if (!groups.has(item.normLoc)) groups.set(item.normLoc, []);
    groups.get(item.normLoc).push(item);
  }

  const activeNorm = normalizeSkinLocation(activeLocation);
  let matchedGroup = null;
  if (activeNorm && groups.has(activeNorm) && groups.get(activeNorm).length >= 2) {
    matchedGroup = groups.get(activeNorm);
  } else {
    for (const group of groups.values()) {
      if (group.length >= 2) {
        matchedGroup = group;
        break;
      }
    }
  }

  if (matchedGroup) {
    const latest = matchedGroup[0];
    const previous = matchedGroup[1];
    const delta = latest.mm - previous.mm;
    const deltaLabel = Math.abs(delta) < 0.05
      ? '0.0 mm change logged locally'
      : `${delta > 0 ? '+' : ''}${delta.toFixed(1)} mm change logged locally`;

    return {
      title: 'Longitudinal size-delta comparison',
      message: `${latest.locDisplay}: ${latest.mm.toFixed(1)} mm (${latest.dateStr}) vs. ${previous.mm.toFixed(1)} mm previously on ${previous.dateStr} (${deltaLabel}). Share both dates with your dermatologist.`
    };
  }

  const latest = measured[0];
  const previous = measured[1];
  return {
    title: 'Longitudinal vault comparison',
    message: `${measured.length} measurements logged locally (${latest.locDisplay}: ${latest.mm.toFixed(1)} mm on ${latest.dateStr}; ${previous.locDisplay}: ${previous.mm.toFixed(1)} mm on ${previous.dateStr}). Log a second measurement for the same body location to compute an automatic millimeter size delta.`
  };
}

function buildAbcdeVisitNote({ location, sizeMm, notes, abcdeFlags = [], hasPhoto = false }) {
  const today = new Date().toISOString().slice(0, 10);
  const sizeText = sizeMm ? `${sizeMm} mm` : 'Not measured yet';
  const noteText = notes || 'No duration or change notes entered yet.';
  const flagSet = new Set(abcdeFlags);
  const checkedSummary = abcdeFlags.length ? abcdeFlags.join(', ') : 'None flagged';
  const photoLine = hasPhoto
    ? 'Local photo status: Staged locally in browser memory for MedGemma Vision once E4B weights are downloaded (never uploaded).'
    : 'Local photo status: Text-only log (no photo selected).';

  const lines = [
    'Objective ABCDE dermatologist visit note',
    `Date logged: ${today}`,
    `Body location: ${location || 'Not specified'}`,
    `Measured diameter: ${sizeText}`,
    `Observer ABCDE flags: ${checkedSummary}`,
    `Duration and notes: ${noteText}`,
    photoLine,
    '',
    'Objective ABCDE observation summary (non-diagnostic)',
    `- A (Asymmetry): ${flagSet.has('Asymmetry noted') ? 'Asymmetry noted by observer; verify symmetry under dermoscopy.' : 'Not flagged; compare both halves for differences in shape or contour.'}`,
    `- B (Border): ${flagSet.has('Irregular border') ? 'Irregular border noted by observer; examine margin smoothness or scalloping.' : 'Not flagged; note whether margins look smooth and even, or scalloped or indistinct.'}`,
    `- C (Color): ${flagSet.has('Multiple colors') ? 'Multiple colors noted by observer; document specific shades (tan, brown, black, red, white, or pink).' : 'Not flagged; record whether pigment appears uniform or includes multiple shades.'}`,
    `- D (Diameter): Measured at ${sizeText} (6 mm is roughly a standard pencil eraser, used as an objective visual size benchmark only).`,
    `- E (Evolving): ${flagSet.has('Recent change / evolving') ? 'Recent change or evolution noted by observer; review timeline of size, shape, color, or symptoms.' : 'Not flagged; monitor any change over weeks or months in size, shape, color, elevation, itching, or bleeding.'}`,
    '',
    'Questions for your dermatologist',
    '1. Based on this body location and timeline, does this spot warrant baseline dermoscopy or serial photo tracking?',
    '2. Which specific changes in size, border, color, or symptoms should prompt an earlier recheck before my next routine visit?',
    '3. Are there benign look-alikes or sun-protection steps I should focus on for this area?'
  ];

  return lines.join('\n');
}
