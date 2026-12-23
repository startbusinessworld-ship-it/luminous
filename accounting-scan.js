// Local first-page preview. These are hints for a reviewer, never ledger entries.
// Only the scanner's static resources are fetched. No PDF viewer, links or scripts.
(() => {
  'use strict';
  const assets = '/accounting-vendor/';
  const blank = {date: '', amount: '', currency: '', description: ''};
  const months = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');

  function dateValue(value) {
    const numeric = value.match(/^(\d{1,4})[-./](\d{1,2})[-./](\d{1,4})\b/);
    let year, month, day;
    if (numeric) {
      [, year, month, day] = numeric.map(Number);
      // Never guess US vs. international ordering for e.g. 02/03/2026.
      if (year < 100) {
        [day, year] = [year, day];
        if (month > 12) [day, month] = [month, day];
        else if (day <= 12 && day !== month) return '';
      }
    } else {
      const words = value.match(/^(?:(\d{1,2})\s+)?([a-z]{3,9})\.?\s+(?:(\d{1,2}),?\s+)?(\d{4})\b/i);
      if (!words || !!words[1] === !!words[3]) return '';
      day = Number(words[1] || words[3]);
      month = months.indexOf(words[2].slice(0, 3).toLowerCase()) + 1;
      year = Number(words[4]);
    }
    if (year < 1900 || year > 2199 || month < 1 || month > 12 || day < 1 ||
        day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return '';
    return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
  }

  function totalValue(line) {
    const aliases = {'HK$':'HKD','US$':'USD','€':'EUR','£':'GBP','RMB':'CNY'};
    const codes = [];
    const number = line.toUpperCase().replace(/HK\$|US\$|€|£|(?<![A-Z])(?:HKD|USD|EUR|GBP|CNY|RMB|SGD|JPY|AUD|CAD|CHF|AED|MAD)(?![A-Z])/g, c => {
      codes.push(aliases[c] || c);
      return '';
    }).replace(/^\s*\$\s*/, '').trim();
    if (new Set(codes).size > 1) return null;
    const match = number.match(/^([0-9]{1,3}(?:[, ]\d{3})+|\d+)(?:\.(\d{1,2}))?$/) ||
      number.match(/^([0-9]{1,3}(?:[. ]\d{3})+|\d+),(\d{1,2})$/);
    if (!match) return null;
    const units = match[1].replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    const amount = units + '.' + (match[2] || '').padEnd(2, '0');
    if (units.length > 12 || amount === '0.00') return null;
    return {amount, currency: codes[0] || ''};
  }

  function suggest(text) {
    const fields = {...blank};
    if (/\b(?:bank statement|account statement|statement of account|opening balance|closing balance)\b/i.test(text)) return fields;
    const totals = [];
    for (const row of text.split(/\r?\n/)) {
      const line = row.trim().replace(/\s+/g, ' ');
      const label = line.match(/^(?:supplier|vendor|merchant|seller|issued by|fournisseur)\s*:\s*(.+)$/i);
      const date = line.match(/^(?:(?:invoice|issue|receipt) date|date(?: issued| de facture)?)\b[ :]*(.+)$/i);
      const total = line.match(/^(?:(?:grand |invoice )?total(?: amount| due| ttc)?|amount due|net à payer)\b\s*:?\s*(.+)$/i);
      if (label && !fields.description) fields.description = label[1].slice(0, 100);
      if (date && !fields.date) fields.date = dateValue(date[1]);
      if (total) {
        const value = totalValue(total[1]);
        if (value) totals.push(value);
      }
    }
    // Partial payments or foreign-currency equivalents often give two different totals.
    if (totals.length && totals.every(t => t.amount === totals[0].amount && t.currency === totals[0].currency)) {
      Object.assign(fields, totals[0]);
    }
    return fields;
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
      const result = await Promise.race([worker.recognize(canvas), timeout]);
      return result.data.text;
    } finally {
      clearTimeout(timer);
      await worker?.terminate();
    }
  }

  async function firstPage(file, progress) {
    const pdfjs = await import('/accounting-vendor/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = assets + 'pdf.worker.min.mjs';
    const task = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, enableXfa: false,
      disableAutoFetch: true, disableStream: true, useSystemFonts: false, disableFontFace: true,
      iccUrl: assets + 'iccs/',
      maxImageSize: 32000000, cMapUrl: assets + 'cmaps/', cMapPacked: true,
      standardFontDataUrl: assets + 'standard_fonts/', wasmUrl: assets + 'wasm/'
    });
    try {
      const pdf = await task.promise;
      const page = await pdf.getPage(1);
      const {items} = await page.getTextContent();
      const text = items.map(i => (i.str || '') + (i.hasEOL ? '\n' : ' ')).join('');
      if (text.replace(/\s/g, '').length >= 15) return {source: 'pdf', pages: pdf.numPages, text};
      const {width, height} = page.getViewport({scale: 1});
      const scale = Math.min(3, 2500 / Math.max(width, height));
      const canvas = makeCanvas(width, height, scale);
      await page.render({canvas, viewport: page.getViewport({scale})}).promise;
      progress(0.2);
      return {source: 'ocr', pages: pdf.numPages, text: await ocr(canvas, progress)};
    } finally {
      await task.destroy();
    }
  }

  async function read(file, fileName = '', progress = () => {}) {
    if (!(file instanceof Blob) || !file.size || file.size > 15 * 1024 * 1024) throw new Error('invalid_file');
    progress(0);
    let preview;
    if (/\.csv$/i.test(fileName) || file.type === 'text/csv') {
      preview = {source: 'csv', pages: 1, text: await file.slice(0, 32768).text()};
    } else if (/\.pdf$/i.test(fileName) || file.type === 'application/pdf') {
      preview = await firstPage(file, progress);
    } else if (/\.(?:jpe?g|png)$/i.test(fileName) || /^image\/(jpeg|png)$/.test(file.type)) {
      const bitmap = await createImageBitmap(file);
      const {width, height} = bitmap;
      const canvas = makeCanvas(width, height, Math.min(1, 2500 / Math.max(width, height)));
      try {
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      } finally {
        bitmap.close();
      }
      progress(0.2);
      preview = {source: 'image', pages: 1, text: await ocr(canvas, progress)};
    } else throw new Error('unsupported_file');

    preview.text = preview.text.slice(0, 16384).trim();
    progress(1);
    return {...preview, ...(preview.source === 'csv' ? blank : suggest(preview.text))};
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = {suggest, read};
  else window.LuminosScan = {read};
})();
