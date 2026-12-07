export const eldercareVaultModule = {
  meta: { id: 'eldercare-vault', title: '5. ElderCare Med Vault', badge: 'Caregiver', isPro: true },
  render(root, ctx) {
    root.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0;">ElderCare Medication & Discharge Organizer</h2>
        <p style="color:var(--muted); font-size:0.9rem;">Instant free duplicate active-ingredient alert (e.g., hidden Acetaminophen). Unlock Pro for pill-bottle camera scanning and fridge-ready schedules.</p>
        <label>Scan Pill Bottle (Pro Vision)</label>
        <input type="file" id="med-file" accept="image/*" />
        <label style="margin-top:12px;">Current Medications:</label>
        <textarea id="med-list">Tylenol Extra Strength 500mg - every 6 hrs
Percocet 5/325mg (Acetaminophen) - PRN
Atorvastatin 20mg - bedtime</textarea>
        <div style="display:flex; gap:10px; margin-top:12px;">
          <button class="btn" id="free-med-btn">Instant Duplicate Ingredient Check</button>
          <button class="btn warn" id="pro-med-btn">Build Fridge Schedule (Pro)</button>
          <button class="btn secondary" id="print-med-btn" style="display:none;">Print Schedule</button>
        </div>
        <pre class="output" id="med-out" style="display:none;"></pre>
        <div class="print-footer">Prepared 100% offline with Consumer Health Bench — Zero Cloud, Zero Data Sharing.</div>
        <div class="disclaimer">Caregiver organization tool — Confirm all medication questions with a pharmacist.</div>
      </div>
    `;
    const out = root.querySelector('#med-out'), printBtn = root.querySelector('#print-med-btn');
    root.querySelector('#free-med-btn').onclick = () => {
      const txt = root.querySelector('#med-list').value.toLowerCase();
      const flags = [];
      if ((txt.includes('tylenol') || txt.includes('acetaminophen')) && (txt.includes('percocet') || txt.includes('norco') || txt.includes('nyquil'))) {
        flags.push('Potential duplicate ACETAMINOPHEN detected across multiple products — verify total daily mg with pharmacist.');
      }
      out.style.display = 'block';
      out.textContent = `=== INSTANT TIER-0 OVERLAP CHECK ===\n${flags.length ? flags.join('\n') : 'No obvious common OTC/Rx duplicate pairs detected in quick scan. Run Pro AI for full active-ingredient normalization.'}`;
    };
    root.querySelector('#pro-med-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) { ctx.licensing.openCheckout('pro'); return; }
      const file = root.querySelector('#med-file').files[0];
      const images = file ? [await ctx.preprocessImage(file)] : [];
      out.style.display = 'block';
      out.textContent = await ctx.inference.generate({
        systemPrompt: 'Normalize brand/generic active ingredients, flag overlaps, and build a clear Morning/Afternoon/Evening refrigerator schedule.',
        userPrompt: root.querySelector('#med-list').value, images
      });
      printBtn.style.display = 'inline-block';
      await ctx.vault.save('meds', { schedule: out.textContent });
    };
    printBtn.onclick = () => window.print();
  }
};
