export const visitRecorderModule = {
  meta: { id: 'visit-recorder', title: '3. Visit-Ready Recorder', badge: 'Audio', isPro: false },
  stream: null, recorder: null, chunks: [],
  render(root, ctx) {
    root.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0;">Visit-Ready Appointment Recorder</h2>
        <p style="color:var(--muted); font-size:0.9rem;">Paste visit notes free (2 AI runs/day) or unlock Pro for live 16 kHz audio recording & family caregiver PDFs.</p>
        <div style="display:flex; gap:10px; margin-bottom:12px;">
          <button class="btn warn" id="rec-start">Record 16 kHz Audio (Pro)</button>
          <button class="btn secondary" id="rec-stop" disabled>Stop & Extract</button>
        </div>
        <label>Visit Notes / Transcript:</label>
        <textarea id="visit-notes" placeholder="Doctor started Lisinopril 10mg daily, recheck BMP in 2 weeks..."></textarea>
        <div style="display:flex; gap:10px; margin-top:10px;">
          <button class="btn" id="parse-btn">Extract Action Plan</button>
          <button class="btn secondary" id="copy-caregiver-btn" style="display:none;">Copy for Family</button>
        </div>
        <pre class="output" id="visit-out" style="display:none;"></pre>
        <div class="disclaimer">Audio never leaves your browser • Organizational use only.</div>
      </div>
    `;
    const out = root.querySelector('#visit-out');
    const copyBtn = root.querySelector('#copy-caregiver-btn');
    const startBtn = root.querySelector('#rec-start'), stopBtn = root.querySelector('#rec-stop');

    startBtn.onclick = async () => {
      if (!ctx.licensing.isPro()) { ctx.licensing.openCheckout('pro'); return; }
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = []; this.recorder = new MediaRecorder(this.stream);
      this.recorder.ondataavailable = e => this.chunks.push(e.data);
      this.recorder.start(); startBtn.disabled = true; stopBtn.disabled = false;
    };

    stopBtn.onclick = () => {
      stopBtn.disabled = true;
      this.recorder.onstop = async () => {
        const decoded = await new AudioContext().decodeAudioData(await new Blob(this.chunks).arrayBuffer());
        const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000);
        const src = offline.createBufferSource(); src.buffer = decoded; src.connect(offline.destination); src.start();
        const pcm16k = (await offline.startRendering()).getChannelData(0);
        out.style.display = 'block'; out.textContent = 'Processing 16 kHz audio locally...';
        out.textContent = await ctx.inference.generate({
          systemPrompt: 'Extract: 1) Medication Changes, 2) Follow-Up Schedule, 3) Red-Flag Symptoms, 4) Family Caregiver Summary.',
          userPrompt: root.querySelector('#visit-notes').value || 'Summarize appointment audio.', audioPcm: pcm16k
        });
        copyBtn.style.display = 'inline-block';
        this.onUnmount(); startBtn.disabled = false;
      };
      this.recorder.stop();
    };

    root.querySelector('#parse-btn').onclick = async () => {
      const notes = root.querySelector('#visit-notes').value.trim();
      if (!notes) return;
      out.style.display = 'block';
      const res = await ctx.inference.generate({
        systemPrompt: 'Extract: 1) Medication Changes, 2) Follow-Up Schedule, 3) Red-Flag Symptoms, 4) Family Caregiver Summary.',
        userPrompt: notes
      });
      if (res === 'LIMIT_REACHED') { ctx.licensing.openCheckout('pro'); return; }
      out.textContent = res; copyBtn.style.display = 'inline-block';
      await ctx.vault.save('visits', { notes, summary: res });
    };
    copyBtn.onclick = () => navigator.clipboard.writeText(`${out.textContent}\n\n— Prepared offline with Consumer Health Bench`);
  },
  onUnmount() { if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; } }
};
