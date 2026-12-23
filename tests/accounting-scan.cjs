const assert = require('node:assert/strict');
const {suggest, read} = require('../accounting-scan.js');
const blank = {amount:'',currency:'',description:'',date:''};
const invoice = 'Supplier: Harbour Trading\nInvoice date: 2026-12-02\nSubtotal 120.00\nTotal HKD 1,234.50';
const expected = {description:'Harbour Trading',date:'2026-12-02',amount:'1234.50',currency:'HKD'};

async function main() {
  assert.deepEqual(suggest(invoice), expected);
  assert.deepEqual(suggest('Date: 02/03/2026\nTotal $12.3'), {...blank, amount:'12.30'});
  assert.deepEqual(suggest('Date: 31/04/2026\nSubtotal 234.56'), blank);
  assert.deepEqual(suggest('Date:2026-03-21\nTotal 523.40HKD'), {...blank, date:'2026-03-21', amount:'523.40', currency:'HKD'});
  assert.deepEqual(suggest('Date: 29 Feb 2024\nGrand total US$ 123.40'), {...blank, date:'2024-02-29', amount:'123.40', currency:'USD'});
  assert.deepEqual(suggest('Date: October 1, 2026\nTotal TTC 1 234,56 €'), {...blank, date:'2026-10-01', amount:'1234.56', currency:'EUR'});
  assert.deepEqual(suggest('Date: 2026-02-29\nTotal HKD 120.00\nAmount due HKD 70.00'), blank);
  assert.deepEqual(suggest('Bank statement\n' + invoice), blank);
  assert.deepEqual(suggest('Total USD 15 EUR'), blank);
  assert.deepEqual(await read(new Blob([invoice]), 'list.csv'), {...blank, text:invoice, source:'csv', pages:1});
  await assert.rejects(read(new Blob(['x']), 'hidden.exe'), /unsupported_file/);
  await assert.rejects(read(new Blob(), 'empty.pdf'), /invalid_file/);
  console.log('PASS: local scan suggestions, ambiguous values, dates, CSV preview and invalid documents.');
  if (process.env.SCAN_BROWSER_TEST) await browserTest();
}

// Optional full extraction check with locally installed Playwright and Chromium.
// Run after npm install and set CHROMIUM_PATH if necessary.
async function browserTest() {
  const {chromium} = require('playwright');
  const PDF = require('@foliojs-fork/pdfkit');
  const path = require('node:path');
  const fs = require('node:fs');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const ctx = await browser.newContext();
    const origin = 'https://scanner.invalid';
    const external = [];
    await ctx.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === origin && url.pathname === '/') {
        return route.fulfill({contentType:'text/html',body:'<script src="/accounting-scan.js"></script>'});
      }
      if (url.origin !== origin || !/^\/(accounting-vendor\/|accounting-scan\.js$)/.test(url.pathname)) {
        external.push(url.href);
        return route.abort();
      }
      const local = path.join(__dirname, '..', url.pathname);
      if (!fs.existsSync(local)) return route.fulfill({status:404});
      const type = {'.js':'text/javascript', '.mjs':'text/javascript', '.wasm':'application/wasm'};
      return route.fulfill({path:local,contentType:type[path.extname(local)] || 'application/octet-stream'});
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(origin);
    const png = await page.evaluate(text => {
      const c = document.createElement('canvas');
      c.width = 920; c.height = 400;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = 'black'; ctx.font = '36px Arial';
      text.split('\n').forEach((s,i)=>ctx.fillText(s,30,60+70*i));
      return c.toDataURL().split(',')[1];
    }, invoice);
    async function pdf(image) {
      const doc = new PDF();
      const chunks = [];
      doc.on('data', b => chunks.push(b));
      if (image) doc.image(Buffer.from(png, 'base64'), 0, 0, {width:600});
      else doc.fontSize(16).text(invoice);
      doc.addPage().text('Total USD 789.00');
      doc.end();
      await new Promise(resolve => doc.on('end',resolve));
      return Buffer.concat(chunks).toString('base64');
    }
    for (const [source, base64] of [['pdf',await pdf(false)], ['image',png], ['ocr',await pdf(true)]]) {
      const result = await page.evaluate(async ([source, data]) => {
        const file = new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))]);
        const progress = [];
        const result = await window.LuminosScan.read(file, source === 'image' ? 'sample.png' : 'sample.pdf', n=>progress.push(n));
        return {result,progress};
      },[source,base64]);
      const {text, pages, source:method, ...fields} = result.result;
      assert.equal(method, source);
      assert.equal(pages, source === 'image' ? 1 : 2);
      assert.doesNotMatch(text, /789\.00/);
      assert.deepEqual(fields,expected, text);
      assert.equal(result.progress.at(-1),1);
      assert.ok(result.progress.every(n => n >= 0 && n <= 1));
      console.log('PASS: browser ' + source);
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('PASS: no external requests.');
  } finally { await browser.close(); }
}

main().catch(err => {console.error(err); process.exitCode = 1;});
