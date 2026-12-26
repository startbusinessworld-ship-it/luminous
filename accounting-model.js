// Client accounting: pure calculations shared by the server, the client space, the admin and the tests.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LuminosAccounting = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const INCOME = ['sales', 'other_income'];
  // other_expense: not recognised, waiting for someone to choose. misc: chosen as "other".
  const EXPENSE = ['goods', 'shipping', 'ads', 'software', 'salaries', 'services', 'hotels', 'flights', 'transport', 'meals', 'rent', 'telecom', 'company', 'fees', 'cash', 'misc', 'other_expense'];
  // Money that moves without being income or a cost: transfers between own accounts, owner funds in or out.
  const NEUTRAL = ['transfer', 'owner'];
  const CATEGORIES = [...INCOME, ...EXPENSE, ...NEUTRAL];
  const HKD_PER_USD = 7.8; // linked exchange rate, used for the tax band and when no rate is stored
  const PEGGED = {USD: 1, HKD: 1 / HKD_PER_USD, AED: 1 / 3.6725};
  const DAY = 864e5;
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const time = d => Date.parse(d + 'T00:00:00Z');
  const monthOf = d => d.slice(0, 7) + '-01';

  const counts = l => !l.excluded;
  // rates: {'2026-11-01': {EUR: 1.1, …}}, value of 1 unit in USD.
  const rateOf = (l, rates) => l.currency === 'USD' ? 1 : Number(rates?.[monthOf(l.line_date)]?.[l.currency]) || PEGGED[l.currency] || null;

  // Figures in USD. Currencies without a rate are left out and listed in missing.
  function totals(lines, rates) {
    const byCategory = {}, missing = new Set();
    for (const l of lines.filter(counts)) {
      const rate = rateOf(l, rates);
      if (!rate) { missing.add(l.currency); continue; }
      byCategory[l.category] = (byCategory[l.category] || 0) + Number(l.amount) * rate;
    }
    for (const k in byCategory) byCategory[k] = round(byCategory[k]);
    const sum = keys => round(keys.reduce((s, k) => s + (byCategory[k] || 0), 0));
    const income = sum(INCOME), expense = round(0 - sum(EXPENSE));
    return {income, expense, result: round(income - expense), byCategory, missing: [...missing].sort()};
  }

  // Estimated Hong Kong profits tax of a year (USD in, USD out): 8.25% on the first HK$2 million, 16.5% above.
  // Only an offshore claim accepted by the tax office brings it to zero.
  function estimatedTax(profit, taxStatus) {
    if (taxStatus === 'offshore_confirmed' || !(profit > 0)) return 0;
    const band = 2000000 / HKD_PER_USD;
    return round(Math.min(profit, band) * 0.0825 + Math.max(0, profit - band) * 0.165);
  }

  function year(lines, y, rates, taxStatus) {
    const mine = lines.filter(l => Number(l.line_date.slice(0, 4)) === y), all = totals(mine, rates);
    const months = Array.from({length: 12}, (_, i) => {
      const month = y + '-' + String(i + 1).padStart(2, '0') + '-01', list = mine.filter(l => monthOf(l.line_date) === month);
      return {month, count: list.filter(counts).length, ...totals(list, rates)};
    });
    const tax = estimatedTax(all.result, taxStatus);
    return {...all, months, tax, left: round(all.result - tax)};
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
    const receipts = lines.filter(l => counts(l) && Number(l.amount) > 0 && l.category === 'sales');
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
    return {paid, unpaid: list.filter(i => !paid[i.id]).map(i => i.id)};
  }

  // Same movement read from two documents: same day, amount and currency, and labels that look alike
  // (a photo and a PDF never give exactly the same letters).
  const pairsOf = s => { const t = String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), out = []; for (let i = 0; i < Math.max(1, t.length - 1); i++) out.push(t.slice(i, i + 2)); return out; };
  function same(a, b) {
    if (a.line_date !== b.line_date || a.currency !== b.currency || Math.abs(a.amount - b.amount) > 0.001) return false;
    const x = pairsOf(a.description), rest = pairsOf(b.description), total = x.length + rest.length;
    let hits = 0;
    for (const p of x) { const i = rest.indexOf(p); if (i >= 0) { hits++; rest.splice(i, 1); } }
    return 2 * hits / total >= 0.5;
  }
  // Movements already present from another document (overlapping statements) are set aside, so nothing counts twice.
  function markDuplicates(fresh, existing) {
    const stock = new Map(), key = l => l.line_date + Number(l.amount).toFixed(2) + l.currency;
    for (const l of existing) if (l.flag !== 'duplicate') stock.set(key(l), [...stock.get(key(l)) || [], l]);
    return fresh.map(l => {
      const list = stock.get(key(l)) || [], i = list.findIndex(o => same(o, l));
      if (i < 0) return l;
      list.splice(i, 1);
      return {...l, flag: 'duplicate', excluded: true};
    });
  }

  const nextMonth = (m, n = 1) => { const d = new Date(m + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10); };
  // Where a month stands for the team. `x` = {lines, unsure, last (newest movement added), closed_at}; `since` = first month followed.
  // none (before the service) | current (not over yet) | missing | check | ready | closed
  function monthStatus(x, month, since, now) {
    const over = nextMonth(month) <= new Date(now).toISOString().slice(0, 10);
    if (x?.closed_at && !(x.last && Date.parse(x.last) > Date.parse(x.closed_at))) return 'closed';
    if (x?.unsure) return 'check';
    if (!over) return month >= since || x?.lines ? 'current' : 'none';
    if (x?.lines) return 'ready';
    return month >= since ? 'missing' : 'none';
  }
  // What each month holds, for monthStatus. `closed` = {month: date closed}.
  function monthsOf(lines, closed = {}) {
    const out = {}, at = m => out[m] ||= {lines: 0, unsure: 0, last: null};
    for (const l of lines) {
      const x = at(monthOf(l.line_date));
      if (l.file_id) x.lines++;
      if (l.flag === 'unsure') x.unsure++;
      if (l.created_at && (!x.last || l.created_at > x.last)) x.last = l.created_at;
    }
    for (const m in closed) at(m).closed_at = closed[m];
    return out;
  }
  // First month followed: the one of the first document or movement. With none yet, last month's statement is the first expected.
  const firstMonth = (files, lines, now) => [...files.map(f => monthOf(f.uploaded_at)), ...lines.map(l => monthOf(l.line_date))].sort()[0] || previousMonth(now);
  const lastMonths = (now, n) => Array.from({length: n}, (_, i) => nextMonth(monthOf(new Date(now).toISOString()), i - n + 1));

  // First day of the month before the given date (the statement a client sends now).
  function previousMonth(now) {
    const d = new Date(now);
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)).toISOString().slice(0, 10);
  }
  return {INCOME, EXPENSE, NEUTRAL, CATEGORIES, PEGGED, round, monthOf, counts, totals, estimatedTax, year, balanceCheck, matchInvoices, same, markDuplicates, previousMonth, nextMonth, monthStatus, monthsOf, firstMonth, lastMonths};
});
