// Reads bank statements and invoices with our own code: PDFs, CSV exports, and photos or scans (accounting-ocr.js).
// No outside service is called and nothing is written here.
// The client sees the result at once, so a document is read completely or refused: when a balance does not follow,
// a photo is not sharp enough or the layout is unknown, read() throws Unreadable and no figure is kept.
const M = require('../accounting-model.js');
const MAX_LINES = 3000, MAX_PAGES = 80, MAX_SCANS = 4;

class Unreadable extends Error { constructor(reason) { super(reason); this.reason = reason; } }

const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const tidy = s => String(s ?? '').replace(/\s+/g, ' ').trim();

// ── Dates ──
const MONTHS = {jan: 1, january: 1, janv: 1, janvier: 1, ene: 1, enero: 1, feb: 2, february: 2, fev: 2, fevr: 2, fevrier: 2, febrero: 2, mar: 3, march: 3, mars: 3, marzo: 3,
  apr: 4, april: 4, avr: 4, avril: 4, abr: 4, abril: 4, may: 5, mai: 5, mayo: 5, jun: 6, june: 6, juin: 6, junio: 6, jul: 7, july: 7, juil: 7, juillet: 7, julio: 7,
  aug: 8, august: 8, aou: 8, aout: 8, ago: 8, agosto: 8, sep: 9, sept: 9, september: 9, septembre: 9, septiembre: 9, oct: 10, october: 10, octobre: 10, octubre: 10,
  nov: 11, november: 11, novembre: 11, noviembre: 11, dec: 12, december: 12, decembre: 12, dic: 12, diciembre: 12};
function iso(y, m, d) {
  if (y < 100) y += 2000;
  const t = new Date(Date.UTC(y, m - 1, d));
  return y >= 2000 && y < 2100 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null;
}
// Year of a date printed without one: the one that puts it nearest to the month of the statement.
function nearYear(m, d, month) {
  const [y, base] = [Number(month.slice(0, 4)), Number(month.slice(5, 7))];
  const gap = m - base;
  return iso(gap > 6 ? y - 1 : gap < -6 ? y + 1 : y, m, d);
}
// Date at the start of a text: {date, length} or {a, b, y, length} when day and month order is unknown.
function startDate(text, month) {
  let m = text.match(/^(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/) || text.match(/^(20\d\d)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
  if (m) { const date = iso(+m[1], +m[2], +m[3]); return date && {date, length: m[0].length}; }
  m = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d|\d\d)(?!\d)/);
  if (m) return {a: +m[1], b: +m[2], y: +m[3], length: m[0].length};
  // 03/11 or 03.11, without a year, followed by words.
  m = text.match(/^(\d{2})[/.](\d{2})(?=\s+[^\d\s]|\s+\d{2}[/.]\d{2}\s|$)/);
  if (m) return {a: +m[1], b: +m[2], yearless: true, length: m[0].length};
  const plain = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const shift = plain.length === text.length ? 0 : text.length - plain.length;
  m = plain.match(/^(\d{1,2})(?:st|nd|rd|th|er)?[\s\-/.]*(?:de )?([A-Za-z]{3,10})\.?(?:[\s\-/.,]*(?:de )?(20\d\d|\d\d(?!\s+(?:jan|feb|fev|mar|a[pvbg]|ma[iy]|ju[in]|ene|aou|sep|o[ck]t|nov|de[cz]|dic)[a-z]*\b))(?![\d.,:]))?(?![A-Za-z])/i);
  if (m && MONTHS[m[2].toLowerCase()]) {
    const mm = MONTHS[m[2].toLowerCase()], date = m[3] ? iso(+m[3], mm, +m[1]) : nearYear(mm, +m[1], month);
    return date && {date, yearless: !m[3], length: Math.max(0, m[0].length + Math.min(0, shift))};
  }
  m = plain.match(/^([A-Za-z]{3,10})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d\d))?(?![\d.,])/);
  if (m && MONTHS[m[1].toLowerCase()]) {
    const mm = MONTHS[m[1].toLowerCase()], date = m[3] ? iso(+m[3], mm, +m[2]) : nearYear(mm, +m[2], month);
    return date && {date, yearless: !m[3], length: m[0].length};
  }
  return null;
}
// 03/11/2026: decide once per document. A number above 12 settles it, else the expected month,
// else the order that keeps the dates closest together. Day first when nothing helps.
function dayOrder(found, month) {
  const pairs = found.filter(d => d?.a);
  if (pairs.some(d => d.a > 12)) return {first: true};
  if (pairs.some(d => d.b > 12)) return {first: false};
  const mm = Number(month.slice(5, 7));
  const dayFirst = pairs.filter(d => d.b === mm).length, monthFirst = pairs.filter(d => d.a === mm).length;
  if (dayFirst !== monthFirst) return {first: dayFirst > monthFirst};
  const span = key => new Set(pairs.map(d => (d.y || 0) * 12 + d[key])).size;
  return {first: span('b') <= span('a')};
}
const settle = (d, order, month) => {
  if (!d || d.date) return d ? d.date : null;
  const [mm, dd] = order.first ? [d.b, d.a] : [d.a, d.b];
  return d.y === undefined ? nearYear(mm, dd, month) : iso(d.y, mm, dd);
};
// Month of a statement, from the dates printed in full outside its movements (period, statement date).
function printedMonth(rows) {
  const found = [];
  for (const {text} of rows) for (let i = 0; i < text.length; i++) {
    if (i && /[\p{L}\d/.-]/u.test(text[i - 1])) continue;
    const d = startDate(text.slice(i), '2000-01-01');
    if (d && !d.yearless && (d.date || d.a)) { found.push(d); i += d.length - 1; }
    else { const m = fold(text.slice(i)).match(/^([a-z]{3,10})\.? (20\d\d)(?!\d)/); if (m && MONTHS[m[1]]) found.push({date: iso(+m[2], MONTHS[m[1]], 1)}); }
  }
  const first = !found.some(d => d.b > 12);
  const dates = found.map(d => settle(d, {first})).filter(Boolean).sort();
  return dates.length ? dates.at(-1).slice(0, 7) + '-01' : null;
}

// ── Amounts ──
const NUMBER = /^[-+−–(]*\s*(?:[A-Z]{3}|HK\$|US\$|[$€£¥])?\s*[-+−–]?\s*(\d{1,3}(?:[ ,.'’\u00a0\u202f]\d{3})+|\d+)(?:[.,]\d{1,2})?\s*\)?\s*(?:[A-Z]{3}|[$€£¥])?\s*[-+−–]?\s*(?:CR|DR|C|D)?$/i;
function commaDecimals(values) {
  const comma = values.filter(v => /,\d{1,2}\D*$/.test(v)).length, point = values.filter(v => /\.\d{1,2}\D*$/.test(v)).length;
  return comma > point;
}
function money(value, comma) {
  const raw = tidy(value).replace(/[−–]/g, '-');
  if (!raw || !/\d/.test(raw)) return null;
  let digits = raw.replace(/[^\d.,]/g, '');
  const cents = digits.match(/^(.*)[.,](\d{1,2})$/);
  digits = cents ? cents[1].replace(/[.,]/g, '') + '.' + cents[2] : comma ? digits.replace(/\./g, '').replace(',', '.') : digits.replace(/,/g, '');
  const n = Number(digits);
  if (!digits || !Number.isFinite(n)) return null;
  return M.round(/-|^\(.*\)|\bDR$|\dD$/i.test(raw) ? -n : n);
}
const CURRENCIES = ['USD', 'HKD', 'EUR', 'GBP', 'CNY', 'SGD', 'AUD', 'CAD', 'CHF', 'JPY', 'AED', 'NZD', 'SEK', 'NOK', 'DKK', 'PLN', 'THB', 'IDR', 'MYR', 'PHP', 'VND', 'KRW', 'INR', 'TWD', 'MXN', 'BRL', 'ZAR', 'MAD', 'TRY', 'CZK', 'HUF', 'RON', 'ILS', 'SAR'];
const isCurrency = c => CURRENCIES.includes(String(c || '').trim().toUpperCase());
// Currency named most often in a text. A lone "$" is not enough: it can be HKD or USD.
function findCurrency(text) {
  const count = {};
  const add = (c, n) => { if (n) count[c] = (count[c] || 0) + n; };
  for (const m of text.matchAll(/(?<![A-Za-z])([A-Z]{3})(?![A-Za-z])/g)) if (isCurrency(m[1])) add(m[1], 1);
  const hits = re => (text.match(re) || []).length;
  add('HKD', hits(/HK\$|港[币幣元]|\bHong Kong dollars?\b/gi)); add('USD', hits(/US\$|美元|\bUS dollars?\b/gi)); add('EUR', hits(/€/g)); add('GBP', hits(/£/g)); add('CNY', hits(/\bRMB\b|人民[币幣]/g));
  return Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null;
}

// ── Categories ──
// First match wins, on the label without accents or capitals. A name that can mean several things (Amazon, Trip.com,
// Expedia, "Orange", "Avis") is left out on purpose: it stays to be sorted rather than guessed.
const RULES = [
  ['fees', /^fee\b|\b(bank|account|card|transaction|transfer|remittance|withdrawal|atm|conversion|exchange|fx|foreign|overseas|international|monthly|service|handling|maintenance) (fees?|charges?)\b|\bfrais (bancaires?|de (virement|tenue|change|retrait|carte|gestion)|sur)\b|手续费|手續費/],
  ['transfer', /\b(own account|between (your )?accounts|internal transfer|currency (conversion|exchange)|converted|conversion|exchange (from|to)|top[- ]?up|virement interne|traspaso|payout to bank|general withdrawal|bank deposit to pp)\b|兑换|兌換|转账至本人/],
  ['other_income', /\b(interest|cash ?back|interets?|intereses|dividend|rebate)\b|利息/],
  ['ads', /\b(facebook|facebk|fb ads|meta (platforms|ads)|google ?\*? ?ads|adwords|tiktok ads|tiktok for business|linkedin ads|snap(chat)? ads|microsoft (ads|advertising)|bing ads|twitter ads|x ads|pinterest|taboola|outbrain|criteo)\b/],
  ['meals', /\b(uber ?\*? ?eats|deliveroo|food ?panda|just ?eat|doordash|glovo|grab ?food|restaurants?|restaurante|cafe|cafeteria|coffee|starbucks|mc ?donald'?s?|kfc|burger king|pizza|sushi|bistro|brasserie|boulangerie|panaderia|bakery|luckin)\b|餐|美团|美團|饿了么|咖啡/],
  ['hotels', /\b(hotels?|hostels?|motel|hotel\w*\.com|booking\.com|airbnb|agoda|marriott|hilton|hyatt|sheraton|novotel|ibis|mercure|radisson|holiday inn|shangri[- ]la|accor)\b|酒店|宾馆|賓館/],
  ['flights', /\b(airlines?|airways|air (france|china|asia|canada|india|europa|austral|mauritius|caraibes)|airasia|cathay( pacific)?|emirates(?! (nbd|islamic))|ryanair|easyjet|lufthansa|klm|vueling|transavia|iberia|etihad|hk ?express|royal air maroc|kiwi\.com|mytrip\w*|flights?|billets? d'?avion|vuelos?)\b|航空|机票|機票/],
  ['transport', /\b(uber|taxis?|lyft|didi|hua ?xiaozhu|grab|cabify|heetch|bolt\.eu|blablacar|sncf|ratp|eurostar|trainline|renfe|mtr|tfl|railway|parking|hertz|sixt|europcar|avis (rent|budget)|car rental|rent[- ]a[- ]car|totalenergies|esso)\b|滴滴|出租车|的士|高铁|高鐵|铁路|鐵路|12306/],
  ['shipping', /\b(dhl|fedex|ups|usps|sf express|yunexpress|4px|cainiao|freight|shipping|logistics|courier|colissimo|chronopost|mondial relay|(hong ?kong|china) post|frais de port)\b|物流|快递|快遞|运费|運費/],
  ['goods', /\b(alibaba|aliexpress|1688|cj ?dropshipping|suppliers?|factory|fournisseurs?|proveedor(es)?|wholesale)\b|货款|貨款/],
  ['salaries', /\b(salary|salaries|payroll|wages|salaires?|paie|nominas?|mpf|upwork|fiverr|malt|freelancer?s?|deel)\b|工资|工資|薪/],
  ['company', /\b(companies registry|business registration|inland revenue|registered office|company secretary|incorporation|annual return|stamp duty|(profits?|income|corporate|salaries) tax|tax (payment|office|authority)|impots?|impuestos?|urssaf|dgfip|hmrc|luminos)\b|税|稅/],
  ['services', /\b(accountant|accounting|audit|auditor|legal|lawyer|solicitors?|notary|notaire|avocat|abogados?|consult(ing|ant)?)\b/],
  ['telecom', /\b(vodafone|sfr|bouygues telecom|free mobile|orange (sa|france|mobile|telecom)|telecom|smartone|csl mobile|china (mobile|unicom)|t-mobile|verizon|movistar|telefonica|broadband|hkbn|starlink|airalo|holafly)\b|话费|話費|中国移动|中國移動/],
  ['software', /\b(shopify\*?|google ?\*? ?(workspace|gsuite|cloud|one)|gsuite|microsoft|openai|chatgpt|anthropic|claude\.ai|adobe|canva|figma|notion|slack|zoom|dropbox|github|vercel|aws|amazon web services|cloudflare|digitalocean|hostinger|godaddy|namecheap|ovh|siteground|klaviyo|mailchimp|hubspot|semrush|ahrefs|wix|squarespace|zapier|make\.com|calendly|loom|supabase|trello|asana|atlassian|midjourney|elevenlabs|capcut|nordvpn|1password|spotify|netflix|icloud|apple\.com\/bill|subscriptions?|abonnements?|suscripcion(es)?)\b|订阅|訂閱/],
  ['rent', /\b(rent|rental|lease|loyers?|alquiler|wework|regus|coworking)\b|租金|房租/],
  ['cash', /\b(atm(?! (transfer|trf))|cash (withdrawal|advance|wdl)|csh wdl|withdrawal cash|retrait (dab|gab|especes)|retiro (de )?efectivo|cajero)\b|取现|取現|取款|提款/],
  ['fees', /\b(fees?|charges?|commission|frais|comision(es)?)\b/],
  ['owner', /\b(director|shareholder|capital|loan from|drawings?|dividend paid|compte courant)\b|股东|股東/]
];
const INCOMING_OK = new Set(['transfer', 'other_income', 'owner']);
// Who was paid, without what the bank writes around the name. Airwallex: "Card BOOKING.COM, NLD, (name of the card, **1234): HKD 90.00
// 1 USD = 7.8" and "Payout Pay CNY 500.00 to SHOP LTD". The name of a card is chosen by the client and says nothing.
const merchant = s => String(s ?? '').replace(/\bPage \d+ (of|sur|de) \d+\b.*$/i, '').replace(/\b1 [A-Z]{3} = [\d.,]+.*$/, '').replace(/,?\s*\([^()]*\*{2,}\d*\).*$/, '')
  .replace(/\b(pay|refund) [A-Z]{3} [\d.,]+ to\b/i, '').replace(/^\s*((card|payout|refund|-)\s+)+(?=\S)/i, '').trim() || String(s ?? '');
const labelKey = s => fold(merchant(s)).replace(/[\d#*:/_.,-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
// learned: categories already confirmed for this client, by label.
function categorise(description, amount, hint, learned) {
  if (hint) return {category: hint, flag: null};
  const known = learned?.[labelKey(description)];
  const refund = /\b(refund|rembours\w*|reembolso|chargeback)\b|退款/.test(fold(description));
  // Money received from someone who is usually paid is not an expense, unless it is a refund.
  if (known && (refund || M.NEUTRAL.includes(known) || M.INCOME.includes(known) === amount > 0)) return {category: known, flag: null};
  const text = fold(merchant(description));
  if (refund) {
    // Money given back by a known merchant lowers that expense.
    const from = amount > 0 && RULES.find(([category, re]) => M.EXPENSE.includes(category) && re.test(text));
    return from ? {category: from[0], flag: null} : {category: amount < 0 ? 'sales' : 'other_expense', flag: 'unsure'};
  }
  const rule = RULES.find(([category, re]) => re.test(text) && (amount < 0 ? category !== 'other_income' : INCOMING_OK.has(category)));
  if (rule) return {category: rule[0], flag: ['owner', 'transfer'].includes(rule[0]) ? 'unsure' : null};
  return {category: amount > 0 ? 'sales' : 'other_expense', flag: 'unsure'};
}

// ── Columns ──
const HEADERS = {
  date: /^((transaction|booking|posting|posted|completed|settled|value|created|started|finished|operation|trans\.?|txn|entry) ?)?(date|on|at)( ?(time|&? ?time))?( \(utc\))?$|^(date (de |d )?(operation|valeur|comptable|transaction)|date d'operation|fecha( (de )?(operacion|valor|contable|transaccion))?|datum|日期|交易日期|记账日期|記賬日期|交易时间|completed date|started date|created \(utc\)|available on \(utc\)|date time|buchung(stag)?|buchungsdatum|wertstellung|valuta|valeur|tarikh)$/,
  description: /^(description|details?|particulars|narrative|narration|transaction( details?| description| type)?|payment reference|reference|libelle|motif|nature( des operations)?|operations?|transactions|verwendungszweck|buchungstext|concepto|descripcion|detalle|merchant|name|nom|payee( name)?|payer( name)?|counterparty( name)?|beneficiary( name)?|source name|target name|note|memo|type|remarks?|摘要|交易摘要|说明|說明|备注|備註|对方户名|交易详情|交易詳情)$/,
  credit: /^((paid|money) in|credits?( amount)?|deposits?( amount)?|incoming|received|credit \w{3}|entrees?|abonos?|ingresos?|haber|收入|存入|存入金额|貸方|贷方|贷方金额)$/,
  debit: /^((paid|money) out|debits?( amount)?|withdrawals?( amount)?|outgoing|sent|spent|sorties?|cargos?|gastos?|debe|支出|提取|支取|借方|借方金额)$/,
  amount: /^((transaction |total |local )?amount|gross|montant|importe|monto|valor|金额|金額|交易金额|交易金額|brut|bruto|betrag|umsatz)$/,
  net: /^(net|net amount|montant net|neto)$/,
  fee: /^(fees?|fee amount|frais|comision|commission|手续费)$/,
  balance: /^((running |account |closing |ledger |available )?balance( after| in original currency)?|kontostand|solde|saldo|余额|餘額|结余|結餘|账户余额)$/,
  currency: /^(currency|devise|divisa|moneda|ccy|币种|幣種|貨幣|货币|currency code|account currency)$/,
  status: /^(status|state|statut|estado|状态|狀態)$/,
  impact: /^balance impact$/
};
// "Amount (HKD)" and "Debit HKD" also name the currency.
function header(cell) {
  let name = fold(cell).replace(/^\ufeff/, ''), currency = null;
  const m = name.match(/^(.*?)[\s(]+([a-z]{3}|hk\$|us\$|€)\)?$/);
  if (m) { const c = {'hk$': 'HKD', 'us$': 'USD', '€': 'EUR'}[m[2]] || m[2].toUpperCase(); if (isCurrency(c)) { name = m[1].trim(); currency = c; } }
  name = name.replace(/[*:]+$/, '').trim();
  for (const key in HEADERS) if (HEADERS[key].test(name)) return {key, name, currency};
  return null;
}
const CLOSED = /cancel|fail|declin|revert|reject|annul|echou|rechaz|cancelad|pending|en attente|pendiente|denied|expired|失败|取消/;

// ── CSV ──
function parseCsv(text) {
  const sample = text.slice(0, 5000);
  const sep = [',', ';', '\t', '|'].map(s => [s, sample.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"' && !cell.trim()) { quoted = true; cell = ''; }
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const wiseHistory = names => ['direction', 'source amount (after fees)', 'target amount (after fees)'].every(n => names.includes(n));

function readCsv(buffer, ctx) {
  const decodings = buffer[0] === 0xff && buffer[1] === 0xfe ? ['utf-16le'] : ['utf-8', 'windows-1252', 'gb18030', 'big5'];
  for (const encoding of decodings) {
    let text;
    try { text = new TextDecoder(encoding, {fatal: encoding === 'utf-8'}).decode(buffer); } catch { continue; }
    const rows = parseCsv(text);
    for (let i = 0; i < Math.min(rows.length, 40); i++) {
      const names = rows[i].map(c => fold(c).replace(/^\ufeff/, ''));
      if (wiseHistory(names)) return wiseRows(names, rows.slice(i + 1), ctx);
      const cols = rows[i].map(header);
      const has = k => cols.some(c => c?.key === k);
      if (has('date') && (has('amount') || has('credit') || has('debit') || has('net'))) return csvRows(cols, rows.slice(i + 1), text, ctx);
    }
  }
  throw new Unreadable('format');
}

const DATE_ORDER = [/finish|complet|settle/, /booking|posting|posted|operation|operacion|记账|記賬/, /^date|^fecha|日期/, /creat|value|valeur|valor/];
function csvRows(cols, rows, text, ctx) {
  const all = key => cols.map((c, i) => c?.key === key ? i : -1).filter(i => i >= 0);
  const one = key => all(key)[0] ?? -1;
  const dates = all('date').sort((a, b) => { const r = i => { const n = DATE_ORDER.findIndex(re => re.test(cols[i].name)); return n < 0 ? 9 : n; }; return r(a) - r(b); });
  const at = {credit: one('credit'), debit: one('debit'), amount: one('amount'), net: one('net'), fee: one('fee'), balance: one('balance'), currency: one('currency'), status: one('status'), impact: one('impact')};
  const gross = at.amount >= 0 ? at.amount : at.credit < 0 && at.debit < 0 ? at.net : -1;
  const words = all('description').sort((a, b) => (/^(type|transaction type|note|memo)$/.test(cols[a].name) ? 1 : 0) - (/^(type|transaction type|note|memo)$/.test(cols[b].name) ? 1 : 0));
  const typeCol = cols.findIndex(c => c && /^(type|transaction type)$/.test(c.name));
  const amountCols = [at.credit, at.debit, gross, at.net, at.fee, at.balance].filter(i => i >= 0);
  const comma = commaDecimals(rows.flatMap(r => amountCols.map(i => tidy(r[i]))));
  const read = (r, i) => i < 0 ? null : money(r[i], comma);
  const headCurrency = cols.find(c => c?.currency)?.currency;
  const currencyOfFile = ctx.currency || headCurrency || (at.currency < 0 ? findCurrency(text) : null);
  const items = [];
  for (const r of rows) {
    if (r.every(c => !c.trim())) continue;
    if (at.status >= 0 && CLOSED.test(fold(r[at.status]))) continue;
    if (at.impact >= 0 && /memo/.test(fold(r[at.impact]))) continue;
    const day = dates.map(i => startDate(tidy(r[i]), ctx.month)).find(Boolean);
    const label = tidy([...new Set(words.map(i => tidy(r[i])).filter(Boolean))].join(' · '));
    let amount = gross >= 0 ? read(r, gross) : null;
    if (amount === null || gross < 0) {
      const inn = read(r, at.credit), out = read(r, at.debit);
      if (inn || out) amount = M.round(Math.abs(inn || 0) - Math.abs(out || 0));
    }
    const balance = read(r, at.balance);
    if (!day || !amount) { if (day || amount) items.push({skip: true, label, balance}); continue; }
    const currency = isCurrency(r[at.currency]) ? r[at.currency].trim().toUpperCase() : currencyOfFile;
    const type = typeCol >= 0 ? fold(r[typeCol]) : '';
    const hint = /payout|withdrawal/.test(type) && at.net >= 0 ? 'transfer' : /currency conversion|^exchange$|top.?up/.test(type) ? 'transfer' : null;
    const move = {day, label, amount, currency, balance, hint};
    items.push(move);
    // Fee kept by the payment platform: what separates gross from net, or the fee column on its own.
    const net = read(r, at.net), fee = read(r, at.fee);
    const cost = gross !== at.net && net !== null ? M.round(net - amount) : fee ? -Math.abs(fee) : 0;
    if (cost && (at.net >= 0 || at.balance >= 0)) move.cost = cost;
    if (move.cost) items.push({day, label: 'Fee · ' + label, amount: cost, currency, balance: null, hint: 'fees', fee: true});
  }
  return finish(items, ctx);
}
function wiseRows(names, rows, ctx) {
  const col = n => names.indexOf(n), get = (r, n) => tidy(r[col(n)]);
  const items = [];
  for (const r of rows) {
    if (r.length < 5 || CLOSED.test(fold(get(r, 'status')))) continue;
    const day = startDate(get(r, 'finished on') || get(r, 'created on'), ctx.month), direction = get(r, 'direction').toUpperCase();
    if (!day) { items.push({skip: true}); continue; }
    const out = money(get(r, 'source amount (after fees)'), false), inn = money(get(r, 'target amount (after fees)'), false);
    const from = get(r, 'source currency').toUpperCase(), to = get(r, 'target currency').toUpperCase();
    const ref = get(r, 'reference');
    const label = tidy([direction === 'IN' ? get(r, 'source name') : get(r, 'target name'), ref].filter(Boolean).join(' · '));
    if (direction !== 'IN' && out) items.push({day, label: label || 'Wise', amount: -Math.abs(out), currency: from, hint: direction === 'NEUTRAL' ? 'transfer' : null});
    if (direction !== 'OUT' && inn) items.push({day, label: label || 'Wise', amount: Math.abs(inn), currency: to, hint: direction === 'NEUTRAL' ? 'transfer' : null});
    const fee = money(get(r, 'source fee amount'), false);
    if (fee) items.push({day, label: tidy('Fee · ' + label), amount: -Math.abs(fee), currency: (get(r, 'source fee currency') || from).toUpperCase(), hint: 'fees'});
  }
  return finish(items, ctx);
}

// ── PDF ──
const photo = async image => layout((await require('./accounting-ocr').words(image)).map(w => ({...w, str: w.str
  // A decimal point too faint to be read: 2,41800 or 95,542 60. The running balance then proves the amount.
  .replace(/^(\d{1,3}(?:[.,]\d{3})*[.,]\d{3})(\d{2})$/, '$1.$2').replace(/^(\d[\d.,]*) (\d{2})$/, '$1.$2')})));
// Words with their position → rows of cells.
function layout(items) {
  const rows = [];
  for (const it of items.filter(i => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x)) {
    const row = rows.at(-1);
    if (row && Math.abs(row.y - it.y) <= Math.max(2, (it.fontSize || 8) * (it.confidence ? 0.5 : 0.35))) { row.items.push(it); if (it.confidence) row.y = row.items.reduce((s, i) => s + i.y, 0) / row.items.length; }
    else rows.push({y: it.y, items: [it]});
  }
  return rows.map(({y, items}) => {
    const cells = [];
    for (const it of items.sort((a, b) => a.x - b.x)) {
      const last = cells.at(-1), gap = last ? it.x - last.right : 0, size = it.fontSize || 8;
      // A photo gives whole phrases. In a PDF, pieces of one word or sentence stay together; a wider gap starts a new column.
      const figure = last && gap > size * 0.4 && [last.text, it.str].some(t => NUMBER.test(t.trim()) && /[.,]\d{2}(?!\d)/.test(t));
      if (last && !it.confidence && !figure && gap < size * 0.9) { last.text += (gap > size * 0.12 && !/\s$/.test(last.text) ? ' ' : '') + it.str; last.right = Math.max(last.right, it.x + it.width); }
      else cells.push({text: it.str, x: it.x, right: it.x + it.width});
    }
    for (const c of cells) c.text = tidy(c.text);
    return {y, confidence: Math.min(1, ...items.map(i => i.confidence ?? 1)), cells: cells.filter(c => c.text), text: tidy(cells.map(c => c.text).join(' '))};
  });
}
async function pdfRows(buffer) {
  const {getDocumentProxy, extractTextItems, extractImages} = await import('unpdf');
  let doc;
  try { doc = await getDocumentProxy(new Uint8Array(buffer)); } catch (e) { throw new Unreadable(/password/i.test(e.name + e.message) ? 'password' : 'format'); }
  try {
    if (doc.numPages > MAX_PAGES) throw new Unreadable('too_long');
    const {items: pages} = await extractTextItems(doc);
    if (pages.flat().reduce((n, i) => n + i.str.trim().length, 0) >= 40) return pages.map(layout);
    // No text inside: a scan. Read the picture of each page.
    if (doc.numPages > MAX_SCANS) throw new Unreadable('scan');
    const out = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const image = (await extractImages(doc, n)).sort((a, b) => b.width * b.height - a.width * a.height)[0];
      if (image) out.push(await photo(image));
    }
    return Object.assign(out, {photo: true});
  } finally { await doc.destroy?.(); }
}

const OPENING = /(opening|previous|beginning|starting) balance|balance from previous statement|(bal\.?|balance) b\/?f|alter kontostand|balance (b\/?f|brought forward)|b\/f balance|solde (initial|precedent|d'ouverture|anterieur)|ancien solde|saldo (inicial|anterior)|承上|上期[余結结]|期初/;
const CLOSING = /neuer kontostand|(closing|ending|final|new) balance|balance (c\/?f|carried forward)|c\/f balance|solde (final|de cloture)|nouveau solde|saldo final|期末|本期[余結结]/;
// The first one opens the period, the last one closes it: Solde créditeur au 31.10.2026
const DATED_BALANCE = /^solde (crediteur |debiteur )?(au|en euros au|du)\b/;
const TOTAL = /^(sub)?totals?\b|^total (des|de)|合计|合計|总计|總計/;

function columnsOf(row) {
  const cols = [];
  const cells = row.cells.flatMap(c => {
    if (header(c.text)) return [c];
    // Two titles read as one ("Deposit Withdrawal").
    const cut = [...c.text.matchAll(/ /g)].map(m => m.index).find(i => header(c.text.slice(0, i)) && header(c.text.slice(i + 1)));
    if (!cut) return [c];
    const x = c.x + (c.right - c.x) * cut / c.text.length;
    return [{text: c.text.slice(0, cut), x: c.x, right: x}, {text: c.text.slice(cut + 1), x, right: c.right}];
  });
  for (const c of cells) {
    const h = header(c.text);
    if (h && ['date', 'description', 'credit', 'debit', 'amount', 'net', 'fee', 'balance'].includes(h.key)) cols.push({...h, x: c.x, right: c.right});
  }
  const has = k => cols.some(c => c.key === k);
  const moves = ['credit', 'debit', 'amount'].filter(has).length;
  if (!moves || cols.length < 2 || !(has('date') || has('description'))) return null;
  // Gross, fee, net (PayPal): the net amount is what moves the balance.
  if (has('net') && moves) { for (const c of cols) if (c.key === 'amount') c.key = 'gross'; for (const c of cols) if (c.key === 'net') c.key = 'amount'; }
  // Wise prints Incoming, Outgoing, Amount: that last one is the running balance.
  if (has('credit') && has('debit') && has('amount') && !has('balance')) cols.find(c => c.key === 'amount').key = 'balance';
  return cols;
}

// One document can hold several accounts (HKD current, HKD savings, USD savings): each opening balance after
// some movements starts another one. They are read apart, and all of them must add up.
function readStatementPdf(pages, ctx) {
  const rows = pages.flat(), printed = printedMonth(rows), found = findCurrency(rows.map(r => r.text).join('\n'));
  const parts = [[]];
  let head = null, moved = false, quiet = 0; // quiet: rows since the last movement or closing balance
  for (const row of rows) {
    const plain = fold(row.text), figures = row.cells.some(c => NUMBER.test(c.text) && /[.,]\d{2}(?!\d)/.test(c.text));
    const part = parts.at(-1);
    if (columnsOf(row)) head = row;
    if (moved && OPENING.test(plain) && !CLOSING.test(plain)) {
      const title = part.splice(part.length - quiet);
      parts.push([...title.some(r => columnsOf(r)) || !head ? [] : [head], ...title, row]);
      moved = false;
    } else {
      part.push(row);
      if (figures && head && !OPENING.test(plain)) { moved = true; quiet = 0; continue; }
    }
    quiet++;
  }
  if (parts.length === 1) return readAccount(pages, ctx, printed);
  let currency = ctx.currency;
  let read = [];
  for (const part of parts) {
    const at = part.findIndex(r => OPENING.test(fold(r.text)));
    const named = findCurrency((at < 0 ? part : part.slice(0, at + 1)).map(r => r.text).join('\n'));
    currency = ctx.currency || named || currency || found;
    try { read.push(readAccount(Object.assign([part], {photo: pages.photo}), {...ctx, currency}, printed)); }
    catch (e) { if (e.reason !== 'empty') throw e; } // an account without movements
  }
  if (read.some(r => r.lines.length)) read = read.filter(r => r.lines.length); else read = read.slice(0, 1);
  if (!read.length) throw new Unreadable('empty');
  if (read.length === 1) return read[0];
  const same = new Set(read.map(r => r.details.currency)).size === 1;
  return {document_type: 'statement', lines: read.flatMap(r => r.lines), details: {currency: same ? read[0].details.currency : null, opening_balance: null, closing_balance: null, rejected: 0, accounts: read.length}};
}
function readAccount(pages, ctx, printed) {
  const all = pages.flat(), text = all.map(r => r.text).join('\n');
  if (text.replace(/\s/g, '').length < 40) throw new Unreadable('scan');
  const comma = commaDecimals(all.flatMap(r => r.cells.map(c => c.text).filter(t => NUMBER.test(t))));
  const decimal = t => NUMBER.test(t) && /[.,]\d{2}(?!\d)/.test(t);
  // Rows dated without a year take it from the dates printed in full. None at all: do not guess.
  ctx = {...ctx, month: printed || ctx.month};
  let cols = null, opening = null, closing = null, currency = ctx.currency;
  const events = [];
  for (const rows of pages) for (const row of rows) {
    const found = columnsOf(row);
    if (found) { cols = found; currency = currency || found.find(c => c.currency)?.currency || null; events.push({header: true}); continue; }
    const plain = fold(row.text);
    const amounts = row.cells.filter(c => decimal(c.text));
    const last = amounts.length ? money(amounts.at(-1).text, comma) : null;
    // Amount printed after the words of a balance; one row can hold both balances.
    const after = re => {
      const m = plain.match(re)?.index, t = m === undefined ? null : plain.slice(m).match(/(?<![\d.,])([-+−–] ?)?(?:[a-z]{3} |hk\$|us\$|[$€£¥])?((?:\d{1,3}(?: \d{3})+|\d{1,3}(?:[,.'’]\d{3})+|\d+)[.,]\d{2})(?![\d.,]*\d)( ?dr\b)?/);
      return m === undefined ? undefined : amounts.length === 1 ? last : t ? money((t[1] || '') + t[2] + (t[3] || ''), comma) : last;
    };
    const dated = DATED_BALANCE.test(plain), start = dated && opening === null ? after(DATED_BALANCE) : after(OPENING), end = dated && opening !== null ? after(DATED_BALANCE) : after(CLOSING);
    if (start !== undefined || end !== undefined || dated) {
      const sign = /^solde debiteur/.test(plain) ? v => -Math.abs(v) : v => v;
      if (opening === null && start !== undefined && start !== null) opening = sign(start);
      if (end !== undefined && end !== null) closing = sign(end);
      events.push({stop: true}); continue;
    }
    if (!cols || TOTAL.test(plain)) { if (cols) events.push({stop: true}); continue; }
    const day = startDate(row.text, ctx.month);
    let label = row.text.slice(day?.length || 0), balance = null, amount = null, signed = false;
    const valueCols = cols.filter(c => !['date', 'description'].includes(c.key));
    let drift = null;
    for (const c of amounts) {
      const col = valueCols.map(v => [v, Math.min(Math.abs(v.right - c.right), Math.abs(v.x - c.x))]).sort((a, b) => a[1] - b[1])[0][0];
      const value = money(c.text, comma);
      label = label.replace(c.text, ' ');
      if (pages.photo) { drift = c.right - col.right; col.right = c.right; col.x = c.x; col.seen = row; }
      if (['gross', 'fee', 'net'].includes(col.key)) continue;
      if (col.key === 'balance') balance = value;
      else { amount = col.key === 'debit' ? -Math.abs(value) : col.key === 'credit' ? Math.abs(value) : value; signed = !pages.photo && col.key !== 'amount' || /[-+−–(]|CR$|DR$/i.test(c.text); }
    }
    // Columns lean on a photo: follow them from one row to the next.
    if (drift !== null) for (const v of valueCols) if (v.seen !== row) { v.right += drift; v.x += drift; }
    // A second date on the row (value date) is not part of the label.
    label = tidy(label); const second = startDate(label, ctx.month); if (day && second) label = tidy(label.slice(second.length));
    label = label.replace(/ (completed|[A-Z]{3})$/i, (all, w) => /completed/i.test(w) || isCurrency(w) && w === w.toUpperCase() ? '' : all);
    if (/^(20\d\d ?)+$/.test(label)) label = ''; // the year of a date cut over two rows
    events.push({day, label, amount, balance, signed, y: row.y});
  }
  const moves = events.filter(e => e.amount);
  if (!cols) throw new Unreadable('format');
  if (!moves.length) {
    // An account without movements: the statement proves it when both balances are printed and equal.
    if (pages.photo || opening === null || opening !== closing || events.some(e => typeof e.balance === 'number' && e.balance !== opening)) throw new Unreadable('empty');
    return {document_type: 'statement', details: {currency: currency || findCurrency(text), opening_balance: opening, closing_balance: closing, rejected: 0}, lines: []};
  }
  if (!printed && events.some(e => e.day?.yearless)) throw new Unreadable('format');
  const items = [];
  // Wise style: the movement first, its date on the row below.
  const below = moves.filter(e => !e.day).length > moves.length / 2 &&
    events.filter((e, i) => e.amount && !e.day && events.slice(i + 1, i + 4).find(n => n.day && !n.amount)).length > moves.length / 2;
  let day = null, item = null, waiting = [];
  events.forEach((e, i) => {
    if (e.header || e.stop) { item = null; waiting = []; return; }
    if (below) {
      if (e.amount) { item = {label: e.label, amount: e.amount, balance: e.balance, signed: e.signed}; items.push(item); }
      else if (item && !item.day && e.day) { item.day = e.day; item.label = tidy(item.label + ' · ' + e.label); }
      else if (item && !item.day && e.label) item.label = tidy(item.label + ' ' + e.label);
      return;
    }
    if (e.day) {
      // Text between two dated rows goes to the nearest one: a label on several lines can start above its date.
      const above = [];
      while (waiting.length && (!item || Math.abs(waiting.at(-1).y - e.y) < Math.abs((waiting.at(-2) || item).y - waiting.at(-1).y))) above.unshift(waiting.pop());
      if (item && waiting.length) item.label = tidy(item.label + ' ' + waiting.map(w => w.label).join(' '));
      day = e.day; waiting = above; item = null;
    }
    if (e.amount) {
      item = {day, label: tidy([...waiting.map(w => w.label), e.label].join(' ')), amount: e.amount, balance: e.balance, signed: e.signed, y: e.y};
      waiting = []; items.push(day ? item : {skip: true});
    } else if (e.label && waiting.length < 4) waiting.push(e);
  });
  if (item && waiting.length && !below) item.label = tidy(item.label + ' ' + waiting.slice(0, 2).map(w => w.label).join(' '));
  currency = currency || findCurrency(text);
  for (const x of items) { x.currency = currency; if (!x.skip && !x.day) x.skip = true; }
  return finish(items, ctx, {opening, closing, printed, photo: pages.photo});
}

// Follow the running balance: it proves the sign of a movement, and points at the rows that do not add up.
function checkBalances(items, opening, photo) {
  const run = (list, start) => {
    let prev = start, sum = 0, good = 0, bad = 0;
    const out = [];
    for (const x of list) {
      if (x.fee) { out.push(null); continue; } // already counted with its movement
      sum += x.amount + (x.cost || 0);
      if (x.balance === null || x.balance === undefined) { out.push(null); continue; }
      if (prev === null) { out.push(null); prev = x.balance; sum = 0; continue; }
      const ok = Math.abs(prev + sum - x.balance) < 0.011;
      ok ? good++ : bad++; out.push(ok); prev = x.balance; sum = 0;
    }
    return {out, good, bad};
  };
  for (const x of items) if (!x.signed && (x.amount > 0 || photo)) x.loose = true;
  // Unsigned amounts: take the sign that makes the balance move the right way.
  if (items.some(x => x.loose)) {
    let prev = opening;
    for (const x of items) {
      if (x.loose && prev !== null && typeof x.balance === 'number' && Math.abs(prev - x.amount - x.balance) < 0.011) x.amount = -x.amount;
      if (typeof x.balance === 'number') prev = x.balance;
    }
  }
  const down = run(items, opening), up = run([...items].reverse(), opening);
  return up.good > down.good ? {...up, out: up.out.reverse(), reversed: true} : down;
}

function finish(items, ctx, found = {}) {
  const rejected = items.filter(x => x.skip && (x.label || x.balance === undefined)).length;
  const moves = items.filter(x => !x.skip);
  if (!moves.length) throw new Unreadable('empty');
  if (moves.length > MAX_LINES) throw new Unreadable('too_long');
  if (moves.some(x => !x.currency)) throw new Unreadable('currency');
  const order = dayOrder(moves.map(x => x.day), ctx.month);
  const currencies = [...new Set(moves.map(x => x.currency))];
  const details = {currency: currencies.length === 1 ? currencies[0] : null, opening_balance: found.opening ?? null, closing_balance: found.closing ?? null, rejected};
  let checked = null;
  for (const c of currencies) {
    const list = moves.filter(x => x.currency === c), result = checkBalances(list, currencies.length === 1 ? found.opening ?? null : null, found.photo);
    list.forEach((x, i) => { x.gap = result.out[i] === false; });
    if (currencies.length > 1) continue;
    checked = result;
    const withBalance = (result.reversed ? [...list].reverse() : list);
    const first = withBalance.find(x => !x.fee), last = withBalance.findLast(x => typeof x.balance === 'number');
    if (details.opening_balance === null && typeof first.balance === 'number') details.opening_balance = M.round(first.balance - first.amount - (first.cost || 0));
    if (details.closing_balance === null && last) {
      const after = withBalance.slice(withBalance.indexOf(last) + 1).filter(x => !x.fee).reduce((s, x) => s + x.amount + (x.cost || 0), 0);
      details.closing_balance = M.round(last.balance + after);
    }
  }
  const unsigned = moves.some(x => x.loose) && !(checked?.good) && !moves.some(x => x.amount < 0);
  const lines = [];
  for (const x of moves) {
    const date = settle(x.day, order, ctx.month);
    if (!date) { details.rejected++; continue; }
    const description = x.label.replace(/(\b1 [A-Z]{3} = [\d.,]*\d).*$/, '$1').replace(/\s*\bPage \d+ (of|sur|de) \d+\b.*$/i, '').slice(0, 200) || '—', amount = M.round(x.amount);
    const {category, flag} = categorise(description, amount, x.hint, ctx.learned);
    lines.push({line_date: date, description, amount, currency: x.currency, category,
      flag, excluded: false});
  }
  if (!lines.length) throw new Unreadable('empty');
  // A movement more than a year away from the dates of the statement is a date read wrong.
  if (found.printed && lines.some(l => Math.abs(Date.parse(l.line_date) - Date.parse(found.printed)) > 400 * 864e5)) throw new Unreadable('format');
  // Read completely or not at all.
  if (unsigned || moves.some(x => x.gap)) throw new Unreadable('balance');
  const check = M.balanceCheck(details, lines);
  if (check && !check.ok) throw new Unreadable('balance');
  // A photo must prove itself: printed opening balance, a balance after the last movement, dates in order.
  if (found.photo) {
    const dates = lines.map(l => l.line_date), up = dates.every((d, i) => !i || d >= dates[i - 1]), down = dates.every((d, i) => !i || d <= dates[i - 1]);
    const ends = moves.at(checked?.reversed ? 0 : -1);
    if (!checked?.good || found.opening === null || typeof ends.balance !== 'number' || !(up || down) || details.rejected) throw new Unreadable('balance');
  }
  return {document_type: 'statement', details, lines};
}

// ── Invoice ──
const GRAND = [/(total|amount|balance) (due|payable)|net a payer|total a pagar|montant du|importe total/, /grand total|total ttc|total amount|montant total|total \(?incl|invoice total/, /^total\b|\btotal ?:?$|总计|總計|合计|合計/];
function readInvoicePdf(pages, ctx) {
  const rows = pages.flat(), text = rows.map(r => r.text).join('\n');
  if (text.replace(/\s/g, '').length < 20) throw new Unreadable('scan');
  const details = {number: null, date: null, customer: null, total: null, currency: ctx.currency || findCurrency(text)};
  const number = text.match(/(?:invoice|facture|factura|inv|发票|發票)[ \t]*(?:number|num[ée]ro|n[úu]mero|no|n[°ºo]|num|#|号|號)?[ \t.:#°º]*\n?[ \t]*([A-Z]{0,8}[-/_]?\d[A-Z0-9/_-]{1,24})/i);
  if (number) details.number = number[1];
  const found = [];
  for (const row of rows) {
    const plain = fold(row.text);
    for (let i = 0; i < row.text.length; i++) {
      if (i && /[A-Za-z0-9À-ÿ/.-]/.test(row.text[i - 1])) continue;
      const d = startDate(row.text.slice(i), ctx.month);
      if (d && !d.yearless && (d.date || d.a)) { found.push({...d, score: /due|echeance|vencimiento|到期/.test(plain) ? 0 : /date|fecha|issued|emis|日期/.test(plain) ? 2 : 1}); break; }
    }
  }
  const order = dayOrder(found, ctx.month);
  details.date = settle(found.sort((a, b) => b.score - a.score)[0], order);
  const values = rows.flatMap(r => r.cells.map(c => c.text)), comma = commaDecimals(values.filter(v => /\d[.,]\d{1,2}\D*$/.test(v)));
  for (const re of GRAND) {
    const row = rows.filter(r => re.test(fold(r.text)) && !/sub ?-?total|sous-total|total ht\b/.test(fold(r.text))).filter(r => r.confidence >= 0.9).map(r => (r.text.match(/\d[\d ,.'’\u00a0\u202f]*[.,]\d{2}(?!\d)/g) || []).at(-1)).filter(Boolean).at(-1);
    if (row) { details.total = Math.abs(money(row, comma)); break; }
  }
  const to = rows.findIndex(r => /^(bill(ed)? to|invoice to|customer|client|factur[ée]e? [àa]|cliente|facturar a|客户|客戶)(?![A-Za-z])/i.test(r.text) || r.cells.some(c => /^(bill(ed)? to|factur[ée]e? [àa]|cliente|customer|client) ?:?$/i.test(c.text)));
  if (to >= 0) {
    const cell = rows[to].cells.find(c => /bill|customer|client|factur|客/i.test(c.text)), inline = cell.text.match(/:\s*(.{2,})$/);
    const under = rows[to + 1]?.cells.slice().sort((a, b) => Math.abs(a.x - cell.x) - Math.abs(b.x - cell.x))[0];
    details.customer = tidy(inline?.[1] || under?.text || '').slice(0, 160) || null;
  }
  if (!details.total || !details.date || !details.currency) throw new Unreadable('invoice');
  return {document_type: 'sales_invoice', details, lines: []};
}

// kind: 'statement' or 'sales_invoice' when known, else found from the document. month: the month they chose (YYYY-MM-01). currency: set by the team when the file does not say.
async function read({buffer, mime, kind, month, currency, learned}) {
  const ctx = {month, currency: isCurrency(currency) ? currency.toUpperCase() : null, learned};
  if (mime === 'text/csv') { return readCsv(buffer, ctx); }
  const image = mime.startsWith('image/');
  const pages = image ? Object.assign([await photo(buffer).catch(e => { throw e.ocr ? e : new Unreadable('photo'); })], {photo: true}) : await pdfRows(buffer);
  const looksInvoice = !kind && /\b(invoice|facture|factura)\b|发票|發票/i.test(pages.flat().slice(0, 25).map(r => r.text).join('\n'));
  try {
    if (kind === 'sales_invoice') return readInvoicePdf(pages, ctx);
    try { return readStatementPdf(pages, ctx); }
    catch (e) { if (looksInvoice && ['format', 'empty'].includes(e.reason)) return readInvoicePdf(pages, ctx); throw e; }
  }
  catch (e) {
    // Ask for a sharper photo, or for the PDF of the bank. Only the currency is worth a question.
    if (pages.photo && e.reason && e.reason !== 'currency') throw new Unreadable(image ? 'photo' : 'scan');
    throw e;
  }
}
module.exports = {read, Unreadable, labelKey, money, startDate, categorise, parseCsv};
