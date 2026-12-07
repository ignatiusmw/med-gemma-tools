function round2(value) {
  return Math.round(value * 100) / 100;
}

export function calcHomaIr(glu, ins) {
  const g = Number(glu);
  const i = Number(ins);
  if (!Number.isFinite(g) || !Number.isFinite(i) || g <= 0 || i < 0) return null;
  return round2((g * i) / 405.0);
}

export function calcFib4(age, ast, alt, plt) {
  const ag = Number(age);
  const as = Number(ast);
  const al = Number(alt);
  const pl = Number(plt);
  if (!Number.isFinite(ag) || !Number.isFinite(as) || !Number.isFinite(al) || !Number.isFinite(pl)) return null;
  if (ag <= 0 || as < 0 || al <= 0 || pl <= 0) return null;
  return round2((ag * as) / (pl * Math.sqrt(al)));
}

export function calcLipidRatios(apob, apoa1, tg, hdl) {
  const b = Number(apob);
  const a1 = Number(apoa1);
  const t = Number(tg);
  const h = Number(hdl);
  return {
    apob_apoa1: Number.isFinite(b) && Number.isFinite(a1) && b > 0 && a1 > 0 ? round2(b / a1) : null,
    tg_hdl: Number.isFinite(t) && Number.isFinite(h) && t > 0 && h > 0 ? round2(t / h) : null
  };
}

function formatRatio(val) {
  return val === null || val === undefined ? 'N/A' : Number(val).toFixed(2);
}

function formatBiomarkerReport(metrics) {
  return [
    'Biomarker ratio summary',
    `HOMA-IR: ${formatRatio(metrics.HOMA_IR)} (Optimal reference: < 1.50; insulin resistance screen: >= 2.50)`,
    `FIB-4: ${formatRatio(metrics.FIB_4)} (Low fibrosis risk reference: < 1.30 for age under 65)`,
    `ApoB/ApoA1: ${formatRatio(metrics.Lipid_Ratios.apob_apoa1)} (Optimal reference: < 0.70)`,
    `TG/HDL: ${formatRatio(metrics.Lipid_Ratios.tg_hdl)} (Optimal metabolic reference: < 1.50; standard: < 2.00)`
  ].join('\n');
}

function buildTier0QuestionSheet(metrics) {
  const notes = [];
  if (metrics.HOMA_IR !== null) {
    notes.push(
      metrics.HOMA_IR < 1.5
        ? `HOMA-IR (${metrics.HOMA_IR.toFixed(2)}) sits inside the optimal insulin sensitivity range (< 1.50).`
        : `HOMA-IR (${metrics.HOMA_IR.toFixed(2)}) is above the optimal < 1.50 target; consider discussing fasting insulin trends and post-meal glucose variability.`
    );
  }
  if (metrics.FIB_4 !== null) {
    notes.push(
      metrics.FIB_4 < 1.3
        ? `FIB-4 (${metrics.FIB_4.toFixed(2)}) falls in the low hepatic fibrosis risk range (< 1.30).`
        : `FIB-4 (${metrics.FIB_4.toFixed(2)}) is at or above 1.30; ask your clinician whether repeat liver enzymes or elastography follow-up is appropriate.`
    );
  }
  if (metrics.Lipid_Ratios.apob_apoa1 !== null) {
    notes.push(
      metrics.Lipid_Ratios.apob_apoa1 < 0.7
        ? `ApoB/ApoA1 (${metrics.Lipid_Ratios.apob_apoa1.toFixed(2)}) is within the favorable cardiovascular balance range (< 0.70).`
        : `ApoB/ApoA1 (${metrics.Lipid_Ratios.apob_apoa1.toFixed(2)}) is elevated above 0.70; review absolute ApoB particle count with your physician.`
    );
  }
  if (metrics.Lipid_Ratios.tg_hdl !== null) {
    notes.push(
      metrics.Lipid_Ratios.tg_hdl < 1.5
        ? `TG/HDL (${metrics.Lipid_Ratios.tg_hdl.toFixed(2)}) reflects low atherogenic lipid pattern (< 1.50).`
        : `TG/HDL (${metrics.Lipid_Ratios.tg_hdl.toFixed(2)}) is above 1.50; ask about dietary triglycerides, omega-3 status, and metabolic context.`
    );
  }

  return [
    formatBiomarkerReport(metrics),
    '',
    'Preventive clinician question sheet',
    ...notes.map(n => `- ${n}`),
    '',
    'Suggested questions for your next preventive visit:',
    '1. Given my HOMA-IR and TG/HDL ratio, should we also track HbA1c, fasting insulin trends, or a continuous glucose profile?',
    '2. How does my current ApoB/ApoA1 ratio align with my long-term cardiovascular risk targets and family history?',
    '3. Are my AST, ALT, platelet count, and FIB-4 score stable compared with prior lab panels, and when should we recheck?'
  ].join('\n');
}

export const longevityDashboardModule = {
  meta: { id: 'longevity-dashboard', title: 'Longevity Lab Dashboard', isPro: true },
  render(root, ctx) {
    root.innerHTML = `
      <section class="module-panel">
        <header class="module-header">
          <h2>Personal biomarker and longevity lab dashboard</h2>
          <p class="module-desc no-print">Instant deterministic ratios (HOMA-IR, FIB-4, ApoB/ApoA1, TG/HDL) calculated locally in under 20 ms with optional Pyodide Wasm cross-verification. Upgrade to Pro for MedGemma 2 plain-English decoding and longitudinal tracking.</p>
        </header>
        <div class="field-grid">
          <div class="field-group">
            <label for="lab-glu">Fasting glucose (mg/dL)</label>
            <input id="lab-glu" type="number" step="any" value="92" />
          </div>
          <div class="field-group">
            <label for="lab-ins">Fasting insulin (uIU/mL)</label>
            <input id="lab-ins" type="number" step="any" value="6.5" />
          </div>
          <div class="field-group">
            <label for="lab-tg">Triglycerides (mg/dL)</label>
            <input id="lab-tg" type="number" step="any" value="88" />
          </div>
          <div class="field-group">
            <label for="lab-hdl">HDL (mg/dL)</label>
            <input id="lab-hdl" type="number" step="any" value="62" />
          </div>
          <div class="field-group">
            <label for="lab-apo">ApoB, ApoA1 (comma-separated)</label>
            <input id="lab-apo" value="84, 155" />
          </div>
          <div class="field-group">
            <label for="lab-fib">Age, AST, ALT, Platelets (comma-separated)</label>
            <input id="lab-fib" value="38, 22, 24, 245" />
          </div>
        </div>
        <div class="action-bar no-print">
          <button type="button" class="btn" id="calc-free-btn">Compute biomarker ratios</button>
          <button type="button" class="btn btn-pro" id="decode-pro-btn">Decode with MedGemma 2 (Pro)</button>
        </div>
        <div class="output-section" id="lab-out-wrap" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="lab-meta-note">Computed locally in browser (Tier-0)</span>
            <button type="button" class="btn btn-secondary" id="print-lab-btn">Print scorecard</button>
          </div>
          <pre class="output" id="lab-out"></pre>
        </div>
        <div class="print-footer">Prepared 100% offline with Consumer Health Bench. Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Deterministic biomarker math for educational wellness tracking only. Discuss lab results with a licensed clinician.</div>
      </section>
    `;

    const outWrap = root.querySelector('#lab-out-wrap');
    const out = root.querySelector('#lab-out');
    const metaNote = root.querySelector('#lab-meta-note');
    const printBtn = root.querySelector('#print-lab-btn');
    let verifyRunId = 0;

    function readInputsAndCompute() {
      const glu = Number(root.querySelector('#lab-glu').value);
      const ins = Number(root.querySelector('#lab-ins').value);
      const tg = Number(root.querySelector('#lab-tg').value);
      const hdl = Number(root.querySelector('#lab-hdl').value);
      const [apob, apoa1] = root.querySelector('#lab-apo').value.split(',').map(v => Number(v.trim()));
      const [age, ast, alt, plt] = root.querySelector('#lab-fib').value.split(',').map(v => Number(v.trim()));

      const metrics = {
        HOMA_IR: calcHomaIr(glu, ins),
        FIB_4: calcFib4(age, ast, alt, plt),
        Lipid_Ratios: calcLipidRatios(apob, apoa1, tg, hdl)
      };

      return { inputs: { glu, ins, tg, hdl, apob, apoa1, age, ast, alt, plt }, metrics };
    }

    function verifyWithPyodideInBackground(inputs, metrics, runId) {
      if (!ctx.python || typeof ctx.python.run !== 'function') return;
      const { glu, ins, tg, hdl, apob, apoa1, age, ast, alt, plt } = inputs;
      const allValid = [glu, ins, tg, hdl, apob, apoa1, age, ast, alt, plt].every(n => Number.isFinite(n) && n > 0);
      if (!allValid) return;

      Promise.resolve()
        .then(() =>
          ctx.python.run(
            `json.dumps({"HOMA_IR": calc_homa_ir(${glu},${ins}), "FIB_4": calc_fib4(${age},${ast},${alt},${plt}), "Lipid_Ratios": calc_lipid_ratios(${apob},${apoa1},${tg},${hdl})})`
          )
        )
        .then(raw => {
          if (!root.isConnected || runId !== verifyRunId) return;
          const pyMetrics = JSON.parse(raw);
          const matches =
            pyMetrics.HOMA_IR === metrics.HOMA_IR &&
            pyMetrics.FIB_4 === metrics.FIB_4 &&
            pyMetrics.Lipid_Ratios?.apob_apoa1 === metrics.Lipid_Ratios.apob_apoa1 &&
            pyMetrics.Lipid_Ratios?.tg_hdl === metrics.Lipid_Ratios.tg_hdl;
          if (matches) {
            metaNote.textContent = 'Verified locally with Pyodide Wasm';
          }
        })
        .catch(() => {
          if (!root.isConnected || runId !== verifyRunId) return;
          metaNote.textContent = 'Computed locally with Tier-0 JS math';
        });
    }

    root.querySelector('#calc-free-btn').onclick = () => {
      const { inputs, metrics } = readInputsAndCompute();
      const runId = ++verifyRunId;

      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      out.textContent = formatBiomarkerReport(metrics);
      metaNote.textContent = 'Computed instantaneously in browser (Tier-0 deterministic math)';

      verifyWithPyodideInBackground(inputs, metrics, runId);
    };

    root.querySelector('#decode-pro-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) {
        ctx.licensing.openCheckout('pro');
        return;
      }

      const { inputs, metrics } = readInputsAndCompute();
      const runId = ++verifyRunId;

      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = 'Generating preventive clinician brief locally...';
      out.textContent = 'Decoding biomarker ratios locally with MedGemma 2 E4B...';

      const summary = await ctx.inference.generate({
        systemPrompt:
          'Explain these biomarker ratios in plain English and list 3 high-leverage questions for a preventive physician.',
        userPrompt: JSON.stringify(metrics, null, 2),
        tier0Fallback: () => buildTier0QuestionSheet(metrics)
      });

      if (summary === 'LIMIT_REACHED') {
        metaNote.textContent = 'Daily free AI limit reached (showing offline Tier-0 summary)';
        out.textContent = buildTier0QuestionSheet(metrics);
        ctx.licensing.openCheckout('pro');
        return;
      }

      out.textContent = summary.includes('Biomarker ratio summary')
        ? summary
        : `${formatBiomarkerReport(metrics)}\n\nMedGemma 2 preventive summary\n${summary}`;
      metaNote.textContent = 'Computed locally (Tier-0 + preventive summary)';
      verifyWithPyodideInBackground(inputs, metrics, runId);

      await ctx.vault.save('labs', { metrics, summary });
    };

    printBtn.onclick = () => window.print();
  }
};
