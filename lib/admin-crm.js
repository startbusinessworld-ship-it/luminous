// Server side of the admin CRM (/api/admin). Uses the service role, so it must
// only ever be reached after the admin session check.
const {createClient} = require('@supabase/supabase-js');
const emails = require('./client-emails');
const M = require('../admin-model.js');
const rates = require('./affiliate-rates');
const quotes = require('./quotes');

const STAGES = ['lead','payment_confirmed','docs_submitted','docs_verified','filing','certificate_issued','bank_opened','completed','lost'];
const DOC_STATUSES = ['received','verified','rejected'];
const NOTE_KINDS = ['note','call','whatsapp','email','meeting','status','document','payment','affiliate'];
const SERVICES = ['hong_kong','china','china_visa','renewal','other'];
const CLIENT_FIELDS = ['full_name','phone','country','company','service','stage','assigned_to','source','renewal_date','incorporation_date','archived','deal_amount'];
const SALES = M.SALES.map(s => s.key), LOST = ['price', 'silent', 'competitor', 'later', 'unfit', 'other'];

let client;
const db = () => client || (client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  {auth: {persistSession: false, autoRefreshToken: false}}));

// Postgres / PostgREST codes for a table or column that does not exist yet (before SUPABASE-ADMIN-CRM.sql).
const MISSING = new Set(['42P01', 'PGRST205', '42703', 'PGRST204']);
const fail = (status, message) => Object.assign(new Error(message), {status});
const text = (value, max = 2000) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const email = value => {
  const address = text(value, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw fail(400, 'Invalid email');
  return address;
};
const uuid = value => {
  if (typeof value !== 'string' || !/^[0-9a-f-]{36}$/i.test(value)) throw fail(400, 'Invalid id');
  return value;
};
const date = value => value === null || value === '' ? null
  : (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : (() => { throw fail(400, 'Invalid date'); })());

// Read a whole table in pages. A missing table or column returns null instead of failing,
// so the admin still works before SUPABASE-ADMIN-CRM.sql has been run.
async function all(table, columns, order) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    let query = db().from(table).select(columns).range(from, from + 999);
    if (order) query = query.order(order, {ascending: false});
    const {data, error} = await query;
    if (error) return null;
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

async function load() {
  const [profiles, dossiers, documents, official, affiliates, referrals, payoutRequests, payoutInfo,
    notifications, leads, payments, crmClients, notes, tasks, enquiries, staff, followups, followupSettings, renewals, renewalsSince, clientEmails, crmSettings, affiliateRates, quoteList] = await Promise.all([
    all('profiles', '*', 'created_at'),
    all('dossiers', '*', 'updated_at'),
    all('documents', 'id,user_id,dossier_id,name,type,file_name,file_size,status,uploaded_at,reject_reason,reject_note', 'uploaded_at')
      .then(rows => rows || all('documents', 'id,user_id,dossier_id,name,type,file_name,file_size,status,uploaded_at', 'uploaded_at')), // before SUPABASE-CRM.sql
    all('official_documents', 'id,user_id,dossier_id,doc_type,name,file_name,file_size,created_at', 'created_at')
      .then(rows => rows || all('official_documents', 'id,user_id,doc_type,name,file_name,file_size,created_at', 'created_at')), // before SUPABASE-COMPANIES.sql
    all('affiliates', '*', 'created_at'),
    all('referrals', '*', 'created_at'),
    all('payout_requests', '*', 'created_at'),
    all('payout_info', 'user_id,stripe_account_id,stripe_onboarded,updated_at'),
    db().from('notifications').select('*').order('created_at', {ascending: false}).limit(200).then(r => r.error ? null : r.data),
    all('intake_leads', 'email,created_at', 'created_at'),
    all('project_payments', '*', 'recorded_at'),
    all('crm_clients', '*', 'updated_at'),
    all('crm_notes', '*', 'created_at'),
    all('crm_tasks', '*', 'created_at'),
    all('enquiries', 'id,email,name,phone,service,topic,message,page,lang,created_at', 'created_at'),
    db().from('admin_settings').select('key,updated_at').in('key', ['staff_password', 'admin_password']).then(r => { if (r.error) return null; const k = Object.fromEntries(r.data.map(x => [x.key, x.updated_at])); return {enabled: !!k.staff_password, updatedAt: k.staff_password || null, adminChangedAt: k.admin_password || null}; }),
    all('lead_followups', 'email,lang,email_sent,whatsapp_sent,review_email_at,review_whatsapp_at,stopped_at,stop_reason,unsubscribed_at,updated_at'),
    db().from('admin_settings').select('key,value').in('key', ['followups_since', 'review_url', 'old_leads_since']).then(r => r.error ? null : Object.fromEntries(r.data.map(x => [x.key, x.value]))),
    all('renewals', '*', 'created_at'),
    db().from('admin_settings').select('value').eq('key', 'renewals_since').maybeSingle().then(r => r.data?.value || null),
    all('client_emails', '*', 'created_at'),
    db().from('admin_settings').select('key,value').in('key', ['client_emails_since', 'team_email']).then(r => Object.fromEntries((r.data || []).map(x => [x.key, x.value]))),
    rates.read(db()).then(r => ({...r, max: rates.MAX}), () => null),
    quotes.list(db()).catch(() => null)
  ]);
  const missing = [];
  if (!crmClients || !notes || !tasks || !enquiries || !staff) missing.push('crm');
  if (affiliates && affiliates.length && !('joined_at' in affiliates[0])) missing.push('affiliates');
  return {
    now: new Date().toISOString(), missing,
    profiles: profiles || [], dossiers: dossiers || [], documents: documents || [], official: official || [],
    affiliates: affiliates || [], referrals: referrals || [], payoutRequests: payoutRequests || [], payoutInfo: payoutInfo || [], affiliateRates,
    notifications: notifications || [], leads: leads || [], payments: (payments || []).filter(p => p.live_mode !== false),
    crmClients: crmClients || [], notes: notes || [], tasks: tasks || [], enquiries: enquiries || [],
    staff: staff || {enabled: false, updatedAt: null},
    clientEmails: clientEmails || [], clientEmailSettings: clientEmails ? {since: crmSettings.client_emails_since || null, team: crmSettings.team_email || ''} : null,
    quotes: quoteList,
    renewals: renewals || [], renewalSettings: renewals ? {since: renewalsSince} : null,
    followups: followups || [], followupSettings: followups ? {since: followupSettings?.followups_since || null, reviewUrl: followupSettings?.review_url || '', old: followupSettings?.old_leads_since || null} : null
  };
}

async function file(table, id) {
  if (!['documents', 'official_documents'].includes(table)) throw fail(400, 'Invalid table');
  const {data, error} = await db().from(table).select('file_name,file_data').eq('id', uuid(id)).maybeSingle();
  if (error) throw error;
  return data;
}

async function note(address, kind, body, author) {
  const {error} = await db().from('crm_notes').insert({email: address, kind, body: text(body, 4000), author: text(author, 80) || null});
  if (error && !MISSING.has(error.code)) throw error; // table missing before the migration: skip the log
}

async function check(result) {
  if (result.error) throw result.error;
  return result.data;
}

async function followupRow(address) {
  const result = await db().from('lead_followups').upsert({email: address}, {onConflict: 'email', ignoreDuplicates: true});
  if (result.error) throw result.error;
  return check(await db().from('lead_followups').select('*').eq('email', address).single());
}
const FOLLOWUP_STEPS = ['d1', 'd3', 'd7', 'review', 'old'];

// The companies of a client, checked: an action never touches the dossier of someone else.
async function ownDossier(id, userId) {
  const row = await check(await db().from('dossiers').select('id,user_id,company_name').eq('id', uuid(id)).eq('user_id', uuid(userId)).maybeSingle());
  if (!row) throw fail(404, 'Société introuvable');
  return row;
}
const DOC_TABLES = ['documents', 'official_documents'];
const REASONS = require('../client-email-texts.js').REASONS;

// The three documents of a submitted, paid file are approved: it moves on by itself and the filing becomes a task.
async function advance(userId, author) {
  const [dossiers, documents, profile] = await Promise.all([
    db().from('dossiers').select('*').eq('user_id', userId).then(check),
    db().from('documents').select('id,dossier_id,type,status,uploaded_at').eq('user_id', userId).then(check),
    db().from('profiles').select('email').eq('id', userId).maybeSingle().then(check)
  ]);
  const address = M.norm(profile?.email), moved = [];
  if (!address) return moved;
  for (const d of dossiers.filter(x => M.readyToFile(x, documents, dossiers.length === 1))) {
    const now = new Date().toISOString();
    // Two clicks at the same time: only the first one finds the old status.
    const done = await check(await db().from('dossiers').update({status: 'docs_verified', updated_at: now}).eq('id', d.id).eq('status', d.status).select('id'));
    if (!done.length) continue;
    const crm = await check(await db().from('crm_clients').select('assigned_to').eq('email', address).maybeSingle());
    await check(await db().from('crm_clients').upsert({email: address, stage: 'docs_verified', updated_at: now}, {onConflict: 'email'}));
    await check(await db().from('crm_tasks').insert({email: address, title: 'Vérifier les noms et lancer le dépôt' + (d.company_name ? ' de ' + d.company_name : ''), due_date: now.slice(0, 10),
      assigned_to: crm?.assigned_to || d.assigned_to || text(author, 80) || null, created_by: 'Site'}));
    await note(address, 'status', 'Étape : Documents validés (automatique, les 3 documents sont validés)', 'Site');
    await emails.stage(d.id, 'docs_verified', address);
    moved.push(d.id);
  }
  return moved;
}

const actions = {
  // Quotes (lib/quotes.js).
  async save_quote(body) {
    const quote = await quotes.save(db(), body);
    if (quote.fresh) await note(quote.email, 'note', `Devis ${quote.number} créé : ${quote.service}, ${quote.amount} ${quote.currency}`, body.author);
    return {quote};
  },
  async quote_status(body) {
    const quote = await quotes.status(db(), body), label = {draft: 'remis en brouillon', sent: 'envoyé', accepted: 'accepté', refused: 'refusé'}[quote.status];
    await note(quote.email, 'note', `Devis ${quote.number} ${label}`, body.author);
  },
  delete_quote: body => quotes.remove(db(), body),
  // Renewal emails to clients (3 months and 1 month before the date): on/off, admin only.
  async renewal_settings(body) {
    const at = new Date().toISOString();
    if (body.enabled) await check(await db().from('admin_settings').upsert({key: 'renewals_since', value: at, updated_at: at}, {onConflict: 'key'}));
    else await check(await db().from('admin_settings').delete().eq('key', 'renewals_since'));
  },
  // Name, dates and service of one company of a client.
  async save_company(body) {
    await ownDossier(body.id, body.user_id);
    const f = body.fields || {};
    await check(await db().from('dossiers').update({
      company_name: text(f.company_name, 200) || null, incorporation_date: date(f.incorporation_date || null), renewal_date: date(f.renewal_date || null),
      service: SERVICES.includes(f.service) ? f.service : 'hong_kong'
    }).eq('id', body.id));
    if (body.email) await note(email(body.email), 'note', 'Société modifiée : ' + (text(f.company_name, 200) || 'sans nom'), body.author);
  },
  // Opens a company for a client. For an order made before the client space, its payment and documents come along.
  async add_company(body) {
    const f = body.fields || {}, userId = uuid(body.user_id);
    const row = {user_id: userId, company_name: text(f.company_name, 200) || null, status: STAGES.includes(body.stage) && !['lead', 'lost'].includes(body.stage) ? body.stage : 'payment_confirmed',
      incorporation_date: date(f.incorporation_date || null), renewal_date: date(f.renewal_date || null), service: SERVICES.includes(f.service) ? f.service : 'hong_kong'};
    if (body.payment) {
      if (!/^cs_live_[A-Za-z0-9]+$/.test(body.payment.id || '') || isNaN(Date.parse(body.payment.at))) throw fail(400, 'Invalid payment');
      Object.assign(row, {stripe_session_id: body.payment.id, amount_paid: Math.round(Number(body.payment.amount)) || null, order_date: new Date(body.payment.at).toISOString()});
    }
    const saved = await check(await db().from('dossiers').insert(row).select('id').single());
    for (const table of DOC_TABLES) {
      const ids = Array.isArray(body[table]) ? body[table].slice(0, 200).map(uuid) : [];
      if (ids.length) await check(await db().from(table).update({dossier_id: saved.id}).in('id', ids).eq('user_id', userId).is('dossier_id', null));
    }
    if (body.payment) await check(await db().from('renewals').update({dossier_id: saved.id}).eq('email', email(body.email)).is('dossier_id', null));
    await note(email(body.email), 'note', 'Société ajoutée : ' + (row.company_name || 'sans nom'), body.author);
  },
  // The team confirms a payment the site cannot see (bank transfer, other email address): opens a new company file,
  // or marks as paid the one already sent. The amount is what makes it a paid company.
  async open_creation(body) {
    const userId = uuid(body.user_id), amount = Math.round(Number(body.amount) * 100);
    if (!(amount > 0 && amount <= 10000000)) throw fail(400, 'Montant invalide');
    const row = {product_type: 'creation', amount_paid: amount, updated_at: new Date().toISOString()};
    const mine = await check(await db().from('dossiers').select('id,status,product_type').eq('user_id', userId));
    if (body.dossier_id) { await ownDossier(body.dossier_id, userId); await check(await db().from('dossiers').update(row).eq('id', body.dossier_id)); }
    else {
      if (mine.some(d => d.product_type !== 'renewal' && d.status === 'payment_confirmed')) throw fail(409, 'Une création est déjà ouverte');
      const draft = mine.find(d => d.product_type !== 'renewal' && (!d.status || d.status === 'pending'));
      if (draft) await check(await db().from('dossiers').update({...row, status: 'payment_confirmed'}).eq('id', draft.id));
      else await check(await db().from('dossiers').insert({...row, user_id: userId, status: 'payment_confirmed'}));
    }
    await note(email(body.email), 'payment', (body.dossier_id ? 'Dossier marqué payé : ' : 'Création ouverte par l\'équipe : ') + amount / 100 + ' USD' + (text(body.reason, 200) ? ' (' + text(body.reason, 200) + ')' : ''), body.author);
  },
  // Says which company a document belongs to.
  async doc_assign(body) {
    if (!DOC_TABLES.includes(body.table)) throw fail(400, 'Invalid table');
    const company = await ownDossier(body.dossier_id, body.user_id);
    await check(await db().from(body.table).update({dossier_id: company.id}).eq('id', uuid(body.id)).eq('user_id', company.user_id));
    if (body.email) await note(email(body.email), 'document', 'Document rattaché à ' + (company.company_name || 'une société'), body.author);
  },
  // Automatic follow-ups: switch on/off and the review link sent when a file is complete (admin only).
  async followup_settings(body) {
    const at = new Date().toISOString();
    if (body.enabled === false) await check(await db().from('admin_settings').delete().eq('key', 'followups_since'));
    if (body.enabled === true) {
      const current = await check(await db().from('admin_settings').select('value').eq('key', 'followups_since').maybeSingle());
      if (!current) await check(await db().from('admin_settings').insert({key: 'followups_since', value: at, updated_at: at}));
    }
    if (body.old === false) await check(await db().from('admin_settings').delete().eq('key', 'old_leads_since'));
    if (body.old === true) await check(await db().from('admin_settings').upsert({key: 'old_leads_since', value: at, updated_at: at}, {onConflict: 'key'}));
    if ('review_url' in body) {
      const url = text(body.review_url, 500);
      if (url && !/^https:\/\/[^\s<>"']+$/.test(url)) throw fail(400, 'Lien invalide (https://…)');
      if (url) await check(await db().from('admin_settings').upsert({key: 'review_url', value: url, updated_at: at}, {onConflict: 'key'}));
      else await check(await db().from('admin_settings').delete().eq('key', 'review_url'));
    }
  },
  // The team sent a WhatsApp follow-up (or review request) by hand from the to-do list.
  async followup_whatsapp(body) {
    const address = email(body.email);
    if (!FOLLOWUP_STEPS.includes(body.step)) throw fail(400, 'Invalid step');
    const row = await followupRow(address);
    const at = new Date().toISOString();
    const update = body.step === 'review' ? {review_whatsapp_at: at} : {whatsapp_sent: {...(row.whatsapp_sent || {}), [body.step]: at}};
    await check(await db().from('lead_followups').update({...update, updated_at: at}).eq('email', address));
    await note(address, 'whatsapp', body.step === 'review' ? 'WhatsApp : demande d\'avis envoyée' : body.step === 'old' ? 'WhatsApp : ancien prospect relancé' : 'WhatsApp : relance J+' + body.step.slice(1) + ' envoyée', body.author);
  },
  // Stop (or restart) every follow-up for one client.
  async followup_stop(body) {
    const address = email(body.email);
    await followupRow(address);
    const stop = body.stop !== false;
    await check(await db().from('lead_followups').update({stopped_at: stop ? new Date().toISOString() : null, stop_reason: stop ? 'team' : null, updated_at: new Date().toISOString()}).eq('email', address));
    await note(address, 'note', stop ? 'Relances automatiques arrêtées' : 'Relances automatiques réactivées', body.author);
  },

  // Pipeline: move a client to another stage. Updates the website dossier (what the client sees) when there is one.
  async set_stage(body) {
    const address = email(body.email);
    const stage = STAGES.includes(body.stage) ? body.stage : (() => { throw fail(400, 'Invalid stage'); })();
    if (body.dossier_id && stage !== 'lead' && stage !== 'lost') {
      await check(await db().from('dossiers').update({status: stage, updated_at: new Date().toISOString()}).eq('id', uuid(body.dossier_id)));
    }
    const saved = await db().from('crm_clients').upsert({email: address, stage, updated_at: new Date().toISOString()}, {onConflict: 'email'});
    if (saved.error && !body.dossier_id) throw saved.error;
    await note(address, 'status', 'Étape : ' + text(body.label || stage, 80), body.author);
    return {email: body.dossier_id ? await emails.stage(uuid(body.dossier_id), stage, address) : false};
  },

  // Create or edit the CRM record of a client (also used to add a client by hand, e.g. China or visa from WhatsApp).
  async save_client(body) {
    const address = email(body.email);
    const row = {email: address, updated_at: new Date().toISOString()};
    for (const key of CLIENT_FIELDS) {
      if (!(key in (body.fields || {}))) continue;
      const value = body.fields[key];
      if (key === 'archived') row[key] = !!value;
      else if (key === 'deal_amount') row[key] = value === '' || value === null ? null : Number(value) >= 0 && Number(value) < 1e9 ? Number(value) : (() => { throw fail(400, 'Montant invalide'); })();
      else if (key === 'renewal_date' || key === 'incorporation_date') row[key] = date(value);
      else if (key === 'service') row[key] = SERVICES.includes(value) ? value : 'other';
      else if (key === 'stage') row[key] = STAGES.includes(value) ? value : null;
      else row[key] = text(value, 300) || null;
    }
    await check(await db().from('crm_clients').upsert(row, {onConflict: 'email'}));
    if (body.created) await note(address, 'note', 'Client ajouté au CRM', body.author);
    if (body.dossier_id && ('renewal_date' in row || 'incorporation_date' in row || 'assigned_to' in row || 'service' in row)) {
      const update = {};
      for (const key of ['renewal_date', 'incorporation_date', 'assigned_to', 'service']) if (key in row) update[key] = row[key];
      const result = await db().from('dossiers').update(update).eq('id', uuid(body.dossier_id));
      if (result.error && !MISSING.has(result.error.code)) throw result.error; // columns added by the migration
    }
  },

  async add_note(body) {
    const kind = NOTE_KINDS.includes(body.kind) ? body.kind : 'note';
    if (!text(body.body)) throw fail(400, 'Empty note');
    return {note: await check(await db().from('crm_notes').insert({email: email(body.email), kind, body: text(body.body, 4000), author: text(body.author, 80) || null}).select().single())};
  },
  async delete_note(body) { await check(await db().from('crm_notes').delete().eq('id', uuid(body.id))); },

  async add_task(body) {
    if (!text(body.title)) throw fail(400, 'Empty task');
    return {task: await check(await db().from('crm_tasks').insert({
      email: body.email ? email(body.email) : null, title: text(body.title, 300), due_date: date(body.due_date || null),
      assigned_to: text(body.assigned_to, 80) || null, created_by: text(body.author, 80) || null
    }).select().single())};
  },
  async toggle_task(body) {
    await check(await db().from('crm_tasks').update({done_at: body.done ? new Date().toISOString() : null}).eq('id', uuid(body.id)));
  },
  async delete_task(body) { await check(await db().from('crm_tasks').delete().eq('id', uuid(body.id))); },

  // One or several documents of a client. Refusing asks for a reason, which the client reads. Approving the last one moves the file on.
  async doc_status(body) {
    if (!DOC_STATUSES.includes(body.status)) throw fail(400, 'Invalid status');
    const ids = (Array.isArray(body.ids) ? body.ids : [body.id]).slice(0, 20).map(uuid), refused = body.status === 'rejected';
    if (!ids.length) throw fail(400, 'No documents');
    if (refused && !REASONS.includes(body.reason)) throw fail(400, 'Choisis une raison');
    const docs = await check(await db().from('documents').update({status: body.status, reject_reason: refused ? body.reason : null, reject_note: refused ? text(body.note, 500) || null : null}).in('id', ids).select('id,name,user_id,dossier_id'));
    const names = docs.map(d => d.name || '').filter(Boolean).join(', '), owners = [...new Set(docs.map(d => d.user_id))];
    let address = null;
    if (docs.length) address = M.norm((await check(await db().from('profiles').select('email').eq('id', owners[0]).maybeSingle()))?.email);
    if (address) await note(address, 'document', (body.status === 'verified' ? 'Validé : ' : refused ? 'Refusé : ' : 'Remis à vérifier : ') + names + (refused && body.note ? ' (' + text(body.note, 500) + ')' : ''), body.author);
    if (!refused) await emails.cancel('reject', ids);
    let email = false, moved = 0;
    if (refused) for (const d of docs) email = await emails.queue('reject', d.id, {email: address, dossierId: d.dossier_id, again: true}) || email;
    if (body.status === 'verified') for (const id of owners) moved += (await advance(id, body.author)).length;
    return {email, moved};
  },
  doc_status_bulk: body => actions.doc_status(body),

  // Sales: stage, or lost with the reason. A lost prospect can be taken back.
  async set_sales(body) {
    const address = email(body.email), at = new Date().toISOString();
    const row = {email: address, updated_at: at};
    if (body.lost) {
      if (!LOST.includes(body.reason)) throw fail(400, 'Choisis une raison');
      Object.assign(row, {stage: 'lost', lost_reason: body.reason});
    } else {
      if (!SALES.includes(body.stage)) throw fail(400, 'Invalid stage');
      Object.assign(row, {stage: 'lead', sales_stage: body.stage, lost_reason: null});
    }
    await check(await db().from('crm_clients').upsert(row, {onConflict: 'email'}));
    await note(address, 'status', body.lost ? 'Prospect perdu : ' + text(body.label, 80) : 'Vente : ' + text(body.label || body.stage, 80), body.author);
  },
  // Email written by hand from the client's file. Sent at once and kept in the history.
  async send_email(body) {
    const address = email(body.email), subject = text(body.subject, 150), content = text(body.body, 5000);
    if (!subject || !content) throw fail(400, 'Objet et message obligatoires');
    if (!process.env.RESEND_API_KEY) throw fail(503, 'Envoi d\'e-mails indisponible');
    const key = /^[0-9a-f-]{36}$/i.test(body.key || '') ? 'luminos-manual-' + body.key : null; // two clicks, one email
    try { await emails.deliver(address, require('../client-email-texts.js').manualEmail({lang: body.lang, name: text(body.name, 80), subject, body: content}), key); }
    catch (error) { throw fail(502, 'E-mail non envoyé : ' + (error.refused ? 'adresse refusée' : 'réessaie dans un instant')); }
    await note(address, 'email', 'E-mail envoyé : ' + subject + '\n\n' + content, body.author);
  },
  // Asks for a missing bank statement now. The automatic reminder of the same period is then skipped.
  async ask_statement(body) {
    const address = email(body.email), month = String(body.month || '');
    if (!/^20\d\d-(0[1-9]|1[0-2])-01$/.test(month)) throw fail(400, 'Invalid month');
    if (!process.env.RESEND_API_KEY) throw fail(503, 'Envoi d\'e-mails indisponible');
    try { await emails.deliver(address, require('../client-email-texts.js').accountingEmail({lang: body.lang, name: text(body.name, 80), month}), 'luminos-statement-' + uuid(body.user_id) + '-' + month + '-' + new Date().toISOString().slice(0, 10)); }
    catch (error) { throw fail(502, 'E-mail non envoyé : ' + (error.refused ? 'adresse refusée' : 'réessaie dans un instant')); }
    await emails.statementAsked(address, body.user_id, month);
    await note(address, 'email', 'E-mail envoyé : relevé bancaire de ' + month.slice(0, 7) + ' demandé', body.author);
  },
  async cancel_email(body) {
    const gone = await check(await db().from('client_emails').delete().eq('id', uuid(body.id)).is('sent_at', null).select('email'));
    if (!gone.length) throw fail(409, 'Cet e-mail est déjà parti');
    await note(gone[0].email, 'note', 'E-mail automatique annulé avant envoi', body.author);
  },
  // Automatic client emails and the address that receives the team alerts (admin only).
  async client_email_settings(body) {
    const at = new Date().toISOString(), save = (key, value) => db().from('admin_settings').upsert({key, value, updated_at: at}, {onConflict: 'key'}).then(check);
    if (body.enabled === false) {
      await check(await db().from('admin_settings').delete().eq('key', 'client_emails_since'));
      await check(await db().from('client_emails').delete().is('sent_at', null));
    }
    if (body.enabled === true) {
      const current = await check(await db().from('admin_settings').select('value').eq('key', 'client_emails_since').maybeSingle());
      if (!current) await save('client_emails_since', at);
    }
    if ('team' in body) {
      if (text(body.team, 254)) await save('team_email', email(body.team));
      else await check(await db().from('admin_settings').delete().eq('key', 'team_email'));
    }
  },

  // Employee access: set or remove the shared employee password (admin only, checked in api/admin.js).
  async set_staff_password(body) {
    const session = require('./admin-session');
    if (body.password === null) {
      await check(await db().from('admin_settings').delete().eq('key', 'staff_password'));
    } else {
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 10 || password.length > 200) throw fail(400, 'Au moins 10 caractères');
      await check(await db().from('admin_settings').upsert({key: 'staff_password', value: session.hashPassword(password), updated_at: new Date().toISOString()}, {onConflict: 'key'}));
    }
    session.forget();
  },

  // The admin changes their own password (needs the current one). Other admin sessions are signed out.
  async set_admin_password(body) {
    const session = require('./admin-session');
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 200) throw fail(400, 'Au moins 8 caractères');
    if (!await session.checkAdmin(body.current)) throw fail(403, 'Mot de passe actuel incorrect');
    const staff = await db().from('admin_settings').select('value').eq('key', 'staff_password').maybeSingle();
    if (staff.data?.value) {
      const [salt, hash] = staff.data.value.split(':');
      if (require('node:crypto').scryptSync(password, salt, 64).toString('hex') === hash) throw fail(400, "Choisis un mot de passe différent de celui des employés");
    }
    await check(await db().from('admin_settings').upsert({key: 'admin_password', value: session.hashPassword(password), updated_at: new Date().toISOString()}, {onConflict: 'key'}));
    session.forget();
    return {signIn: true};
  },

  async upload_official(body) {
    const data = typeof body.file_data === 'string' ? body.file_data : '';
    if (!/^data:(application\/pdf|image\/(png|jpeg|webp));base64,/.test(data) || data.length > 4200000) throw fail(400, 'PDF or image up to 3 MB');
    const company = body.dossier_id ? await ownDossier(body.dossier_id, body.user_id) : null;
    const saved = await check(await db().from('official_documents').insert({
      user_id: uuid(body.user_id), ...(company && {dossier_id: company.id}), doc_type: text(body.doc_type, 60), name: text(body.name, 120),
      file_name: text(body.file_name, 200), file_size: Number(body.file_size) || null, file_data: data, created_at: new Date().toISOString()
    }).select('id').single());
    const owner = await check(await db().from('profiles').select('email').eq('id', uuid(body.user_id)).maybeSingle());
    if (body.email) await note(email(body.email), 'document', 'Document officiel envoyé au client : ' + text(body.name, 120), body.author);
    return {email: await emails.queue('official', saved.id, {email: owner?.email, dossierId: company?.id || null})};
  },
  async delete_official(body) { await emails.cancel('official', uuid(body.id)); await check(await db().from('official_documents').delete().eq('id', uuid(body.id))); },

  async notifications_read() { await check(await db().from('notifications').update({read: true}).eq('read', false)); },

  // What affiliates earn on the next orders (admin only): for everybody, or for one affiliate.
  async affiliate_rates(body) {
    const id = body.affiliate_id ? uuid(body.affiliate_id) : null;
    const aff = id && await check(await db().from('affiliates').select('user_id').eq('id', id).maybeSingle());
    if (id && !aff) throw fail(404, 'Affilié introuvable');
    const saved = await rates.save(db(), id, body.rates);
    const owner = aff && await check(await db().from('profiles').select('email').eq('id', aff.user_id).maybeSingle());
    if (owner?.email) await note(M.norm(owner.email), 'affiliate', saved.affiliates[id] ? 'Commissions propres à cet affilié modifiées' : 'Commissions remises au montant standard', body.author);
  },
  // Amount of one commission, as long as it is not approved yet.
  async referral_amount(body) {
    const id = uuid(body.id), amount = Math.round(Number(body.amount) * 100) / 100;
    const ref = await check(await db().from('referrals').select('status,amount_paid').eq('id', id).single());
    if (ref.status !== 'pending') throw fail(409, 'Commission déjà traitée');
    if (!(amount > 0 && amount <= (ref.amount_paid ? ref.amount_paid / 100 : rates.MAX.renewal))) throw fail(400, 'Montant invalide');
    const changed = await check(await db().from('referrals').update({commission: amount}).eq('id', id).eq('status', 'pending').select('id'));
    if (!changed.length) throw fail(409, 'Commission déjà traitée');
  },

  // Affiliates: approving a commission credits the affiliate's balance once.
  async referral_status(body) {
    if (!['pending', 'approved', 'rejected'].includes(body.status)) throw fail(400, 'Invalid status');
    const id = uuid(body.id);
    const ref = await check(await db().from('referrals').select('id,status,affiliate_id,commission,amount_paid,referred_email,stripe_session_id').eq('id', id).single());
    if (ref.status === body.status) return;
    if (['approved', 'paid'].includes(ref.status)) throw fail(409, 'Commission déjà validée');
    const {commissionAfterRefund} = require('./referral');
    let left = null;
    if (body.status === 'approved' && ref.stripe_session_id && ref.commission) {
      left = await commissionAfterRefund(require('stripe')(process.env.STRIPE_SECRET_KEY), ref);
      if (!(left > 0)) throw fail(409, 'Paiement remboursé au client : aucune commission');
    }
    // Approved by hand without an order on the site (paid elsewhere): this affiliate's amount for a company, not the old rate.
    if (body.status === 'approved' && !left) {
      left = rates.ratesOf(await rates.read(db()), ref.affiliate_id)['formation-1'];
      if (!left) throw fail(409, 'La commission de cet affilié est à 0');
    }
    const changed = await check(await db().from('referrals').update({status: body.status}).eq('id', id).eq('status', ref.status).select('id'));
    if (!changed.length) throw fail(409, 'Commission déjà traitée'); // clicked twice: credit once
    if (body.status === 'approved') {
      const aff = await check(await db().from('affiliates').select('*').eq('id', ref.affiliate_id).single());
      const amount = left;
      if (amount !== ref.commission) await check(await db().from('referrals').update({commission: amount}).eq('id', id));
      await check(await db().from('affiliates').update({
        total_earned: (aff.total_earned || 0) + amount, pending_payout: (aff.pending_payout || 0) + amount, conversions: (aff.conversions || 0) + 1
      }).eq('id', aff.id));
      await db().from('notifications').insert({type: 'commission_approved', user_id: aff.user_id, title: 'Commission approved',
        message: 'Your commission of $' + amount + ' has been approved.', read: false});
    }
  },

  // Pays an affiliate's payout request with a Stripe transfer. The amount comes from the database, never from the browser.
  async pay_payout(body) {
    const id = uuid(body.id);
    const request = await check(await db().from('payout_requests').select('*').eq('id', id).single());
    if (request.status !== 'pending') throw fail(409, 'Demande déjà traitée');
    const aff = await check(await db().from('affiliates').select('*').eq('id', request.affiliate_id).single());
    const amount = Math.min(Number(request.amount) || 0, Number(aff.pending_payout) || 0);
    if (!(amount > 0)) throw fail(409, 'Solde à payer nul');
    const info = await check(await db().from('payout_info').select('stripe_account_id').eq('user_id', aff.user_id).maybeSingle());
    if (!info?.stripe_account_id) throw fail(409, "L'affilié n'a pas connecté Stripe");
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const account = await stripe.accounts.retrieve(info.stripe_account_id);
    if (account.capabilities?.transfers !== 'active') throw fail(409, "Le compte Stripe de l'affilié n'est pas encore activé pour recevoir des virements");
    const transfer = await stripe.transfers.create({
      amount: Math.round(amount * 100), currency: 'usd', destination: info.stripe_account_id,
      description: 'Luminos affiliate commission', metadata: {payout_request_id: id, affiliate_id: aff.id}
    }, {idempotencyKey: 'luminos-payout-' + id});
    const now = new Date().toISOString();
    const settled = await check(await db().from('payout_requests').update({status: 'paid', amount, processed_at: now, stripe_transfer_id: transfer.id}).eq('id', id).eq('status', 'pending').select('id'));
    if (!settled.length) return {transfer: transfer.id, amount}; // clicked twice: one transfer, one deduction
    await check(await db().from('affiliates').update({pending_payout: Math.max(0, (aff.pending_payout || 0) - amount), paid_out: (aff.paid_out || 0) + amount}).eq('id', aff.id));
    await db().from('notifications').insert({type: 'payout_sent', user_id: aff.user_id, title: 'Payment sent', message: 'Your commission of $' + amount + ' has been transferred to your Stripe account.', read: false});
    return {transfer: transfer.id, amount};
  },
  async reject_payout(body) {
    await check(await db().from('payout_requests').update({status: 'rejected', processed_at: new Date().toISOString()}).eq('id', uuid(body.id)).eq('status', 'pending'));
  }
};

module.exports = {load, file, actions, STAGES};
