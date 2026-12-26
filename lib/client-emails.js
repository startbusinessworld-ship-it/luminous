// Emails to paying clients. Events (new stage, refused document, official document) wait in `client_emails` for a few
// minutes, so a mistake can be undone and several documents make one email. Reminders (after payment, missing bank
// statement) are worked out from the data. Sent by the hourly job (lib/lead-followups.js), off until switched on in
// /admin > Équipe et accès (admin_settings.client_emails_since).
const {createClient} = require('@supabase/supabase-js');
const M = require('../admin-model.js');
const A = require('../accounting-model.js');
const F = require('../followup-texts.js');
const E = require('../client-email-texts.js');

const WAIT = 10 * 60e3, MAX_PER_RUN = 40;
let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}));
const must = ({data, error}) => { if (error) throw error; return data; };
const rows = () => db().from('client_emails');
const since = async () => must(await db().from('admin_settings').select('value').eq('key', 'client_emails_since').maybeSingle())?.value || null;

// Called by the admin actions. An email problem never blocks the team's action.
const quiet = f => async (...args) => { try { return await f(...args); } catch (error) { console.error('Client email not queued', error.message); return false; } };
const queue = quiet(async (kind, ref, {email, dossierId = null, again = false}) => {
  if (!email || !await since()) return false;
  const row = {kind, ref, email: M.norm(email), dossier_id: dossierId, due_at: new Date(Date.now() + WAIT).toISOString(), ...(again && {sent_at: null})};
  const saved = must(await rows().upsert(row, {onConflict: 'kind,ref', ignoreDuplicates: !again}).select('id'));
  return saved.length > 0;
});
const cancel = quiet(async (kind, refs) => { must(await rows().delete().eq('kind', kind).in('ref', [].concat(refs)).is('sent_at', null)); return true; });
// Only the last stage counts: moving twice in a row, or back, never sends the one in between.
const stage = quiet(async (dossierId, key, email) => {
  must(await rows().delete().eq('kind', 'stage').eq('dossier_id', dossierId).is('sent_at', null));
  return E.STAGES.includes(key) ? queue('stage', dossierId + ':' + key, {email, dossierId}) : false;
});

// The team asked for the statement by hand: no automatic reminder for the same period.
const statementAsked = quiet(async (address, userId, month) => {
  const now = new Date(), step = now.getUTCDate() < 12 ? 's5' : 's12';
  must(await rows().upsert({kind: 'accounting', ref: userId + ':' + month + ':' + step, email: M.norm(address), sent_at: now.toISOString()}, {onConflict: 'kind,ref'}));
  return true;
});

const stopped = c => c.archived || c.stage === 'lost' || (c.followup?.stopped_at && c.followup.stop_reason === 'team');

// Events that are ready. Pure. Returns {messages: [{ids, email, ...}], drop: [ids no longer true]}.
function planEvents(waiting, clients, {reviewUrl, now = Date.now()} = {}) {
  const messages = [], drop = [], groups = new Map(), byKey = new Map(clients.map(c => [c.key, c]));
  for (const r of waiting) { const k = r.email + '|' + r.dossier_id; groups.set(k, [...groups.get(k) || [], r]); }
  for (const list of groups.values()) {
    if (list.some(r => M.time(r.due_at) > now)) continue; // the team is still working on this file
    const c = byKey.get(list[0].email), x = c?.companies.find(y => y.id === list[0].dossier_id);
    if (!c || c.archived || c.stage === 'lost') { drop.push(...list.map(r => r.id)); continue; }
    const base = {email: c.key, lang: M.clientLang(c), name: c.name, company: x?.name || ''};
    const of = kind => list.filter(r => r.kind === kind), keep = (r, ok) => ok || (drop.push(r.id), false);
    const official = of('official').map(r => ({r, d: c.official.find(d => d.id === r.ref)})).filter(({r, d}) => keep(r, d));
    const docs = [...new Set(official.map(({d}) => d.doc_type || d.name))];
    // The review request already goes out when a file is complete.
    const step = of('stage').find(r => keep(r, x && x.service === 'hong_kong' && x.formation && x.dossier.product_type !== 'renewal' && r.ref === x.id + ':' + x.stage && !(x.stage === 'completed' && reviewUrl)));
    if (step) messages.push({...base, kind: 'stage', ids: [step.id, ...official.map(o => o.r.id)], stage: x.stage, docs, log: 'étape « ' + M.stageLabel(x.stage) + ' »' + (docs.length ? ' et ' + docs.length + ' document(s) officiel(s)' : '')});
    else if (official.length) messages.push({...base, kind: 'official', ids: official.map(o => o.r.id), docs, log: docs.length + ' document(s) officiel(s) disponible(s)'});
    const refused = of('reject').map(r => ({r, d: c.currentDocs.find(d => d.id === r.ref)})).filter(({r, d}) => keep(r, d?.status === 'rejected'));
    if (refused.length) messages.push({...base, kind: 'reject', ids: refused.map(o => o.r.id), docs: refused.map(({d}) => ({type: d.type, name: d.name, reason: d.reject_reason, note: d.reject_note})),
      log: 'document à renvoyer (' + refused.map(({d}) => M.DOC_LABELS[d.type] || d.name).join(', ') + ')'});
  }
  return {messages, drop};
}

// Paid for a Hong Kong company but the file is not sent: D+1, D+3 and D+7 after the payment. Pure.
function planPaid(clients, sent, {since: start, now = Date.now()}) {
  const out = [], from = M.time(start);
  if (!from) return out;
  for (const c of clients) {
    if (stopped(c)) continue;
    const targets = c.companies.filter(x => x.id && x.stage === 'payment_confirmed' && x.service === 'hong_kong' && x.formation && x.dossier.product_type !== 'renewal')
      .map(x => ({ref: x.formation.stripe_session_id || x.id, at: M.time(x.formation.recorded_at), missing: M.missingItems(x), company: x.name}));
    if (c.stage === 'payment_confirmed' && !c.companies.some(x => x.id)) for (const p of c.unusedFormations) targets.push({ref: p.stripe_session_id, at: M.time(p.recorded_at), missing: null, company: p.company_name || ''});
    for (const t of targets) {
      if (!t.ref || !(t.at >= from) || t.missing && !t.missing.length) continue;
      const step = F.dueStep(t.at, now, Object.fromEntries(F.STEPS.filter(s => sent.has('paid|' + t.ref + ':' + s.key)).map(s => [s.key, true])));
      if (step) out.push({kind: 'paid', ref: t.ref + ':' + step, email: c.key, lang: M.clientLang(c), name: c.name, step, missing: t.missing, address: c.key,
        log: 'relance après paiement J+' + step.slice(1) + (t.missing ? ' (éléments manquants)' : ' (espace client à activer)')});
    }
  }
  return out;
}

// Last month's bank statement is missing: on the 5th, then on the 12th. Pure. `list` = lib/accounting.js admin.list().
function planStatements(clients, list, sent, {since: start, now = Date.now()}) {
  const out = [], day = new Date(now).getUTCDate(), month = A.previousMonth(now), step = day >= 12 && day < 20 ? 's12' : day >= 5 && day < 12 ? 's5' : null;
  if (!M.time(start) || !step) return out;
  const byUser = new Map(clients.filter(c => c.profile).map(c => [c.profile.id, c]));
  for (const a of list) {
    const c = byUser.get(a.user_id);
    if (!c || stopped(c) || !(a.enabled || a.subscribed) || A.monthStatus(a.months[month], month, a.since, now) !== 'missing') continue;
    const ref = a.user_id + ':' + month + ':' + step;
    if (!sent.has('accounting|' + ref)) out.push({kind: 'accounting', ref, email: c.key, lang: M.clientLang(c), name: c.name, month, log: 'relevé bancaire de ' + month.slice(0, 7) + ' demandé'});
  }
  return out;
}

const render = m => ({stage: E.stageEmail, official: E.officialEmail, reject: E.rejectEmail, paid: E.paidEmail, accounting: E.accountingEmail})[m.kind](m);
async function deliver(to, message, key) {
  const response = await fetch('https://api.resend.com/emails', {method: 'POST', headers: {
    Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json', ...(key && {'Idempotency-Key': key})
  }, body: JSON.stringify({from: 'Luminos <confirmations@luminoscorp.com>', reply_to: 'contact.winchine@gmail.com', to, ...message})});
  if (!response.ok) throw Object.assign(new Error('Resend ' + response.status), {refused: [400, 422].includes(response.status)});
}

async function run(now = Date.now()) {
  const start = await since();
  if (!start || !process.env.RESEND_API_KEY) return {sent: 0, skipped: 'off'};
  const [data, all] = [await require('./admin-crm').load(), []];
  for (let from = 0; ; from += 1000) { const page = must(await rows().select('*').order('created_at').order('id').range(from, from + 999)); all.push(...page); if (page.length < 1000) break; }
  const {payments, past} = await require('./site-payments')(db());
  const clients = M.buildClients(data, payments), done = new Set(all.map(r => r.kind + '|' + r.ref));
  const {messages, drop} = planEvents(all.filter(r => !r.sent_at), clients, {reviewUrl: data.followupSettings?.reviewUrl, now});
  if (drop.length) must(await rows().delete().in('id', drop));
  const reminders = past.audit?.refundsRead === false ? [] : planPaid(clients, done, {since: start, now}); // never chase someone who was refunded
  if (new Date(now).getUTCDate() >= 5 && new Date(now).getUTCDate() < 20) {
    try { reminders.push(...planStatements(clients, (await require('./accounting').admin.list()).clients, done, {since: start, now})); }
    catch (error) { console.error('Statement reminders skipped', error.message); }
  }
  let sent = 0, failed = 0;
  for (const m of [...messages, ...reminders].slice(0, MAX_PER_RUN)) {
    const at = new Date().toISOString();
    const save = async () => m.ids ? must(await rows().update({sent_at: at}).in('id', m.ids)) : must(await rows().upsert({kind: m.kind, ref: m.ref, email: m.email, sent_at: at}, {onConflict: 'kind,ref'}));
    try {
      await deliver(m.email, render(m), 'luminos-client-' + (m.ids ? m.ids.slice().sort()[0] + '-' + m.ids.length + '-' + all.find(r => r.id === m.ids[0]).due_at : m.kind + '-' + m.ref));
      await save();
      await db().from('crm_notes').insert({email: m.email, kind: 'email', author: 'Relance auto', body: 'Email automatique : ' + m.log});
      sent++;
    } catch (error) {
      failed++; console.error('Client email failed', m.kind, error.message);
      if (error.refused) { // refused for good: do not try every hour, tell the team
        await save();
        await db().from('crm_notes').insert({email: m.email, kind: 'note', author: 'Relance auto', body: 'Email automatique non remis, adresse refusée : ' + m.log});
      }
    }
  }
  return {sent, failed};
}

module.exports = {queue, cancel, stage, statementAsked, run, deliver, planEvents, planPaid, planStatements};
