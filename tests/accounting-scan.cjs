const assert = require('node:assert/strict');
const {suggest, read, readEntries, extractRows} = require('../accounting-scan.js');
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
  await extractionTests();
  if (process.env.SCAN_BROWSER_TEST) await browserTest();
}

async function extractionTests() {
  const csv = (text, kind='bank') => readEntries(new Blob([text]), 'transactions.csv', kind, '2026-12');
  const paper = (text, kind='sale') => extractRows([{source:'pdf',text}],kind,'2026-12','invoice.pdf');
  const mixed = await csv([
    '\uFEFFDate,Description,Amount,Currency,Reference',
    '2026-12-01,"Customer, ""A""","+1,500.50",HKD,INV-72',
    '2026-12-01,"Office\nsupplies",(100.30),HKD,AB',
    '2026-12-02,Stripe payout,55,USD,PS',
    '2026-12-02,Refund Stripe,50,USD,PS',
    '2026-12-04,Internal transfer,-40,EUR,T1',
    '2026-12-05,Transfer between accounts,40,EUR,T2',
    '2026-12-06,Customer loan,40,EUR,T3',
    '2026-12-07,Capital contribution,40,EUR,T4',
    '2026-12-07,Opening balance,40,EUR,T5',
    '2026-12-10,Mystery deposit,300,GBP,D',
    '2026-12-11,Sales,135,,T6',
    '2026-12-11,Consulting,$-123,,T7',
    '2026-12-12,Sales,USD 75,HKD,T8',
    '2026-12-13,Error,-1,200,HKD,F1',
    '2026-12-14,Office,$-102,HKD,F2'
  ].join('\r\n'));
  assert.deepEqual(mixed.rows, [
    {date:'2026-12-01',description:'Customer, "A"',currency:'HKD',amount:'1500.50',kind:'income',reference:'INV-72'},
    {date:'2026-12-01',description:'Office supplies',currency:'HKD',amount:'100.30',kind:'expense',reference:'AB'},
    {date:'2026-12-02',description:'Stripe payout',currency:'USD',amount:'55.00',kind:'income',reference:'PS'},
    {date:'2026-12-14',description:'Office',currency:'HKD',amount:'102.00',kind:'expense',reference:'F2'}
  ]);
  assert.equal(mixed.unresolved,6);
  assert.equal(mixed.excluded,5);
  const french = await csv([
    'Compte 1',
    'Date;Libellé;Débit;Crédit;Devise;Solde',
    '26/12/2026;Fournisseur;1 201,60;0;EUR;5000,00',
    '17/12/2026;Paiement client;;236,00;EUR;5236,00',
    '15/12/2026;Virement interne;200,00;;EUR;5036,00',
    '17/12/2026;Apport;;256,00;EUR;5292,00',
    '03/12/2026;Cotisation;130,00;;EUR;5162,00',
    '15/11/2026;Cotisation;130,00;;EUR;5032,00',
    '23/12/2026;Retrait espèces;100,00;;EUR;4932,00',
    '24/12/2026;Confusion;20,00;30,00;EUR;4942,00'
  ].join('\n'));
  assert.deepEqual(french.rows.map(r => [r.kind,r.amount,r.currency]),
    [['expense','1201.60','EUR'], ['income','236.00','EUR']]);
  assert.equal(french.excluded,2);
  assert.equal(french.unresolved,4);
  const invoiceCSV = await csv('Invoice date,Customer,Invoice number,Total,Currency\n2026-12-02,A,S-001,100,USD\n2026-12-03,B,S-002,430,CNY','sale');
  assert.deepEqual(invoiceCSV.rows.map(r=>r.reference),['S-001','S-002']);
  const damaged = await csv('Date,Amount,Description,Currency\n2026-12-02,40,"Sales,HKD');
  assert.equal(damaged.incomplete,true);
  assert.equal(damaged.rows.length,0);
  const excess = await csv('Date,Description,Amount (USD)\n' + '2026-12-10,Sales,10\n'.repeat(5001));
  assert.equal(excess.rows.length,5000);
  assert.equal(excess.incomplete,true);
  assert.equal(paper('Total $150.50').unresolved,1);
  assert.equal(paper('Total HKD 150.50').rows[0].date,'');
  assert.equal(paper('Date: 12/01/2026\nTotal HKD 150.50').unresolved,1);
  assert.equal(paper('Invoice date: 2026-11-15\nTotal HKD 150.50').unresolved,1);
  assert.equal(paper('Credit note\nTotal HKD 150.50').unresolved,1);
  assert.equal(paper('Total HKD 123\nTotal USD 123').unresolved,1);
  assert.deepEqual(paper('Facture n° F-18\nFournisseur : Nova\nDate de facture : 15 décembre 2026\nTotal HT 100,00 €\nTVA 20,00 €\nTotal TTC 120,00 €','purchase').rows,
    [{description:'Nova',date:'2026-12-15',amount:'120.00',currency:'EUR',kind:'purchase',reference:'F-18'}]);
  const flat = paper('Account currency: HKD\nDate Description Amount Balance\n2026-12-12 Customer sale +100.00 150.00\n2026-12-13 Office -10.00 140.00\n2026-12-14 Rent -10.00 130.00', 'bank');
  assert.deepEqual(flat.rows.map(r=>r.amount),['100.00','10.00','10.00']);
  assert.equal(paper('Date Description Debit Credit Balance\n2026-12-13 Sales 20.00 250.00', 'bank').unresolved,1);
  console.log('PASS: multi-row quotes, statement columns, exclusions, duplicate totals, dates, currency and capacity.');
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
    async function readBrowser(base64, kind, filename) {
      return page.evaluate(async ([data,kind,name]) => {
        const blob = new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))]);
        const p = [];
        const report = await window.LuminosScan.readEntries(blob,name,kind,'2026-12', n=>p.push(n));
        if (p.at(-1)!==1 || p.some((n,i)=>n<0 || n>1 || i && n<p[i-1])) throw Error('progress');
        return report;
      },[base64,kind,filename]);
    }
    async function buildPDF(render) {
      const doc = new PDF({margin:10});
      const chunks = [];
      doc.on('data', b=>chunks.push(b));
      render(doc);
      doc.end();
      await new Promise(resolve=>doc.on('end',resolve));
      return Buffer.concat(chunks).toString('base64');
    }
    const digital = await buildPDF(doc => {
      doc.fontSize(12).text('Invoice #INV-017\nDate: 2026-12-08\nCustomer: Aurora\nSubtotal HKD 100.00');
      doc.addPage().text('Freight HKD 20.00\nGrand total HKD 120.00');
    });
    const multi = await readBrowser(digital,'sale','invoice.pdf');
    assert.deepEqual(multi.rows,[{kind:'income',amount:'120.00',currency:'HKD',date:'2026-12-08',description:'Aurora',reference:'INV-017'}]);
    const image = await readBrowser(png,'purchase','photo.png');
    assert.deepEqual(image.rows,[{...expected,kind:'purchase'}]);
    const bankPDF = await buildPDF(doc=>{
      doc.fontSize(11);
      const cells = (y,...texts)=>texts.forEach((text,i)=>doc.text(text,[25,140,315,390,470][i],y));
      doc.text('Currency: HKD',25,25);
      cells(60,'Date','Description','Debit','Credit','Balance');
      cells(90,'2026-12-01','Stripe sales','','3,500.00','6,420.00');
      cells(120,'2026-12-02','Rent','1,200.00','','5,220.00');
      doc.addPage();
      cells(60,'Date','Description','Debit','Credit','Balance');
      cells(90,'2026-12-03','Internal transfer','90.00','','5,130.00');
      cells(120,'2026-12-04','Borrowing','','500.00','5,630.00');
      cells(150,'2026-12-05','Bank fees','14.15','','5,615.85');
      cells(180,'2026-12-06','Unknown deposit','','350.00','5,965.85');
    });
    const movements = await readBrowser(bankPDF,'bank','statement.pdf');
    assert.deepEqual(movements.rows.map(r=>[r.kind,r.amount,r.currency]),[
      ['income','3500.00','HKD'],['expense','1200.00','HKD'],['expense','14.15','HKD']
    ]);
    assert.equal(movements.excluded,2);
    assert.equal(movements.unresolved,1);
    console.log('PASS: browser multi-page invoice, OCR receipt and multi-page positioned bank table.');
    const bankPNG = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 1800; c.height = 500;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'white'; ctx.fillRect(0,0,c.width,c.height);
      ctx.fillStyle = 'black'; ctx.font = '38px Arial';
      const row = (y, ...texts) => texts.forEach((s,i)=>ctx.fillText(s,[40,370,900,1180,1460][i],y));
      row(85, 'Currency: HKD');
      row(165, 'Date','Description','Debit','Credit','Balance');
      row(245, '2026-12-01','Customer sales','','300.00','800.00');
      row(325, '2026-12-02','Office rent','120.00','','680.00');
      row(405, '2026-12-03','Internal transfer','20.00','','660.00');
      return c.toDataURL().split(',')[1];
    });
    const imagedBank = await readBrowser(bankPNG,'bank','bank.png');
    assert.deepEqual(imagedBank.rows.map(r=>[r.kind,r.amount,r.currency]),[
      ['income','300.00','HKD'],['expense','120.00','HKD']
    ]);
    assert.equal(imagedBank.excluded,1);
    console.log('PASS: OCR bank table with blank debit and credit cells, running balance and internal transfer.');
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('PASS: no external requests.');
  } finally { await browser.close(); }
}

main().catch(err => {console.error(err); process.exitCode = 1;});
