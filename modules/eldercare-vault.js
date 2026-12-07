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
  for (const rule of OVERLAP_RULES) {
    const matchedLines = lines.filter(line => rule.regex.test(line));
    if (matchedLines.length >= 2) {
      flags.push({
        ingredient: rule.ingredient,
        matches: matchedLines,
        message: `Potential duplicate ${rule.ingredient} detected across ${matchedLines.length} entries (${matchedLines.join('; ')}). ${rule.guidance}`
      });
    }
  }
  return { lines, flags };
}

function buildTier0FridgeSchedule(text) {
  const { lines, flags } = scanMedOverlaps(text);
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
  meta: { id: 'eldercare-vault', title: 'ElderCare Med Vault', isPro: true },
  render(root, ctx) {
    root.innerHTML = `
      <section class="module-panel">
        <header class="module-header">
          <h2>ElderCare medication and discharge organizer</h2>
          <p class="module-desc no-print">Instant free duplicate active-ingredient check for hidden Acetaminophen, NSAID, and sedating antihistamine overlaps. Unlock Pro for pill-bottle camera scanning and large-font fridge-ready schedules.</p>
        </header>
        <div class="field-group">
          <label for="med-file">Scan pill bottle (Pro vision)</label>
          <input type="file" id="med-file" accept="image/*" />
        </div>
        <div class="field-group">
          <label for="med-list">Current medications (one per line)</label>
          <textarea id="med-list">Tylenol Extra Strength 500mg - every 6 hrs
Percocet 5/325mg (Acetaminophen) - PRN
Atorvastatin 20mg - bedtime</textarea>
        </div>
        <div class="action-bar no-print">
          <button type="button" class="btn" id="free-med-btn">Instant duplicate ingredient check</button>
          <button type="button" class="btn btn-pro" id="pro-med-btn">Build fridge schedule (Pro)</button>
        </div>
        <div class="output-section med-schedule-print" id="med-out-wrap" style="display:none;">
          <div class="output-toolbar no-print">
            <span class="meta-note" id="med-meta-note">Checked locally in browser (Tier-0)</span>
            <button type="button" class="btn btn-secondary" id="print-med-btn">Print schedule</button>
          </div>
          <pre class="output" id="med-out"></pre>
        </div>
        <div class="print-footer">Prepared 100% offline with Consumer Health Bench. Zero cloud storage and zero data sharing.</div>
        <div class="disclaimer no-print">Caregiver organization tool. Confirm all medication doses and active ingredients with a licensed pharmacist.</div>
      </section>
    `;

    const outWrap = root.querySelector('#med-out-wrap');
    const out = root.querySelector('#med-out');
    const metaNote = root.querySelector('#med-meta-note');
    const printBtn = root.querySelector('#print-med-btn');

    root.querySelector('#free-med-btn').onclick = () => {
      const { lines, flags } = scanMedOverlaps(root.querySelector('#med-list').value);
      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = `Checked ${lines.length} medication entries locally (Tier-0)`;
      out.textContent = [
        'Instant medication overlap check',
        `Entries scanned: ${lines.length}`,
        flags.length
          ? flags.map(f => `- ${f.message}`).join('\n')
          : 'No duplicate Acetaminophen, NSAID, or sedating antihistamine overlaps detected in quick scan. Run Pro schedule builder for full active-ingredient organization.'
      ].join('\n');
    };

    root.querySelector('#pro-med-btn').onclick = async () => {
      if (!ctx.licensing.isPro()) {
        ctx.licensing.openCheckout('pro');
        return;
      }

      const medText = root.querySelector('#med-list').value;
      const fileInput = root.querySelector('#med-file');
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      let images = [];
      if (file) {
        try {
          images = [await ctx.preprocessImage(file)];
        } catch {
          outWrap.style.display = 'block';
          metaNote.textContent = 'Image read error';
          out.textContent = 'Could not read the selected photo. Please choose a valid JPEG, PNG, or WebP image.';
          return;
        }
      }

      outWrap.style.display = 'block';
      printBtn.style.display = 'inline-block';
      metaNote.textContent = 'Building fridge-ready medication schedule locally...';
      out.textContent = 'Building fridge-ready medication schedule locally with MedGemma 2 E4B...';

      const schedule = await ctx.inference.generate({
        systemPrompt:
          'Normalize brand and generic active ingredients, flag overlaps, and build a clear Morning, Afternoon, Evening, Bedtime, and As-Needed refrigerator schedule with pharmacist verification notes.',
        userPrompt: medText,
        images,
        tier0Fallback: () => buildTier0FridgeSchedule(medText)
      });

      if (schedule === 'LIMIT_REACHED') {
        metaNote.textContent = 'Daily free AI limit reached (showing offline Tier-0 schedule)';
        out.textContent = buildTier0FridgeSchedule(medText);
        ctx.licensing.openCheckout('pro');
        return;
      }

      out.textContent = schedule;
      metaNote.textContent = 'Fridge-ready schedule ready for large-font printing';
      await ctx.vault.save('meds', { meds: medText, schedule });
    };

    printBtn.onclick = () => window.print();
  }
};
