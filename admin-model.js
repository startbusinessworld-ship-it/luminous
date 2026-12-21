// Luminos admin: pure data model (no DOM). Turns the raw tables into clients, a pipeline,
// a to-do list and time series. Loaded in the browser and by tests/admin-model.cjs.
(function (root) {
  const DAY = 86400000;
  const F = root.LuminosFollowups || (typeof require === 'function' ? require('./followup-texts.js') : null);

  const STAGES = [
    {key: 'lead', label: 'Prospect', short: 'Prospect', color: '#8a94a6'},
    {key: 'payment_confirmed', label: 'Payé, à démarrer', short: 'Payé', color: '#3b6fd8'},
    {key: 'docs_submitted', label: 'Documents reçus', short: 'Docs reçus', color: '#7b52d1'},
    {key: 'docs_verified', label: 'Documents validés', short: 'Docs validés', color: '#9a4fc0'},
    {key: 'filing', label: 'Dépôt en cours', short: 'Dépôt', color: '#c77d14'},
    {key: 'certificate_issued', label: 'Société immatriculée', short: 'Immatriculée', color: '#1f8f7a'},
    {key: 'bank_opened', label: 'Banque / finalisation', short: 'Banque', color: '#2a8a4a'},
    {key: 'completed', label: 'Terminé', short: 'Terminé', color: '#1d6b3a'},
    {key: 'lost', label: 'Perdu / sans suite', short: 'Perdu', color: '#b0b6c0'}
  ];
  const STAGE_INDEX = Object.fromEntries(STAGES.map((s, i) => [s.key, i]));
  const LEGACY = {pending: null, documents_received: 'docs_submitted', under_review: 'docs_verified'};
  const ACTIVE = new Set(['payment_confirmed', 'docs_submitted', 'docs_verified', 'filing', 'certificate_issued', 'bank_opened']);
  const SERVICES = {hong_kong: 'Société Hong Kong', china: 'Société Chine', china_visa: 'Visa Chine', renewal: 'Renouvellement HK', other: 'Autre'};
  const DOC_LABELS = {passport: 'Passeport', selfie: 'Selfie avec passeport', address_proof: 'Justificatif de domicile'};

  const norm = e => String(e || '').trim().toLowerCase();
  const time = v => { const t = Date.parse(v); return Number.isFinite(t) ? t : null; };
  const isoDay = t => new Date(t).toISOString().slice(0, 10);
  const addYears = (t, n) => { const d = new Date(t); d.setUTCFullYear(d.getUTCFullYear() + n); return d.getTime(); };
  const planYears = plan => plan === 'formation-2' ? 2 : 1;

  function normalizeStage(status) {
    if (!status) return null;
    if (status in LEGACY) return LEGACY[status];
    return STAGE_INDEX[status] === undefined ? null : status;
  }

  // Merge every source into one record per email address.
  function buildClients(data, sitePayments) {
    const clients = new Map();
    const get = (email) => {
      const key = norm(email);
      if (!key) return null;
      if (!clients.has(key)) clients.set(key, {key, email: key, name: '', phone: '', country: '', company: '', payments: [], documents: [], official: [], enquiries: [], notes: [], tasks: [], referrals: [], revenue: 0, createdAt: null, sources: new Set()});
      return clients.get(key);
    };
    const touch = (c, t) => { if (t && (!c.createdAt || t < c.createdAt)) c.createdAt = t; };
    const byUser = new Map();

    for (const p of data.profiles || []) {
      const c = get(p.email); if (!c) continue;
      c.profile = p; byUser.set(p.id, c); c.sources.add('account');
      c.name = c.name || p.full_name || [p.first_name, p.last_name].filter(Boolean).join(' ');
      c.phone = c.phone || p.whatsapp || p.phone || '';
      c.country = c.country || p.country || '';
      touch(c, time(p.created_at));
    }
    for (const d of data.dossiers || []) {
      const c = byUser.get(d.user_id); if (!c) continue;
      if (!c.dossier || time(d.updated_at || d.order_date) > time(c.dossier.updated_at || c.dossier.order_date)) c.dossier = d;
    }
    const payments = sitePayments || data.payments || [];
    const seen = new Set();
    for (const pay of payments) {
      if (seen.has(pay.stripe_session_id)) continue; seen.add(pay.stripe_session_id);
      const c = (pay.claimed_by && byUser.get(pay.claimed_by)) || get(pay.email); if (!c) continue;
      c.payments.push(pay); c.sources.add('payment');
      c.company = c.company || pay.company_name || '';
      c.country = c.country || pay.country || '';
      c.revenue += (Number(pay.amount_paid) || 0) / 100;
      touch(c, time(pay.recorded_at));
    }
    for (const lead of data.leads || []) {
      const c = get(lead.email); if (!c) continue;
      c.lead = lead; c.sources.add('lead'); touch(c, time(lead.created_at));
    }
    for (const q of data.enquiries || []) {
      const c = get(q.email); if (!c) continue;
      c.enquiries.push(q); c.sources.add('enquiry');
      c.name = c.name || q.name || ''; c.phone = c.phone || q.phone || '';
      touch(c, time(q.created_at));
    }
    for (const row of data.crmClients || []) {
      const c = get(row.email); if (!c) continue;
      c.crm = row; c.sources.add('crm');
      if (row.full_name) c.name = row.full_name;
      if (row.phone) c.phone = row.phone;
      if (row.country) c.country = row.country;
      if (row.company) c.company = row.company;
      touch(c, time(row.created_at));
    }
    for (const doc of data.documents || []) { const c = byUser.get(doc.user_id); if (c) c.documents.push(doc); }
    for (const doc of data.official || []) { const c = byUser.get(doc.user_id); if (c) c.official.push(doc); }
    for (const n of data.notes || []) { const c = clients.get(norm(n.email)); if (c) c.notes.push(n); }
    for (const t of data.tasks || []) { const c = clients.get(norm(t.email)); if (c) c.tasks.push(t); }
    for (const f of data.followups || []) { const c = clients.get(norm(f.email)); if (c) c.followup = f; }
    const affiliateByUser = new Map((data.affiliates || []).map(a => [a.user_id, a]));
    const affiliateById = new Map((data.affiliates || []).map(a => [a.id, a]));
    for (const r of data.referrals || []) {
      const c = (r.referred_user_id && byUser.get(r.referred_user_id)) || clients.get(norm(r.referred_email));
      if (c) c.referredBy = affiliateById.get(r.affiliate_id);
    }

    for (const c of clients.values()) {
      c.payments.sort((a, b) => time(a.recorded_at) - time(b.recorded_at));
      c.enquiries.sort((a, b) => time(b.created_at) - time(a.created_at));
      // A client can send the same kind of document several times: only the latest one of each kind counts.
      c.documents.sort((a, b) => time(b.uploaded_at) - time(a.uploaded_at));
      const kinds = new Set();
      for (const d of c.documents) { const k = d.type || d.name || d.id; d.superseded = kinds.has(k); kinds.add(k); }
      c.currentDocs = c.documents.filter(d => !d.superseded);
      c.company = c.company || c.dossier?.company_name || '';
      c.affiliate = c.profile ? affiliateByUser.get(c.profile.id) : null;
      c.isPaid = c.payments.length > 0 || (c.dossier && Number(c.dossier.amount_paid) > 0);
      c.firstPaidAt = c.payments.length ? time(c.payments[0].recorded_at) : null;
      c.lastPaidAt = c.payments.length ? time(c.payments[c.payments.length - 1].recorded_at) : null;
      if (!c.revenue && c.dossier?.amount_paid) c.revenue = Number(c.dossier.amount_paid) / 100;
      const crmStage = normalizeStage(c.crm?.stage);
      const dossierStage = normalizeStage(c.dossier?.status);
      // Paid long ago with no website dossier nor CRM stage (orders from before the client space): treated as done.
      const oldPaid = c.isPaid && !dossierStage && !crmStage && c.lastPaidAt && Date.now() - c.lastPaidAt > 90 * DAY;
      c.stage = crmStage === 'lost' ? 'lost' : dossierStage || crmStage || (oldPaid ? 'completed' : c.isPaid ? 'payment_confirmed' : 'lead');
      c.stageChangedAt = Math.max(time(c.dossier?.updated_at) || 0, time(c.crm?.updated_at) || 0, c.lastPaidAt || 0, c.createdAt || 0) || null;
      c.service = c.crm?.service || c.dossier?.service || (c.payments.some(p => p.plan === 'renewal') && !c.payments.some(p => /^formation/.test(p.plan || '')) ? 'renewal' : (c.isPaid ? 'hong_kong' : c.enquiries[0]?.service || ''));
      c.assigned = c.crm?.assigned_to || c.dossier?.assigned_to || '';
      c.archived = !!c.crm?.archived;
      // Renewal: explicit date, else incorporation + 1 year, else first formation payment + plan length (estimated).
      const explicit = time(c.crm?.renewal_date || c.dossier?.renewal_date);
      const incorporated = time(c.crm?.incorporation_date || c.dossier?.incorporation_date);
      const formation = c.payments.find(p => /^formation/.test(p.plan || '')) || (c.service === 'hong_kong' ? c.payments[0] : null);
      c.renewalEstimated = !explicit && !incorporated;
      c.renewalAt = explicit || (incorporated ? addYears(incorporated, 1) : formation ? addYears(time(formation.recorded_at), planYears(formation.plan)) : null);
      // A paid renewal (990 USD) moves the next renewal to one year after that payment.
      const renewals = c.payments.filter(p => p.plan === 'renewal').map(p => time(p.recorded_at)).filter(Boolean);
      c.renewalsPaid = renewals.length;
      if (!explicit && renewals.length) { const next = addYears(Math.max(...renewals), 1); if (!c.renewalAt || next > c.renewalAt) c.renewalAt = next; }
      const times = [c.createdAt, c.lastPaidAt, ...c.enquiries.map(q => time(q.created_at)), ...c.notes.map(n => time(n.created_at)), ...c.documents.map(d => time(d.uploaded_at)), time(c.dossier?.updated_at)].filter(Boolean);
      c.lastActivity = times.length ? Math.max(...times) : null;
      c.openTasks = c.tasks.filter(t => !t.done_at).length;
      c.toReview = c.currentDocs.filter(d => (d.status || 'received') === 'received');
      c.docsToReview = c.toReview.length;
      c.sources = [...c.sources];
    }
    return [...clients.values()];
  }

  function timeline(c) {
    const items = [];
    for (const n of c.notes) items.push({at: time(n.created_at), kind: n.kind || 'note', text: n.body, author: n.author, id: n.id, editable: true});
    if (c.profile?.created_at) items.push({at: time(c.profile.created_at), kind: 'system', text: 'Compte client créé sur le site'});
    if (c.lead?.created_at) items.push({at: time(c.lead.created_at), kind: 'system', text: 'Formulaire de contact rempli'});
    for (const p of c.payments) items.push({at: time(p.recorded_at), kind: 'payment', text: 'Paiement ' + money((Number(p.amount_paid) || 0) / 100) + (p.plan ? ' · ' + planLabel(p.plan) : '')});
    for (const d of c.documents) items.push({at: time(d.uploaded_at), kind: 'document', text: 'Document envoyé par le client : ' + (DOC_LABELS[d.type] || d.name || 'document') + (d.superseded ? ' (remplacé depuis)' : '')});
    for (const q of c.enquiries) items.push({at: time(q.created_at), kind: 'enquiry', text: 'Demande ' + (SERVICES[q.service] || '') + (q.topic ? ' (' + q.topic + ')' : '') + (q.message ? ' : ' + q.message : '')});
    for (const d of c.official) items.push({at: time(d.created_at), kind: 'document', text: 'Document officiel mis à disposition : ' + (d.name || d.doc_type)});
    if (c.dossier?.status === 'docs_submitted' && c.dossier.updated_at) items.push({at: time(c.dossier.updated_at), kind: 'system', text: 'Le client a soumis son dossier (noms de société et activité)'});
    return items.filter(i => i.at).sort((a, b) => b.at - a.at);
  }

  const money = (n, currency = 'USD') => new Intl.NumberFormat(api.locale || 'fr-FR', {style: 'currency', currency, maximumFractionDigits: n % 1 ? 2 : 0}).format(n || 0);
  const planLabel = plan => ({'formation-1': 'Création HK 1 an', 'formation-2': 'Création HK 2 ans', renewal: 'Renouvellement'})[plan] || plan;

  // Follow-up status of a client: which step is due on WhatsApp now (or null).
  function followupTodo(c, settings, now = Date.now()) {
    const since = time(settings?.since);
    if (!F || !since || c.archived || c.stage === 'lost') return null;
    const f = c.followup || {};
    if (f.stopped_at || f.unsubscribed_at || !String(c.phone || '').replace(/[^\d]/g, '')) return null;
    if (c.stage === 'lead' && !c.isPaid && !c.affiliate?.joined_at && c.createdAt >= since) {
      const step = F.dueStep(c.createdAt, now, f.whatsapp_sent || {});
      return step ? {type: 'followup', step, priority: 1, client: c, at: c.createdAt + F.STEPS.find(s => s.key === step).after, title: 'Relance WhatsApp J+' + step.slice(1) + ' (prospect)'} : null;
    }
    if (c.stage === 'completed' && settings.reviewUrl && !f.review_whatsapp_at && c.stageChangedAt >= since && now - c.stageChangedAt < 30 * DAY)
      return {type: 'followup', step: 'review', priority: 2, client: c, at: c.stageChangedAt, title: 'Demander un avis client sur WhatsApp'};
    return null;
  }

  // Automatic + manual to-do items, most urgent first.
  function todos(clients, data, now = Date.now()) {
    const out = [];
    const push = (o) => out.push({priority: 2, ...o});
    for (const c of clients) {
      if (c.archived || c.stage === 'lost') continue;
      // One line per client for everything it sent: documents (latest of each kind) and the submitted file.
      const docs = c.toReview;
      const submitted = c.stage === 'docs_submitted';
      if (docs.length) {
        const names = docs.map(d => DOC_LABELS[d.type] || d.name || 'document').join(', ');
        push({type: 'review', priority: 1, client: c, at: Math.max(...docs.map(d => time(d.uploaded_at) || 0)), docs,
          title: (submitted ? 'Dossier envoyé : ' : '') + (docs.length > 1 ? docs.length + ' documents à vérifier' : '1 document à vérifier') + ' (' + names + ')' + (submitted ? ' + noms de société' : '')});
      }
      if (c.isPaid && !c.profile && c.lastPaidAt && now - c.lastPaidAt > DAY && now - c.lastPaidAt < 45 * DAY && !c.payments.every(p => p.historical) && !c.crm)
        push({type: 'activation', priority: 1, client: c, at: c.firstPaidAt, title: "A payé mais n'a pas encore activé son espace client : le relancer"});
      if (submitted && !docs.length)
        push({type: 'dossier', priority: 1, client: c, at: c.stageChangedAt, title: 'Dossier soumis : vérifier les noms de société et lancer la suite'});
      else if (ACTIVE.has(c.stage) && c.stageChangedAt && now - c.stageChangedAt > 10 * DAY)
        push({type: 'stuck', priority: 2, client: c, at: c.stageChangedAt, title: 'Dossier sans avancée depuis ' + Math.floor((now - c.stageChangedAt) / DAY) + ' jours (' + stageLabel(c.stage) + ')'});
      // Prospect follow-ups by WhatsApp (D+1, D+3, D+7) and the review request once the file is complete.
      const fu = followupTodo(c, data.followupSettings, now);
      if (fu) push(fu);
      const q = c.enquiries[0];
      if (fu && fu.type === 'followup') { /* the follow-up replaces the "reply / call back" line */ }
      else if (q && c.stage === 'lead' && now - time(q.created_at) < 21 * DAY && !c.notes.some(n => time(n.created_at) > time(q.created_at)))
        push({type: 'enquiry', priority: now - time(q.created_at) < 3 * DAY ? 1 : 2, client: c, at: time(q.created_at), title: 'Nouvelle demande « ' + (SERVICES[q.service] || q.service) + ' » : répondre'});
      else if (c.stage === 'lead' && c.lead && now - time(c.lead.created_at) < 21 * DAY && !c.notes.length)
        push({type: 'lead', priority: 2, client: c, at: time(c.lead.created_at), title: 'Nouveau contact à rappeler'});
      if (c.renewalAt && c.renewalAt - now < 60 * DAY && c.renewalAt - now > -90 * DAY && c.stage !== 'lead')
        push({type: 'renewal', priority: c.renewalAt < now ? 1 : 2, client: c, at: c.renewalAt, title: (c.renewalAt < now ? 'Renouvellement dépassé depuis le ' : 'Renouvellement le ') + new Date(c.renewalAt).toLocaleDateString(api.locale || 'fr-FR') + (c.renewalEstimated ? ' (estimé)' : '')});
    }
    const affiliates = new Map((data.affiliates || []).map(a => [a.id, a]));
    const profiles = new Map((data.profiles || []).map(p => [p.id, p]));
    for (const r of data.payoutRequests || []) if (r.status === 'pending')
      push({type: 'payout', priority: 1, at: time(r.created_at), title: 'Payer la commission de ' + (profiles.get(r.user_id)?.full_name || profiles.get(r.user_id)?.email || 'un affilié') + ' (' + money(r.amount) + ')', payout: r, affiliate: affiliates.get(r.affiliate_id)});
    for (const r of data.referrals || []) if (r.status === 'pending')
      push({type: 'referral', priority: 2, at: time(r.created_at), title: 'Valider la commission pour la commande de ' + (r.referred_email || 'un client'), referral: r});
    for (const t of data.tasks || []) if (!t.done_at) {
      const c = clients.find(x => x.key === norm(t.email));
      const due = time(t.due_date);
      push({type: 'task', priority: due && due < now + DAY ? 1 : 3, client: c, at: due, title: t.title, task: t});
    }
    return out.sort((a, b) => a.priority - b.priority || (a.at || Infinity) - (b.at || Infinity));
  }

  const stageLabel = key => STAGES[STAGE_INDEX[key]]?.label || key;

  // Daily buckets between two timestamps.
  function daily(items, from, to, valueOf = () => 1) {
    const days = Math.max(1, Math.round((to - from) / DAY));
    const values = new Array(days).fill(0);
    for (const item of items) {
      const t = item.t;
      if (t === null || t < from || t >= to) continue;
      values[Math.min(days - 1, Math.floor((t - from) / DAY))] += valueOf(item);
    }
    return values;
  }

  // Group a daily series into weeks or months for long periods.
  function bucket(values, from, unit) {
    if (unit === 'day') return values.map((v, i) => ({t: from + i * DAY, v}));
    const out = [];
    values.forEach((v, i) => {
      const d = new Date(from + i * DAY);
      if (unit === 'week') d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
      else d.setUTCDate(1);
      const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
      const last = out[out.length - 1];
      if (last && last.t === t) last.v += v; else out.push({t, v});
    });
    return out;
  }

  function startOfDay(t) { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }

  function unique(payments) {
    const seen = new Set();
    return (payments || []).filter(p => !p.stripe_session_id || (seen.has(p.stripe_session_id) ? false : seen.add(p.stripe_session_id)));
  }

  function periodStats(input, days, now = Date.now()) {
    const end = startOfDay(now) + DAY, from = end - days * DAY, prevFrom = from - days * DAY;
    const pay = unique(input.payments).map(p => ({t: time(p.recorded_at), amount: (Number(p.amount_paid) || 0) / 100}));
    const visits = Object.entries(input.visits || {}).map(([d, n]) => ({t: Date.parse(d + 'T00:00:00Z'), n}));
    const leads = (input.leads || []).map(l => ({t: time(l.created_at)}));
    const accounts = (input.profiles || []).map(p => ({t: time(p.created_at)}));
    const series = (items, f, a, b) => daily(items, a, b, f);
    const sum = a => a.reduce((s, v) => s + v, 0);
    const build = (a, b) => ({
      revenue: series(pay, i => i.amount, a, b), orders: series(pay, () => 1, a, b),
      visits: series(visits, i => i.n, a, b), leads: series(leads, () => 1, a, b), accounts: series(accounts, () => 1, a, b)
    });
    const cur = build(from, end), prev = build(prevFrom, from);
    const totals = {}, previous = {};
    for (const k of Object.keys(cur)) { totals[k] = sum(cur[k]); previous[k] = sum(prev[k]); }
    totals.conversion = totals.visits ? totals.orders / totals.visits : null;
    previous.conversion = previous.visits ? previous.orders / previous.visits : null;
    totals.aov = totals.orders ? totals.revenue / totals.orders : null;
    previous.aov = previous.orders ? previous.revenue / previous.orders : null;
    return {from, end, days, cur, prev, totals, previous, visitsFrom: input.visitsFrom ? Date.parse(input.visitsFrom + 'T00:00:00Z') : null};
  }

  function change(cur, prev) {
    if (cur === null || prev === null || prev === undefined) return null;
    if (!prev) return cur ? null : 0;
    return (cur - prev) / prev;
  }

  // Visits and paid orders per country (ISO code) over [from, end).
  function countryStats(visitCountries, payments, from, end) {
    const rows = new Map();
    const row = code => { if (!rows.has(code)) rows.set(code, {code, visits: 0, orders: 0, revenue: 0}); return rows.get(code); };
    for (const [day, list] of Object.entries(visitCountries || {})) {
      const t = Date.parse(day + 'T00:00:00Z');
      if (t < from || t >= end) continue;
      for (const [code, n] of Object.entries(list)) row(code).visits += n;
    }
    for (const p of unique(payments)) {
      const t = time(p.recorded_at);
      if (!p.country || t === null || t < from || t >= end) continue;
      const r = row(p.country); r.orders++; r.revenue += (Number(p.amount_paid) || 0) / 100;
    }
    return [...rows.values()].sort((a, b) => b.visits - a.visits || b.orders - a.orders);
  }

  // What came in over [from, end): HK formations and renewals (Stripe payments), China and visa requests (contact form).
  function serviceStats(payments, enquiries, from, end) {
    const inRange = t => t !== null && t >= from && t < end;
    const pays = unique(payments).filter(p => inRange(time(p.recorded_at)));
    const reqs = (enquiries || []).filter(q => inRange(time(q.created_at)));
    const sum = list => list.reduce((s, p) => s + (Number(p.amount_paid) || 0) / 100, 0);
    const renewals = pays.filter(p => p.plan === 'renewal'), formations = pays.filter(p => p.plan !== 'renewal');
    return {
      hong_kong: {count: formations.length, revenue: sum(formations), requests: reqs.filter(q => q.service === 'hong_kong').length},
      renewal: {count: renewals.length, revenue: sum(renewals)},
      china: {count: reqs.filter(q => q.service === 'china').length},
      china_visa: {count: reqs.filter(q => q.service === 'china_visa').length},
      whatsapp: {count: reqs.filter(q => q.topic === 'WhatsApp').length}
    };
  }

  function matches(c, q) {
    if (!q) return true;
    const hay = [c.name, c.email, c.company, c.phone, c.country, c.dossier?.company_name_2, c.dossier?.company_name_3, c.assigned].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w));
  }

  const api = {locale: 'fr-FR', serviceStats, countryStats, DAY, STAGES, STAGE_INDEX, ACTIVE, SERVICES, DOC_LABELS, norm, time, isoDay, buildClients, timeline, todos, followupTodo, periodStats, bucket, change, money, planLabel, stageLabel, matches, normalizeStage, startOfDay};
  root.LuminosAdminModel = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
