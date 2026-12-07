export const symptomCoachModule = {
  meta: { id: 'symptom-coach', title: '4. Pre-Visit Symptom Coach', badge: 'Free Hook', isPro: false },
  render(root, ctx) {
    root.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0;">Pre-Visit Symptom & Question Coach</h2>
        <p style="color:var(--muted); font-size:0.9rem;">Build a crisp 1-page OLDCARTS Clinician Visit Brief in seconds so you maximize your 15-minute appointment.</p>
        <div class="grid-2">
          <div><label>Specialty</label><select id="spec-sel"><option>Primary Care</option><option>Cardiology</option><option>Dermatology</option><option>Endocrinology</option><option>Gastroenterology</option></select></div>
          <div><label>Primary Concern & Duration</label><input id="cc-in" placeholder="e.g., Afternoon fatigue for 3 months" /></div>
        </div>
        <label style="margin-top:12px;">Triggers, Relieving Factors & Prior Tests:</label>
        <textarea id="sym-in" placeholder="Worse after meals, normal CBC last year..."></textarea>
        <div style="display:flex; gap:10px; margin-top:12px;">
          <button class="btn" id="prep-btn">Build 1-Page Clinician Handout</button>
          <button class="btn secondary" id="print-prep-btn" style="display:none;">Print Handout</button>
        </div>
        <pre class="output" id="prep-out" style="display:none;"></pre>
        <div class="print-footer">Prepared 100% offline with Consumer Health Bench — Zero Cloud, Zero Data Sharing.</div>
        <div class="disclaimer">Visit-preparation organizer — Share directly with your clinician.</div>
      </div>
    `;
    const out = root.querySelector('#prep-out'), printBtn = root.querySelector('#print-prep-btn');
    root.querySelector('#prep-btn').onclick = async () => {
      out.style.display = 'block';
      const res = await ctx.inference.generate({
        systemPrompt: 'Format a concise 1-page Clinician Visit Brief using OLDCARTS and list the top 3 high-leverage questions to ask.',
        userPrompt: `Specialty: ${root.querySelector('#spec-sel').value}\nConcern: ${root.querySelector('#cc-in').value}\nDetails: ${root.querySelector('#sym-in').value}`
      });
      if (res === 'LIMIT_REACHED') { ctx.licensing.openCheckout('pro'); return; }
      out.textContent = res; printBtn.style.display = 'inline-block';
      await ctx.vault.save('symptoms', { handout: res });
    };
    printBtn.onclick = () => window.print();
  }
};
