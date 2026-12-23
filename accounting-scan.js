// Local administrative preview and provisional extraction on upload. No ledger writes.
// Only same-origin scanner assets are fetched. No document URLs or PDF scripts are run.
(() => {
  'use strict';
  const assets = '/accounting-vendor/';
  const blank = {date:'', amount:'', currency:'', description:''};
  const maxRows = 5000, maxPages = 60, maxOCRPages = 12;
  const clean = value => String(value ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\s]+/g, ' ').trim();
  const fold = value => clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const unique = values => [...new Set(values.filter(Boolean))];
  const months = ['jan','feb fev','mar','apr avr','may mai','jun juin','jul juil','aug aou','sep','oct','nov','dec'];
  const dateStart = /^(?:\d{4}[./-]\d{1,2}[./-]\d{1,2}|\d{1,2}[./-]\d{1,2}[./-]\d{4}|\d{1,2}[ -][a-z]{3,10}\.?[ -]\d{4}|[a-z]{3,10}\.? \d{1,2},? \d{4})(?=\b|T\d)/i;

  function dateValue(input) {
    const value = fold(input);
    const numeric = value.match(/^(\d{1,4})[-./](\d{1,2})[-./](\d{1,4})(?=\b|t\d)/);
    let year, month, day;
    if (numeric) {
      [, year, month, day] = numeric.map(Number);
      if (year < 100) {
        [day, year] = [year, day];
        if (month > 12) [day, month] = [month, day];
        else if (day <= 12 && day !== month) return ''; // No US vs international guess.
      }
    } else {
      const words = value.match(/^(?:(\d{1,2})[ -])?([a-z]{3,10})\.?[ -](?:(\d{1,2}),? )?(\d{4})\b/);
      if (!words || !!words[1] === !!words[3]) return '';
      day = Number(words[1] || words[3]);
      month = months.findIndex(prefixes => prefixes.split(' ').some(p => words[2].startsWith(p))) + 1;
      year = Number(words[4]);
    }
    if (year < 1900 || year > 2199 || month < 1 || month > 12 || day < 1 ||
        day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return '';
    return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
  }

  const aliases = {'HK$':'HKD','US$':'USD','€':'EUR','£':'GBP','RMB':'CNY','S$':'SGD','A$':'AUD','C$':'CAD'};
  const currencies = new Set(Intl.supportedValuesOf('currency'));
  // Do not infer a currency from a bare dollar sign, the company location or the file name.
  function moneyParts(value) {
    const codes = [];
    const number = clean(value).toUpperCase().replace(/(?:HK|US|S|A|C)\$|€|£|(?<![A-Z])[A-Z]{3}(?![A-Z])/g, c => {
      const code = aliases[c] || c;
      if (!currencies.has(code)) return c;
      codes.push(code);
      return '';
    }).trim();
    return {number, codes:unique(codes)};
  }

  function money(value) {
    const {number, codes} = moneyParts(value);
    if (codes.length > 1) return null;
    let raw = number.replace(/\$/g,'').replace(/[−–]/g,'-').trim();
    if (/^\(.*\)$/.test(raw)) raw = '-' + raw.slice(1,-1);
    const negative = /^-|-$|\s?DR$/.test(raw), positive = /^\+|\s?CR$/.test(raw);
    if (negative && positive) return null;
    raw = raw.replace(/^[-+]/,'').replace(/(?:DR|CR|-)$/,'').trim();
    const match = raw.match(/^(\d{1,3}(?:[, ]\d{3})+|\d+)(?:\.(\d{1,2}))?$/) ||
      raw.match(/^(\d{1,3}(?:[. ]\d{3})+|\d+),(\d{1,2})$/);
    if (!match) return null;
    const units = match[1].replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    if (units.length > 12) return null;
    return {amount:units + '.' + (match[2] || '').padEnd(2,'0'), currency:codes[0] || '',
      sign:negative ? -1 : positive ? 1 : 0};
  }

  function documentCurrency(lines) {
    const codes = [];
    for (const line of lines) {
      const label = fold(line).match(/^(?:(?:account |invoice |statement )?currency|devise(?: du compte)?|monnaie)\s*[:=-]?\s*(.{1,10})$/);
      if (label) codes.push(...moneyParts(label[1]).codes);
    }
    return unique(codes).length === 1 ? codes[0] : '';
  }

  function invoice(text) {
    const lines = text.split(/\r?\n/).map(clean).filter(Boolean);
    const result = {...blank, reference:'', ambiguous:false};
    if (/\b(?:bank statement|account statement|statement of account|opening balance|closing balance|releve de compte|solde initial|solde final|credit note|avoir|pro forma|proforma|quotation|devis)\b/.test(fold(text))) {
      return {...result, ambiguous:true};
    }
    const dates = [], amounts = [], references = [];
    for (let i = 0; i < lines.length; i++) {
      const row = lines[i], s = fold(row);
      const label = row.match(/^(?:supplier|vendor|merchant|seller|issued by|fournisseur|vendeur|bill to|client|customer)\s*:\s*(.+)$/i);
      if (label && !result.description) result.description = clean(label[1]).slice(0,200);
      const ref = row.match(/^(?:invoice|facture|receipt)\s*(?:(?:number|num[eé]ro|no\.?|n[°º]|#|ref(?:erence)?)\s*[:#-]?|:)\s*([a-z0-9][a-z0-9_./-]{0,79})\b/i);
      if (ref) references.push(ref[1]);
      const date = s.match(/(?:^date(?=[: -]*(?:[0-9]|[a-z]{3,10}\.? [0-9]|$))|\b(?:invoice date|issue date|receipt date|date issued|date de (?:la )?facture|date d['’]emission|issued on|facture du))\b[ :-]*(.*)$/);
      if (date) dates.push(dateValue(date[1] || lines[i+1]));
      else if (dateStart.test(s)) dates.push(dateValue(s));
      const total = s.match(/^(?:(?:grand |invoice |montant |net )?total(?: amount| due| t\.?t\.?c\.?| incl\.? (?:tax|vat)| a payer)?|montant ttc|amount due|total payable|net a payer|total a regler)\b[ :=]*(.*)$/);
      if (!total) continue;
      let value = total[1];
      if (!value || !/\d/.test(value)) value += ' ' + clean(lines[i+1]);
      const parsed = money(value);
      if (parsed && parsed.amount !== '0.00') amounts.push(parsed);
      else if (!parsed && /^(?:total ttc|invoice total|grand total|amount due|net a payer|montant ttc)\b/.test(s)) result.ambiguous = true;
    }
    const codes = unique([...amounts.map(v => v.currency), documentCurrency(lines)]);
    result.date = dates[0] || '';
    result.reference = references[0] || '';
    result.ambiguous ||= dates.includes('') || unique(dates).length > 1 || unique(references).length > 1;
    if (amounts.length && codes.length <= 1 && amounts.every(v => v.sign >= 0 && v.amount === amounts[0].amount)) {
      result.amount = amounts[0].amount;
      result.currency = codes[0] || '';
    }
    return result;
  }

  function suggest(text) {
    const {date,amount,currency,description} = invoice(text);
    return {date,amount,currency,description};
  }

  // Only unambiguous commercial receipts are candidates for income. Other inflows
  // require review. Apply the internal-transfer rule to both sides of an account.
  const internal = /\b(?:internal transfer|internal payment|transfer to self|transfer to savings|transfer from savings|transfer between (?:own |my )?accounts|own (?:account|transfer)|to my account|from my account|inter[ -]?(?:account|company)|transfer (?:to|from) own|virement (?:de tresorerie|interne|entre comptes)|transfert interne|vir interne|solde (?:initial|final|precedent|anterieur|debut|de fin)|(?:opening|closing|previous|starting|ending|brought forward|carried forward) balance|balance (?:brought forward|carried forward|b\/f|c\/f)|loans?|borrowing|emprunt|pret|apport|capital (?:injection|contribution)|shareholder (?:funds|deposit)|owner (?:funds|deposit)|currency (?:exchange|conversion)|fx (?:exchange|transfer|conversion)|conversion de devises?)\b/;
  const questionable = /\b(?:refund|reversal|remboursement|chargeback|annulation|reversed|returned|cash withdrawal|credit card payment|retrait (?:d['’])?especes|cash deposit|cash advance|return of|dividend|dividende|top[ -]?up|dispute|repayment|interest|interets|credit note|avoir)\b/;
  const revenue = /\b(?:customers?|clients?|sales?|ventes?|factures?|invoices?|inv[- #]?\d+|stripe|paypal|shopify|square|pos settlement|card settlement|merchant settlement|paiement cb|encaissement client|revenue|chiffre d['’]affaires)\b/;

  function resultSet() {
    return {rows:[],unresolved:0,excluded:0,incomplete:false};
  }

  function direction(value) {
    const normalized = fold(value);
    if (/^(?:debit|dr|db|d|expense|out(?:going)?|withdrawal|money out|sortie|paid out|payment sent)$/.test(normalized)) return -1;
    if (/^(?:credit|cr|c|income|in(?:coming)?|deposit|money in|entree|paid in|payment received)$/.test(normalized)) return 1;
    return 0;
  }

  function append(out, row, kind, month) {
    const bank = kind === 'bank';
    const description = clean(row.description).slice(0,200);
    const label = fold([row.description,row.type,row.reference].join(' '));
    const status = fold(row.status);
    if ((bank && internal.test(label)) || /^(?:failed|cancelled|canceled|declined|rejected|echoue|annule|refuse)$/.test(status)) {
      out.excluded++; return;
    }
    const date = dateValue(row.date);
    if (((bank || clean(row.date)) && !date.startsWith(month + '-')) || row.ambiguous ||
        (bank && questionable.test(label)) || /^(?:pending|processing|reversed|refunded|en attente|en cours)$/.test(status)) {
      out.unresolved++; return;
    }
    let sign = direction(row.direction || row.type);
    let value = money(row.amount);
    if (bank && (row.debit != null || row.credit != null)) {
      const fields = [row.debit, row.credit].map(clean).map(x => !x || /^[-—–]$/.test(x) ? {amount:'0.00'} : money(x));
      if (fields.some(v => !v) || fields.filter(v => v.amount !== '0.00').length !== 1) { out.unresolved++; return; }
      const side = fields[0].amount === '0.00' ? 1 : -1;
      if (sign && sign !== side) { out.unresolved++; return; }
      sign = side;
      value = fields[side === -1 ? 0 : 1];
    }
    const codes = unique([value?.currency, ...moneyParts(row.currency).codes]);
    if (!value || value.amount === '0.00' || codes.length !== 1 || (value.sign && sign && value.sign !== sign) ||
        (!bank && value.sign < 0) || (bank && !description)) {
      out.unresolved++; return;
    }
    const debit = (sign || value.sign) < 0;
    if (bank && !debit && !revenue.test(label)) { out.unresolved++; return; }
    if (out.rows.length >= maxRows) { out.incomplete = true; out.unresolved++; return; }
    const entry = {date, amount:value.amount, currency:codes[0], description:description || clean(row.reference).slice(0,80) || clean(row.filename).slice(0,200),
      kind: bank ? (debit ? 'expense' : 'income') : kind === 'sale' ? 'income' : 'purchase'};
    const reference = clean(row.reference).slice(0,80);
    if (reference) entry.reference = reference;
    out.rows.push(entry);
  }

  // CSV dialect detection accepts comma, semicolon and TSV. Quoted fields can
  // span lines. A malformed record must not shift subsequent amount columns.
  const columns = {
    date:/^(?:date|transaction date|value date|posting date|date valeur|date de valeur|date de transaction|date operation|date d operation|date comptable|date de operation|date de facture|invoice date|booking date|created at|date time|completed date|transaction time|fecha|fecha de operacion)$/,
    description:/^(?:description|transaction description|details|transaction details|narrative|particulars|payee|merchant|recipient|counterparty|name|vendor|supplier|customer|client|fournisseur|libelle(?: de l operation| operation| de l ecriture)?|motif|intitule|beneficiaire|concepto|descripcion)$/,
    amount:/^(?:amount|transaction amount|signed amount|amount signed|net amount|net|montant|montant signe|montant de l operation|total|invoice total|grand total|total amount|montant ttc|total ttc|amount due|importe)$/,
    debit:/^(?:debit|debits|debit amount|money out|withdrawals?|paid out|outflow|sorties?|montant debit|depense|retrait|cargo)$/,
    credit:/^(?:credit|credits|credit amount|money in|deposits?|paid in|inflow|entrees?|montant credit|versement|abono)$/,
    currency:/^(?:currency|currency code|transaction currency|account currency|ccy|devise|monnaie|moneda)$/,
    reference:/^(?:ref|reference|transaction id|bank reference|reference bancaire|id|invoice|invoice (?:id|no|number)|facture|numero de facture|n facture|no facture)$/,
    direction:/^(?:direction|sens|dr cr|cr dr|debit credit|credit debit|d c|c d)$/,
    type:/^(?:type|transaction type|operation|type d operation|category|categorie)$/,
    status:/^(?:status|state|statut|etat)$/,
    balance:/^(?:balance|running balance|solde|balance after transaction)$/
  };

  function columnNames(headers) {
    return headers.map(header => {
      const label = fold(header).replace(/[^\p{L}\d]+/gu,' ').trim();
      const match = Object.keys(columns).find(k => columns[k].test(label));
      if (match) return match;
      const noCode = fold(moneyParts(header).number).replace(/[^a-z0-9]+/g,' ').trim();
      return ['debit','credit','amount','balance'].find(k => columns[k].test(noCode)) || '';
    });
  }

  function hasAmounts(keys) {
    return ['amount','credit','debit'].some(k=>keys.includes(k));
  }

  function tableRow(headers, keys, cells, fallback) {
    const row = {};
    for (let i=0; i<keys.length; i++) {
      const key = keys[i];
      const prefer = (key === 'description' && /description|libelle|details/.test(fold(headers[i]))) ||
        (key === 'date' && /^(date|transaction date|booking date|date operation|date d.operation)$/.test(fold(headers[i])));
      if (key && (!row[key] || prefer)) row[key] = cells[i];
    }
    const codes = unique(headers.flatMap((header,i) => ['debit','credit','amount'].includes(keys[i]) ? moneyParts(header).codes : []));
    if (!row.currency) row.currency = codes.length ? codes.join(' ') : fallback;
    else if (codes.length && !moneyParts(row.currency).codes.every(c => codes.includes(c))) row.ambiguous = true;
    return row;
  }

  function* records(text, sep) {
    let quoted = false, field = '', cells = [];
    for (let i=0; i<=text.length; i++) {
      const c = text[i];
      if (quoted && c === '"' && text[i+1] === '"') { field += '"'; i++; }
      else if (c === '"' && (quoted || !field.trim())) quoted = !quoted;
      else if (!c || !quoted && (c === sep || c === '\n' || c === '\r')) {
        cells.push(clean(field));
        field = '';
        if (c !== sep) {
          if (quoted) throw Error('unclosed_csv_quote');
          if (cells.some(Boolean)) yield cells;
          cells = [];
        }
      } else field += c;
      if (field.length > 32768 || cells.length > 256) throw Error('csv_record_size');
    }
  }

  function extractCSV(text, kind, month, filename) {
    const out = resultSet();
    const lines = text.replace(/^\uFEFF/,'').split(/\r?\n/,30);
    const fallback = documentCurrency(lines.map(s => s.replace(/[;,\t]/g,' ')));
    let selected;
    for (const sep of [';',',','\t']) {
      try {
        let i = 0;
        for (const headers of records(text, sep)) {
          if (++i > 30) break;
          const keys = columnNames(headers);
          if (!hasAmounts(keys) || (kind === 'bank' && !keys.includes('date'))) continue;
          const score = keys.filter(Boolean).length;
          if (score >= 2 && score > (selected?.score || 0)) selected = {sep, headers, keys, score, i};
          break;
        }
      } catch { /* A different delimiter may be the right one. */ }
    }
    if (!selected) return {...out, unresolved:1, incomplete:true};
    const {keys, headers, sep} = selected;
    if (['amount','debit','credit'].some(k=>keys.filter(i=>i===k).length>1)) return {...out, unresolved:1, incomplete:true};
    try {
      let i = 0;
      for (const cells of records(text,sep)) {
        if (++i <= selected.i || cells.every((c,j) => c === headers[j])) continue;
        if (i > maxRows + selected.i) { out.incomplete = true; out.unresolved++; break; }
        if (cells.length !== headers.length) { out.unresolved++; continue; }
        const row = tableRow(headers,keys,cells,fallback);
        if (!row.description && row.type && !direction(row.type)) row.description = row.type;
        append(out,{...row, filename},kind,month);
      }
    } catch { out.incomplete = true; out.unresolved++; }
    if (!out.rows.length && !out.unresolved && !out.excluded) out.unresolved++;
    return out;
  }

  // Digital PDFs often contain one independently positioned text run per cell.
  // Keep horizontal positions to distinguish blank credit and debit cells and
  // to avoid confusing a running balance with the amount transferred.
  function pdfLines(items) {
    const lines = [];
    const runs = items.filter(i=>i.str?.trim()).map(i=>({
      x:i.transform[4], y:i.transform[5], end:i.transform[4]+i.width, h:i.height, text:i.str.trim()
    })).sort((a,b)=>b.y-a.y);
    for (const run of runs) {
      let row = lines.at(-1);
      if (!row || Math.abs(run.y-row.y) > Math.max(1.5, run.h * 0.28)) {
        row = {y:run.y, parts:[]}; lines.push(row);
      }
      row.parts.push(run);
    }
    return lines.map(row=>{
      const cells = [];
      for (const run of row.parts.sort((a,b)=>a.x-b.x)) {
        const previous = cells.at(-1);
        const gap = run.x - (previous?.end || 0);
        if (!previous || gap > Math.max(4, run.h * 0.85)) cells.push(run);
        else {
          previous.text += (gap > run.h * 0.12 ? ' ' : '') + run.text;
          previous.end = run.end;
        }
      }
      return {cells,text:clean(cells.map(c=>c.text).join(' '))};
    });
  }

  function positionedRow(layout,cells,fallback) {
    const fields = layout.cells.map(()=>null);
    for (const c of cells) {
      const distances = layout.cells.map(h=>Math.min(Math.abs(h.x-c.x), Math.abs(h.end-c.end)));
      const index = distances.indexOf(Math.min(...distances));
      if (fields[index] !== null && layout.keys[index] !== 'description') return null;
      fields[index] = clean((fields[index] || '') + ' ' + c.text);
    }
    const row = tableRow(layout.headers,layout.keys,fields.map(v=>v||''),fallback);
    if (!row.date || !row.description || !(row.debit || row.credit || row.amount)) return null;
    return row;
  }

  const trailingAmount = /(?:^|\s)((?:[A-Z]{3}\s*)?[-−+(]?\s*(?:[A-Z]{1,2}\$|[$€£]|[A-Z]{3}\s+)?\d+(?:[,.]\d+)*(?:\s?(?:[A-Z]{3}|DR|CR|€|£))?[)-]?)$/;
  function linearRow(line, header, fallback) {
    const date = fold(line).match(dateStart)?.[0];
    if (!date) return null;
    let body = line.slice(date.length).trim();
    // When the header identifies a trailing balance, always discard it.
    if (/\b(?:balance|solde)\b/.test(header)) {
      const balance = body.match(trailingAmount);
      if (!balance) return null;
      body = body.slice(0,balance.index).trim();
    }
    let match = body.match(trailingAmount);
    // A three-letter merchant name immediately before a number is not an ISO code.
    if (match && /^[A-Z]{3}\s/.test(match[1]) && !money(match[1])) {
      const tail = match[1].slice(3).trim();
      if (money(tail)) match = {1:tail, index:body.length - tail.length};
    }
    if (!match) return null;
    const amount = match[1].trim(), parsed = money(amount);
    if (!parsed) return null;
    const description = body.slice(0,match.index).trim();
    // If another amount is left, the final number may be a balance.
    if (/[.,]\d{2}(?:\s[A-Z]{3})?$/.test(description)) return null;
    const debit = /\b(?:debit|withdrawals?|money out)\b/.test(header);
    const credit = /\b(?:credit|deposits?|money in)\b/.test(header);
    if (debit && credit && !parsed.sign) return null; // missing column geometry
    if (!parsed.sign && !debit && !credit && !/\b(?:amount|montant)\b/.test(header)) return null;
    return {date,description,amount,currency:fallback,direction:debit !== credit ? (debit ? 'dr' : 'cr') : ''};
  }

  function extractBank(pages, month) {
    const out = resultSet();
    let layout, header = '', fallback = '';
    for (const page of pages) {
      const lines = page.lines || page.text.split(/\r?\n/).map(text=>({text:clean(text)}));
      fallback = documentCurrency(lines.map(r=>r.text)) || fallback;
      let found = false;
      for (const {text, cells} of lines) {
        const line = fold(text);
        if (/\bdate\b/.test(line) && /\b(?:amount|montant|debit|credit|withdrawals?|deposits?|money in|money out)\b/.test(line)) {
          header = line;
          const codes = moneyParts(text).codes;
          if (codes.length) fallback = codes.length === 1 ? codes[0] : '';
          const headers = cells?.map(c=>c.text) || [], keys = columnNames(headers);
          layout = keys.includes('date') && hasAmounts(keys) ? {cells,headers,keys} : null;
          continue;
        }
        if (!dateStart.test(line)) {
          if (internal.test(line)) { out.excluded++; continue; }
          // Some banks suppress a repeated date. Leave those amounts for review.
          if (/^\d{1,4}[./-]\d{1,2}[./-]\d/.test(line) ||
              (header && /[.,]\d{2}\b/.test(line) && !/^total/.test(line))) out.unresolved++;
          continue;
        }
        found = true;
        if (internal.test(line)) { out.excluded++; continue; }
        const row = (layout && cells && positionedRow(layout,cells,fallback)) || linearRow(text,header,fallback);
        if (row) append(out,row,'bank',month);
        else out.unresolved++;
      }
      if (!found && !out.unresolved) { out.unresolved++; out.incomplete = true; }
    }
    return out;
  }

  function makeCanvas(width, height, scale) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(width * scale));
    canvas.height = Math.max(1, Math.ceil(height * scale));
    return canvas;
  }

  async function ocr(canvas, progress) {
    const {default: Tesseract} = await import('/accounting-vendor/tesseract.esm.min.js');
    let timer, worker;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('scan_timeout')), 90000);
    });
    try {
      const init = Tesseract.createWorker('eng', Tesseract.OEM.LSTM_ONLY, {
        workerPath: assets + 'worker.min.js', workerBlobURL: false,
        corePath: assets + 'tesseract-core-lstm.js', langPath: assets,
        cacheMethod: 'none', errorHandler: () => {},
        logger: evt => {
          if (evt.status === 'recognizing text') progress(0.35 + 0.64 * evt.progress);
        }
      });
      worker = await Promise.race([init, timeout]);
      progress(0.35);
      const result = await Promise.race([worker.recognize(canvas, {}, {text:true,tsv:true}), timeout]);
      // Word boxes retain empty debit/credit cells, which plain OCR text loses.
      const items = [];
      for (const line of (result.data.tsv || '').split('\n')) {
        const fields = line.split('\t');
        if (fields[0] !== '5' || !fields[11]) continue;
        const [x,y,width,height] = fields.slice(6,10).map(Number);
        items.push({str:fields[11],width,height,transform:[0,0,0,0,x,-y-height/2]});
      }
      return {text:result.data.text, lines:items.length ? pdfLines(items) : null};
    } finally {
      clearTimeout(timer);
      await worker?.terminate();
    }
  }

  async function pdfPages(file, progress, preview) {
    const pdfjs = await import('/accounting-vendor/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = assets + 'pdf.worker.min.mjs';
    const task = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()), isEvalSupported:false, enableXfa:false,
      disableAutoFetch:true, disableStream:true, useSystemFonts:false, disableFontFace:true,
      iccUrl:assets+'iccs/', maxImageSize:32000000, cMapUrl:assets+'cmaps/', cMapPacked:true,
      standardFontDataUrl:assets+'standard_fonts/', wasmUrl:assets+'wasm/'
    });
    try {
      const pdf = await task.promise;
      const limit = Math.min(pdf.numPages, preview ? 1 : maxPages);
      const pages = [];
      let scanned = 0, length = 0;
      for (let i=0; i<limit; i++) {
        const page = await pdf.getPage(i+1);
        try {
          const {items} = await page.getTextContent();
          const lines = pdfLines(items);
          let text = lines.map(line => line.text).join('\n');
          if (text.replace(/\s/g,'').length >= 15) {
            pages.push({source:'pdf',text,lines});
          } else {
            if (++scanned > maxOCRPages) break;
            const {width,height} = page.getViewport({scale:1});
            const scale = Math.min(3,2500/Math.max(width,height));
            const canvas = makeCanvas(width,height,scale);
            await page.render({canvas,viewport:page.getViewport({scale})}).promise;
            const raster = await ocr(canvas,p=>progress((i+p)/limit));
            text = raster.text;
            pages.push({source:'ocr',...raster});
          }
          progress((i+1)/limit);
          length += text.length;
          if (length > 2000000) break;
        } finally { page.cleanup(); }
      }
      return {pages, count:pdf.numPages};
    } finally { await task.destroy(); }
  }

  async function extract(file,fileName,progress,preview) {
    if (!(file instanceof Blob) || !file.size || file.size > 15 * 1024 * 1024) throw new Error('invalid_file');
    progress(0);
    if (/\.csv$/i.test(fileName) || file.type === 'text/csv') {
      const data = await (preview ? file.slice(0,32768) : file).arrayBuffer();
      let text = new TextDecoder().decode(data);
      if (text.includes('\uFFFD')) text = new TextDecoder('windows-1252').decode(data);
      return {pages:[{source:'csv',text}], count:1};
    }
    if (/\.pdf$/i.test(fileName) || file.type === 'application/pdf') return pdfPages(file,progress,preview);
    if (!/\.(?:jpe?g|png)$/i.test(fileName) && !/^image\/(jpeg|png)$/.test(file.type)) throw new Error('unsupported_file');
    const bitmap = await createImageBitmap(file);
    const {width,height} = bitmap;
    const canvas = makeCanvas(width,height,Math.min(1,2500/Math.max(width,height)));
    try {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    } finally { bitmap.close(); }
    progress(0.2);
    return {pages:[{source:'image',...await ocr(canvas,progress)}],count:1};
  }

  async function read(file,fileName='',progress=()=>{}) {
    const {pages,count} = await extract(file,fileName,progress,true);
    const {source} = pages[0], text = pages[0].text.slice(0,16384).trim();
    progress(1);
    return {source,text,pages:count,...(source==='csv' ? blank : suggest(text))};
  }

  function extractRows(pages, kind, month, filename) {
    if (pages[0].source === 'csv') return extractCSV(pages[0].text, kind, month, filename);
    if (kind === 'bank') return extractBank(pages, month);
    const out = resultSet();
    // Do not add subtotals per page. An invoice can span multiple pages.
    const row = invoice(pages.map(p=>p.text).join('\n'));
    append(out, {...row,filename}, kind, month);
    return out;
  }

  async function readEntries(file, fileName, kind, month, progress=()=>{}) {
    if (!['bank','purchase','sale'].includes(kind) || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('invalid_period');
    const {pages,count} = await extract(file,fileName,progress,false);
    const result = extractRows(pages,kind,month,fileName);
    if (pages.length < count) {
      if (kind !== 'bank') result.rows = [];
      result.incomplete = true; result.unresolved++;
    }
    progress(1);
    return result;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = {suggest, read, readEntries, extractRows};
  else window.LuminosScan = {read, readEntries};
})();

