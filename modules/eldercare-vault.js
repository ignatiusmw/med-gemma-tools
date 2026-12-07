const STYLE_ID = 'chb-eldercare-vault-styles';

function injectScopedStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #eldercare-vault-panel .med-inputs-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.9fr);
      gap: 16px;
      align-items: start;
    }
    #eldercare-vault-panel .dropzone {
      position: relative;
      border: 1.5px dashed var(--border, #d4dcd5);
      border-radius: 10px;
      background: var(--paper-2, #f0f3ee);
      padding: 16px;
      min-height: 112px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #eldercare-vault-panel .dropzone:hover,
    #eldercare-vault-panel .dropzone.is-dragover {
      border-color: var(--accent, #145c4b);
      background: var(--accent-soft, #dfeee8);
    }
    #eldercare-vault-panel .dropzone input[type="file"] {
      position: absolute;
      inset: 0;
      opacity: 0;
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
    #eldercare-vault-panel .dropzone-title {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .dropzone-sub {
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
    }
    #eldercare-vault-panel .med-alerts-stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 18px;
    }
    #eldercare-vault-panel .conflict-alert {
      background: var(--danger-soft, #faeaea);
      border: 1px solid #eababa;
      border-left: 4px solid var(--danger, #a62626);
      border-radius: 10px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      color: #6b1515;
      animation: chb-alert-enter 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #eldercare-vault-panel .conflict-alert-head {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 700;
      color: #6b1515;
    }
    #eldercare-vault-panel .conflict-matches {
      margin: 0;
      padding-left: 18px;
      font-size: var(--text-sm, 0.8125rem);
      color: #6b1515;
    }
    #eldercare-vault-panel .conflict-guidance {
      font-size: var(--text-sm, 0.8125rem);
      color: #6b1515;
      line-height: 1.45;
    }
    #eldercare-vault-panel .conflict-clear {
      background: var(--accent-soft, #dfeee8);
      border: 1px solid #b5d8cb;
      border-left: 4px solid var(--accent, #145c4b);
      border-radius: 10px;
      padding: 12px 16px;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .timeline-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin-top: 16px;
    }
    #eldercare-vault-panel .timeline-col {
      background: var(--paper-2, #f0f3ee);
      border: none;
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 0;
      min-width: 0;
    }
    #eldercare-vault-panel .timeline-col-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
      padding-bottom: 8px;
      margin-bottom: 4px;
      border-bottom: 1px solid var(--border, #d4dcd5);
    }
    #eldercare-vault-panel .timeline-slot-label {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 700;
      color: var(--ink, #10201b);
    }
    #eldercare-vault-panel .timeline-count {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 500;
      color: var(--muted, #42564f);
      font-variant-numeric: tabular-nums;
    }
    #eldercare-vault-panel .timeline-med-card {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px 0;
      border: none;
      border-bottom: 1px solid var(--border, #d4dcd5);
      border-radius: 0;
      background: transparent;
      margin: 0;
      font-size: var(--text-sm, 0.8125rem);
      color: var(--ink, #10201b);
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    #eldercare-vault-panel .timeline-med-card:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    #eldercare-vault-panel .timeline-med-card.has-conflict {
      border-left: 3px solid var(--danger, #a62626);
      border-bottom: none;
      background: var(--danger-soft, #faeaea);
      border-radius: 4px;
      padding: 8px 10px;
      margin: 4px 0;
    }
    #eldercare-vault-panel .timeline-med-flag {
      font-size: var(--text-sm, 0.8125rem);
      font-weight: 600;
      color: var(--danger, #a62626);
    }
    #eldercare-vault-panel .timeline-empty {
      font-size: var(--text-sm, 0.8125rem);
      color: var(--muted, #42564f);
      padding: 8px 0 0;
    }
    #eldercare-vault-panel .prn-strip {
      margin-top: 12px;
      background: var(--paper-2, #f0f3ee);
      border: none;
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    #eldercare-vault-panel .prn-items {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 0 16px;
    }
    #eldercare-vault-panel .prn-items .timeline-med-card {
      border-bottom: 1px solid var(--border, #d4dcd5);
      padding: 8px 0;
    }
    #eldercare-vault-panel .prn-items .timeline-med-card.has-conflict {
      border-bottom: none;
      padding: 8px 10px;
    }
    @keyframes chb-alert-enter {
      from {
        opacity: 0;
        transform: translateY(-4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @media (max-width: 900px) {
      #eldercare-vault-panel .med-inputs-grid {
        grid-template-columns: 1fr;
      }
      #eldercare-vault-panel .timeline-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 560px) {
      #eldercare-vault-panel .timeline-grid {
        grid-template-columns: 1fr;
      }
    }
    @media print {
      #eldercare-vault-panel .med-inputs-grid {
        display: none !important;
      }
      #eldercare-vault-panel .timeline-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      #eldercare-vault-panel .conflict-alert {
        break-inside: avoid;
      }
    }
  `;
  document.head.appendChild(style);
}

const OVERLAP_RULES = [
  {
    ingredient: 'Acetaminophen',
    regex: /\b(?:tylenol(?:\s+pm)?|acetaminophen|apap|percocet|norco|vicodin|nyquil|dayquil|exa?cedrin)\b/i,
    guidance: 'Verify total combined daily mg with a pharmacist (standard adult ceiling is commonly 3,000 to 4,000 mg/day, or lower in liver conditions).'
  },
  {
    ingredient: 'NSAID (anti-inflammatory)',
    regex: /\b(?:ibuprofen|advil(?:\s+pm)?|motrin|naproxen|aleve|meloxicam|celecoxib|aspirin)\b/i,
    guidance: 'Taking multiple NSAIDs together can increase stomach, kidney, and blood-pressure risks. Confirm with a pharmacist or prescriber.'
  },
  {
    ingredient: 'Sedating antihistamine (diphenhydramine / doxylamine)',
    regex: /\b(?:diphenhydramine|benadryl|zzzquil|tylenol\s+pm|advil\s+pm|unisom)\b/i,
    guidance: 'Duplicate sedating antihistamines can increase drowsiness, confusion, and fall risk in older adults. Confirm with a pharmacist.'
  }
];

function scanMedOverlaps(text) {
  const lines = String(text || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  const flags = [];
  const lineConflicts = new Map();

  for (const rule of OVERLAP_RULES) {
    const matchedLines = lines.filter(line => rule.regex.test(line));
    if (matchedLines.length >= 2) {
      flags.push({
        ingredient: rule.ingredient,
        matches: matchedLines,
        guidance: rule.guidance,
        message: `Potential duplicate ${rule.ingredient} detected across ${matchedLines.length} entries (${matchedLines.join('; ')}). ${rule.guidance}`
      });
      for (const matched of matchedLines) {
        const list = lineConflicts.get(matched) || [];
        list.push(rule.ingredient);
        lineConflicts.set(matched, list);
      }
    }
  }
  return { lines, flags, lineConflicts };
}

function bucketMedications(lines) {
  const buckets = {
    Morning: [],
    Afternoon: [],
    Evening: [],
    Bedtime: [],
    'As-Needed': []
  };

  for (const line of lines) {
    const lower = line.toLowerCase();
    const isPrn = /\b(?:prn|as needed|as-needed)\b/.test(lower);
    const isBedtime = /\b(?:bedtime|night|sleep|qhs|hs|before bed|tylenol\s+pm|advil\s+pm|zzzquil|unisom)\b/.test(lower);
    const isEvery4to6 = /\b(?:every\s*[46]\s*(?:h|hr|hrs|hour|hours)|q4h|q6h|tid)\b/.test(lower);
    const isTwiceDaily = /\b(?:bid|twice daily|2x daily)\b/.test(lower);
    const isMorning = isEvery4to6 || isTwiceDaily || /\b(?:morning|breakfast|am|qday|once daily|daily)\b/.test(lower);
    const isAfternoon = isEvery4to6 || /\b(?:afternoon|noon|lunch|midday)\b/.test(lower);
    const isEvening = isEvery4to6 || isTwiceDaily || /\b(?:evening|dinner|supper)\b/.test(lower);

    let placed = false;
    if (isPrn) {
      buckets['As-Needed'].push(line);
      placed = true;
    }
    if (isBedtime) {
      buckets.Bedtime.push(line);
      placed = true;
    }
    if (isMorning && !isBedtime) {
      buckets.Morning.push(line);
      placed = true;
    }
    if (isAfternoon) {
      buckets.Afternoon.push(line);
      placed = true;
    }
    if (isEvening) {
      buckets.Evening.push(line);
      placed = true;
    }
    if (!placed) {
      buckets.Morning.push(line);
    }
  }

  return buckets;
}

function buildTier0FridgeSchedule(text) {
  const { lines, flags } = scanMedOverlaps(text);
  const buckets = bucketMedications(lines);

  const formatBucket = (name) => {
    const entries = buckets[name];
    return `${name}:\n${entries.length ? entries.map(e => `  [ ] ${e}`).join('\n') : '  None listed'}`;
  };

  const alertSection = flags.length
    ? ['Pharmacist verification alerts:', ...flags.map(f => `- ${f.message}`)].join('\n')
    : 'Pharmacist verification alerts:\n- No common Acetaminophen, NSAID, or sedating antihistamine duplicates flagged in quick scan. Still confirm timing and food requirements with your pharmacist.';

  return [
    'Caregiver daily medication schedule',
    '',
    formatBucket('Morning'),
    '',
    formatBucket('Afternoon'),
    '',
    formatBucket('Evening'),
    '',
    formatBucket('Bedtime'),
    '',
    formatBucket('As-Needed'),
    '',
    alertSection,
    '',
    'Caregiver safety checklist:',
    '- Confirm exact milligram strengths against current pill bottle labels before dosing.',
    '- Do not crush or split extended-release tablets without pharmacist approval.',
    '- Keep an updated copy on the refrigerator for family caregivers and emergency responders.'
  ].join('\n');
}

export const eldercareVaultModule = {
  meta: {
    id: 'eldercare-vault',
    title: 'ElderCare Med Vault',
    subtitle: 'Detect hidden duplicate active ingredients and organize a clear, large-font caregiver schedule.',
    backdrop: 'bill',
    isPro: true
  },
  render(root, ctx) {
    injectScopedStyles();

    root.innerHTML = `
      <section class="module-panel" id="eldercare-vault-panel">
        <header class="module-header">
          <h2>ElderCare medication and discharge organizer</h2>
          <p class="module-desc no-print">Instant free duplicate active-ingredient check for hidden Acetaminophen, NSAID, and sedating antihistamine overlaps. Unlock Pro for pill-bottle camera scanning and large-font fridge-ready schedules.</p>
        </header>

        <div class="med-inputs-grid no-print">
          <div class="field-group" style="margin-bottom:0;">
            <label for="med-list">Current medications (one per line)</label>
            <textarea id="med-list">Tylenol Extra Strength 500mg - every 6 hrs
Percocet 5/325mg (Acetaminophen) - PRN
Atorvastatin 20mg - bedtime</textarea>
          </div>

          <div class="field-group" style="margin-bottom:0;">
            <label for="med-file">Scan pill bottle photo (Pro vision)</label>
            <div class="dropzone" id="med-dropzone">
              <input type="file" id="med-file" accept="image/*" />
              <span class="dropzone-title">Drop pill bottle photo here, or click to select</span>
              <span class="dropzone-sub" id="med-file-status">Processed 100% locally on your device. Zero cloud uploads.</span>
            </div>
          </div>
        </div>

        <div class="action-bar no-print">
          <button type="button" class="btn" id="free-med-btn">Instant duplicate ingredient check</button>
          <button type="button" class="btn btn-pro" id="pro-med-btn">Build fridge schedule (Pro)</button>
        </div>

        <div class="med-alerts-stack" id="med-alerts" aria-live="polite"></div>
        <div class="timeline-grid" id="med-timeline" aria-label="Daily medication timeline"></div>
        <div class="prn-strip" id="med-prn-strip" aria-label="As-needed medications"></div>

        <div class="output-section med-schedule-print" id="med-out-wrap" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="med-meta-note">Checked locally in browser (Tier-0)</span>
            <button type="button" class="btn btn-secondary" id="print-med-btn">Print schedule</button>
          </div>
          <pre class="output" id="med-out"></pre>
        </div>

        <div class="print-footer">Prepared 100% offline with Consumer Health Bench (consumer-health-bench.pages.dev). Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Caregiver organization tool. Confirm all medication doses and active ingredients with a licensed pharmacist.</div>
      </section>
    `;

    const textarea = root.querySelector('#med-list');
    const fileInput = root.querySelector('#med-file');
    const dropzone = root.querySelector('#med-dropzone');
    const fileStatus = root.querySelector('#med-file-status');
    const alertsEl = root.querySelector('#med-alerts');
    const timelineEl = root.querySelector('#med-timeline');
    const prnStripEl = root.querySelector('#med-prn-strip');
    const outWrap = root.querySelector('#med-out-wrap');
    const out = root.querySelector('#med-out');
    const metaNote = root.querySelector('#med-meta-note');
    const printBtn = root.querySelector('#print-med-btn');

    let droppedFile = null;
    let proScheduleGenerated = false;

    const createMedCard = (entryText, lineConflicts) => {
      const card = document.createElement('div');
      const conflicts = lineConflicts.get(entryText) || [];
      card.className = conflicts.length
        ? 'timeline-med-card has-conflict'
        : 'timeline-med-card';

      const nameEl = document.createElement('span');
      nameEl.textContent = entryText;
      card.appendChild(nameEl);

      if (conflicts.length) {
        const flagEl = document.createElement('span');
        flagEl.className = 'timeline-med-flag';
        flagEl.textContent = `Overlap alert: ${conflicts.join(', ')}`;
        card.appendChild(flagEl);
      }
      return card;
    };

    const renderTimelineAndAlerts = ({ updatePrintable = true } = {}) => {
      const text = textarea.value;
      const { lines, flags, lineConflicts } = scanMedOverlaps(text);
      const buckets = bucketMedications(lines);

      // 1. Render conflict alert banners
      alertsEl.textContent = '';
      if (flags.length > 0) {
        for (const flag of flags) {
          const banner = document.createElement('div');
          banner.className = 'conflict-alert';
          banner.setAttribute('role', 'alert');

          const head = document.createElement('div');
          head.className = 'conflict-alert-head';
          head.textContent = `Potential duplicate ${flag.ingredient} across ${flag.matches.length} medications`;

          const list = document.createElement('ul');
          list.className = 'conflict-matches';
          for (const match of flag.matches) {
            const li = document.createElement('li');
            li.textContent = match;
            list.appendChild(li);
          }

          const guide = document.createElement('div');
          guide.className = 'conflict-guidance';
          guide.textContent = flag.guidance;

          banner.appendChild(head);
          banner.appendChild(list);
          banner.appendChild(guide);
          alertsEl.appendChild(banner);
        }
      } else {
        const clearBanner = document.createElement('div');
        clearBanner.className = 'conflict-clear';
        clearBanner.textContent =
          lines.length > 0
            ? 'No duplicate Acetaminophen, NSAID, or sedating antihistamine overlaps detected in quick scan. Still confirm timing with your pharmacist.'
            : 'Add medications above (one per line) to check for hidden duplicate active ingredients.';
        alertsEl.appendChild(clearBanner);
      }

      // 2. Render 4-slot Day Timeline (Morning, Afternoon, Evening, Bedtime)
      timelineEl.textContent = '';
      ['Morning', 'Afternoon', 'Evening', 'Bedtime'].forEach(slotName => {
        const col = document.createElement('div');
        col.className = 'timeline-col';

        const head = document.createElement('div');
        head.className = 'timeline-col-head';

        const title = document.createElement('span');
        title.className = 'timeline-slot-label';
        title.textContent = slotName;

        const entries = buckets[slotName];
        const count = document.createElement('span');
        count.className = 'timeline-count';
        count.textContent = String(entries.length);

        head.appendChild(title);
        head.appendChild(count);
        col.appendChild(head);

        if (entries.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'timeline-empty';
          empty.textContent = 'None listed';
          col.appendChild(empty);
        } else {
          entries.forEach(entryText => {
            col.appendChild(createMedCard(entryText, lineConflicts));
          });
        }

        timelineEl.appendChild(col);
      });

      // 3. Render As-Needed strip below
      prnStripEl.textContent = '';
      const prnEntries = buckets['As-Needed'];

      const prnHead = document.createElement('div');
      prnHead.className = 'timeline-col-head';

      const prnTitle = document.createElement('span');
      prnTitle.className = 'timeline-slot-label';
      prnTitle.textContent = 'As-needed (PRN)';

      const prnCount = document.createElement('span');
      prnCount.className = 'timeline-count';
      prnCount.textContent = String(prnEntries.length);

      prnHead.appendChild(prnTitle);
      prnHead.appendChild(prnCount);
      prnStripEl.appendChild(prnHead);

      if (prnEntries.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'timeline-empty';
        empty.textContent = 'No as-needed medications listed';
        prnStripEl.appendChild(empty);
      } else {
        const prnItems = document.createElement('div');
        prnItems.className = 'prn-items';
        prnEntries.forEach(entryText => {
          prnItems.appendChild(createMedCard(entryText, lineConflicts));
        });
        prnStripEl.appendChild(prnItems);
      }

      // 4. Update printable schedule output if in Tier-0 mode
      if (updatePrintable && !proScheduleGenerated) {
        outWrap.style.display = 'block';
        printBtn.style.display = 'inline-block';
        metaNote.textContent = `Checked ${lines.length} medication entries locally (Tier-0)`;
        out.textContent = buildTier0FridgeSchedule(text);
      }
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
      proScheduleGenerated = false;
      renderTimelineAndAlerts({ updatePrintable: true });
    });

    root.querySelector('#free-med-btn').onclick = () => {
      proScheduleGenerated = false;
      renderTimelineAndAlerts({ updatePrintable: false });
      const { lines, flags } = scanMedOverlaps(textarea.value);
      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = `Checked ${lines.length} medication entries locally (Tier-0)`;
      out.textContent = [
        'Instant medication overlap check',
        `Entries scanned: ${lines.length}`,
        flags.length
          ? flags.map(f => `- ${f.message}`).join('\n')
          : 'No duplicate Acetaminophen, NSAID, or sedating antihistamine overlaps detected in quick scan. Run Pro schedule builder for full active-ingredient organization.',
        '',
        buildTier0FridgeSchedule(textarea.value)
      ].join('\n');
    };

    root.querySelector('#pro-med-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) {
        ctx.licensing.openCheckout('pro');
        return;
      }

      const medText = textarea.value;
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
          out.textContent = 'Could not read the selected photo. Please choose a valid JPEG, PNG, or WebP image.';
          return;
        }
      }

      proScheduleGenerated = true;
      renderTimelineAndAlerts({ updatePrintable: false });
      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = 'Building fridge-ready medication schedule locally...';
      out.textContent = 'Building fridge-ready medication schedule locally with MedGemma 2 E4B...';

      const schedule = await ctx.inference.generate({
        systemPrompt:
          'Normalize brand and generic active ingredients, flag overlaps, and build a clear Morning, Afternoon, Evening, Bedtime, and As-Needed refrigerator schedule with pharmacist verification notes. Use sentence-case headings and zero em-dashes.',
        userPrompt: medText,
        images,
        tier0Fallback: () => buildTier0FridgeSchedule(medText)
      });
      if (!root.isConnected) return;

      if (schedule === 'LIMIT_REACHED') {
        metaNote.textContent = 'Daily free AI limit reached (showing offline Tier-0 schedule)';
        out.textContent = buildTier0FridgeSchedule(medText);
        ctx.licensing.openCheckout('pro');
        return;
      }

      out.textContent = schedule;
      metaNote.textContent = 'Fridge-ready schedule ready for large-font printing';
      await ctx.vault.save('meds', { meds: medText, schedule });
      if (!root.isConnected) return;
    };

    printBtn.onclick = () => window.print();

    renderTimelineAndAlerts({ updatePrintable: true });
  },
  onUnmount() {}
};
