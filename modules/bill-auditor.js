export const billAuditorModule = {
  meta: { id: 'bill-auditor', title: '1. Medical Bill Auditor', badge: '$9.99 / Pro', isPro: true },
  render(root, ctx) {
    root.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0;">Medical Bill & EOB Overcharge Auditor</h2>
        <p style="color:var(--muted); font-size:0.9rem;">Instant free duplicate-CPT & billing sum check (0s wait). Unlock Pro or a $9.99 single audit for full EOB vision scanning and a ready-to-mail Hospital Dispute Letter.</p>
        <label>Upload Itemized Bill / EOB Photo (Pro Vision)</label>
        <input type="file" id="bill-file" accept="image/*" />
        <label style="margin-top:12px;">Paste Line Items (CPT Code - Description - $Amount):</label>
        <textarea id="bill-text">99284 - Emergency Dept Visit Level 4 - $1850.00
99284 - Emergency Dept Visit Level 4 - $1850.00
36415 - Venipuncture - $145.00</textarea>
        <div style="display:flex; gap:10px; margin-top:12px; flex-wrap:wrap;">
          <button class="btn" id="free-scan-btn">Run Instant Free Duplicate Scan</button>
          <button class="btn warn" id="pro-letter-btn">Generate Formal Dispute Letter (Pro)</button>
          <button class="btn secondary" id="print-bill-btn" style="display:none;">Print / Save PDF</button>
        </div>
        <pre class="output" id="bill-out" style="display:none;"></pre>
        <div id="bill-paywall"></div>
        <div class="print-footer">Prepared 100% offline with Consumer Health Bench — Zero Cloud, Zero Data Sharing.</div>
        <div class="disclaimer">Educational billing compliance check — Verify final balances against your insurer's EOB.</div>
      </div>
    `;
    const out = root.querySelector('#bill-out');
    const pw = root.querySelector('#bill-paywall');
    const printBtn = root.querySelector('#print-bill-btn');

    root.querySelector('#free-scan-btn').onclick = () => {
      const lines = root.querySelector('#bill-text').value.split('\n').map(l => l.trim()).filter(Boolean);
      const seen = new Map();
      let total = 0, dupTotal = 0;
      const dups = [];
      for (const line of lines) {
        const code = (line.match(/\b\d{5}\b/) || ['UNKNOWN'])[0];
        const amt = Number((line.match(/\$?([\d,]+\.?\d*)/) || [0, 0])[1].toString().replace(/,/g, '')) || 0;
        total += amt;
        if (code !== 'UNKNOWN' && seen.has(code)) { dups.push(`${code} ($${amt.toFixed(2)})`); dupTotal += amt; }
        seen.set(code, true);
      }
      out.style.display = 'block';
      out.textContent = `=== INSTANT TIER-0 BILL AUDIT ===\nLines Scanned: ${lines.length}\nTotal Billed: $${total.toFixed(2)}\nDuplicate CPT Codes Flagged: ${dups.length ? dups.join(', ') : 'None'}\nPotential Immediate Savings: $${dupTotal.toFixed(2)}`;
      if (!ctx.licensing.isPro() && dups.length) {
        pw.innerHTML = `<div class="paywall-box"><span><strong>$${dupTotal.toFixed(2)} in potential duplicate charges found.</strong> Unlock the formal Hospital Dispute Letter + EOB Vision Audit.</span><button class="btn warn" id="buy-audit-cta">Unlock Dispute Letter ($9.99)</button></div>`;
        pw.querySelector('#buy-audit-cta').onclick = () => ctx.licensing.openCheckout('audit');
      }
    };

    root.querySelector('#pro-letter-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) { ctx.licensing.openCheckout('audit'); return; }
      const file = root.querySelector('#bill-file').files[0];
      const images = file ? [await ctx.preprocessImage(file)] : [];
      out.style.display = 'block';
      out.textContent = 'Drafting formal dispute letter locally with MedGemma 2 E4B...';
      out.textContent = await ctx.inference.generate({
        systemPrompt: 'Audit CPT/HCPCS line items for duplicates/unbundling and draft a formal, ready-to-mail Hospital Billing Dispute Letter citing the flagged codes.',
        userPrompt: root.querySelector('#bill-text').value, images
      });
      printBtn.style.display = 'inline-block';
      await ctx.vault.save('bills', { audit: out.textContent });
    };
    printBtn.onclick = () => window.print();
  }
};
