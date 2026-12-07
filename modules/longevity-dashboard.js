export const longevityDashboardModule = {
  meta: { id: 'longevity-dashboard', title: '2. Longevity Lab Dashboard', badge: 'Pyodide', isPro: true },
  render(root, ctx) {
    root.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0;">Personal Biomarker & Longevity Lab Dashboard</h2>
        <p style="color:var(--muted); font-size:0.9rem;">Instant deterministic Python Wasm ratios (HOMA-IR, FIB-4, ApoB/ApoA1, TG/HDL). Upgrade to Pro for MedGemma 2 plain-English lab decoding and longitudinal tracking.</p>
        <div class="grid-2">
          <div><label>Fasting Glucose (mg/dL)</label><input id="lab-glu" type="number" value="92" /></div>
          <div><label>Fasting Insulin (uIU/mL)</label><input id="lab-ins" type="number" value="6.5" /></div>
          <div><label>Triglycerides (mg/dL)</label><input id="lab-tg" type="number" value="88" /></div>
          <div><label>HDL (mg/dL)</label><input id="lab-hdl" type="number" value="62" /></div>
          <div><label>ApoB / ApoA1 (comma-sep)</label><input id="lab-apo" value="84, 155" /></div>
          <div><label>Age, AST, ALT, Platelets</label><input id="lab-fib" value="38, 22, 24, 245" /></div>
        </div>
        <div style="display:flex; gap:10px; margin-top:14px;">
          <button class="btn" id="calc-free-btn">Compute Free Python Ratios</button>
          <button class="btn warn" id="decode-pro-btn">Decode with MedGemma 2 (Pro)</button>
          <button class="btn secondary" id="print-lab-btn" style="display:none;">Print Scorecard</button>
        </div>
        <pre class="output" id="lab-out" style="display:none;"></pre>
        <div class="print-footer">Prepared 100% offline with Consumer Health Bench — Zero Cloud, Zero Data Sharing.</div>
        <div class="disclaimer">Deterministic Python Wasm math — Educational wellness tracking only.</div>
      </div>
    `;
    const out = root.querySelector('#lab-out');
    const printBtn = root.querySelector('#print-lab-btn');

    async function computeMetrics() {
      const glu = Number(root.querySelector('#lab-glu').value), ins = Number(root.querySelector('#lab-ins').value);
      const tg = Number(root.querySelector('#lab-tg').value), hdl = Number(root.querySelector('#lab-hdl').value);
      const [apob, apoa1] = root.querySelector('#lab-apo').value.split(',').map(Number);
      const [age, ast, alt, plt] = root.querySelector('#lab-fib').value.split(',').map(Number);
      const res = await ctx.python.run(`json.dumps({"HOMA_IR": calc_homa_ir(${glu},${ins}), "FIB_4": calc_fib4(${age},${ast},${alt},${plt}), "Lipid_Ratios": calc_lipid_ratios(${apob},${apoa1},${tg},${hdl})})`);
      return JSON.parse(res);
    }

    root.querySelector('#calc-free-btn').onclick = async () => {
      out.style.display = 'block'; out.textContent = 'Running Pyodide MedCalc...';
      const metrics = await computeMetrics();
      out.textContent = `=== DETERMINISTIC PYTHON MEDCALC ===\n${JSON.stringify(metrics, null, 2)}`;
      printBtn.style.display = 'inline-block';
    };

    root.querySelector('#decode-pro-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) { ctx.licensing.openCheckout('pro'); return; }
      out.style.display = 'block'; out.textContent = 'Running Pyodide + MedGemma 2 E4B...';
      const metrics = await computeMetrics();
      const summary = await ctx.inference.generate({
        systemPrompt: 'Explain these biomarker ratios in plain English and list 3 high-leverage questions for a preventive physician.',
        userPrompt: JSON.stringify(metrics, null, 2)
      });
      out.textContent = `=== METRICS ===\n${JSON.stringify(metrics, null, 2)}\n\n=== MEDGEMMA 2 SUMMARY ===\n${summary}`;
      printBtn.style.display = 'inline-block';
      await ctx.vault.save('labs', { metrics, summary });
    };
    printBtn.onclick = () => window.print();
  }
};
