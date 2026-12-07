export const skinTrackerModule = {
  meta: { id: 'skin-tracker', title: '6. Private Skin Tracker', badge: 'Vision', isPro: true },
  render(root, ctx) {
    root.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0;">Private Skin & Mole Longitudinal Tracker</h2>
        <p style="color:var(--muted); font-size:0.9rem;">Log objective ABCDE visual notes in your local browser vault—your skin photos never touch a server.</p>
        <div class="grid-2">
          <div><label>Body Location</label><input id="skin-loc" placeholder="e.g., Left forearm" /></div>
          <div><label>Local Photo (Pro Vision)</label><input type="file" id="skin-file" accept="image/*" /></div>
        </div>
        <label style="margin-top:12px;">Notes (size in mm, duration, changes):</label>
        <input id="skin-notes" placeholder="e.g., 5mm spot noticed 3 weeks ago" />
        <button class="btn warn" style="margin-top:12px;" id="skin-btn">Log & Generate Dermatologist Brief (Pro)</button>
        <pre class="output" id="skin-out" style="display:none;"></pre>
        <div class="disclaimer">Descriptive tracking for dermatologist visits only — Never diagnoses skin conditions.</div>
      </div>
    `;
    const out = root.querySelector('#skin-out');
    root.querySelector('#skin-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) { ctx.licensing.openCheckout('pro'); return; }
      const file = root.querySelector('#skin-file').files[0];
      const images = file ? [await ctx.preprocessImage(file)] : [];
      out.style.display = 'block';
      out.textContent = await ctx.inference.generate({
        systemPrompt: 'Generate objective ABCDE visual description notes and 3 questions for a dermatologist. Do not diagnose.',
        userPrompt: `Location: ${root.querySelector('#skin-loc').value}\nNotes: ${root.querySelector('#skin-notes').value}`, images
      });
      await ctx.vault.save('skin', { report: out.textContent });
    };
  }
};
