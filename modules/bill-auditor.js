export function parseBillLines(text) {
  const rawLines = String(text || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  const seen = new Map();
  const items = [];
  const duplicates = [];
  let total = 0;
  let duplicateTotal = 0;

  for (const line of rawLines) {
    const cptMatch = line.match(/\b([A-Z]\d{4}|\d{5})\b/i);
    const code = cptMatch ? cptMatch[1].toUpperCase() : 'UNKNOWN';

    let amount = 0;
    const dollarMatch = line.match(/\$\s*([\d,]+(?:\.\d{1,2})?)/);
    if (dollarMatch) {
      amount = Number(dollarMatch[1].replace(/,/g, '')) || 0;
    } else {
      const withoutCpt = cptMatch ? line.replace(/\b(?:[A-Z]\d{4}|\d{5})\b/i, ' ') : line;
      const decimalMatches = [...withoutCpt.matchAll(/(?:^|[\s:-])([\d,]+\.\d{2})\b/g)];
      if (decimalMatches.length > 0) {
        amount = Number(decimalMatches[decimalMatches.length - 1][1].replace(/,/g, '')) || 0;
      } else {
        const trailingMatch = withoutCpt.match(/(?:^|[\s:-])([\d,]+(?:\.\d{1,2})?)\s*$/);
        if (trailingMatch) {
          amount = Number(trailingMatch[1].replace(/,/g, '')) || 0;
        }
      }
    }

    let description = line;
    if (cptMatch) {
      description = description.replace(/\b(?:[A-Z]\d{4}|\d{5})\b/i, '');
    }
    if (dollarMatch) {
      description = description.replace(dollarMatch[0], '');
    } else if (amount > 0) {
      description = description.replace(/(?:^|[\s:-])[\d,]+\.\d{2}\s*$/, '');
    }
    description = description.replace(/^[\s:-]+|[\s:-]+$/g, '').trim() || 'Itemized charge';

    total += amount;
    items.push({ raw: line, code, description, amount });

    if (code !== 'UNKNOWN' && seen.has(code)) {
      duplicates.push({ code, description, amount });
      duplicateTotal += amount;
    }
    seen.set(code, true);
  }

  return {
    items,
    lineCount: items.length,
    total,
    duplicates,
    duplicateTotal
  };
}

function buildTier0DisputeLetter(parsed) {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const itemizedRows = parsed.items.length
    ? parsed.items
        .map((item, idx) => {
          const codeLabel = item.code !== 'UNKNOWN' ? `CPT/HCPCS ${item.code}` : 'Unlisted code';
          return `${idx + 1}. ${codeLabel}: ${item.description} ($${item.amount.toFixed(2)})`;
        })
        .join('\n')
    : 'No line items entered.';

  const dupSummary = parsed.duplicates.length
    ? parsed.duplicates.map(d => `CPT/HCPCS ${d.code} (${d.description}): $${d.amount.toFixed(2)}`).join('\n')
    : 'None automatically flagged by code match; requesting full coding and unbundling review.';

  const adjustedTotal = Math.max(0, parsed.total - parsed.duplicateTotal);

  return [
    'Formal hospital billing dispute letter',
    `Date: ${today}`,
    '',
    'To: Patient Financial Services and Billing Compliance Department',
    'Subject: Request for itemized billing review, CPT audit, and adjustment of disputed charges',
    '',
    'To whom it may concern,',
    '',
    `I am writing to formally dispute charges totaling $${parsed.total.toFixed(2)} on the account referenced below and to request a complete itemized billing review under federal No Surprises Act protections and standard payer-coding audit guidelines.`,
    '',
    'Reviewed line items:',
    itemizedRows,
    '',
    'Flagged duplicate or questionable CPT/HCPCS entries:',
    dupSummary,
    '',
    `Total billed: $${parsed.total.toFixed(2)}`,
    `Requested immediate duplicate adjustment: $${parsed.duplicateTotal.toFixed(2)}`,
    `Estimated undisputed subtotal pending itemized verification: $${adjustedTotal.toFixed(2)}`,
    '',
    'Requested actions within 30 days:',
    '1. Provide a complete UB-04 or CMS-1500 itemized statement with all CPT/HCPCS codes, modifier codes, and unit counts.',
    '2. Remove or provide clinical documentation justifying any duplicate CPT/HCPCS codes, unbundled charges, or facility fee discrepancies.',
    '3. Issue a corrected statement reflecting the adjusted balance and place a temporary hold on collections reporting while this dispute is under review.',
    '',
    'Sincerely,',
    '',
    '[Patient or Guarantor Name]',
    'Account / Claim Number: [Enter account number]',
    'Date of Service: [Enter date of service]',
    'Contact Phone / Email: [Enter contact details]'
  ].join('\n');
}

export const billAuditorModule = {
  meta: { id: 'bill-auditor', title: 'Medical Bill Auditor', isPro: true },
  render(root, ctx) {
    root.innerHTML = `
      <section class="module-panel">
        <header class="module-header">
          <h2>Medical bill and EOB overcharge auditor</h2>
          <p class="module-desc no-print">Instant free duplicate CPT/HCPCS and billing sum check with zero wait time. Unlock a $9.99 single audit or Pro Lifetime for EOB vision scanning and a ready-to-mail hospital dispute letter.</p>
        </header>
        <div class="field-group">
          <label for="bill-file">Upload itemized bill or EOB photo (Pro vision)</label>
          <input type="file" id="bill-file" accept="image/*" />
        </div>
        <div class="field-group">
          <label for="bill-text">Paste line items (CPT/HCPCS code, description, and dollar amount)</label>
          <textarea id="bill-text">99284 - Emergency Dept Visit Level 4 - $1850.00
99284 - Emergency Dept Visit Level 4 - $1850.00
36415 - Venipuncture - $145.00</textarea>
        </div>
        <div class="action-bar no-print">
          <button type="button" class="btn" id="free-scan-btn">Run instant free duplicate scan</button>
          <button type="button" class="btn btn-pro" id="pro-letter-btn">Generate formal dispute letter</button>
        </div>
        <div id="bill-paywall"></div>
        <div class="output-section" id="bill-out-wrap" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="bill-meta-note">Scanned locally in browser (Tier-0)</span>
            <button type="button" class="btn btn-secondary" id="print-bill-btn">Print audit summary</button>
          </div>
          <pre class="output" id="bill-out"></pre>
        </div>
        <div class="print-footer">Prepared 100% offline with Consumer Health Bench. Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Educational billing compliance check. Verify final balances against your insurer's Explanation of Benefits (EOB).</div>
      </section>
    `;

    const outWrap = root.querySelector('#bill-out-wrap');
    const out = root.querySelector('#bill-out');
    const metaNote = root.querySelector('#bill-meta-note');
    const pw = root.querySelector('#bill-paywall');
    const printBtn = root.querySelector('#print-bill-btn');

    const hasAccess = () =>
      typeof ctx.licensing.hasBillAuditAccess === 'function'
        ? ctx.licensing.hasBillAuditAccess()
        : ctx.licensing.isPro();

    const renderUpgradeBanner = (dupTotal) => {
      const savingsText =
        dupTotal > 0
          ? `$${dupTotal.toFixed(2)} in potential duplicate charges found.`
          : 'Unlock formal dispute letters and itemized EOB vision scanning.';
      pw.innerHTML = `
        <div class="upgrade-banner no-print">
          <span><strong>${savingsText}</strong> Get a ready-to-mail hospital dispute letter plus local EOB photo auditing.</span>
          <button type="button" class="btn btn-pro" id="buy-audit-cta">Unlock dispute letter ($9.99)</button>
        </div>
      `;
      pw.querySelector('#buy-audit-cta').onclick = () => ctx.licensing.openCheckout('audit');
    };

    root.querySelector('#free-scan-btn').onclick = () => {
      const parsed = parseBillLines(root.querySelector('#bill-text').value);
      const dupLabels = parsed.duplicates.map(d => `${d.code} ($${d.amount.toFixed(2)})`);

      outWrap.style.display = 'block';
      printBtn.textContent = 'Print audit summary';
      metaNote.textContent = `Scanned ${parsed.lineCount} line items locally (Tier-0)`;
      out.textContent = [
        'Instant bill audit summary',
        `Lines scanned: ${parsed.lineCount}`,
        `Total billed: $${parsed.total.toFixed(2)}`,
        `Duplicate CPT codes flagged: ${dupLabels.length ? dupLabels.join(', ') : 'None'}`,
        `Potential immediate savings: $${parsed.duplicateTotal.toFixed(2)}`
      ].join('\n');

      if (parsed.duplicates.length > 0 && !hasAccess()) {
        renderUpgradeBanner(parsed.duplicateTotal);
      } else {
        pw.innerHTML = '';
      }
    };

    root.querySelector('#pro-letter-btn').onclick = async () => {
      const billText = root.querySelector('#bill-text').value;
      const parsed = parseBillLines(billText);

      if (!hasAccess()) {
        renderUpgradeBanner(parsed.duplicateTotal);
        ctx.licensing.openCheckout('audit');
        return;
      }

      pw.innerHTML = '';
      const fileInput = root.querySelector('#bill-file');
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      let images = [];
      if (file) {
        try {
          images = [await ctx.preprocessImage(file)];
        } catch {
          outWrap.style.display = 'block';
          metaNote.textContent = 'Image read error';
          out.textContent = 'Could not read the selected image file. Please choose a valid JPEG, PNG, or WebP photo.';
          return;
        }
      }

      outWrap.style.display = 'block';
      printBtn.textContent = 'Print or save PDF';
      metaNote.textContent = 'Drafting formal dispute letter locally...';
      out.textContent = 'Drafting formal dispute letter locally with MedGemma 2 E4B...';

      const result = await ctx.inference.generate({
        systemPrompt:
          'Audit CPT/HCPCS line items for duplicates or unbundling and draft a formal, ready-to-mail Hospital Billing Dispute Letter citing the flagged codes and No Surprises Act itemized review rights.',
        userPrompt: billText,
        images,
        allowBillAudit: true,
        tier0Fallback: () => buildTier0DisputeLetter(parsed)
      });

      if (result === 'LIMIT_REACHED') {
        metaNote.textContent = 'Daily free AI limit reached';
        out.textContent = buildTier0DisputeLetter(parsed);
        renderUpgradeBanner(parsed.duplicateTotal);
        ctx.licensing.openCheckout('audit');
        return;
      }

      out.textContent = result;
      metaNote.textContent = 'Formal dispute letter ready for print or PDF export';
      await ctx.vault.save('bills', {
        text: billText,
        total: parsed.total,
        duplicateTotal: parsed.duplicateTotal,
        audit: result
      });
    };

    printBtn.onclick = () => window.print();
  }
};
