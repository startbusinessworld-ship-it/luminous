// Quotes made in /admin. One row of admin_settings per quote (key "quote:D-2027-001"): that table is closed to everybody
// but the server, and its primary key keeps two people from getting the same number.
const STATUS = ['draft', 'sent', 'accepted', 'refused'], CURRENCY = ['USD', 'EUR', 'HKD', 'CNY'], LANG = ['fr', 'en', 'es', 'zh'];
const fail = message => Object.assign(new Error(message), {status: 400});
const text = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const ok = r => { if (r.error) throw r.error; return r.data; };
const NUMBER = /^D-\d{4}-\d{3,5}$/;

const parse = row => { try { return {...JSON.parse(row.value), number: row.key.slice(6)}; } catch { return null; } };
const list = async db => ok(await db.from('admin_settings').select('key,value').like('key', 'quote:%')).map(parse).filter(Boolean).sort((a, b) => b.number.localeCompare(a.number, 'en', {numeric: true}));

function clean(body) {
  const email = text(body.email, 254).toLowerCase(), amount = Number(body.amount);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw fail('E-mail invalide');
  if (!text(body.service, 150)) throw fail('Indique le service');
  if (!(amount > 0 && amount < 1e7)) throw fail('Montant invalide');
  if (body.valid && !/^\d{4}-\d{2}-\d{2}$/.test(body.valid)) throw fail('Date invalide');
  return {email, name: text(body.name, 150), service: text(body.service, 150), details: text(body.details, 3000), amount: Math.round(amount * 100) / 100,
    currency: CURRENCY.includes(body.currency) ? body.currency : 'USD', lang: LANG.includes(body.lang) ? body.lang : 'fr', valid: body.valid || null};
}
async function save(db, body) {
  const fields = clean(body), at = new Date().toISOString();
  if (body.number) {
    if (!NUMBER.test(body.number)) throw fail('Devis introuvable');
    const key = 'quote:' + body.number, row = ok(await db.from('admin_settings').select('key,value').eq('key', key).maybeSingle()), old = row && parse(row);
    if (!old) throw fail('Devis introuvable');
    const {number: _, ...kept} = old, quote = {...kept, ...fields};
    ok(await db.from('admin_settings').update({value: JSON.stringify(quote), updated_at: at}).eq('key', key));
    return {...quote, number: body.number};
  }
  const quote = {...fields, status: 'draft', created_at: at, author: text(body.author, 80)}, year = at.slice(0, 4);
  for (let tries = 0; tries < 4; tries++) {
    const used = (await list(db)).filter(q => q.number.startsWith('D-' + year)).map(q => Number(q.number.slice(7)));
    const number = `D-${year}-${String(Math.max(0, ...used) + 1).padStart(3, '0')}`;
    const r = await db.from('admin_settings').insert({key: 'quote:' + number, value: JSON.stringify(quote), updated_at: at});
    if (!r.error) return {...quote, number, fresh: true};
    if (r.error.code !== '23505') throw r.error; // someone else just took this number: take the next one
  }
  throw Object.assign(new Error('Réessaie dans un instant'), {status: 409});
}
async function status(db, body) {
  if (!NUMBER.test(body.number || '') || !STATUS.includes(body.status)) throw fail('Devis introuvable');
  const key = 'quote:' + body.number, row = ok(await db.from('admin_settings').select('key,value').eq('key', key).maybeSingle()), old = row && parse(row);
  if (!old) throw fail('Devis introuvable');
  const {number: _, ...quote} = old;
  ok(await db.from('admin_settings').update({value: JSON.stringify({...quote, status: body.status}), updated_at: new Date().toISOString()}).eq('key', key));
  return {...old, status: body.status};
}
async function remove(db, body) {
  if (!NUMBER.test(body.number || '')) throw fail('Devis introuvable');
  ok(await db.from('admin_settings').delete().eq('key', 'quote:' + body.number));
}
module.exports = {list, save, status, remove};
