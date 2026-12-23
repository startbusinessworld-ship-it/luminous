// Client accounting: pure calculations shared by the server, the client space, the admin and the tests.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LuminosAccounting = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const INCOME = ['sales', 'other_income'];
  const EXPENSE = ['goods', 'ads', 'software', 'fees', 'services', 'other_expense'];
  // Money that moves without being income or a cost: transfers between own accounts, owner funds in or out.
  const NEUTRAL = ['transfer', 'owner'];
  const CATEGORIES = [...INCOME, ...EXPENSE, ...NEUTRAL];
  const BASE = 'USD';
  const HKD_PER_USD = 7.8; // linked exchange rate, used only for the tax band and as a default rate
  const DEFAULT_RATES = {USD: 1, HKD: 1 / HKD_PER_USD};
  const DAY = 864e5;
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const time = d => Date.parse(d + 'T00:00:00Z');

  const rateOf = (currency, rates) => currency === BASE ? 1 : Number(rates?.[currency]) || DEFAULT_RATES[currency] || null;
  const counted = lines => lines.filter(l => !l.excluded);

  // Figures of one month in USD. A currency without a rate is listed in missingRates and left out.
  function totals(lines, rates) {
    const byCategory = {}, missing = new Set();
    let entries = 0, toCheck = 0;
    for (const l of lines) {
      if (l.flag) toCheck++;
      if (l.excluded) continue;
      entries++;
      const rate = rateOf(l.currency, rates);
      if (!rate) { missing.add(l.currency); continue; }
      byCategory[l.category] = (byCategory[l.category] || 0) + Number(l.amount) * rate;
    }
    for (const k in byCategory) byCategory[k] = round(byCategory[k]);
    const sum = keys => round(keys.reduce((s, k) => s + (byCategory[k] || 0), 0));
    const income = sum(INCOME), expense = round(0 - sum(EXPENSE));
    return {currency: BASE, income, expense, result: round(income - expense), byCategory, entries, toCheck, missingRates: [...missing].sort()};
  }

  // Estimated Hong Kong profits tax of a year (USD in, USD out): 8.25% on the first HK$2 million, 16.5% above.
  // Only an offshore claim accepted by the tax office brings it to zero.
  function estimatedTax(profit, taxStatus) {
    if (taxStatus === 'offshore_confirmed' || !(profit > 0)) return 0;
    const band = 2000000 / HKD_PER_USD;
    return round(Math.min(profit, band) * 0.0825 + Math.max(0, profit - band) * 0.165);
  }

  // Published months of one calendar year.
  function year(months, y, taxStatus) {
    const list = months.filter(m => m.totals && Number(m.month.slice(0, 4)) === y).sort((a, b) => a.month < b.month ? -1 : 1);
    const byCategory = {};
    let income = 0, expense = 0;
    for (const {totals: t} of list) {
      income += t.income; expense += t.expense;
      for (const k in t.byCategory) byCategory[k] = round((byCategory[k] || 0) + t.byCategory[k]);
    }
    const result = round(income - expense), tax = estimatedTax(result, taxStatus);
    return {months: list, income: round(income), expense: round(expense), result, tax, left: round(result - tax), byCategory};
  }

  // Does opening balance + movements = closing balance? null when the statement does not give both.
  function balanceCheck(details, lines) {
    const open = details?.opening_balance, close = details?.closing_balance;
    if (typeof open !== 'number' || typeof close !== 'number') return null;
    const moves = lines.filter(l => l.currency === details.currency).reduce((s, l) => s + Number(l.amount), 0);
    const gap = round(close - open - moves);
    return {ok: Math.abs(gap) < 0.01, gap};
  }

  // Pair issued invoices with money received: invoice number in the label, or the amount (up to 4% less, for payment fees).
  function matchInvoices(invoices, lines) {
    const receipts = counted(lines).filter(l => Number(l.amount) > 0 && l.category === 'sales');
    const used = new Set(), paid = {};
    const key = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const list = invoices.filter(i => i.details?.total > 0 && i.details.date).sort((a, b) => a.details.date < b.details.date ? -1 : 1);
    const pass = test => { for (const inv of list) {
      if (paid[inv.id]) continue;
      const line = receipts.find(l => !used.has(l.id) && l.currency === inv.details.currency && test(inv.details, l));
      if (line) { used.add(line.id); paid[inv.id] = line.id; }
    } };
    const near = (d, l) => { const gap = (time(l.line_date) - time(d.date)) / DAY; return gap >= -15 && gap <= 120; };
    pass((d, l) => key(d.number).length >= 4 && key(l.description).includes(key(d.number)));
    pass((d, l) => near(d, l) && Math.abs(d.total - l.amount) < 0.01);
    pass((d, l) => near(d, l) && l.amount < d.total && l.amount >= d.total * 0.96);
    return {paid, unpaid: list.filter(i => !paid[i.id]).map(i => i.id), withoutInvoice: receipts.filter(l => !used.has(l.id)).map(l => l.id)};
  }

  // Same movement already present from another file (overlapping statements): mark it so it is not counted twice.
  function markDuplicates(fresh, existing) {
    const id = l => [l.line_date, Number(l.amount).toFixed(2), l.currency, String(l.description).toLowerCase().replace(/\s+/g, ' ').trim()].join('|');
    const stock = new Map();
    for (const l of existing) if (!(l.excluded && l.flag === 'duplicate')) stock.set(id(l), (stock.get(id(l)) || 0) + 1);
    return fresh.map(l => {
      const left = stock.get(id(l)) || 0;
      if (!left) return l;
      stock.set(id(l), left - 1);
      return {...l, flag: 'duplicate', excluded: true};
    });
  }

  // First day of the month before the given date (the month to send now).
  function previousMonth(now) {
    const d = new Date(now);
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)).toISOString().slice(0, 10);
  }
  return {INCOME, EXPENSE, NEUTRAL, CATEGORIES, BASE, DEFAULT_RATES, round, rateOf, totals, estimatedTax, year, balanceCheck, matchInvoices, markDuplicates, previousMonth};
});
