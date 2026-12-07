export const visitRecorderModule = {
  meta: { id: 'visit-recorder', title: 'Visit Recorder', isPro: false },
  stream: null,
  recorder: null,
  chunks: [],

  render(root, ctx) {
    const isPro = ctx.licensing.isPro();

    root.innerHTML = `
      <section class="module-panel">
        <div class="module-header">
          <h2>Visit recorder and action plan</h2>
          <p class="module-desc no-print">Paste appointment notes for an instant offline summary, or unlock Pro for live 16 kHz on-device audio capture.</p>
        </div>

        <div class="action-bar no-print" style="margin-top:0; margin-bottom:18px;">
          <button type="button" class="btn btn-pro" id="rec-start">Record 16 kHz audio (Pro)</button>
          <button type="button" class="btn btn-secondary" id="rec-stop" disabled>Stop and extract</button>
          <span class="meta-note" id="rec-status">${isPro ? 'Microphone capture stays 100% in your browser.' : 'Pro unlocks live 16 kHz audio capture.'}</span>
        </div>

        <div class="field-group">
          <label for="visit-notes">Visit notes or transcript</label>
          <textarea id="visit-notes" placeholder="Doctor started Lisinopril 10 mg daily, stop ibuprofen, recheck BMP in 2 weeks..."></textarea>
        </div>

        <div class="action-bar no-print">
          <button type="button" class="btn" id="parse-btn">Extract action plan</button>
        </div>

        ${isPro ? '' : `
          <div class="upgrade-banner no-print" id="visit-upgrade-banner">
            <span>Free tier includes instant offline note summaries and 2 local AI runs per day. Unlock Pro for live 16 kHz audio capture and unlimited runs.</span>
            <button type="button" class="btn btn-pro" id="visit-upgrade-btn">Unlock Pro ($29 lifetime)</button>
          </div>
        `}

        <div class="output-section" id="visit-out-section" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="visit-out-meta">Visit action plan</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary" id="copy-caregiver-btn" style="display:none;">Copy for family</button>
              <button type="button" class="btn btn-secondary" id="print-visit-btn" style="display:none;">Print summary</button>
            </div>
          </div>
          <pre class="output" id="visit-out"></pre>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench. Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Audio and notes never leave your browser. Organizational use only, not medical advice.</div>
      </section>
    `;

    const notesInput = root.querySelector('#visit-notes');
    const outSection = root.querySelector('#visit-out-section');
    const out = root.querySelector('#visit-out');
    const outMeta = root.querySelector('#visit-out-meta');
    const copyBtn = root.querySelector('#copy-caregiver-btn');
    const printBtn = root.querySelector('#print-visit-btn');
    const startBtn = root.querySelector('#rec-start');
    const stopBtn = root.querySelector('#rec-stop');
    const recStatus = root.querySelector('#rec-status');
    const upgradeBtn = root.querySelector('#visit-upgrade-btn');

    if (upgradeBtn) {
      upgradeBtn.onclick = () => ctx.licensing.openCheckout('pro');
    }

    const showOutput = (text, metaLabel) => {
      outSection.style.display = 'block';
      out.textContent = text;
      outMeta.textContent = metaLabel;
      copyBtn.style.display = 'inline-block';
      printBtn.style.display = 'inline-block';
    };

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
      } catch (err) {
        recStatus.textContent = `Microphone error: ${err.message || 'Permission denied.'}`;
        this.onUnmount();
      }
    };

    stopBtn.onclick = () => {
      const activeRecorder = this.recorder;
      const activeStream = this.stream;
      const activeChunks = this.chunks;
      if (!activeRecorder) return;
      stopBtn.disabled = true;
      activeRecorder.onstop = async () => {
        let audioCtx;
        try {
          if (activeStream) {
            activeStream.getTracks().forEach((t) => t.stop());
            if (this.stream === activeStream) this.stream = null;
          }
          if (this.recorder === activeRecorder) this.recorder = null;

          recStatus.textContent = 'Resampling audio locally to 16 kHz...';
          const blob = new Blob(activeChunks);
          const buffer = await blob.arrayBuffer();
          audioCtx = new AudioContext();
          const decoded = await audioCtx.decodeAudioData(buffer);
          const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * 16000)), 16000);
          const src = offline.createBufferSource();
          src.buffer = decoded;
          src.connect(offline.destination);
          src.start();
          const pcm16k = (await offline.startRendering()).getChannelData(0);

          outSection.style.display = 'block';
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

          if (res === 'LIMIT_REACHED') {
            showOutput(fallbackPlan(), 'Daily free AI limit reached (showing offline Tier-0 summary)');
            ctx.licensing.openCheckout('pro');
            return;
          }

          showOutput(res, 'Local 16 kHz audio action plan');
          await ctx.vault.save('visits', { notes: pastedNotes || '[16 kHz local audio]', summary: res });
          recStatus.textContent = 'Audio processed locally and mic released.';
        } catch (err) {
          outSection.style.display = 'block';
          out.textContent = `Could not process local audio: ${err.message || 'Unknown audio error.'}`;
          recStatus.textContent = 'Audio capture stopped.';
        } finally {
          if (audioCtx) {
            try { await audioCtx.close(); } catch {}
          }
          if (!this.recorder) startBtn.disabled = false;
        }
      };
      activeRecorder.stop();
    };

    root.querySelector('#parse-btn').onclick = async () => {
      const notes = notesInput.value.trim();
      if (!notes) {
        outSection.style.display = 'block';
        out.textContent = 'Paste your visit notes or discharge instructions above, then click Extract action plan.';
        outMeta.textContent = 'Notes required';
        copyBtn.style.display = 'none';
        printBtn.style.display = 'none';
        notesInput.focus();
        return;
      }

      const res = await ctx.inference.generate({
        systemPrompt: 'Extract in plain, non-diagnostic language with sentence-case headings and zero em-dashes: 1) Medication notes, 2) Follow-up schedule, 3) Clarifying questions to confirm with your care team, 4) Family caregiver update.',
        userPrompt: notes,
        tier0Fallback: () => buildVisitActionPlan(notes)
      });

      if (res === 'LIMIT_REACHED') {
        showOutput(buildVisitActionPlan(notes), 'Daily free AI limit reached (showing offline Tier-0 summary)');
        ctx.licensing.openCheckout('pro');
        return;
      }

      showOutput(res, 'Visit action plan (offline)');
      await ctx.vault.save('visits', { notes, summary: res });
    };

    copyBtn.onclick = async () => {
      const payload = `${out.textContent}\n\nPrepared offline with Consumer Health Bench.`;
      try {
        await navigator.clipboard.writeText(payload);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied for family';
        setTimeout(() => { copyBtn.textContent = orig; }, 1600);
      } catch {
        outMeta.textContent = 'Clipboard blocked by browser; use Print summary or select text manually.';
      }
    };

    printBtn.onclick = () => window.print();
  },

  onUnmount() {
    if (this.recorder && this.recorder.state !== 'inactive') {
      try { this.recorder.stop(); } catch {}
    }
    this.recorder = null;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }
};

function splitVisitClauses(notes) {
  return notes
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

function buildVisitActionPlan(rawNotes) {
  const cleanNotes = rawNotes.replace(/\u2014/g, ', ').replace(/\s\u2013\s/g, ', ').trim();
  const clauses = splitVisitClauses(cleanNotes);

  const medRegex = /\b(mg|mcg|daily|twice|started|start|stop|stopped|increase|increased|decrease|decreased|dose|dosage|tablet|capsule|refill|take|morning|evening|bedtime)\b/i;
  const followUpRegex = /\b(weeks?|months?|days?|recheck|follow[- ]?up|labs?|bmp|cmp|a1c|cbc|panel|appointment|return|visit|imaging|ultrasound|retest)\b/i;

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
    `Visit action plan (${new Date().toISOString().slice(0, 10)})`,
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
