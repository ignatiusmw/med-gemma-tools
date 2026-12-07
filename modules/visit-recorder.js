const VISIT_PRESETS = {
  'bp-recheck':
    'Doctor started Lisinopril 10mg daily in the morning, stop ibuprofen for joint aches, recheck BMP and potassium in 2 weeks, follow up in cardiology clinic in 6 weeks if home BP stays above 135/85.',
  discharge:
    'Discharged after mild dehydration. Continue Metformin 500mg twice daily with meals, hold hydrochlorothiazide for 5 days, schedule primary care follow-up in 7 days and repeat CMP lab work.'
};

export const visitRecorderModule = {
  meta: {
    id: 'visit-recorder',
    title: 'Visit Recorder',
    subtitle: 'Capture 16 kHz appointment audio or paste notes to build an interactive caregiver action plan locally.',
    backdrop: 'clinical',
    isPro: false
  },
  stream: null,
  recorder: null,
  chunks: [],
  rafId: null,
  analyserCtx: null,
  timerInterval: null,
  resizeObserver: null,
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
        :where(.waveform-instrument) {
          background: var(--paper-2, #f0f3ee);
          border: none;
          border-top: 1px solid var(--border, #d4dcd5);
          border-bottom: 1px solid var(--border, #d4dcd5);
          padding: 14px 16px;
          margin-top: 20px;
        }
        :where(.waveform-topbar) {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 6px;
          font-size: var(--text-sm, 0.8125rem);
          color: var(--muted, #42564f);
        }
        :where(.waveform-title) {
          font-weight: 600;
          color: var(--ink, #10201b);
        }
        :where(.waveform-telemetry) {
          display: flex;
          align-items: center;
          gap: 10px;
          font-variant-numeric: tabular-nums;
        }
        :where(.waveform-timer) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--accent, #145c4b);
          font-variant-numeric: tabular-nums;
        }
        :where(.waveform-canvas) {
          display: block;
          width: 100%;
          height: 96px;
          border-radius: 8px;
          background: var(--forest-ink, #12211c);
          border: none;
          margin: 10px 0 12px;
        }
        :where(.waveform-actions) {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }
        :where(.visit-action-cards) {
          padding: 0 0 14px;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--border, #d4dcd5);
        }
        :where(.visit-cards-header) {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 12px;
        }
        :where(.visit-cards-header h3) {
          margin: 0;
          font-size: var(--text-body, 0.9375rem);
          font-weight: 600;
          color: var(--ink, #10201b);
        }
        :where(.visit-cards-progress) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--accent, #145c4b);
          font-variant-numeric: tabular-nums;
        }
        :where(.visit-cards-grid) {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }
        :where(.visit-card-group) {
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        :where(.visit-card-group-title) {
          font-size: var(--text-sm, 0.8125rem);
          font-weight: 600;
          color: var(--muted, #42564f);
          padding-bottom: 8px;
          border-bottom: 1px solid var(--border, #d4dcd5);
          margin: 0;
        }
        :where(.visit-check-item) {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px 2px;
          border: none;
          border-bottom: 1px solid var(--border, #d4dcd5);
          border-radius: 0;
          background: transparent;
          cursor: pointer;
          font-size: var(--text-body, 0.9375rem);
          font-weight: 400;
          margin: 0;
          transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        :where(.visit-check-item:last-child) {
          border-bottom: none;
        }
        :where(.visit-check-item input[type="checkbox"]) {
          width: 16px;
          height: 16px;
          margin: 3px 0 0;
          padding: 0;
          accent-color: var(--accent, #145c4b);
          flex: 0 0 auto;
          cursor: pointer;
        }
        :where(.visit-check-item.is-checked) {
          opacity: 0.78;
        }
        :where(.visit-check-item.is-checked span) {
          text-decoration: line-through;
          color: var(--muted, #42564f);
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
        :where(.agency-callout-head) {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
        }
        :where(.agency-callout-title) {
          margin: 0;
          font-size: var(--text-body, 0.9375rem);
          font-weight: 600;
          color: var(--ink, #10201b);
        }
        :where(.agency-callout-list) {
          margin: 0;
          padding-left: 18px;
          font-size: var(--text-body, 0.9375rem);
          line-height: 1.55;
          color: var(--ink, #10201b);
        }
        :where(.agency-callout-list li + li) {
          margin-top: 4px;
        }
        :where(.agency-callout-note) {
          margin: 0;
          font-size: var(--text-sm, 0.8125rem);
          color: var(--muted, #42564f);
          line-height: 1.5;
        }
        @media (max-width: 720px) {
          :where(.visit-cards-grid) {
            grid-template-columns: 1fr;
          }
        }
      </style>
      <section class="module-panel">
        <div class="module-header">
          <h2>Visit recorder and caregiver action plan</h2>
          <p class="module-desc no-print">Capture 16 kHz appointment audio or paste visit notes to build an interactive caregiver action plan locally.</p>
        </div>

        <details class="howto-disclosure no-print">
          <summary>How to use Visit Recorder</summary>
          <ol class="howto-steps">
            <li>Paste after-visit notes or load a sample appointment below.</li>
            <li>Extract structured medication changes, follow-up dates, and family updates.</li>
            <li>Download an offline calendar reminder (.ics) or print the summary for loved ones.</li>
          </ol>
        </details>

        <div class="preset-bar no-print" role="group" aria-label="Sample visit scenarios">
          <span class="preset-bar-label">Sample visits:</span>
          <button type="button" class="preset-link" data-preset="bp-recheck">New blood pressure med + lab recheck</button>
          <button type="button" class="preset-link" data-preset="discharge">Hospital discharge follow-up</button>
        </div>

        <div class="field-group">
          <label for="visit-notes">Visit notes or transcript</label>
          <textarea id="visit-notes" placeholder="Doctor started Lisinopril 10 mg daily, stop ibuprofen, recheck BMP in 2 weeks..."></textarea>
        </div>

        <div class="action-bar no-print">
          <button type="button" class="btn" id="parse-btn">Extract action plan</button>
        </div>

        <div class="output-section" id="visit-out-section" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="visit-out-meta">Visit action plan</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary" id="copy-caregiver-btn" style="display:none;">Copy for family</button>
              <button type="button" class="btn-secondary" id="print-visit-btn" style="display:none;">Print summary</button>
            </div>
          </div>
          <div class="visit-action-cards no-print" id="visit-action-cards" style="display:none;"></div>
          <div class="agency-callout no-print" id="visit-ics-callout" style="display:none;"></div>
          <pre class="output" id="visit-out"></pre>
        </div>

        <div class="waveform-instrument no-print">
          <div class="waveform-topbar">
            <span class="waveform-title">16 kHz local acoustic monitor (Pro)</span>
            <div class="waveform-telemetry">
              <span class="meta-note" id="rec-status">${isPro ? 'Microphone capture stays 100% in your browser.' : 'Pro unlocks live 16 kHz audio capture.'}</span>
              <span class="waveform-timer" id="rec-timer">00:00</span>
            </div>
          </div>
          <canvas class="waveform-canvas" id="visit-waveform" aria-label="16 kHz acoustic waveform monitor"></canvas>
          <div class="waveform-actions">
            <button type="button" class="btn-secondary" id="rec-start">${isPro ? 'Record 16 kHz audio' : 'Record 16 kHz audio (Pro)'}</button>
            <button type="button" class="btn-secondary" id="rec-stop" disabled>Stop and extract</button>
          </div>
        </div>

        ${isPro ? '' : `
          <div class="pro-inline-note no-print" id="visit-upgrade-banner">
            <span>Free tier includes instant offline note extraction, checklists, and .ics calendar reminders. Pro ($29 lifetime) unlocks live 16 kHz audio capture.</span>
            <button type="button" id="visit-upgrade-btn">Unlock Pro ($29 lifetime)</button>
          </div>
        `}

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench (consumer-health-bench.pages.dev). Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Audio and notes never leave your browser. Organizational use only, not medical advice.</div>
      </section>
    `;

    const canvas = root.querySelector('#visit-waveform');
    const notesInput = root.querySelector('#visit-notes');
    const outSection = root.querySelector('#visit-out-section');
    const actionCardsWrap = root.querySelector('#visit-action-cards');
    const icsCallout = root.querySelector('#visit-ics-callout');
    const out = root.querySelector('#visit-out');
    const outMeta = root.querySelector('#visit-out-meta');
    const copyBtn = root.querySelector('#copy-caregiver-btn');
    const printBtn = root.querySelector('#print-visit-btn');
    const startBtn = root.querySelector('#rec-start');
    const stopBtn = root.querySelector('#rec-stop');
    const recStatus = root.querySelector('#rec-status');
    const recTimer = root.querySelector('#rec-timer');
    const upgradeBtn = root.querySelector('#visit-upgrade-btn');
    const presetButtons = Array.from(root.querySelectorAll('.preset-bar [data-preset]'));

    if (upgradeBtn) {
      upgradeBtn.onclick = () => ctx.licensing.openCheckout('pro');
    }

    const prefersReducedMotion = () =>
      Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const prepareCanvas = () => {
      const width = Math.max(240, canvas.clientWidth || 640);
      const height = Math.max(64, canvas.clientHeight || 96);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx2d = canvas.getContext('2d');
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx2d, width, height };
    };

    const drawRestingBaseline = () => {
      if (!canvas.isConnected) return;
      const { ctx2d, width, height } = prepareCanvas();
      const midY = height / 2;

      ctx2d.clearRect(0, 0, width, height);

      ctx2d.strokeStyle = 'rgba(125, 211, 188, 0.34)';
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      ctx2d.moveTo(14, midY);
      ctx2d.lineTo(width - 14, midY);
      ctx2d.stroke();

      const step = 16;
      for (let x = 18, idx = 0; x <= width - 18; x += step, idx += 1) {
        const isMajor = idx % 5 === 0;
        const tickHalf = isMajor ? 8 : 3.5;
        ctx2d.strokeStyle = isMajor ? 'rgba(125, 211, 188, 0.56)' : 'rgba(125, 211, 188, 0.24)';
        ctx2d.beginPath();
        ctx2d.moveTo(x, midY - tickHalf);
        ctx2d.lineTo(x, midY + tickHalf);
        ctx2d.stroke();
      }
    };

    const cancelWaveformAnimation = () => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    };

    const stopTimer = () => {
      if (this.timerInterval !== null) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    };

    const startTimer = () => {
      stopTimer();
      const startedAt = Date.now();
      recTimer.textContent = '00:00';
      this.timerInterval = setInterval(() => {
        if (!root.isConnected || this.mountId !== currentMountId) {
          stopTimer();
          return;
        }
        const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
        const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
        const secs = String(elapsedSec % 60).padStart(2, '0');
        recTimer.textContent = `${mins}:${secs}`;
      }, 250);
    };

    const triggerScanSweep = () => {
      if (this.stream) return;
      cancelWaveformAnimation();
      if (prefersReducedMotion()) {
        drawRestingBaseline();
        return;
      }
      const durationMs = 500;
      const startTime = performance.now();

      const frame = (now) => {
        if (!root.isConnected || this.mountId !== currentMountId || this.stream) {
          this.rafId = null;
          return;
        }
        const progress = Math.min(1, (now - startTime) / durationMs);
        const { ctx2d, width, height } = prepareCanvas();
        const midY = height / 2;
        const scanX = 12 + progress * (width - 24);

        ctx2d.clearRect(0, 0, width, height);

        const trailWidth = Math.min(110, width * 0.24);
        const grad = ctx2d.createLinearGradient(scanX - trailWidth, 0, scanX, 0);
        grad.addColorStop(0, 'rgba(125, 211, 188, 0)');
        grad.addColorStop(1, 'rgba(125, 211, 188, 0.26)');
        ctx2d.fillStyle = grad;
        ctx2d.fillRect(Math.max(14, scanX - trailWidth), 10, Math.min(trailWidth, scanX - 14), height - 20);

        ctx2d.strokeStyle = 'rgba(125, 211, 188, 0.34)';
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        ctx2d.moveTo(14, midY);
        ctx2d.lineTo(width - 14, midY);
        ctx2d.stroke();

        const step = 16;
        for (let x = 18, idx = 0; x <= width - 18; x += step, idx += 1) {
          const dist = Math.abs(x - scanX);
          const nearBeam = Math.max(0, 1 - dist / 46);
          const isMajor = idx % 5 === 0;
          const tickHalf = (isMajor ? 8 : 3.5) + nearBeam * 16;
          ctx2d.strokeStyle = nearBeam > 0.1
            ? `rgba(125, 211, 188, ${(0.45 + nearBeam * 0.55).toFixed(2)})`
            : (isMajor ? 'rgba(125, 211, 188, 0.52)' : 'rgba(125, 211, 188, 0.24)');
          ctx2d.beginPath();
          ctx2d.moveTo(x, midY - tickHalf);
          ctx2d.lineTo(x, midY + tickHalf);
          ctx2d.stroke();
        }

        ctx2d.strokeStyle = '#7dd3bc';
        ctx2d.lineWidth = 2;
        ctx2d.beginPath();
        ctx2d.moveTo(scanX, 8);
        ctx2d.lineTo(scanX, height - 8);
        ctx2d.stroke();

        if (progress < 1) {
          this.rafId = requestAnimationFrame(frame);
        } else {
          this.rafId = null;
          drawRestingBaseline();
        }
      };

      this.rafId = requestAnimationFrame(frame);
    };

    const startLiveWaveform = (stream) => {
      cancelWaveformAnimation();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        const analyserCtx = new AudioCtx();
        this.analyserCtx = analyserCtx;
        const source = analyserCtx.createMediaStreamSource(stream);
        const analyser = analyserCtx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const barCount = 32;
        const smoothed = new Float32Array(barCount);

        const renderFrame = () => {
          if (!root.isConnected || this.mountId !== currentMountId || this.stream !== stream) {
            this.rafId = null;
            return;
          }
          analyser.getByteFrequencyData(freqData);
          const { ctx2d, width, height } = prepareCanvas();
          const midY = height / 2;
          const usableWidth = width - 28;
          const slotWidth = usableWidth / barCount;
          const barWidth = Math.max(3, slotWidth * 0.56);

          ctx2d.clearRect(0, 0, width, height);

          ctx2d.strokeStyle = 'rgba(125, 211, 188, 0.22)';
          ctx2d.lineWidth = 1;
          ctx2d.beginPath();
          ctx2d.moveTo(14, midY);
          ctx2d.lineTo(width - 14, midY);
          ctx2d.stroke();

          const grad = ctx2d.createLinearGradient(0, 8, 0, height - 8);
          grad.addColorStop(0, '#7dd3bc');
          grad.addColorStop(0.5, '#145c4b');
          grad.addColorStop(1, '#7dd3bc');
          ctx2d.fillStyle = grad;

          for (let i = 0; i < barCount; i += 1) {
            const rawAmp = freqData[i] / 255;
            smoothed[i] = smoothed[i] * 0.68 + rawAmp * 0.32;
            const minHeight = 4;
            const barHeight = Math.max(minHeight, smoothed[i] * (height - 16));
            const x = 14 + i * slotWidth + (slotWidth - barWidth) / 2;
            const y = midY - barHeight / 2;
            const radius = Math.min(barWidth / 2, 4);

            ctx2d.beginPath();
            if (typeof ctx2d.roundRect === 'function') {
              ctx2d.roundRect(x, y, barWidth, barHeight, radius);
            } else {
              ctx2d.rect(x, y, barWidth, barHeight);
            }
            ctx2d.fill();
          }

          this.rafId = requestAnimationFrame(renderFrame);
        };

        this.rafId = requestAnimationFrame(renderFrame);
      } catch {
        drawRestingBaseline();
      }
    };

    const renderActionCards = (notesText, summaryText) => {
      const { medications, followUps } = extractVisitActionItems(notesText, summaryText);
      actionCardsWrap.innerHTML = '';

      const header = document.createElement('div');
      header.className = 'visit-cards-header';

      const title = document.createElement('h3');
      title.textContent = 'Interactive caregiver checklist';

      const progressEl = document.createElement('span');
      progressEl.className = 'visit-cards-progress';

      header.appendChild(title);
      header.appendChild(progressEl);
      actionCardsWrap.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'visit-cards-grid';

      const checkboxes = [];
      const updateProgress = () => {
        const done = checkboxes.filter((cb) => cb.checked).length;
        progressEl.textContent = `${done} of ${checkboxes.length} completed`;
      };

      const buildGroup = (groupTitle, items) => {
        const col = document.createElement('div');
        col.className = 'visit-card-group';

        const colHeading = document.createElement('div');
        colHeading.className = 'visit-card-group-title';
        colHeading.textContent = groupTitle;
        col.appendChild(colHeading);

        for (const itemText of items) {
          const label = document.createElement('label');
          label.className = 'visit-check-item';

          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.addEventListener('change', () => {
            label.classList.toggle('is-checked', cb.checked);
            updateProgress();
          });

          const textSpan = document.createElement('span');
          textSpan.textContent = itemText;

          label.appendChild(cb);
          label.appendChild(textSpan);
          col.appendChild(label);
          checkboxes.push(cb);
        }

        return col;
      };

      grid.appendChild(buildGroup('Medication changes', medications));
      grid.appendChild(buildGroup('Follow-up steps', followUps));
      actionCardsWrap.appendChild(grid);

      updateProgress();
      actionCardsWrap.style.display = 'block';
    };

    const renderCalendarCallout = (notesText, summaryText) => {
      const detected = extractFollowUpReminders(notesText || summaryText);
      icsCallout.innerHTML = '';

      const head = document.createElement('div');
      head.className = 'agency-callout-head';

      const heading = document.createElement('h3');
      heading.className = 'agency-callout-title';
      heading.textContent = detected.length
        ? `Offline calendar reminders (${detected.length} detected)`
        : 'Offline calendar reminder';

      const exportBtn = document.createElement('button');
      exportBtn.type = 'button';
      exportBtn.className = 'btn-secondary';
      exportBtn.id = 'ics-export-btn';
      exportBtn.textContent = 'Download calendar reminder (.ics)';

      head.appendChild(heading);
      head.appendChild(exportBtn);
      icsCallout.appendChild(head);

      const remindersToExport = detected.length
        ? detected
        : [buildDefaultCheckInReminder()];

      if (detected.length) {
        const list = document.createElement('ul');
        list.className = 'agency-callout-list';
        for (const item of detected) {
          const li = document.createElement('li');
          li.textContent = `${item.displayDate} (${item.phrase}): ${item.summary}`;
          list.appendChild(li);
        }
        icsCallout.appendChild(list);
      } else {
        const note = document.createElement('p');
        note.className = 'agency-callout-note';
        note.textContent =
          `No relative timeframe (such as "in 2 weeks" or "in 7 days") was found in the notes. Export adds a default 7-day follow-up check-in (${remindersToExport[0].displayDate}) to your local calendar.`;
        icsCallout.appendChild(note);
      }

      exportBtn.onclick = () => {
        const icsContent = buildIcsCalendar(remindersToExport);
        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `visit-reminders-${formatDisplayDate(new Date())}.ics`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        const orig = exportBtn.textContent;
        exportBtn.textContent = 'Calendar file downloaded';
        setTimeout(() => {
          if (exportBtn.isConnected) exportBtn.textContent = orig;
        }, 1800);
      };

      icsCallout.style.display = 'block';
    };

    const showOutput = (text, metaLabel, sourceNotes = '') => {
      outSection.style.display = 'block';
      out.textContent = text;
      outMeta.textContent = metaLabel;
      copyBtn.style.display = 'inline-flex';
      printBtn.style.display = 'inline-flex';
      renderActionCards(sourceNotes, text);
      renderCalendarCallout(sourceNotes, text);
    };

    const applyPreset = (presetId) => {
      const text = VISIT_PRESETS[presetId];
      if (!text) return false;
      for (const btn of presetButtons) {
        btn.classList.toggle('is-active', btn.dataset.preset === presetId);
      }
      notesInput.value = text;
      triggerScanSweep();
      showOutput(buildVisitActionPlan(text), 'Sample visit action plan (offline)', text);
      return true;
    };

    for (const btn of presetButtons) {
      btn.addEventListener('click', () => {
        applyPreset(btn.dataset.preset);
      });
    }

    const initialScenario = ctx.consumeScenario?.(this.meta.id)
      || (ctx.pendingScenario?.moduleId === this.meta.id ? ctx.pendingScenario.preset : null);
    if (initialScenario) {
      const id = typeof initialScenario === 'string'
        ? initialScenario
        : (initialScenario.preset || initialScenario.scenario || initialScenario.id || '');
      applyPreset(id);
    }

    this.scenarioHandler = (event) => {
      if (!root.isConnected || this.mountId !== currentMountId) return;
      const detail = event?.detail || {};
      const targetModule = detail.moduleId || detail.module || detail.target;
      if (targetModule && targetModule !== this.meta.id) return;
      const presetId = detail.preset || detail.scenario || detail.id || '';
      if (VISIT_PRESETS[presetId]) {
        applyPreset(presetId);
      }
    };
    window.addEventListener('chb:scenario', this.scenarioHandler);

    drawRestingBaseline();
    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(() => {
        if (!this.stream && this.rafId === null) {
          drawRestingBaseline();
        }
      });
      this.resizeObserver.observe(canvas);
    }

    startBtn.onclick = async () => {
      if (!ctx.licensing.isPro()) {
        ctx.licensing.openCheckout('pro');
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        recStatus.textContent = 'Microphone access is unavailable in this browser.';
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!root.isConnected || this.mountId !== currentMountId) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const chunks = [];
        const recorder = new MediaRecorder(stream);
        this.stream = stream;
        this.chunks = chunks;
        this.recorder = recorder;
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        recorder.start();
        startBtn.disabled = true;
        stopBtn.disabled = false;
        recStatus.textContent = 'Recording locally at 16 kHz target...';
        startTimer();
        startLiveWaveform(stream);
      } catch (err) {
        recStatus.textContent = `Microphone error: ${err.message || 'Permission denied.'}`;
        this.cleanupMedia();
        startBtn.disabled = false;
        stopBtn.disabled = true;
        drawRestingBaseline();
      }
    };

    stopBtn.onclick = () => {
      const activeRecorder = this.recorder;
      const activeStream = this.stream;
      const activeChunks = this.chunks;
      const activeAnalyserCtx = this.analyserCtx;
      if (!activeRecorder) return;

      stopBtn.disabled = true;
      cancelWaveformAnimation();
      stopTimer();
      drawRestingBaseline();

      activeRecorder.onstop = async () => {
        let decodeCtx;
        try {
          if (activeStream) {
            activeStream.getTracks().forEach((t) => t.stop());
            if (this.stream === activeStream) this.stream = null;
          }
          if (this.recorder === activeRecorder) this.recorder = null;
          if (activeAnalyserCtx) {
            try { await activeAnalyserCtx.close(); } catch {}
            if (this.analyserCtx === activeAnalyserCtx) this.analyserCtx = null;
          }

          if (!root.isConnected || this.mountId !== currentMountId) return;

          recStatus.textContent = 'Resampling audio locally to 16 kHz...';
          const blob = new Blob(activeChunks);
          const buffer = await blob.arrayBuffer();
          decodeCtx = new AudioContext();
          const decoded = await decodeCtx.decodeAudioData(buffer);
          const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * 16000)), 16000);
          const src = offline.createBufferSource();
          src.buffer = decoded;
          src.connect(offline.destination);
          src.start();
          const pcm16k = (await offline.startRendering()).getChannelData(0);

          if (!root.isConnected || this.mountId !== currentMountId) return;

          outSection.style.display = 'block';
          actionCardsWrap.style.display = 'none';
          icsCallout.style.display = 'none';
          out.textContent = 'Processing 16 kHz audio locally...';
          outMeta.textContent = 'Local audio summary';

          const pastedNotes = notesInput.value.trim();
          const fallbackPlan = () => buildVisitActionPlan(
            pastedNotes || `Recorded ${(pcm16k.length / 16000).toFixed(1)}s local 16 kHz audio. Download E4B weights to transcribe audio directly.`
          );
          const res = await ctx.inference.generate({
            systemPrompt: 'Extract in sentence case without em-dashes: 1) Medication notes, 2) Follow-up schedule, 3) Clarifying questions to confirm with your care team, 4) Family caregiver update.',
            userPrompt: pastedNotes || 'Summarize appointment audio.',
            audioPcm: pcm16k,
            tier0Fallback: fallbackPlan
          });

          if (!root.isConnected || this.mountId !== currentMountId) return;

          if (res === 'LIMIT_REACHED') {
            showOutput(fallbackPlan(), 'Daily free AI limit reached (showing offline Tier-0 summary)', pastedNotes);
            ctx.licensing.openCheckout('pro');
            return;
          }

          showOutput(res, 'Local 16 kHz audio action plan', pastedNotes);
          await ctx.vault.save('visits', { notes: pastedNotes || '[16 kHz local audio]', summary: res });
          recStatus.textContent = 'Audio processed locally and mic released.';
        } catch (err) {
          if (!root.isConnected || this.mountId !== currentMountId) return;
          outSection.style.display = 'block';
          actionCardsWrap.style.display = 'none';
          icsCallout.style.display = 'none';
          out.textContent = `Could not process local audio: ${err.message || 'Unknown audio error.'}`;
          recStatus.textContent = 'Audio capture stopped.';
        } finally {
          if (decodeCtx) {
            try { await decodeCtx.close(); } catch {}
          }
          if (root.isConnected && this.mountId === currentMountId && !this.recorder) {
            startBtn.disabled = false;
          }
        }
      };

      activeRecorder.stop();
    };

    root.querySelector('#parse-btn').onclick = async () => {
      const notes = notesInput.value.trim();
      if (!notes) {
        outSection.style.display = 'block';
        actionCardsWrap.style.display = 'none';
        icsCallout.style.display = 'none';
        out.textContent = 'Paste your visit notes or discharge instructions above, then click Extract action plan.';
        outMeta.textContent = 'Notes required';
        copyBtn.style.display = 'none';
        printBtn.style.display = 'none';
        notesInput.focus();
        return;
      }

      triggerScanSweep();

      const res = await ctx.inference.generate({
        systemPrompt: 'Extract in plain, non-diagnostic language with sentence-case headings and zero em-dashes: 1) Medication notes, 2) Follow-up schedule, 3) Clarifying questions to confirm with your care team, 4) Family caregiver update.',
        userPrompt: notes,
        tier0Fallback: () => buildVisitActionPlan(notes)
      });

      if (!root.isConnected || this.mountId !== currentMountId) return;

      if (res === 'LIMIT_REACHED') {
        showOutput(buildVisitActionPlan(notes), 'Daily free AI limit reached (showing offline Tier-0 summary)', notes);
        ctx.licensing.openCheckout('pro');
        return;
      }

      showOutput(res, 'Visit action plan (offline)', notes);
      await ctx.vault.save('visits', { notes, summary: res });
    };

    copyBtn.onclick = async () => {
      const payload = `${out.textContent}\n\nPrepared offline with Consumer Health Bench (consumer-health-bench.pages.dev).`;
      try {
        await navigator.clipboard.writeText(payload);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied for family';
        setTimeout(() => {
          if (copyBtn.isConnected) copyBtn.textContent = orig;
        }, 1600);
      } catch {
        outMeta.textContent = 'Clipboard blocked by browser; use Print summary or select text manually.';
      }
    };

    printBtn.onclick = () => window.print();
  },

  cleanupMedia() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.recorder && this.recorder.state !== 'inactive') {
      try { this.recorder.stop(); } catch {}
    }
    this.recorder = null;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.analyserCtx) {
      try { this.analyserCtx.close().catch(() => {}); } catch {}
      this.analyserCtx = null;
    }
  },

  onUnmount() {
    this.mountId += 1;
    if (this.scenarioHandler) {
      window.removeEventListener('chb:scenario', this.scenarioHandler);
      this.scenarioHandler = null;
    }
    if (this.resizeObserver) {
      try { this.resizeObserver.disconnect(); } catch {}
      this.resizeObserver = null;
    }
    this.cleanupMedia();
  }
};

function sanitizeDashes(text) {
  return String(text || '').replace(/\u2014/g, ', ').replace(/\s\u2013\s/g, ', ').trim();
}

function splitVisitClauses(notes) {
  return String(notes || '')
    .split(/(?:\r?\n|;\s*|(?<!\d)\.(?!\d)\s*|,\s+)/)
    .map((s) => s.trim().replace(/^[•\-*]\s*/, '').replace(/\.$/, ''))
    .filter(Boolean);
}

function uniqueItems(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

function addIntervalToDate(baseDate, count, unit) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const u = unit.toLowerCase();
  if (u.startsWith('day')) {
    d.setDate(d.getDate() + count);
  } else if (u.startsWith('week')) {
    d.setDate(d.getDate() + count * 7);
  } else if (u.startsWith('month')) {
    const targetMonth = d.getMonth() + count;
    const targetDay = d.getDate();
    d.setDate(1);
    d.setMonth(targetMonth);
    const daysInTargetMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(targetDay, daysInTargetMonth));
  } else if (u.startsWith('year')) {
    const targetYear = d.getFullYear() + count;
    const targetMonth = d.getMonth();
    const targetDay = d.getDate();
    d.setDate(1);
    d.setFullYear(targetYear, targetMonth, 1);
    const daysInTargetMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(targetDay, daysInTargetMonth));
  }
  return d;
}

function formatDisplayDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatIcsDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function formatIcsTimestamp(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

const ICS_UTF8_ENCODER = new TextEncoder();

function foldIcsLine(line) {
  const str = String(line ?? '');
  if (ICS_UTF8_ENCODER.encode(str).length <= 75) return str;

  const chunks = [];
  let current = '';
  let currentBytes = 0;

  for (const ch of str) {
    const chBytes = ICS_UTF8_ENCODER.encode(ch).length;
    if (currentBytes + chBytes > 75 && current.length > 0) {
      chunks.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks.join('\r\n');
}

function extractFollowUpReminders(rawText, referenceDate = new Date()) {
  const clean = sanitizeDashes(rawText);
  const clauses = splitVisitClauses(clean);
  const reminders = [];
  const seen = new Set();

  const inIntervalRe = /\bin\s+(\d+)\s+(days?|weeks?|months?|years?)\b/i;
  const holdIntervalRe = /\b(?:hold|pause|stop|wait|check)\b[^.;]*?\bfor\s+(\d+)\s+(days?|weeks?|months?)\b/i;

  for (const clause of clauses) {
    let match = clause.match(inIntervalRe);
    let isHoldWindow = false;
    if (!match) {
      match = clause.match(holdIntervalRe);
      isHoldWindow = Boolean(match);
    }
    if (!match) continue;

    const count = parseInt(match[1], 10);
    const unit = match[2];
    if (!Number.isFinite(count) || count <= 0 || count > 3650) continue;

    const targetDate = addIntervalToDate(referenceDate, count, unit);
    const endDate = addIntervalToDate(targetDate, 1, 'day');
    const summaryText = isHoldWindow
      ? `Review medication hold: ${clause}`
      : clause.charAt(0).toUpperCase() + clause.slice(1);
    const dedupeKey = `${formatIcsDate(targetDate)}::${summaryText.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    reminders.push({
      phrase: match[0],
      summary: summaryText,
      clause,
      targetDate,
      endDate,
      icsStart: formatIcsDate(targetDate),
      icsEnd: formatIcsDate(endDate),
      displayDate: formatDisplayDate(targetDate)
    });
  }

  return reminders;
}

function buildDefaultCheckInReminder(referenceDate = new Date()) {
  const targetDate = addIntervalToDate(referenceDate, 7, 'days');
  const endDate = addIntervalToDate(targetDate, 1, 'day');
  return {
    phrase: 'in 7 days',
    summary: 'Follow up on visit action plan and confirm next appointment',
    clause: 'Confirm medication changes and follow-up schedule with your clinic',
    targetDate,
    endDate,
    icsStart: formatIcsDate(targetDate),
    icsEnd: formatIcsDate(endDate),
    displayDate: formatDisplayDate(targetDate)
  };
}

function buildIcsCalendar(reminders) {
  const stamp = formatIcsTimestamp(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Consumer Health Bench//Offline Visit Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  reminders.forEach((item, idx) => {
    const uid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `${crypto.randomUUID()}@consumer-health-bench.local`
      : `${Date.now()}-${idx}@consumer-health-bench.local`;
    const desc = `${item.clause}. Prepared offline with Consumer Health Bench (consumer-health-bench.pages.dev). Confirm exact time with your care team.`;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${item.icsStart}`,
      `DTEND;VALUE=DATE:${item.icsEnd}`,
      `SUMMARY:${escapeIcsText(item.summary)}`,
      `DESCRIPTION:${escapeIcsText(desc)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(item.summary)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

function extractVisitActionItems(notesText, summaryText) {
  const cleanNotes = sanitizeDashes(notesText);
  const clauses = splitVisitClauses(cleanNotes);

  const medRegex = /\b(mg|mcg|daily|twice|started|start|stop|stopped|continue|hold|increase|increased|decrease|decreased|dose|dosage|tablet|capsule|refill|take|morning|evening|bedtime)\b/i;
  const followUpRegex = /\b(weeks?|months?|days?|recheck|follow[- ]?up|labs?|bmp|cmp|a1c|cbc|panel|appointment|return|visit|imaging|ultrasound|retest|exam|schedule)\b/i;

  let medications = uniqueItems(clauses.filter((c) => medRegex.test(c)));
  let followUps = uniqueItems(clauses.filter((c) => followUpRegex.test(c)));

  if ((!medications.length || !followUps.length) && summaryText) {
    const summaryLines = String(summaryText).split(/\r?\n/).map((l) => l.trim());
    let section = '';
    const parsedMeds = [];
    const parsedFollows = [];
    for (const line of summaryLines) {
      if (/^1\.\s*medication/i.test(line)) { section = 'med'; continue; }
      if (/^2\.\s*follow/i.test(line)) { section = 'follow'; continue; }
      if (/^[34]\./.test(line)) { section = ''; continue; }
      if (line.startsWith('- ')) {
        const entry = line.slice(2).trim();
        if (section === 'med' && !/^no explicit medication/i.test(entry)) parsedMeds.push(entry);
        if (section === 'follow' && !/^no explicit follow-up/i.test(entry)) parsedFollows.push(entry);
      }
    }
    if (!medications.length && parsedMeds.length) medications = uniqueItems(parsedMeds);
    if (!followUps.length && parsedFollows.length) followUps = uniqueItems(parsedFollows);
  }

  return {
    medications: medications.length
      ? medications
      : ['Confirm current medication list and dosages with your clinic'],
    followUps: followUps.length
      ? followUps
      : ['Confirm next follow-up appointment or lab check window']
  };
}

function buildVisitActionPlan(rawNotes) {
  const cleanNotes = sanitizeDashes(rawNotes);
  const clauses = splitVisitClauses(cleanNotes);

  const medRegex = /\b(mg|mcg|daily|twice|started|start|stop|stopped|continue|hold|increase|increased|decrease|decreased|dose|dosage|tablet|capsule|refill|take|morning|evening|bedtime)\b/i;
  const followUpRegex = /\b(weeks?|months?|days?|recheck|follow[- ]?up|labs?|bmp|cmp|a1c|cbc|panel|appointment|return|visit|imaging|ultrasound|retest|exam|schedule)\b/i;

  const medNotes = uniqueItems(clauses.filter((c) => medRegex.test(c)));
  const followUps = uniqueItems(clauses.filter((c) => followUpRegex.test(c)));

  const questions = [];
  if (medNotes.length) {
    questions.push('Should any new or adjusted medications be taken with food, at a specific time of day, or separated from existing prescriptions?');
  } else {
    questions.push('Were any prescription or over-the-counter medications started, stopped, or changed during this visit?');
  }
  if (followUps.length) {
    questions.push('Do upcoming labs or rechecks require fasting or holding morning medications, and how will results be shared?');
  } else {
    questions.push('When should my next follow-up appointment or lab check be scheduled?');
  }
  questions.push('Which specific symptoms or changes should prompt a call to the clinic before the next scheduled visit?');

  const summarySentences = cleanNotes
    .split(/(?:\r?\n|(?<!\d)\.(?!\d)\s+)/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
  const familyRecap = summarySentences.length
    ? summarySentences.join('. ').replace(/\.\.$/, '.') + '.'
    : 'Visit notes saved locally. Review the medication and follow-up sections above with your family caregiver.';

  const lines = [
    `Visit action plan (${formatDisplayDate(new Date())})`,
    '',
    '1. Medication notes',
    ...(medNotes.length
      ? medNotes.map((m) => `- ${m}`)
      : ['- No explicit medication dosage or change phrases found in pasted notes. Confirm current medication list with your clinic.']),
    '',
    '2. Follow-up schedule',
    ...(followUps.length
      ? followUps.map((f) => `- ${f}`)
      : ['- No explicit follow-up timeline or lab dates found in pasted notes. Confirm next appointment window with the front desk.']),
    '',
    '3. Clarifying questions to confirm with your care team',
    ...questions.map((q) => `- ${q}`),
    '',
    '4. Family caregiver update',
    `Today's visit summary: ${familyRecap}`,
    medNotes.length ? `Key medication items noted: ${medNotes.join('; ')}.` : 'Medication plan: verify no changes were missed.',
    followUps.length ? `Next steps and timing: ${followUps.join('; ')}.` : 'Next steps: confirm follow-up scheduling with the care team.'
  ];

  return lines.join('\n');
}
