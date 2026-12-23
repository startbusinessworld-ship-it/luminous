// Reading of statements and invoices, and the accounting calculations. Run: node tests/accounting.cjs
const assert = require('node:assert/strict');
const M = require('../accounting-model.js');
const R = require('../lib/accounting-reader.js');
const pdfmake = require('pdfmake/build/pdfmake');
pdfmake.addVirtualFileSystem(require('pdfmake/build/vfs_fonts'));
const pdf = content => new Promise(done => pdfmake.createPdf({content, defaultStyle: {fontSize: 9}}).getBuffer(done));
const csv = (text, o = {}) => R.read({buffer: Buffer.from(text), mime: 'text/csv', kind: 'statement', month: '2026-11-01', ...o});
const doc = async (content, kind, o = {}) => R.read({buffer: await pdf(content), mime: 'application/pdf', kind, month: '2026-11-01', ...o});
const brief = r => r.lines.map(l => [l.line_date, l.amount, l.currency, l.category]);
const right = t => ({text: t, alignment: 'right'});
const table = (widths, body) => ({layout: 'noBorders', table: {widths, body}});
const reason = (p, why) => assert.rejects(p, e => e.reason === why);

const Z = require('../accounting-zip.js');
// A small zip writer: [name, content, options] → Blob.
function zip(files) {
  const {deflateRawSync} = require('node:zlib'), local = [], central = []; let at = 0;
  for (const [name, content, o = {}] of files) {
    const n = Buffer.isBuffer(name) ? name : Buffer.from(name), raw = Buffer.from(content), data = o.store ? raw : deflateRawSync(raw), size = o.size ?? raw.length;
    const l = Buffer.alloc(30), c = Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(o.flags || 0, 6); l.writeUInt16LE(o.store ? 0 : 8, 8); l.writeUInt32LE(data.length, 18); l.writeUInt32LE(size, 22); l.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(o.flags || 0, 8); c.writeUInt16LE(o.store ? 0 : 8, 10); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(size, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    local.push(l, n, data); central.push(c, n); at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
  return new Blob([...local, dir, end]);
}
const code = (p, message) => assert.rejects(p, e => e.message === message);

const tests = {
  async 'Expense categories: known merchants, and nothing guessed'() {
    const out = {hotels: ['BOOKING.COM AMSTERDAM', 'Hôtel Ibis Lyon', 'AIRBNB * HM123'], flights: ['CATHAY PACIFIC 160', 'RYANAIR 224', 'AIR FRANCE 057'], transport: ['UBER *TRIP', 'SNCF INTERNET', 'MTR HK'],
      meals: ['UBER EATS PARIS', 'STARBUCKS 1123', '美团'], software: ['SHOPIFY* 1234', 'NOTION LABS', 'ABONNEMENT CANAL', 'SHOPIFY CHARGE'], ads: ['GOOGLE *ADS 123', 'FACEBK ADS'], goods: ['Alibaba.com'], shipping: ['DHL EXPRESS', 'FRAIS DE PORT'],
      salaries: ['UPWORK FEE', 'SALAIRE MARTIN'], services: ['LEGAL ADVICE', 'ANNUAL AUDIT FEE'], rent: ['LOYER NOVEMBRE', 'WEWORK'], telecom: ['CHINA MOBILE HK'], company: ['COMPANIES REGISTRY', 'PROFITS TAX 2025', 'LUMINOS'],
      cash: ['ATM CENTRAL', 'RETRAIT DAB'], fees: ['Monthly bank fee', 'ATM FEE', 'Currency conversion fee', 'FRAIS BANCAIRES', 'Commission'], transfer: ['Currency conversion', 'TRANSFER BETWEEN ACCOUNTS'],
      other_expense: ['AMAZON MKTPLACE', 'TRIP.COM', 'EXPEDIA', 'AVIS DE VIREMENT', 'ATM TRANSFER 123', 'TAX INVOICE 881', 'EMIRATES NBD', 'INTERNET TRANSFER', 'WANG LI']};
    for (const [category, labels] of Object.entries(out)) for (const l of labels) assert.equal(R.categorise(l, -10).category, category, l);
    assert.equal(R.categorise('WANG LI', -10).flag, 'unsure');
    assert.deepEqual(R.categorise('Refund BOOKING.COM', 10), {category: 'hotels', flag: null});
    assert.equal(R.categorise('Grand Hotel Ltd', 500).category, 'sales');
  },
  async 'Airwallex labels: the merchant, not the name of the card'() {
    const cat = (l, a = -10, learned) => R.categorise(l, a, null, learned).category;
    assert.equal(cat('Card BKG*HOTEL AT BOOKING.C, (888)850-1234, NLD, (Luminos, **1234): HKD 900.79 1 USD = 7.8123'), 'hotels');
    assert.equal(cat('Card WEIXIN*Didi Shunfeng, Shenzhen, CHN, (Anna, **1234): CNY 124.00 1 USD = 0.1412'), 'transport');
    assert.equal(cat('Card mytrip_123456, Helsingfors, FIN, (Luminos, **1234): EUR 114.92 1 USD = 1.1 Global Account Collection'), 'flights');
    assert.equal(cat('Card PTCENTERPAG, WWW.EXAMPLE, PRT, (Luminos, **1234): EUR 47.49 1 USD = 1.1'), 'other_expense');
    assert.equal(cat('Fee Reason: Deposit to account 12345 Global Account Collection STRIPE'), 'fees');
    const paid = 'Payout Pay CNY 5000.21 to JADE HARBOUR CO., LTD 1 USD = 6.7812 Page 4 of 17', key = R.labelKey(paid);
    assert.equal(key, R.labelKey('Pay HKD 616.90 to JADE HARBOUR CO., LTD')); assert.equal(key, R.labelKey('Payout Payout Refund CNY 9.25 to JADE HARBOUR CO., LTD'));
    assert.equal(cat(paid, -10, {[key]: 'goods'}), 'goods'); assert.equal(cat('Payout Refund CNY 9.25 to JADE HARBOUR CO., LTD', 9, {[key]: 'goods'}), 'goods'); assert.equal(cat('JADE HARBOUR CO., LTD', 9, {[key]: 'goods'}), 'sales');
  },
  async 'Bank PDF without any movement: read, nothing added'() {
    const page = close => ['Example Bank EUR account', 'Statement period 01 Jul 2026 to 30 Sep 2026', table([60, 180, 70, 70, 70], [['Date', 'Description', right('Withdrawal'), right('Deposit'), right('Balance')], ['01 Jul 2026', 'Opening balance', '', '', right('120.00')], ['30 Sep 2026', 'Closing balance', '', '', right(close)]])];
    const r = await doc(page('120.00'), 'statement');
    assert.equal(r.lines.length, 0); assert.equal(r.details.currency, 'EUR'); assert.equal(r.details.closing_balance, 120);
    await reason(doc(page('90.00'), 'statement'), 'empty');
  },
  async 'Zip: documents in order, folders and system files left out'() {
    const files = await Z.open(zip([['2026/releve-10.pdf', 'ten'], ['2026/', ''], ['2026/releve-2.pdf', 'two', {store: true}], ['__MACOSX/2026/._releve-2.pdf', 'x'], ['.DS_Store', 'x'], [Buffer.from('relev\x82.csv', 'latin1'), 'old']]));
    assert.deepEqual(files.map(f => f.name), ['releve-2.pdf', 'releve-10.pdf', 'relevé.csv']);
    assert.deepEqual(await Promise.all(files.map(async f => Buffer.from(await f.bytes()).toString())), ['two', 'ten', 'old']);
  },
  async 'Zip: password, damaged file, false size'() {
    await code(Z.open(zip([['a.pdf', 'x', {flags: 1}]])), 'zip_password');
    await code(Z.open(new Blob(['not a zip at all, only some text here'])), 'zip_bad');
    await code(Z.open({size: 51 * 1024 * 1024}), 'zip_big');
    const [liar, huge] = await Z.open(zip([['a.pdf', 'x'.repeat(5000), {size: 10}], ['b.pdf', 'x', {size: 11 * 1024 * 1024}]]));
    await code(liar.bytes(), 'zip_bad'); await code(huge.bytes(), 'size');
  },
  async 'Wise balance statement, newest first'() {
    const r = await csv(`"TransferWise ID",Date,Amount,Currency,Description,"Payment Reference","Running Balance"
CARD-3,18-11-2026,-1.40,USD,"Wise Charges for: CARD-2",,6198.60
CARD-2,05-11-2026,-1850.00,USD,"Card transaction issued by Meta Platforms",,6200.00
TRANSFER-1,03-11-2026,6200.00,USD,"Received money from Bergmann GmbH","INV 041",8050.00`);
    assert.deepEqual(brief(r), [['2026-11-18', -1.4, 'USD', 'fees'], ['2026-11-05', -1850, 'USD', 'ads'], ['2026-11-03', 6200, 'USD', 'sales']]);
    assert.equal(r.details.opening_balance, 1850); assert.equal(r.details.closing_balance, 6198.6);
    assert.equal(M.balanceCheck(r.details, r.lines).ok, true);
  },
  async 'Wise history: fees, conversions, cancelled'() {
    const r = await csv(`ID,Status,Direction,Created on,Finished on,Source fee amount,Source fee currency,Source name,Source amount (after fees),Source currency,Target name,Target amount (after fees),Target currency,Exchange rate,Reference
1,COMPLETED,OUT,2026-11-07 10:00:00,2026-11-07 10:01:00,4.50,USD,Atlas,5400.00,USD,Shenzhen Hualin Trading,38900.00,CNY,7.2,PO 12
2,COMPLETED,NEUTRAL,2026-11-08 10:00:00,2026-11-08 10:01:00,0,USD,Atlas,100.00,USD,Atlas,780.00,HKD,7.8,
3,CANCELLED,OUT,2026-11-09 10:00:00,,0,USD,Atlas,50.00,USD,Bob,50.00,USD,1,`);
    assert.deepEqual(brief(r), [['2026-11-07', -5400, 'USD', 'other_expense'], ['2026-11-07', -4.5, 'USD', 'fees'], ['2026-11-08', -100, 'USD', 'transfer'], ['2026-11-08', 780, 'HKD', 'transfer']]);
  },
  async 'French bank: semicolons, decimal commas, debit and credit'() {
    const r = await csv('Date;Libellé;Débit;Crédit;Solde\n03/11/2026;VIR DUPRE SARL;;2 400,00;3 400,00\n14/11/2026;FRAIS DE TENUE;-12,50;;3 387,50\n', {currency: 'EUR'});
    assert.deepEqual(brief(r), [['2026-11-03', 2400, 'EUR', 'sales'], ['2026-11-14', -12.5, 'EUR', 'fees']]);
    assert.equal(r.details.opening_balance, 1000);
  },
  async 'PayPal, month first, gross and fee'() {
    const r = await csv(`"Date","Time","TimeZone","Name","Type","Status","Currency","Gross","Fee","Net","Balance","Balance Impact"
"11/14/2026","10:00:00","PST","Jane Roe","Express Checkout Payment","Completed","USD","1,100.00","-39.20","1,060.80","1,060.80","Credit"
"11/20/2026","10:00:00","PST","","General Withdrawal","Completed","USD","-1,000.00","0.00","-1,000.00","60.80","Debit"
"11/21/2026","10:00:00","PST","X","General Authorization","Pending","USD","-10.00","0.00","-10.00","60.80","Memo"`);
    assert.deepEqual(brief(r), [['2026-11-14', 1100, 'USD', 'sales'], ['2026-11-14', -39.2, 'USD', 'fees'], ['2026-11-20', -1000, 'USD', 'transfer']]);
  },
  async 'Stripe balance export: payouts are transfers'() {
    const r = await csv(`id,Type,Source,Amount,Fee,Net,Currency,Created (UTC),Available On (UTC),Description
txn_1,charge,ch_1,200.00,7.10,192.90,usd,2026-11-12 08:00,2026-11-14 00:00,Order 12
txn_2,payout,po_1,-192.90,0.00,-192.90,usd,2026-11-15 08:00,2026-11-16 00:00,STRIPE PAYOUT`);
    assert.deepEqual(brief(r), [['2026-11-12', 200, 'USD', 'sales'], ['2026-11-12', -7.1, 'USD', 'fees'], ['2026-11-15', -192.9, 'USD', 'transfer']]);
  },
  async 'Unknown currency and unknown layout are refused, not guessed'() {
    await reason(csv('Date,Description,Amount\n03/11/2026,Client,100.00\n'), 'currency');
    await reason(csv('a,b,c\n1,2,3\n'), 'format');
    await reason(R.read({buffer: Buffer.from('x'), mime: 'image/jpeg', kind: 'statement', month: '2026-11-01'}), 'photo');
  },
  async 'Same day and month: the other dates and the month settle it'() {
    const two = await csv('Date,Description,Amount,Currency\n04/03/2026,Meta Ads,-10.00,USD\n04/09/2026,Meta Ads,-10.00,USD\n');
    assert.deepEqual(two.lines.map(l => l.line_date), ['2026-04-03', '2026-04-09']);
    assert.equal((await csv('Date,Description,Amount,Currency\n11/03/2026,Meta Ads,-10.00,USD\n')).lines[0].line_date, '2026-11-03');
  },
  async 'Bank PDF: dates printed once, labels on several rows'() {
    const r = await doc(['HSBC Business Direct HKD Savings', 'Statement date 30 Nov 2026', table([45, 200, 70, 70, 70], [
      ['Date', 'Transaction Details', right('Deposit'), right('Withdrawal'), right('Balance')],
      ['1 Nov', 'B/F BALANCE', '', '', right('10,000.00')],
      ['3 Nov', 'CR TO 123-456', '', '', ''],
      ['', 'BERGMANN GMBH', right('6,200.00'), '', ''],
      ['', 'SERVICE CHARGE', '', right('50.00'), right('16,150.00')],
      ['20 Nov', 'SHENZHEN HUALIN SUPPLIER', '', right('3,900.00'), right('12,250.00')],
      ['', 'CLOSING BALANCE', '', '', right('12,250.00')]])], 'statement');
    assert.deepEqual(brief(r), [['2026-11-03', 6200, 'HKD', 'sales'], ['2026-11-03', -50, 'HKD', 'fees'], ['2026-11-20', -3900, 'HKD', 'goods']]);
    assert.match(r.lines[0].description, /CR TO 123-456 BERGMANN/);
    assert.equal(M.balanceCheck(r.details, r.lines).ok, true);
  },
  async 'Bank PDF: dates without a year take the printed one, and are refused without it'() {
    const rows = table([45, 200, 70, 70], [
      ['Date', 'Nature des opérations', right('Débit'), right('Crédit')],
      ['', 'SOLDE CREDITEUR AU 31.10.2025', '', right('1 000,00')],
      ['04.11', 'VIR DUPRE SARL', '', right('2 400,00')],
      ['14.11', 'FRAIS DE TENUE', right('12,50'), ''],
      ['', 'SOLDE CREDITEUR AU 30.11.2025', '', right('3 387,50')]]);
    const r = await doc(['Relevé de compte en EUR', rows], 'statement');
    assert.deepEqual(brief(r), [['2025-11-04', 2400, 'EUR', 'sales'], ['2025-11-14', -12.5, 'EUR', 'fees']]);
    assert.deepEqual([r.details.opening_balance, r.details.closing_balance], [1000, 3387.5]);
    await reason(doc(['Account statement USD', table([45, 200, 70], [['Date', 'Description', right('Amount')], ['4 Nov', 'Client payment received', right('-10.00')]])], 'statement'), 'format');
  },
  async 'Bank PDF: two accounts in two currencies, and nothing kept when one does not add up'() {
    const part = (title, last) => [title, table([45, 200, 70, 70, 70], [
      ['Date', 'Transaction Details', right('Deposit'), right('Withdrawal'), right('Balance')],
      ['1 Nov', 'B/F BALANCE', '', '', right('5,000.00')], ['3 Nov', 'BERGMANN GMBH', right('200.00'), '', right('5,200.00')], ['9 Nov', 'META ADS', '', right('50.00'), right(last)]])];
    const r = await doc(['Statement date 30 Nov 2026', ...part('HKD Current', '5,150.00'), ...part('USD Savings', '5,150.00')], 'statement');
    assert.deepEqual(r.lines.map(l => l.amount + l.currency), ['200HKD', '-50HKD', '200USD', '-50USD']);
    await reason(doc(['Statement date 30 Nov 2026', ...part('HKD Current', '5,150.00'), ...part('USD Savings', '5,100.00')], 'statement'), 'balance');
  },
  async 'Wise PDF: date under the movement'() {
    const w = [260, 70, 70, 70];
    const r = await doc(['USD statement', table(w, [
      ['Description', right('Incoming'), right('Outgoing'), right('Amount')],
      ['Card transaction issued by Shopify', '', right('-310.00'), right('5,890.00')],
      ['10 November 2026 Card ending in 1234', '', '', ''],
      ['Received money from Bergmann GmbH', right('6,200.00'), '', right('6,200.00')],
      ['3 November 2026 Transaction: TRANSFER-1', '', '', '']])], 'statement');
    assert.deepEqual(brief(r), [['2026-11-10', -310, 'USD', 'software'], ['2026-11-03', 6200, 'USD', 'sales']]);
    assert.equal(M.balanceCheck(r.details, r.lines).ok, true);
  },
  async 'PDF with unsigned amounts: the balance gives the sign, a wrong balance refuses the file'() {
    const rows = last => [['Date', 'Description', right('Amount'), right('Balance')], ['', 'Opening balance', '', right('1,000.00')],
      ['04/11/2026', 'Google Workspace', right('90.00'), right('910.00')], ['25/11/2026', 'Meta Ads', right('10.00'), right(last)]];
    const good = await doc(['Account in EUR', table([60, 200, 70, 70], rows('900.00'))], 'statement');
    assert.deepEqual(good.lines.map(l => [l.amount, l.flag]), [[-90, null], [-10, null]]);
    await reason(doc(['Account in EUR', table([60, 200, 70, 70], rows('850.00'))], 'statement'), 'balance');
  },
  async 'Invoice PDF'() {
    const r = await doc(['INVOICE', 'Invoice number: INV-2026-042', 'Issue date: 14 November 2026', 'Due date: 14 December 2026', 'Bill to:', 'Dupré SARL',
      table([200, 80], [['Subtotal', right('€2,000.00')], ['Tax', right('€400.00')], ['Total due', right('€2,400.00')]])], 'sales_invoice');
    assert.deepEqual(r.details, {number: 'INV-2026-042', date: '2026-11-14', customer: 'Dupré SARL', total: 2400, currency: 'EUR'});
    const f = await doc(['FACTURE N° F2026-17', 'Date : 05/11/2026', 'Facturé à : Dupré SARL', 'Total HT 1 000,00 €', 'Total TTC 1 200,00 €'], 'sales_invoice');
    assert.deepEqual(f.details, {number: 'F2026-17', date: '2026-11-05', customer: 'Dupré SARL', total: 1200, currency: 'EUR'});
  },
  'Totals, tax, matching, duplicates'() {
    const l = (id, line_date, amount, category, description = '', o = {}) => ({id, line_date, amount, category, description, currency: 'USD', ...o});
    const some = [l(1, '2026-11-03', 780, 'sales', '', {currency: 'HKD'}), l(2, '2026-11-04', -30, 'ads'), l(3, '2026-11-05', -500, 'owner'), l(4, '2026-11-05', 9, 'sales', '', {currency: 'THB'}),
      l(5, '2026-11-06', 7777, 'sales', '', {excluded: true}), l(6, '2026-10-06', 10, 'sales', '', {currency: 'EUR'})];
    const y = M.year(some, 2026, {'2026-10-01': {EUR: 1.1}}, 'offshore_claim');
    assert.deepEqual([y.income, y.expense, y.result, y.missing, y.tax, y.left], [111, 30, 81, ['THB'], 6.68, 74.32]);
    assert.deepEqual([y.months[9].income, y.months[10].income], [11, 100]);
    assert.equal(M.estimatedTax(10000, 'offshore_claim'), 825); assert.equal(M.estimatedTax(10000, 'offshore_confirmed'), 0); assert.equal(M.estimatedTax(-5, 'review'), 0);
    assert.equal(M.estimatedTax(3000000 / 7.8, 'onshore'), M.round((165000 + 165000) / 7.8));
    const m = M.matchInvoices([{id: 'a', details: {number: 'INV-041', date: '2026-11-01', total: 6200, currency: 'USD'}}, {id: 'b', details: {number: '042', date: '2026-11-10', total: 500, currency: 'USD'}}],
      [l(1, '2026-11-03', 6195, 'sales', 'Bergmann INV041'), l(2, '2026-11-20', 80, 'sales')]);
    assert.deepEqual([m.paid, m.unpaid], [{a: 1}, ['b']]);
    const d = M.markDuplicates([l(0, '2026-11-03', 5, 'sales', 'X'), l(0, '2026-11-03', 5, 'sales', 'X')], [l(9, '2026-11-03', 5, 'sales', 'x ')]);
    assert.deepEqual(d.map(x => !!x.excluded), [true, false]);
    assert.equal(M.previousMonth('2026-01-15T00:00:00Z'), '2025-12-01');
  }
};
(async () => {
  let failed = 0;
  for (const [name, run] of Object.entries(tests)) try { await run(); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + (e.reason || e.message)); }
  if (failed) process.exit(1);
})();
