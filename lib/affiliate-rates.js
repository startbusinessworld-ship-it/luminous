// What an affiliate earns, set by the admin in /admin > Affiliés > Montants: one amount per offer for everybody, and other
// amounts for some affiliates. Saved in admin_settings.affiliate_rates as {standard: {...}, affiliates: {id: {...}}}.
const {PLANS} = require('./plans');

// Amounts in dollars per paid order, until the admin saves others. `accounting` is a percentage of each monthly payment.
// formation-2 (two years) is no longer sold, but its orders can still be paid.
const DEFAULTS = {'formation-1': 150, 'formation-complete': 250, 'formation-growth': 250, renewal: 80, 'formation-2': 250, accounting: 50};
// An affiliate never earns more than the price of the offer: this also stops a typing mistake.
const MAX = {...Object.fromEntries(Object.entries(PLANS).map(([k, p]) => [k, p.amount / 100])), renewal: PLANS['formation-growth'].amount / 100, 'formation-2': 2490, accounting: 100};
const KEY = 'affiliate_rates';

// A failed read throws: Stripe then sends its event again, and no wrong amount is recorded.
async function read(sb) {
  const {data, error} = await sb.from('admin_settings').select('value').eq('key', KEY).maybeSingle();
  if (error) throw error;
  const saved = data?.value ? JSON.parse(data.value) : {};
  return {standard: {...DEFAULTS, ...saved.standard}, affiliates: saved.affiliates || {}};
}
const ratesOf = (all, affiliateId) => ({...all.standard, ...all.affiliates[affiliateId]});
// Commission in dollars for one payment; `cents` is what the client paid (only used by the monthly accounting).
const amountFor = (rates, plan, cents) => plan === 'accounting' ? Math.round(cents * rates.accounting / 100) / 100 : rates[plan] ?? null;

// `values`: {offer: amount}. For one affiliate, an empty amount means "like everybody".
async function save(sb, affiliateId, values) {
  const bad = message => Object.assign(new Error(message), {status: 400}), clean = {};
  for (const plan of Object.keys(DEFAULTS)) {
    const value = values?.[plan];
    if (value === null || value === undefined || value === '') { if (affiliateId) continue; throw bad('Il manque un montant'); }
    const n = Number(value);
    if (!(n >= 0 && n <= MAX[plan])) throw bad('Montant invalide');
    clean[plan] = Math.round(n * 100) / 100;
  }
  const all = await read(sb);
  if (!affiliateId) all.standard = clean;
  else if (Object.keys(clean).length) all.affiliates[affiliateId] = clean;
  else delete all.affiliates[affiliateId];
  const {error} = await sb.from('admin_settings').upsert({key: KEY, value: JSON.stringify(all), updated_at: new Date().toISOString()}, {onConflict: 'key'});
  if (error) throw error;
  return all;
}

module.exports = {MAX, read, ratesOf, amountFor, save};
