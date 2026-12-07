const STYLE_ID = 'chb-bill-auditor-styles';

function injectScopedStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #bill-auditor-panel .split-workbench {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
      gap: 20px;
      align-items: start;
    }
    #bill-auditor-panel .workbench-col {
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }
    #bill-auditor-panel .dropzone {
      position: relative;
      border: 1.5px dashed var(--border, #d4dcd5);
      border-radius: 10px;
      background: var(--paper-2, #f0f3ee);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      cursor: pointer;
      transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #bill-auditor-panel .dropzone:hover,
    #bill-auditor-panel .dropzone.is-dragover {
      border-color: var(--accent, #145c4b);
      background: var(--accent-soft, #dfeee8);
    }
    #bill-auditor-panel .dropzone input[type="file"] {
      position: absolute;
      inset: 0;
      opacity: 0;
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
    #bill-auditor-panel .dropzone-title {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #bill-auditor-panel .dropzone-sub {
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
    }
    #bill-auditor-panel .savings-hero {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    #bill-auditor-panel .savings-kicker {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 500;
      color: var(--muted, #42564f);
    }
    #bill-auditor-panel .savings-hero-value {
      font-variant-numeric: tabular-nums;
    }
    #bill-auditor-panel .savings-hero-meta {
      font-variant-numeric: tabular-nums;
    }
    #bill-auditor-panel .audit-table-wrap {
      border: 1px solid var(--border, #d4dcd5);
      border-radius: 10px;
      overflow-x: auto;
      background: var(--paper, #fafbf8);
    }
    #bill-auditor-panel .audit-table {
      margin: 0;
    }
    #bill-auditor-panel .audit-table tbody tr:last-child td {
      border-bottom: none;
    }
    #bill-auditor-panel .audit-code-pill {
      font-family: var(--font-ui);
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--ink, #10201b);
    }
    #bill-auditor-panel .audit-reason {
      display: block;
      margin-top: 3px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
      line-height: 1.35;
    }
    #bill-auditor-panel .audit-status {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      white-space: nowrap;
    }
    #bill-auditor-panel .audit-status.duplicate {
      color: var(--danger, #a62626);
    }
    #bill-auditor-panel .audit-status.warning {
      color: var(--pro, #a85513);
    }
    #bill-auditor-panel .audit-status.standard {
      color: var(--muted, #42564f);
    }
    #bill-auditor-panel .letter-preview-wrap {
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    #bill-auditor-panel .letter-preview-head {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
      line-height: 1.45;
    }
    #bill-auditor-panel .letter-redacted {
      padding: 12px 14px;
      border-radius: 8px;
      background: var(--paper-2, #f0f3ee);
      font-size: var(--text-sm, 0.8125rem);
      line-height: 1.55;
      color: var(--muted, #42564f);
    }
    @media (max-width: 900px) {
      #bill-auditor-panel .split-workbench {
        grid-template-columns: 1fr;
      }
    }
    @media print {
      #bill-auditor-panel .split-workbench {
        display: block;
      }
      #bill-auditor-panel .workbench-col:first-child,
      #bill-auditor-panel .letter-preview-wrap {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

const GENERIC_FEE_RE = /\b(?:facility\s+fee|supply\s+charge|room\s+charge|general\s+supplies|medical\s+supplies)s?\b/i;
const SPECIFIC_ITEMIZED_RE = /\b(?:itemized|qty|quantity|units?|catalog|ndc|sku|serial)\b/i;

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);
}

export function parseBillLines(text) {
  const rawLines = String(text || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  const preliminary = [];
  let hasEdVisit = false;

  for (const line of rawLines) {
    const cptMatch = line.match(/\b([A-Z]\d{4}|\d{5})\b/i);
    const code = cptMatch ? cptMatch[1].toUpperCase() : 'UNKNOWN';
    if (/^9928[1-5]$/.test(code)) {
      hasEdVisit = true;
    }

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

    preliminary.push({ raw: line, code, description, amount });
  }

  const seen = new Map();
  const items = [];
  const duplicates = [];
  const warnings = [];
  let total = 0;
  let duplicateTotal = 0;
  let warningTotal = 0;

  preliminary.forEach((entry, index) => {
    total += entry.amount;
    let status = 'Standard';
    let flagType = null;
    let flagReason = '';
    let flagged = false;
    let defaultSelected = false;

    if (entry.code !== 'UNKNOWN' && seen.has(entry.code)) {
      status = 'Duplicate';
      flagType = 'duplicate';
      flagReason = 'Duplicate CPT/HCPCS code billed on same statement';
      flagged = true;
      defaultSelected = true;
      duplicates.push({ code: entry.code, description: entry.description, amount: entry.amount });
      duplicateTotal += entry.amount;
    } else if (entry.code === '36415' && hasEdVisit) {
      status = 'Check bundling';
      flagType = 'unbundled';
      flagReason = 'Venipuncture (36415) is commonly bundled with ED visit (99281-99285)';
      flagged = true;
      warnings.push({
        code: entry.code,
        description: entry.description,
        amount: entry.amount,
        flagType,
        reason: flagReason
      });
      warningTotal += entry.amount;
    } else if (
      entry.amount > 250 &&
      GENERIC_FEE_RE.test(entry.description) &&
      !SPECIFIC_ITEMIZED_RE.test(entry.description)
    ) {
      status = 'Check itemization';
      flagType = 'itemization';
      flagReason = 'Generic charge over $250 without specific itemization';
      flagged = true;
      warnings.push({
        code: entry.code,
        description: entry.description,
        amount: entry.amount,
        flagType,
        reason: flagReason
      });
      warningTotal += entry.amount;
    }

    if (entry.code !== 'UNKNOWN') {
      seen.set(entry.code, true);
    }

    items.push({
      id: `line-${index}`,
      raw: entry.raw,
      code: entry.code,
      description: entry.description,
      amount: entry.amount,
      status,
      flagType,
      flagReason,
      flagged,
      defaultSelected
    });
  });

  return {
    items,
    lineCount: items.length,
    total,
    duplicates,
    duplicateTotal,
    warnings,
    warningTotal,
    flaggedCount: duplicates.length + warnings.length,
    hasEdVisit
  };
}

function buildTier0DisputeLetter(parsed, disputedItems = null) {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const activeFlags = Array.isArray(disputedItems)
    ? disputedItems
    : parsed.items.filter(item => item.flagged);

  const disputedTotal = activeFlags.reduce((sum, item) => sum + item.amount, 0);

  const itemizedRows = parsed.items.length
    ? parsed.items
        .map((item, idx) => {
          const codeLabel = item.code !== 'UNKNOWN' ? `CPT/HCPCS ${item.code}` : 'Unlisted code';
          return `${idx + 1}. ${codeLabel}: ${item.description} (${formatCurrency(item.amount)})`;
        })
        .join('\n')
    : 'No line items entered.';

  const dupSummary = activeFlags.length
    ? activeFlags
        .map(d => {
          const codeLabel = d.code !== 'UNKNOWN' ? `CPT/HCPCS ${d.code}` : 'Unlisted fee';
          return `${codeLabel} (${d.description}, ${d.status}): ${formatCurrency(d.amount)}`;
        })
        .join('\n')
    : 'None automatically flagged; requesting full coding and unbundling review.';

  const adjustedTotal = Math.max(0, parsed.total - disputedTotal);

  return [
    'Formal hospital billing dispute letter',
    `Date: ${today}`,
    '',
    'To: Patient Financial Services and Billing Compliance Department',
    'Subject: Request for itemized billing review, CPT audit, and adjustment of disputed charges',
    '',
    'To whom it may concern,',
    '',
    `I am writing to formally dispute charges totaling ${formatCurrency(parsed.total)} on the account referenced below and to request a complete itemized billing review under federal No Surprises Act protections and standard payer-coding audit guidelines.`,
    '',
    'Reviewed line items:',
    itemizedRows,
    '',
    'Flagged duplicate or questionable CPT/HCPCS entries:',
    dupSummary,
    '',
    `Total billed: ${formatCurrency(parsed.total)}`,
    `Requested immediate adjustment: ${formatCurrency(disputedTotal)}`,
    `Estimated undisputed subtotal pending itemized verification: ${formatCurrency(adjustedTotal)}`,
    '',
    'Requested actions within 30 days:',
    '1. Provide a complete UB-04 or CMS-1500 itemized statement with all CPT/HCPCS codes, modifier codes, and unit counts.',
    '2. Remove or provide clinical documentation justifying any duplicate CPT/HCPCS codes, unbundled venipuncture charges, or unitemized facility/supply fees.',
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
  meta: {
    id: 'bill-auditor',
    title: 'Medical Bill Auditor',
    subtitle: 'Spot duplicate CPT/HCPCS billing, unbundled fees, and generate a formal hospital dispute letter completely offline.',
    backdrop: 'bill',
    isPro: true
  },
  render(root, ctx) {
    injectScopedStyles();

    root.innerHTML = `
      <section class="module-panel" id="bill-auditor-panel">
        <header class="module-header">
          <h2>Medical bill and EOB overcharge auditor</h2>
          <p class="module-desc no-print">Instant free duplicate CPT/HCPCS, unbundling, and generic fee check with zero wait time. Unlock a $9.99 single audit or Pro Lifetime for EOB vision scanning and a ready-to-mail hospital dispute letter.</p>
        </header>

        <div class="split-workbench">
          <div class="workbench-col no-print">
            <div class="field-group">
              <label for="bill-text">Paste itemized line items (CPT/HCPCS code, description, and dollar amount)</label>
              <textarea id="bill-text">99284 - Emergency Dept Visit Level 4 - $1850.00
99284 - Emergency Dept Visit Level 4 - $1850.00
36415 - Venipuncture - $145.00</textarea>
            </div>

            <div class="field-group">
              <label for="bill-file">Local EOB or itemized bill photo (Pro vision)</label>
              <div class="dropzone" id="bill-dropzone">
                <input type="file" id="bill-file" accept="image/*" />
                <span class="dropzone-title">Drop EOB or bill photo here, or click to select</span>
                <span class="dropzone-sub" id="bill-file-status">Processed 100% locally on your device. Zero cloud uploads.</span>
              </div>
            </div>

            <div class="action-bar">
              <button type="button" class="btn" id="free-scan-btn">Run instant free duplicate scan</button>
              <button type="button" class="btn btn-pro" id="pro-letter-btn">Generate formal dispute letter</button>
            </div>
          </div>

          <div class="workbench-col">
            <div class="savings-hero" aria-live="polite">
              <span class="savings-kicker">Selected potential savings</span>
              <div class="savings-hero-value" id="bill-savings-odometer">$0.00</div>
              <div class="savings-hero-meta">
                <span>Total billed: <strong id="bill-total-billed">$0.00</strong></span>
                <span>Flagged items: <strong id="bill-flagged-count">0</strong></span>
              </div>
            </div>

            <div class="audit-table-wrap">
              <table class="audit-table" aria-label="Itemized medical bill audit">
                <thead>
                  <tr>
                    <th>Dispute</th>
                    <th>Code</th>
                    <th>Description</th>
                    <th style="text-align:right;">Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody id="bill-audit-tbody"></tbody>
              </table>
            </div>

            <div id="bill-paywall"></div>
          </div>
        </div>

        <div class="output-section" id="bill-out-wrap" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="bill-meta-note">Scanned locally in browser (Tier-0)</span>
            <button type="button" class="btn btn-secondary" id="print-bill-btn">Print audit summary</button>
          </div>
          <pre class="output" id="bill-out"></pre>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench (consumer-health-bench.pages.dev). Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Educational billing compliance check. Verify final balances against your insurer's Explanation of Benefits (EOB).</div>
      </section>
    `;

    const textarea = root.querySelector('#bill-text');
    const fileInput = root.querySelector('#bill-file');
    const dropzone = root.querySelector('#bill-dropzone');
    const fileStatus = root.querySelector('#bill-file-status');
    const odometerEl = root.querySelector('#bill-savings-odometer');
    const totalBilledEl = root.querySelector('#bill-total-billed');
    const flaggedCountEl = root.querySelector('#bill-flagged-count');
    const tbody = root.querySelector('#bill-audit-tbody');
    const pw = root.querySelector('#bill-paywall');
    const outWrap = root.querySelector('#bill-out-wrap');
    const out = root.querySelector('#bill-out');
    const metaNote = root.querySelector('#bill-meta-note');
    const printBtn = root.querySelector('#print-bill-btn');

    let currentParsed = null;
    let selectedMap = new Map();
    let displayedSavings = 0;
    let animFrameId = null;
    let droppedFile = null;
    let letterGenerated = false;

    const hasAccess = () =>
      typeof ctx.licensing?.hasBillAuditAccess === 'function'
        ? ctx.licensing.hasBillAuditAccess()
        : Boolean(ctx.licensing?.isPro?.());

    const animateSavingsTo = (targetValue) => {
      const target = Math.max(0, Number(targetValue) || 0);
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || Math.abs(target - displayedSavings) < 0.01) {
        displayedSavings = target;
        odometerEl.textContent = formatCurrency(target);
        return;
      }

      const startValue = displayedSavings;
      const delta = target - startValue;
      const duration = 380;
      const startTime = performance.now();

      const step = (now) => {
        if (!root.isConnected) return;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startValue + delta * eased;
        displayedSavings = current;
        odometerEl.textContent = formatCurrency(current);
        if (t < 1) {
          animFrameId = requestAnimationFrame(step);
        } else {
          displayedSavings = target;
          odometerEl.textContent = formatCurrency(target);
          animFrameId = null;
        }
      };

      animFrameId = requestAnimationFrame(step);
    };

    const getSelectedItems = () => {
      if (!currentParsed) return [];
      return currentParsed.items.filter(item => item.flagged && selectedMap.get(item.id));
    };

    const getSelectedTotal = () =>
      getSelectedItems().reduce((sum, item) => sum + item.amount, 0);

    const renderPaywallPreview = (parsed) => {
      pw.textContent = '';
      if (parsed.flaggedCount === 0 || hasAccess()) {
        return;
      }

      const selectedTotal = getSelectedTotal();
      const displayTotal = selectedTotal > 0 ? selectedTotal : parsed.duplicateTotal || parsed.warningTotal;
      const flaggedCodes = parsed.items
        .filter(item => item.flagged)
        .map(item => (item.code !== 'UNKNOWN' ? item.code : item.description))
        .join(', ');

      const today = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const previewWrap = document.createElement('div');
      previewWrap.className = 'letter-preview-wrap no-print';

      const head = document.createElement('div');
      head.className = 'letter-preview-head';

      const titleEl = document.createElement('strong');
      titleEl.textContent = 'Formal hospital billing dispute letter preview';

      const dateEl = document.createElement('span');
      dateEl.textContent = `Date: ${today}`;

      const subjectEl = document.createElement('span');
      subjectEl.textContent = 'Subject: Request for itemized billing review, CPT audit, and adjustment of disputed charges';

      const figuresEl = document.createElement('span');
      figuresEl.textContent = `Total billed: ${formatCurrency(parsed.total)} | Flagged codes: ${flaggedCodes || 'None'} | Disputed adjustment: ${formatCurrency(displayTotal)}`;

      head.appendChild(titleEl);
      head.appendChild(dateEl);
      head.appendChild(subjectEl);
      head.appendChild(figuresEl);

      const redacted = document.createElement('div');
      redacted.className = 'letter-redacted';
      redacted.setAttribute('aria-hidden', 'true');
      redacted.textContent =
        'Pursuant to federal No Surprises Act itemized billing protections and standard payer-coding rules, please provide a complete UB-04 or CMS-1500 statement with modifier documentation for each flagged entry, adjust the disputed duplicate and unbundled charges, and pause collections reporting for 30 days pending written resolution.';

      const banner = document.createElement('div');
      banner.className = 'upgrade-banner';

      const bannerText = document.createElement('span');
      const strongLead = document.createElement('strong');
      strongLead.textContent = `${formatCurrency(displayTotal)} in potential disputed charges found. `;
      const restText = document.createTextNode(
        'Unlock the ready-to-mail hospital dispute letter plus local EOB photo auditing.'
      );
      bannerText.appendChild(strongLead);
      bannerText.appendChild(restText);

      const ctaBtn = document.createElement('button');
      ctaBtn.type = 'button';
      ctaBtn.className = 'btn btn-pro';
      ctaBtn.id = 'buy-audit-cta';
      ctaBtn.textContent = 'Unlock dispute letter ($9.99)';
      ctaBtn.onclick = () => ctx.licensing.openCheckout('audit');

      banner.appendChild(bannerText);
      banner.appendChild(ctaBtn);

      previewWrap.appendChild(head);
      previewWrap.appendChild(redacted);
      previewWrap.appendChild(banner);
      pw.appendChild(previewWrap);
    };

    const updateSummaryOutput = (parsed) => {
      if (letterGenerated) return;
      const selectedItems = getSelectedItems();
      const selectedTotal = getSelectedTotal();
      const dupLabels = parsed.duplicates.map(d => `${d.code} (${formatCurrency(d.amount)})`);
      const warnLabels = parsed.warnings.map(
        w => `${w.code !== 'UNKNOWN' ? w.code : w.description} (${formatCurrency(w.amount)})`
      );

      outWrap.style.display = 'block';
      printBtn.textContent = 'Print audit summary';
      metaNote.textContent = `Scanned ${parsed.lineCount} line items locally (Tier-0)`;
      out.textContent = [
        'Instant bill audit summary',
        `Lines scanned: ${parsed.lineCount}`,
        `Total billed: ${formatCurrency(parsed.total)}`,
        `Duplicate CPT/HCPCS codes flagged: ${dupLabels.length ? dupLabels.join(', ') : 'None'}`,
        `Bundling or itemization checks: ${warnLabels.length ? warnLabels.join(', ') : 'None'}`,
        `Selected disputed items (${selectedItems.length}): ${formatCurrency(selectedTotal)}`
      ].join('\n');
    };

    const renderAuditTable = (parsed) => {
      tbody.textContent = '';

      if (parsed.items.length === 0) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = 5;
        emptyCell.textContent = 'Paste itemized medical bill lines on the left to begin auditing.';
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        return;
      }

      for (const item of parsed.items) {
        const tr = document.createElement('tr');
        if (item.flagType === 'duplicate') {
          tr.className = 'row-duplicate';
        } else if (item.flagged) {
          tr.className = 'row-unbundled';
        }

        const checkTd = document.createElement('td');
        if (item.flagged) {
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'audit-check';
          cb.checked = Boolean(selectedMap.get(item.id));
          cb.setAttribute('aria-label', `Dispute ${item.code} ${item.description}`);
          cb.onchange = () => {
            selectedMap.set(item.id, cb.checked);
            animateSavingsTo(getSelectedTotal());
            renderPaywallPreview(currentParsed);
            updateSummaryOutput(currentParsed);
          };
          checkTd.appendChild(cb);
        } else {
          const dashSpan = document.createElement('span');
          dashSpan.className = 'meta-note';
          dashSpan.textContent = 'OK';
          checkTd.appendChild(dashSpan);
        }

        const codeTd = document.createElement('td');
        const codePill = document.createElement('span');
        codePill.className = 'audit-code-pill';
        codePill.textContent = item.code !== 'UNKNOWN' ? item.code : 'Unlisted';
        codeTd.appendChild(codePill);

        const descTd = document.createElement('td');
        const descText = document.createElement('span');
        descText.textContent = item.description;
        descTd.appendChild(descText);
        if (item.flagReason) {
          const reasonEl = document.createElement('span');
          reasonEl.className = 'audit-reason';
          reasonEl.textContent = item.flagReason;
          descTd.appendChild(reasonEl);
        }

        const amtTd = document.createElement('td');
        amtTd.style.textAlign = 'right';
        amtTd.textContent = formatCurrency(item.amount);

        const statusTd = document.createElement('td');
        const badge = document.createElement('span');
        badge.className =
          item.flagType === 'duplicate'
            ? 'audit-status duplicate'
            : item.flagged
              ? 'audit-status warning'
              : 'audit-status standard';
        badge.textContent = item.status;
        statusTd.appendChild(badge);

        tr.appendChild(checkTd);
        tr.appendChild(codeTd);
        tr.appendChild(descTd);
        tr.appendChild(amtTd);
        tr.appendChild(statusTd);
        tbody.appendChild(tr);
      }
    };

    const renderScan = ({ preserveSelection = false } = {}) => {
      letterGenerated = false;
      const parsed = parseBillLines(textarea.value);
      const nextMap = new Map();
      for (const item of parsed.items) {
        if (item.flagged) {
          if (preserveSelection && selectedMap.has(item.id)) {
            nextMap.set(item.id, selectedMap.get(item.id));
          } else {
            nextMap.set(item.id, item.defaultSelected);
          }
        }
      }
      selectedMap = nextMap;
      currentParsed = parsed;

      totalBilledEl.textContent = formatCurrency(parsed.total);
      flaggedCountEl.textContent = String(parsed.flaggedCount);
      animateSavingsTo(getSelectedTotal());
      renderAuditTable(parsed);
      renderPaywallPreview(parsed);
      updateSummaryOutput(parsed);
    };

    const updateFileStatus = (file) => {
      if (file) {
        const kb = Math.max(1, Math.round(file.size / 1024));
        fileStatus.textContent = `Selected locally: ${file.name} (${kb} KB). Ready for on-device analysis.`;
      } else {
        fileStatus.textContent = 'Processed 100% locally on your device. Zero cloud uploads.';
      }
    };

    fileInput.addEventListener('change', () => {
      droppedFile = null;
      const f = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      updateFileStatus(f);
    });

    dropzone.addEventListener('dragover', e => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
    });

    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      const f = e.dataTransfer?.files?.[0] || null;
      if (f) {
        fileInput.value = '';
        droppedFile = f;
        updateFileStatus(f);
      }
    });

    textarea.addEventListener('input', () => {
      renderScan({ preserveSelection: false });
    });

    root.querySelector('#free-scan-btn').onclick = () => {
      renderScan({ preserveSelection: true });
    };

    root.querySelector('#pro-letter-btn').onclick = async () => {
      const billText = textarea.value;
      const parsed = parseBillLines(billText);
      currentParsed = parsed;

      if (!hasAccess()) {
        renderPaywallPreview(parsed);
        ctx.licensing.openCheckout('audit');
        return;
      }

      pw.textContent = '';
      const file = droppedFile || (fileInput.files && fileInput.files[0]) || null;
      let images = [];
      if (file) {
        try {
          images = [await ctx.preprocessImage(file)];
          if (!root.isConnected) return;
        } catch {
          if (!root.isConnected) return;
          outWrap.style.display = 'block';
          metaNote.textContent = 'Image read error';
          out.textContent = 'Could not read the selected image file. Please choose a valid JPEG, PNG, or WebP photo.';
          return;
        }
      }

      const selectedItems = getSelectedItems();
      const disputedForLetter = selectedItems.length ? selectedItems : parsed.items.filter(i => i.flagged);

      letterGenerated = true;
      outWrap.style.display = 'block';
      printBtn.textContent = 'Print or save PDF';
      metaNote.textContent = 'Drafting formal dispute letter locally...';
      out.textContent = 'Drafting formal dispute letter locally with MedGemma 2 E4B...';

      const result = await ctx.inference.generate({
        systemPrompt:
          'Audit CPT/HCPCS line items for duplicates, unbundled venipuncture, or unitemized facility fees and draft a formal, ready-to-mail hospital billing dispute letter citing the flagged codes and No Surprises Act itemized review rights. Use sentence-case headings and zero em-dashes.',
        userPrompt: billText,
        images,
        allowBillAudit: true,
        tier0Fallback: () => buildTier0DisputeLetter(parsed, disputedForLetter)
      });
      if (!root.isConnected) return;

      if (result === 'LIMIT_REACHED') {
        metaNote.textContent = 'Daily free AI limit reached';
        out.textContent = buildTier0DisputeLetter(parsed, disputedForLetter);
        renderPaywallPreview(parsed);
        ctx.licensing.openCheckout('audit');
        return;
      }

      out.textContent = result;
      metaNote.textContent = 'Formal dispute letter ready for print or PDF export';
      await ctx.vault.save('bills', {
        text: billText,
        total: parsed.total,
        duplicateTotal: parsed.duplicateTotal,
        selectedDisputeTotal: disputedForLetter.reduce((s, i) => s + i.amount, 0),
        audit: result
      });
      if (!root.isConnected) return;
    };

    printBtn.onclick = () => window.print();

    renderScan();
  },
  onUnmount() {}
};
