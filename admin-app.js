// Luminos admin app: statistics dashboard + CRM. Data comes only from the server
// (/api/admin and /api/admin-payments) behind the admin session cookie.
(() => {
  'use strict';
  const M = window.LuminosAdminModel;
  const I18N = window.LuminosI18n || {lang: 'fr', locale: LOC, translate: s => s, apply() {}};
  const LOC = I18N.locale, LANG = I18N.lang;
  M.locale = LOC;
  const T = s => I18N.translate(s);
  const dshort = n => LANG === 'fr' ? n + ' j' : LANG === 'zh' ? n + ' 天' : n + ' d';
  const regionNames = (() => { try { return new Intl.DisplayNames([LOC], {type: 'region'}); } catch { return null; } })();
  const countryName = code => { if (!code) return ''; if (regionNames) { try { return regionNames.of(code); } catch {} } return S.world?.names?.[code] || code; };
  const DAY = M.DAY;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const enc = encodeURIComponent;
  const fmtDate = t => t ? new Date(t).toLocaleDateString(LOC, {day: 'numeric', month: 'short', year: 'numeric'}) : '—';
  // Date and time of a payment, in the reader's own time zone. Exactly midnight UTC = an order of which only the day is known.
  const paidTime = t => t && t % 864e5 ? new Date(t).toLocaleTimeString(LOC, {hour: '2-digit', minute: '2-digit'}) : '';
  const fmtPaid = t => fmtDate(t) + (paidTime(t) && ', ' + paidTime(t));
  const fmtShort = t => new Date(t).toLocaleDateString(LOC, {day: 'numeric', month: 'short'});
  const fmtDT = t => t ? new Date(t).toLocaleString(LOC, {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : '—';
  const num = n => n === null || n === undefined ? '—' : Math.round(n).toLocaleString(LOC);
  const pct = n => n === null || n === undefined ? '—' : (n * 100).toLocaleString(LOC, {maximumFractionDigits: 1}) + ' %';
  const money = n => M.money(n || 0);
  const rtf = LANG === 'fr' ? null : new Intl.RelativeTimeFormat(LOC, {numeric: 'auto'});
  function ago(t) {
    if (!t) return '—';
    if (rtf) {
      const m = Math.round((t - Date.now()) / 60000);
      if (Math.abs(m) < 60) return rtf.format(m, 'minute');
      const h = Math.round(m / 60); if (Math.abs(h) < 24) return rtf.format(h, 'hour');
      const j = Math.round(h / 24); if (Math.abs(j) < 31) return rtf.format(j, 'day');
      return fmtDate(t);
    }
    const d = Date.now() - t, m = Math.round(d / 60000);
    if (m < 1) return "à l'instant"; if (m < 60) return 'il y a ' + m + ' min';
    const h = Math.round(m / 60); if (h < 24) return 'il y a ' + h + ' h';
    const j = Math.round(h / 24); if (j < 31) return 'il y a ' + j + ' j';
    return fmtDate(t);
  }
  const flag = code => code && /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map(c => 127397 + c.charCodeAt(0))) + '\u00a0' : '';

  const I = {
    gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 14h.01M15 14h.01M2 13v3M22 13v3"/>',
    mega: '<path d="M3 11v3a1 1 0 0 0 1 1h3l9 5V5L7 10H4a1 1 0 0 0-1 1z"/><path d="M19.5 9.5a4 4 0 0 1 0 6"/>',
    home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    todo: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    board: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
    sales: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17V9M13 17V5M18 17v-6"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>',
    calc: '<path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/>',
    renew: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    pay: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };
  const icon = (name, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${I[name] || ''}</svg>`;

  const S = {raw: null, payments: null, visits: null, funnel: null, acquisition: null, world: null, clients: [], todos: [], period: 30, metric: 'revenue',
    me: localStorage.getItem('lum_admin_name') || '', pipe: {service: '', who: '', q: ''}, marketing: null, articles: null, payMonth: '', blog: {q: '', lang: '', max: 60}, list: {filter: 'all', q: '', sort: 'paid', country: ''}, docsFilter: 'received', affTab: 'payouts', sales: {service: '', who: '', q: ''}, clientTab: 'suivi', acc: null, accFilter: 'all'};

  // ---------- Server ----------
  async function getJSON(url) {
    const r = await fetch(url, {cache: 'no-store', credentials: 'same-origin'});
    if (r.status === 401) { showLogin(); throw new Error('session'); }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function post(action, body = {}) {
    const r = await fetch('/api/admin', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action, author: S.me, ...body})});
    const data = await r.json().catch(() => ({}));
    if (r.status === 401) { showLogin(); throw new Error('Session expirée'); }
    if (!r.ok) throw new Error(data.error || 'Erreur ' + r.status);
    return data;
  }
  async function act(action, body, okText) {
    try { const res = await post(action, body); if (okText) toast(okText + (res.email ? ' · e-mail au client dans 10 min' : '')); await reload(); return res; }
    catch (e) { toast(e.message, true); throw e; }
  }

  async function loadAll() {
    const [raw, pay, visits, steps] = await Promise.allSettled([getJSON('/api/admin?r=data'), getJSON('/api/admin-payments'), getJSON('/api/admin-payments?visits=1'), getJSON('/api/admin-payments?funnel=1')]);
    if (raw.status !== 'fulfilled') throw raw.reason;
    S.raw = raw.value;
    S.role = S.raw.role || 'admin';
    S.payments = pay.status === 'fulfilled' ? pay.value.payments : null;
    S.leadsRecent = pay.status === 'fulfilled' ? pay.value.leads : null;
    S.visits = visits.status === 'fulfilled' && visits.value.available ? visits.value : null;
    S.funnel = steps.status === 'fulfilled' && steps.value.available ? steps.value : null;
    rebuild();
  }
  async function reload() { try { S.raw = await getJSON('/api/admin?r=data'); S.role = S.raw.role || 'admin'; rebuild(); render(); } catch (e) { if (e.message !== 'session') toast('Actualisation impossible', true); } }
  function rebuild() {
    const payments = S.payments || S.raw.payments;
    S.clients = M.buildClients(S.raw, payments);
    S.byKey = new Map(S.clients.map(c => [c.key, c]));
    S.todos = M.todos(S.clients, S.raw);
    S.team = [...new Set([S.me, ...S.clients.map(c => c.assigned), ...S.raw.notes.map(n => n.author), ...S.raw.tasks.map(t => t.assigned_to)].filter(Boolean))].sort();
  }

  // ---------- Login ----------
  function showLogin() { $('#app').hidden = true; $('#login').hidden = false; $('#pwd').focus(); }
  $('#login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#login-err'); err.textContent = '';
    try {
      const r = await fetch('/api/admin-payments', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({password: $('#pwd').value})});
      if (!r.ok) { err.textContent = r.status === 401 ? 'Mot de passe incorrect' : 'Connexion indisponible'; return; }
      $('#pwd').value = ''; start();
    } catch { err.textContent = 'Connexion indisponible'; }
  });
  $('#logout').addEventListener('click', async () => { await fetch('/api/admin-payments', {method: 'DELETE', credentials: 'same-origin'}); location.reload(); });

  async function start() {
    $('#login').hidden = true; $('#app').hidden = false;
    $('#page').innerHTML = '<div class="loading">Chargement des données…</div>';
    try { await loadAll(); } catch (e) { if (e.message !== 'session') $('#page').innerHTML = '<div class="empty">Impossible de charger les données. Réessaie dans un instant.</div>'; return; }
    if (!S.me) askName(); else setMe();
    render();
  }
  (async () => { try { const r = await fetch('/api/admin-payments?session=1', {credentials: 'same-origin'}); if (r.ok) return start(); } catch {} showLogin(); })();

  const isAdmin = () => S.role === 'admin';
  function setMe() { $('#me-role').textContent = isAdmin() ? 'Admin' : 'Employé'; $('#me-name').textContent = S.me || '—'; $('#me-avatar').textContent = (S.me || '?').slice(0, 1); }
  function askName() {
    dialog({title: 'Qui utilise le dashboard ?', body: '<p class="muted" style="margin:0">Ton prénom signe les notes, les tâches et les changements d\'étape, pour que l\'équipe sache qui a fait quoi.</p><label class="field">Prénom<input class="input" name="me" value="' + esc(S.me) + '" required maxlength="40"></label>',
      ok: 'Enregistrer', onOk: f => { S.me = f.me.value.trim(); localStorage.setItem('lum_admin_name', S.me); setMe(); rebuild(); }});
  }
  $('#me-change').addEventListener('click', askName);

  // ---------- Navigation ----------
  // The nine tabs the owner asked for (January 2027, same order as their Wix). [id, label, icon, sub-tabs]; a sub-tab: {id, label, count, admin}.
  const TABS = [
    ['accueil', 'Accueil', 'home'],
    ['agents', 'Agents IA', 'bot', [{id: 'agents', label: 'Mes agents'}, {id: 'agents-journal', label: 'Ce qu\'ils ont fait'}]],
    ['paiements', 'Ventes', 'sales', [{id: 'paiements', label: 'Paiements'}, {id: 'par-service', label: 'Par service'}, {id: 'parcours', label: 'Parcours d\'achat'},
      {id: 'renouvellements', label: 'Renouvellements', count: () => renewalCompanies().filter(x => x.renewalAt && x.renewalAt - Date.now() < 60 * DAY && x.renewalAt - Date.now() > -90 * DAY).length}]],
    ['clients', 'Clients et prospects', 'users', [{id: 'clients', label: 'Tous'}, {id: 'a-faire', label: 'À faire', count: () => S.todos.filter(t => t.priority === 1).length}, {id: 'prospects', label: 'Prospects', count: () => M.salesClients(S.clients).filter(c => M.salesStage(c) === 'new').length},
      {id: 'dossiers', label: 'Dossiers', count: () => S.clients.filter(c => M.ACTIVE.has(c.stage) && !c.archived).length}, {id: 'documents', label: 'Documents', count: () => S.clients.reduce((n, c) => n + c.docsToReview, 0)}, {id: 'comptabilite', label: 'Comptabilité'}], () => S.todos.filter(t => t.priority === 1).length],
    ['blog', 'Blog', 'doc', [{id: 'blog', label: 'Articles'}, {id: 'blog-calendrier', label: 'Calendrier'}]],
    ['marketing', 'Marketing', 'mega', [{id: 'marketing', label: 'Vue d\'ensemble'}, {id: 'google-ads', label: 'Annonces Google'}, {id: 'seo', label: 'SEO (Google)'}, {id: 'geo', label: 'GEO (ChatGPT, Gemini)'}, {id: 'meta-ads', label: 'Facebook et Instagram Ads'}, {id: 'emails', label: 'E-mail marketing'}, {id: 'whatsapp', label: 'Messages WhatsApp'}, {id: 'gbp', label: 'Google Business Profile'}]],
    ['affilies', 'Affiliation', 'link', null, () => S.raw.payoutRequests.filter(r => r.status === 'pending').length + S.raw.referrals.filter(r => r.status === 'pending').length],
    ['factures', 'Facturation et devis', 'pay', [{id: 'factures', label: 'Factures'}, {id: 'devis', label: 'Devis'}]],
    ['parametres', 'Paramètres', 'gear', [{id: 'equipe', label: 'Équipe et accès', admin: true}, {id: 'activite', label: 'Journal d\'activité', count: () => S.raw.notifications.filter(n => !n.read).length}]]
  ];
  // Draws the menu, and returns the same sub-tabs as a strip for phones, where the menu is folded.
  function renderNav(current) {
    const subs = t => (t[3] || []).filter(x => !x.admin || isAdmin()), open = TABS.find(t => t[0] === current || subs(t).some(x => x.id === current));
    const link = (x, cls = '') => { const n = x.count ? x.count() : 0; return `<a ${cls} href="#/${x.id}" ${x.id === current ? 'aria-current="page"' : ''}><span>${esc(x.label)}</span>${n ? `<span class="count grey">${n}</span>` : ''}</a>`; };
    $('#nav').innerHTML = TABS.map(t => { const list = subs(t), on = t === open, n = t[4] ? t[4]() : 0; return `<a class="nav ${on ? 'on' : ''}" href="#/${list[0]?.id || t[0]}">${icon(t[2])}${esc(t[1])}${n ? `<span class="count">${n}</span>` : ''}</a>${on && list.length ? `<div class="subnav">${list.map(x => link(x)).join('')}</div>` : ''}`; }).join('');
    const list = open ? subs(open) : [];
    return list.length ? `<nav class="substrip" aria-label="${esc(open[1])}">${list.map(x => link(x)).join('')}</nav>` : '';
  }
  $('#menu').addEventListener('click', () => $('#side').classList.toggle('open'));
  window.addEventListener('hashchange', () => { S.clientTab = 'suivi'; $('#side').classList.remove('open'); render(); window.scrollTo(0, 0); });

  function render() {
    if (!S.raw) return;
    const [asked, ...rest] = (location.hash.replace(/^#\/?/, '') || 'accueil').split('/');
    // Older addresses, still in bookmarks and links.
    const route = asked === 'dashboard' && rest[0] === 'journal' ? 'activite' : ({aujourdhui: 'a-faire', ventes: 'prospects', dashboard: 'accueil', chiffres: 'accueil', statistiques: 'accueil', parametres: isAdmin() ? 'equipe' : 'activite'})[asked] || asked;
    const strip = renderNav(route === 'client' ? 'clients' : route);
    const page = $('#page');
    const banner = S.raw.missing.length ? `<div class="banner"><b>Une étape reste à faire :</b> lancer le script <code>SUPABASE-ADMIN-CRM.sql</code> dans Supabase (SQL Editor). Sans lui, les notes, tâches, fiches CRM et le programme d'affiliation volontaire ne sont pas enregistrés.</div>` : '';
    const views = {accueil: viewHome, prospects: viewSales, 'a-faire': viewTodo, dossiers: viewPipeline, clients: viewClients, client: () => viewClient(decodeURIComponent(rest.join('/'))), documents: viewDocuments, renouvellements: viewRenewals, comptabilite: () => viewAccounting(rest[0]), affilies: viewAffiliates, activite: viewActivity, equipe: () => isAdmin() ? viewTeam() : viewActivity(),
      agents: viewAgents, 'agents-journal': viewAgentLog, paiements: viewPayments, 'par-service': viewServices, parcours: viewSteps, blog: viewBlog, 'blog-calendrier': viewBlogPlan, marketing: viewMarketing, seo: viewSEO, 'google-ads': viewGoogleAds, 'meta-ads': viewMetaAds, geo: viewGEO, emails: viewEmails, whatsapp: viewWhatsApp, gbp: viewGBP, factures: viewInvoices, devis: viewQuotes};
    page.innerHTML = banner + strip + (views[route] || viewHome)();
    $('.substrip [aria-current]')?.scrollIntoView({block: 'nearest', inline: 'center'});
    after.splice(0).forEach(f => f());
  }
  const after = [];

  // ---------- Dashboard ----------
  const METRICS = [
    {key: 'revenue', label: "Chiffre d'affaires", fmt: money},
    {key: 'orders', label: 'Commandes', fmt: num},
    {key: 'visits', label: 'Visites du site', fmt: num},
    {key: 'conversion', label: 'Taux de conversion', fmt: pct, derived: true},
    {key: 'leads', label: 'Nouveaux contacts', fmt: num},
    {key: 'aov', label: 'Panier moyen', fmt: money, derived: true}
  ];
  function stats() {
    return M.periodStats({payments: S.payments || S.raw.payments, visits: S.visits?.days, visitsFrom: S.visits?.from, leads: S.raw.leads, profiles: S.raw.profiles}, S.period);
  }
  function delta(cur, prev) {
    const d = M.change(cur, prev);
    if (d === null) return '';
    const cls = Math.abs(d) < 0.005 ? 'flat' : d > 0 ? 'up' : 'down';
    return `<span class="delta ${cls}">${d > 0 ? '↑' : d < 0 ? '↓' : ''} ${Math.abs(Math.round(d * 100))} %</span>`;
  }
  // ---------- Services, last 30 days ----------
  function serviceTiles() {
    const end = Date.now(), from = end - 30 * DAY, before = from - 30 * DAY;
    const sv = M.serviceStats(S.payments || S.raw.payments, S.raw.enquiries, from, end);
    const svPrev = M.serviceStats(S.payments || S.raw.payments, S.raw.enquiries, before, from);
    const inProgress = k => S.clients.filter(c => !c.archived && c.service === k && (M.ACTIVE.has(c.stage) || c.stage === 'lead' && c.enquiries.length)).length;
    const tiles = [
      ['hong_kong', '🇭🇰', 'Créations de société HK', sv.hong_kong.count, svPrev.hong_kong.count, sv.hong_kong.revenue ? money(sv.hong_kong.revenue) : '', 'payées'],
      ['renewal', '🔁', 'Renouvellements HK', sv.renewal.count, svPrev.renewal.count, sv.renewal.revenue ? money(sv.renewal.revenue) : '', 'payés'],
      ['china', '🇨🇳', 'Demandes société Chine', sv.china.count, svPrev.china.count, '', 'reçues'],
      ['china_visa', '🛂', 'Demandes de visa Chine', sv.china_visa.count, svPrev.china_visa.count, '', 'reçues']
    ].map(([k, flagIcon, label, n, prev, amount, verb]) => `<button class="svc" type="button" data-svc="${k}"><span class="svc-h"><span class="svc-i">${flagIcon}</span>${esc(label)}</span><span class="svc-v">${num(n)} <small>${esc(verb)}</small> ${delta(n, prev)}</span><span class="svc-s">${amount ? esc(amount) + ' · ' : ''}${inProgress(k)} en cours</span></button>`).join('');
    const waAll = (S.raw.enquiries || []).filter(q => q.topic === 'WhatsApp').length;
    const waTile = `<a class="svc svc-wa" href="#/clients" data-wa-clients><span class="svc-h"><span class="svc-i">💬</span>${esc('Contacts via WhatsApp')}</span><span class="svc-v">${num(sv.whatsapp.count)} <small>${esc('reçus')}</small> ${delta(sv.whatsapp.count, svPrev.whatsapp.count)}</span><span class="svc-s">${num(waAll)} ${esc('au total, e-mail et numéro enregistrés')}</span></a>`;
    after.push(() => {
      $('[data-wa-clients]')?.addEventListener('click', () => { S.list.filter = 'whatsapp'; S.list.q = ''; });
      $$('[data-svc]').forEach(b => b.addEventListener('click', () => { const lead = ['china', 'china_visa'].includes(b.dataset.svc); S[lead ? 'sales' : 'pipe'].service = b.dataset.svc; location.hash = lead ? '#/ventes' : '#/dossiers'; }));
    });
    return tiles + waTile;
  }
  // Today's work, in short: each line opens the people concerned.
  function todoCard() {
    const n = k => S.todos.filter(t => M.queueOf(t) === k).length, rows = [['files', 'doc', 'dossiers à traiter'], ['requests', 'phone', 'demandes à répondre'], ['followups', 'phone', 'relances WhatsApp'], ['blocked', 'alert', 'clients à débloquer'], ['tasks', 'check', 'tâches et commissions']];
    after.push(() => { $$('[data-list]').forEach(a => a.addEventListener('click', () => { S.list = {...S.list, filter: a.dataset.list, q: '', country: ''}; })); homeAccounting(); });
    return `<section class="card"><div class="hd"><h2>À faire aujourd'hui</h2><a class="btn sm" href="#/a-faire">Tout voir</a></div><div class="work">${rows.map(([k, ic, label]) => `<a href="#/${k === 'tasks' ? 'a-faire' : 'clients'}" ${k === 'tasks' ? '' : `data-list="${k}"`}>${icon(ic)}<b>${num(n(k))}</b><span>${label}</span><i aria-hidden="true">›</i></a>`).join('')}<a href="#/comptabilite" id="home-acc">${icon('calc')}<b>…</b><span>relevés bancaires manquants</span><i aria-hidden="true">›</i></a></div></section>`;
  }
  async function homeAccounting() {
    try { S.acc ||= await getJSON('/api/admin?r=accounting'); } catch { $('#home-acc')?.remove(); return; }
    const box = $('#home-acc'); if (!box) return;
    box.querySelector('b').textContent = num(accMissing(S.acc.clients).length);
  }

  // Contacts were first recorded in December 2026: a month before that is unknown, not zero.
  const beforeFirst = (rows, st) => !(rows || []).some(x => M.time(x.created_at) < st.end);
  // Home: every statistic and the sales, with today's work beside them.
  function viewHome() {
    const st = stats(), month = typeof S.period === 'string', noVisits = !S.visits || (st.visitsFrom && st.end <= st.visitsFrom);
    const blank = {visits: noVisits, leads: beforeFirst(S.raw.leads, st)};
    const unit = month || S.period <= 31 ? 'day' : S.period <= 120 ? 'week' : 'month';
    const metric = METRICS.find(m => m.key === S.metric) || METRICS[0];
    const series = key => {
      if (key === 'conversion' || key === 'aov') {
        const a = key === 'conversion' ? 'orders' : 'revenue', b = key === 'conversion' ? 'visits' : 'orders';
        const top = M.bucket(st.cur[a], st.from, unit), bottom = M.bucket(st.cur[b], st.from, unit);
        const ptop = M.bucket(st.prev[a], st.prevFrom, unit), pbottom = M.bucket(st.prev[b], st.prevFrom, unit);
        return [top.map((p, i) => ({t: p.t, v: bottom[i].v ? p.v / bottom[i].v : 0})), ptop.map((p, i) => ({t: p.t, v: pbottom[i]?.v ? p.v / pbottom[i].v : 0}))];
      }
      return [M.bucket(st.cur[key], st.from, unit), M.bucket(st.prev[key], st.prevFrom, unit)];
    };
    const kpis = METRICS.map(m => {
      const [cur] = series(m.key);
      return `<button class="kpi" type="button" data-metric="${m.key}" aria-pressed="${m.key === metric.key}"><span class="l">${esc(m.label)}</span><div class="v">${blank[m.key] ? '—' : `${m.fmt(st.totals[m.key])} ${delta(st.totals[m.key], st.previous[m.key])}`}</div>${spark(cur.map(p => p.v))}</button>`;
    }).join('');
    after.push(() => {
      $$('.kpi').forEach(b => b.addEventListener('click', () => { S.metric = b.dataset.metric; render(); }));
      bindPeriod();
      const [cur, prev] = series(metric.key);
      lineChart($('#main-chart'), {cur, prev, fmt: metric.fmt, unit});
      const [vcur] = series('visits');
      if (S.visits) barChart($('#visits-chart'), {cur: vcur, unit});
      globe($('#globe'));
      loadAcquisition();
    });

    const active = S.clients.filter(c => M.ACTIVE.has(c.stage) && !c.archived);
    const stagesCount = M.STAGES.filter(s => M.ACTIVE.has(s.key)).map(s => ({s, n: active.filter(c => c.stage === s.key).length}));
    const maxStage = Math.max(1, ...stagesCount.map(x => x.n));
    const services = Object.entries(M.SERVICES).map(([k, label]) => ({label, n: S.clients.filter(c => c.isPaid && c.service === k && c.firstPaidAt >= st.from && c.firstPaidAt < st.end).length})).filter(x => x.n);
    const recentPay = (S.payments || S.raw.payments).filter(p => !month || (M.time(p.recorded_at) >= st.from && M.time(p.recorded_at) < st.end)).sort((a, b) => M.time(b.recorded_at) - M.time(a.recorded_at)).slice(0, month ? 40 : 6);
    const funnel = [['Visites', st.totals.visits, noVisits], ['Contacts', st.totals.leads, blank.leads], ['Comptes créés', st.totals.accounts], ['Paiements', st.totals.orders]];

    return `<div class="ph"><div><h1>Bonjour${S.me ? ' ' + esc(S.me) : ''} 👋</h1><p>${esc(!month ? periodLabel() + ' comparés à la période précédente.' : st.partial ? `${periodLabel()} jusqu'à aujourd'hui, comparé aux mêmes jours de ${statMonth(st.prevFrom)}.` : `${periodLabel()} comparé à ${statMonth(st.prevFrom)}.`)}</p></div>
      ${periodPicker()}</div>
      ${S.payments ? '' : '<div class="banner">Les paiements Stripe sont momentanément indisponibles : le chiffre d\'affaires affiché ne compte que les commandes enregistrées sur le site.</div>'}
      <div class="home"><div><section class="card strip"><div class="kpis">${kpis}</div></section>
        <section class="card"><div class="hd"><h2>${esc(metric.label)}</h2><div class="legend"><span><i style="background:var(--red)"></i>${esc(periodLabel())}</span><span><i style="background:#b9c0cc"></i>${month ? esc(monthLabel(M.isoDay(st.prevFrom).slice(0, 7))) : 'Période précédente'}</span></div></div>
        <div class="bd"><div class="bigv">${blank[metric.key] ? '—' : metric.fmt(st.totals[metric.key])}</div><div class="chart" id="main-chart"></div></div></section></div>
      <div>${todoCard()}
        <section class="card"><div class="hd"><h2>${month ? 'Paiements du mois' : 'Derniers paiements'}</h2></div><div>${recentPay.length ? `<table class="t"><tbody>${recentPay.map(p => { const c = S.byKey.get(M.norm(p.email)); return `<tr class="click" data-go="#/client/${enc(M.norm(p.email))}"><td>${flag(p.country)}<b>${esc(c?.name || p.email)}</b><div class="small muted">${esc(fmtPaid(M.time(p.recorded_at)))}${p.plan ? ' · ' + esc(M.planLabel(p.plan)) : ''}</div></td><td class="num"><b>${p.amount_paid ? money(p.amount_paid / 100) : '—'}</b></td></tr>`; }).join('')}</tbody></table>` : '<div class="empty">Aucun paiement.</div>'}
          ${services.length ? `<div class="bd small muted">Nouveaux clients payants sur la période : ${services.map(s => esc(s.label) + ' ' + s.n).join(' · ')}</div>` : ''}</div></section></div></div>
      <h2 class="sec-t">Ventes et demandes, 30 derniers jours</h2><div class="svcs">${serviceTiles()}</div>
      <h2 class="sec-t">D'où viennent les visiteurs</h2>
      <div class="grid g2"><section class="card"><div class="hd"><h2>Visiteurs par pays</h2><span class="small muted">${esc(periodLabel())}</span></div><div class="bd globe-wrap"><div class="globe" id="globe"></div><div id="globe-table"></div></div></section>
        <section class="card"><div class="hd"><h2>Visites du site</h2><span class="small muted">${S.visits ? 'Comptées depuis le ' + esc(fmtDate(Date.parse(S.visits.from))) : ''}</span></div><div class="bd">${S.visits ? `<div class="bigv">${num(st.totals.visits)}</div><div class="chart" id="visits-chart"></div>` : '<div class="empty">Statistiques Cloudflare indisponibles.</div>'}
          <h3 style="font-size:14px;margin:18px 0 8px">Entonnoir</h3><div class="funnel">${funnel.map(([l, v, off], i) => `<div class="st"><span class="small muted">${l}</span><b>${off ? '—' : num(v)}</b><span class="pc">${i && funnel[0][1] && !funnel[0][2] ? pct(v / funnel[0][1]) + ' des visites' : '&nbsp;'}</span></div>`).join('')}</div></div></section></div>
      <div class="grid g2" style="margin-top:16px"><section class="card"><div class="hd"><h2>Sources des clients</h2><span class="small muted">28 derniers jours</span></div><div class="bd" id="acq"><div class="muted small">Chargement…</div></div></section>
        <section class="card"><div class="hd"><h2>Dossiers en cours</h2><a class="btn sm" href="#/dossiers">Voir</a></div><div class="bd bars">${stagesCount.map(x => `<div class="b"><span>${esc(x.s.short)}</span><div class="track"><div class="fill" style="width:${x.n / maxStage * 100}%;background:${x.s.color}"></div></div><span class="num">${x.n}</span></div>`).join('')}<p class="small muted" style="margin:10px 0 0">${active.length} dossiers actifs au total.</p></div></section></div>
      ${stepsCard(st)}`;
  }
  // Month or number of days, shared by every page with statistics.
  function bindPeriod() {
    $$('[data-period]').forEach(b => b.addEventListener('click', () => { S.period = Number(b.dataset.period); render(); }));
    $('#month').addEventListener('change', e => { S.period = e.target.value || 30; render(); });
    $$('[data-month]').forEach(b => b.addEventListener('click', () => { S.period = b.dataset.month; render(); }));
  }
  function periodPicker() {
    const month = typeof S.period === 'string';
    const months = M.monthList(S.payments || S.raw.payments), at = months.indexOf(S.period);
    const step = (key, sign, label) => `<button type="button" aria-label="${label}" ${key ? `data-month="${key}"` : 'disabled'}>${sign}</button>`;
    return `<div class="row"><div class="seg months">${step(month ? months[at + 1] : months[0], '‹', 'Mois précédent')}<select id="month" aria-label="Mois" class="${month ? 'on' : ''}"><option value="">Par mois…</option>${months.map(k => `<option value="${k}" ${k === S.period ? 'selected' : ''}>${esc(monthLabel(k))}</option>`).join('')}</select>${step(month && at > 0 ? months[at - 1] : '', '›', 'Mois suivant')}</div><div class="seg" role="group" aria-label="Période">${[[7, '7 jours'], [30, '30 jours'], [90, '90 jours'], [365, '12 mois']].map(([d, l]) => `<button type="button" data-period="${d}" aria-pressed="${S.period === d}">${l}</button>`).join('')}</div></div>`;
  }
  // Hong Kong purchase: at which screen visitors stop.
  function stepsCard(st) {
    const f = S.funnel && M.funnelStats(S.funnel.rows, st.from, st.end);
    const body = !f ? '<div class="empty">Comptage indisponible.</div>' : !f.steps.some(s => s.seen) ? '<div class="empty">Aucune visite comptée sur la période.</div>'
      : `<div style="overflow-x:auto"><table class="t steps"><thead><tr><th>Écran</th><th class="num">Visites</th><th class="num">Arrêtées ici</th><th class="num">Abandon</th></tr></thead><tbody>${f.steps.map(s => `<tr${s.key === f.worst ? ' class="worst"' : ''}><td>${esc(s.label)}</td><td class="num">${num(s.seen)}</td><td class="num">${s.key === 'paid' ? '' : num(s.stopped)}</td><td class="num"><b>${s.rate === null ? '' : pct(s.rate)}</b></td></tr>`).join('')}</tbody></table></div>
        <p class="small muted" style="margin:10px 0 0">Le choix du pays n'apparaît qu'aux visiteurs qui n'ont pas encore choisi Hong Kong. Les visites des 30 dernières minutes ne comptent pas encore comme des abandons.</p>${f.other ? `<p class="small muted" style="margin:6px 0 0">${num(f.other)} visites parties vers la Chine, un visa ou un renouvellement.</p>` : ''}`;
    return `<section class="card" style="margin-top:16px"><div class="hd"><h2>Achat Hong Kong : où les visiteurs s'arrêtent</h2><span class="small muted">${S.funnel?.from ? 'Comptées depuis le ' + esc(fmtDate(Date.parse(S.funnel.from))) : ''}</span></div><div class="bd">${body}</div></section>`;
  }
  const statMonth = t => new Date(t).toLocaleDateString(LOC, {month: 'long', year: 'numeric', timeZone: 'UTC'});
  const monthLabel = key => { const s = statMonth(Date.parse(key + '-01T00:00:00Z')); return s[0].toUpperCase() + s.slice(1); };
  const periodLabel = () => typeof S.period === 'string' ? monthLabel(S.period) : ({7: '7 derniers jours', 30: '30 derniers jours', 90: '90 derniers jours', 365: '12 derniers mois'})[S.period];

  async function loadAcquisition() {
    const box = $('#acq'); if (!box) return;
    const names = {instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok', google: 'Google (naturel)', google_ads: 'Google Ads', meta_ads: 'Meta Ads', partner: 'Partenaires', linkedin: 'LinkedIn', email: 'E-mail', bing: 'Bing', unknown: 'Direct / autres'};
    try {
      S.acquisition = S.acquisition || await getJSON('/api/admin-payments?acquisition=1');
      const rows = Object.entries(S.acquisition.bySource).sort((a, b) => b[1].paid - a[1].paid || b[1].visits - a[1].visits).slice(0, 8);
      const max = Math.max(1, ...rows.map(r => r[1].visits));
      if (!$('#acq')) return;
      $('#acq').innerHTML = rows.length ? `<div class="bars">${rows.map(([k, v]) => `<div class="b"><span>${esc(names[k] || names.unknown)}</span><div class="track"><div class="fill" style="width:${v.visits / max * 100}%"></div></div><span class="num small">${num(v.visits)} · <b>${v.paid}</b>💳</span></div>`).join('')}</div><p class="small muted" style="margin:8px 0 0">Visites par site d'origine · 💳 = paiements attribués.</p>` : '<div class="muted small">Pas encore de données.</div>';
    } catch { if ($('#acq')) $('#acq').innerHTML = '<div class="muted small">Rapport indisponible.</div>'; }
  }

  // ---------- Charts ----------
  const NS = 'http://www.w3.org/2000/svg';
  function spark(values) {
    if (!values.length) return '';
    const max = Math.max(...values, 0) || 1, w = 120, h = 34;
    const pts = values.map((v, i) => [values.length === 1 ? w / 2 : i * w / (values.length - 1), h - 3 - (h - 6) * v / max]);
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#cd1238" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function axisLabel(t, unit) { return unit === 'month' ? new Date(t).toLocaleDateString(LOC, {month: 'short'}) : fmtShort(t); }
  function lineChart(el, {cur, prev, fmt, unit}) {
    if (!el) return;
    const W = 760, H = 250, L = 56, R = 12, T = 12, B = 28;
    const max = niceMax(Math.max(...cur.map(p => p.v), ...(prev || []).map(p => p.v), 0));
    const x = i => L + (cur.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (cur.length - 1));
    const y = v => T + (H - T - B) * (1 - v / max);
    const path = pts => pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(p.v).toFixed(1)).join('');
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cd1238" stop-opacity=".18"/><stop offset="1" stop-color="#cd1238" stop-opacity="0"/></linearGradient></defs>`;
    for (let i = 0; i <= 4; i++) { const v = max * i / 4; svg += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#eef0f3"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#9aa2b1">${esc(fmt(v))}</text>`; }
    const every = Math.max(1, Math.ceil(cur.length / 7));
    cur.forEach((p, i) => { if (i % every === 0 || i === cur.length - 1) svg += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#9aa2b1">${esc(axisLabel(p.t, unit))}</text>`; });
    if (prev?.length) svg += `<path d="${path(prev.slice(0, cur.length))}" fill="none" stroke="#b9c0cc" stroke-width="2" stroke-dasharray="5 5"/>`;
    svg += `<path d="${path(cur)}L${x(cur.length - 1)},${y(0)}L${x(0)},${y(0)}Z" fill="url(#g1)"/><path d="${path(cur)}" fill="none" stroke="#cd1238" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (cur.length === 1) svg += `<circle cx="${x(0)}" cy="${y(cur[0].v)}" r="4.5" fill="#cd1238"/>`;
    svg += `<line id="hl" y1="${T}" y2="${H - B}" stroke="#303a4b" stroke-width="1" opacity="0"/><circle id="hd" r="4.5" fill="#cd1238" stroke="#fff" stroke-width="2" opacity="0"/><rect x="${L}" y="0" width="${W - L - R}" height="${H}" fill="transparent" id="hz"/></svg><div class="tip" hidden></div>`;
    el.innerHTML = svg;
    const s = $('svg', el), tip = $('.tip', el), hz = $('#hz', el);
    const move = e => {
      const box = s.getBoundingClientRect(), px = (e.clientX - box.left) / box.width * W;
      const i = Math.max(0, Math.min(cur.length - 1, Math.round((px - L) / ((W - L - R) / Math.max(1, cur.length - 1)))));
      const p = cur[i], q = prev?.[i];
      $('#hl', el).setAttribute('x1', x(i)); $('#hl', el).setAttribute('x2', x(i)); $('#hl', el).setAttribute('opacity', '.25');
      $('#hd', el).setAttribute('cx', x(i)); $('#hd', el).setAttribute('cy', y(p.v)); $('#hd', el).setAttribute('opacity', '1');
      tip.hidden = false; tip.style.left = (x(i) / W * 100) + '%'; tip.style.top = (y(p.v) / H * box.height - 8) + 'px';
      tip.innerHTML = `<span class="muted">${esc(unit === 'month' ? new Date(p.t).toLocaleDateString(LOC, {month: 'long', year: 'numeric'}) : unit === 'week' ? 'Semaine du ' + fmtShort(p.t) : fmtDate(p.t))}</span><b>${esc(fmt(p.v))}</b>${q ? `<span class="muted">Avant : ${esc(fmt(q.v))}</span>` : ''}`;
    };
    hz.addEventListener('pointermove', move); hz.addEventListener('pointerleave', () => { tip.hidden = true; $('#hl', el).setAttribute('opacity', '0'); $('#hd', el).setAttribute('opacity', '0'); });
  }
  function barChart(el, {cur, unit}) {
    if (!el) return;
    const W = 560, H = 150, B = 22, max = niceMax(Math.max(...cur.map(p => p.v), 0)), bw = W / Math.max(cur.length, 12);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Visites">${cur.map((p, i) => { const h = (H - B - 6) * p.v / max; return `<rect x="${i * bw + bw * .15}" y="${H - B - h}" width="${bw * .7}" height="${Math.max(h, 1)}" rx="2" fill="${p.v ? '#303a4b' : '#e3e6eb'}"><title>${esc(axisLabel(p.t, unit))} · ${num(p.v)} visites</title></rect>`; }).join('')}
      ${cur.map((p, i) => i % Math.max(1, Math.ceil(cur.length / 6)) === 0 ? `<text x="${i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#9aa2b1">${esc(axisLabel(p.t, unit))}</text>` : '').join('')}</svg>`;
  }

  // ---------- Globe (visits per country) ----------
  let globeStop = null;
  async function globe(el) {
    if (globeStop) globeStop();
    if (!el) return;
    if (!S.world) { try { S.world = await (await fetch('/admin-world.json')).json(); } catch { el.textContent = 'Carte indisponible.'; return; } }
    if (!document.body.contains(el)) return;
    const st = stats();
    const rows = M.countryStats(S.visits?.countries, S.payments || [], st.from, st.end).filter(r => r.code !== 'XX' && r.code !== 'T1');
    const table = $('#globe-table');
    const name = c => countryName(c);
    const totalV = rows.reduce((s, r) => s + r.visits, 0) || 1;
    if (table) table.innerHTML = rows.length ? `<table class="t"><thead><tr><th>Pays</th><th class="num">Visites</th><th class="num">Paiements</th></tr></thead><tbody>${rows.slice(0, 10).map(r => `<tr><td>${flag(r.code)}${esc(name(r.code))}</td><td class="num">${num(r.visits)}<div class="faint small">${pct(r.visits / totalV)}</div></td><td class="num">${r.orders ? '<b>' + r.orders + '</b> · ' + money(r.revenue) : '—'}</td></tr>`).join('')}</tbody></table>`
      : `<div class="empty">${S.visits?.countries ? 'Aucune visite sur la période.' : 'Le détail par pays arrive avec la prochaine mise à jour des statistiques Cloudflare.'}</div>`;
    const canvas = document.createElement('canvas'); el.replaceChildren(canvas);
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; el.append(tip);
    const ctx = canvas.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const rad = Math.PI / 180, dots = S.world.dots, cent = S.world.centroids;
    const maxV = Math.max(1, ...rows.map(r => r.visits));
    const top = rows[0] && cent[rows[0].code];
    let lon0 = top ? -top[1] + 20 : -10, lat0 = top ? Math.max(-30, Math.min(40, top[0] - 10)) : 20, drag = null, hover = null, running = true, last = 0, size = 0;
    const markers = rows.filter(r => cent[r.code]).map(r => ({...r, lat: cent[r.code][0], lon: cent[r.code][1]}));
    function project(lat, lon, R, c) {
      const φ = lat * rad, λ = (lon + lon0) * rad, φ0 = lat0 * rad;
      const cosc = Math.sin(φ0) * Math.sin(φ) + Math.cos(φ0) * Math.cos(φ) * Math.cos(λ);
      return [c + R * Math.cos(φ) * Math.sin(λ), c - R * (Math.cos(φ0) * Math.sin(φ) - Math.sin(φ0) * Math.cos(φ) * Math.cos(λ)), cosc];
    }
    function draw(ts) {
      if (!running) return;
      const w = el.clientWidth; if (w !== size) { size = w; canvas.width = canvas.height = w * dpr; }
      if (!drag && ts && last) lon0 += (ts - last) * 0.004;
      last = ts || 0;
      const c = size * dpr / 2, R = c * 0.92;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const g = ctx.createRadialGradient(c - R * .35, c - R * .35, R * .1, c, c, R);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e4e8ee');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d5dae2'; ctx.lineWidth = dpr; ctx.stroke();
      ctx.fillStyle = '#7d8696';
      const ds = 2.1 * dpr * (size / 380);
      for (let i = 0; i < dots.length; i += 2) {
        const [x, y, z] = project(dots[i], dots[i + 1], R, c);
        if (z > 0) { ctx.globalAlpha = 0.35 + 0.6 * z; ctx.fillRect(x - ds / 2, y - ds / 2, ds, ds); }
      }
      ctx.globalAlpha = 1;
      for (const m of markers) {
        const [x, y, z] = project(m.lat, m.lon, R, c); m.screen = z > 0.05 ? [x / dpr, y / dpr] : null;
        if (!m.screen) continue;
        const r = (4 + 16 * Math.sqrt(m.visits / maxV)) * dpr * (size / 380);
        const pulse = 1 + 0.25 * Math.sin((ts || 0) / 500 + m.lat);
        ctx.fillStyle = 'rgba(205,18,56,.16)'; ctx.beginPath(); ctx.arc(x, y, r * 1.6 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = m === hover ? '#161e2b' : '#cd1238'; ctx.beginPath(); ctx.arc(x, y, Math.max(3 * dpr, r * .55), 0, Math.PI * 2); ctx.fill();
        if (m.orders) { ctx.strokeStyle = '#1f8a4c'; ctx.lineWidth = 2.5 * dpr; ctx.beginPath(); ctx.arc(x, y, Math.max(3 * dpr, r * .55) + 3 * dpr, 0, Math.PI * 2); ctx.stroke(); }
      }
      requestAnimationFrame(draw);
    }
    canvas.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY, lon: lon0, lat: lat0}; canvas.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointerup', () => { drag = null; el.style.cursor = ''; });
    canvas.addEventListener('pointermove', e => {
      if (drag) { lon0 = drag.lon + (e.clientX - drag.x) * 0.4; lat0 = Math.max(-60, Math.min(60, drag.lat + (e.clientY - drag.y) * 0.4)); return; }
      const b = canvas.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      hover = markers.find(m => m.screen && Math.hypot(m.screen[0] - px, m.screen[1] - py) < 14) || null;
      tip.hidden = !hover;
      if (hover) { tip.style.left = hover.screen[0] + 'px'; tip.style.top = hover.screen[1] + 'px'; tip.innerHTML = `${flag(hover.code)} <b>${esc(name(hover.code))}</b><br>${num(hover.visits)} visites${hover.orders ? ' · ' + hover.orders + ' paiement' + (hover.orders > 1 ? 's' : '') : ''}`; }
    });
    canvas.addEventListener('pointerleave', () => { hover = null; tip.hidden = true; });
    requestAnimationFrame(draw);
    globeStop = () => { running = false; globeStop = null; };
  }

  // ---------- To-do ----------
  const TODO_ICONS = {followup: 'phone', review: 'doc', enquiry: 'phone', document: 'doc', activation: 'alert', dossier: 'board', stuck: 'alert', lead: 'phone', renewal: 'renew', unassigned: 'doc', payout: 'pay', referral: 'link', task: 'check'};
  function todoRow(t) {
    const c = t.client;
    const who = c ? `<a href="#/client/${enc(c.key)}"><b>${esc(c.name || c.email)}</b></a>${t.company || c.company ? ' · ' + esc(t.company || c.company) : ''}` : '';
    let actions = '';
    if (t.type === 'review') actions = t.docs.map(x => `<button class="btn sm" data-view-doc="${x.id}" data-table="documents">👁 ${esc(M.DOC_LABELS[x.type] || x.name || 'Document')}</button>`).join('') + `<button class="btn sm" data-docs-all="${t.docs.map(x => x.id).join(',')}" data-email="${esc(c.email)}">Tout valider</button><a class="btn sm" href="#/client/${enc(c.key)}">Ouvrir</a>`;
    else if (t.type === 'document') actions = `<button class="btn sm" data-view-doc="${t.doc.id}" data-table="documents">Voir</button><button class="btn sm" data-doc="${t.doc.id}" data-status="verified" data-email="${esc(c.email)}">Valider</button><button class="btn sm" data-doc="${t.doc.id}" data-status="rejected" data-email="${esc(c.email)}">Refuser</button>`;
    else if (t.type === 'payout') actions = isAdmin() ? `<button class="btn sm red" data-pay="${t.payout.id}">Payer via Stripe</button>` : '<span class="small faint">Réservé à l\'admin</span>';
    else if (t.type === 'referral' && !isAdmin()) actions = '<span class="small faint">Réservé à l\'admin</span>';
    else if (t.type === 'referral') actions = `<button class="btn sm" data-ref="${t.referral.id}" data-status="approved">Valider</button><button class="btn sm" data-ref="${t.referral.id}" data-status="rejected">Refuser</button>`;
    else if (t.type === 'followup') actions = followupButtons(c, t.step);
    else if (t.type === 'task') actions = `<button class="btn sm" data-task-done="${t.task.id}">Fait ✓</button>`;
    else if (c) actions = `<a class="btn sm" href="#/client/${enc(c.key)}">Ouvrir</a>`;
    if (c?.phone && ['activation', 'lead', 'renewal', 'stuck', 'enquiry'].includes(t.type)) actions = waLink(c.phone, 'WhatsApp') + actions;
    const due = t.type === 'task' && t.task.due_date ? ' · ' + T('échéance') + ' ' + fmtDate(M.time(t.task.due_date)) : t.at && t.type !== 'renewal' ? ' · ' + ago(t.at) : '';
    return `<div class="todo prio${t.priority}"><div class="ic">${icon(TODO_ICONS[t.type] || 'check')}</div><div class="tx"><div>${esc(t.title)}</div><div class="s">${who}${esc(due)}${t.type === 'task' && t.task.assigned_to ? ' · ' + T('pour') + ' ' + esc(t.task.assigned_to) : ''}</div></div><div class="act">${actions}</div></div>`;
  }
  // WhatsApp follow-up: opens WhatsApp with the message written in the prospect's language, then logs it.
  const FU = window.LuminosFollowups;
  function followupButtons(c, step) {
    if (!FU) return '';
    const settings = S.raw.followupSettings || {};
    const msg = FU.whatsappText(step, {lang: c.enquiries[0]?.lang || c.followup?.lang || (step === 'old' && FU.phoneLang(c.phone)), name: c.name, service: c.service, reviewUrl: settings.reviewUrl});
    const n = String(c.phone || '').replace(/[^\d]/g, '');
    return `<button class="btn sm wa" type="button" data-fu-send="${esc(step)}" data-email="${esc(c.email)}" data-wa="${esc('https://wa.me/' + n + '?text=' + encodeURIComponent(msg))}" title="${esc(msg)}">Envoyer sur WhatsApp</button>` + (step === 'review' ? '' : `<button class="btn sm ghost" type="button" data-fu-stop="1" data-email="${esc(c.email)}">Stop relances</button>`) + `<a class="btn sm" href="#/client/${enc(c.key)}">Ouvrir</a>`;
  }
  function followupStatus(c) {
    const settings = S.raw.followupSettings;
    if (!settings) return '';
    const f = c.followup || {};
    const sent = Object.entries(f.email_sent || {}).map(([k, v]) => (k === 'old' ? 'Email ancien prospect' : 'Email J+' + k.slice(1)) + ' (' + fmtDate(M.time(v)) + ')')
      .concat(Object.entries(f.whatsapp_sent || {}).map(([k, v]) => (k === 'old' ? 'WhatsApp ancien prospect' : 'WhatsApp J+' + k.slice(1)) + ' (' + fmtDate(M.time(v)) + ')'))
      .concat(f.review_email_at ? ['Email demande d\'avis (' + fmtDate(M.time(f.review_email_at)) + ')'] : [])
      .concat(f.review_whatsapp_at ? ['WhatsApp demande d\'avis (' + fmtDate(M.time(f.review_whatsapp_at)) + ')'] : []);
    if (!sent.length && !f.stopped_at && !f.unsubscribed_at && c.stage !== 'lead') return '';
    const state = f.unsubscribed_at ? '<span class="badge">Désabonné des emails</span>' : f.stopped_at ? '<span class="badge">Arrêtées</span>' : settings.since ? '<span class="badge green">Actives</span>' : '<span class="badge">Désactivées</span>';
    const btn = f.unsubscribed_at ? '' : `<button class="btn sm ghost" type="button" data-fu-stop="${f.stopped_at ? '0' : '1'}" data-email="${esc(c.email)}">${f.stopped_at ? 'Réactiver' : 'Arrêter les relances'}</button>`;
    return `<section class="card"><div class="hd"><h2>Relances automatiques</h2>${state}</div><div class="bd"><div class="small">${sent.length ? sent.map(esc).join('<br>') : '<span class="muted">Aucune relance envoyée pour l\'instant.</span>'}</div><div class="row" style="margin-top:8px">${c.phone && M.oldLead(c, settings, Date.now(), 'whatsapp_sent') ? followupButtons(c, 'old') : btn}</div></div></section>`;
  }
  const waLink = (phone, label) => { const n = String(phone).replace(/[^\d]/g, ''); return n.length >= 8 ? `<a class="btn sm wa" href="https://wa.me/${n}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : ''; };
  function viewTodo() {
    const groups = [['Urgent', S.todos.filter(t => t.priority === 1)], ['À faire', S.todos.filter(t => t.priority === 2)], ['Tâches planifiées', S.todos.filter(t => t.priority === 3)]];
    return `<div class="ph"><div><h1>À faire</h1><p>Tout ce qui attend l'équipe : documents à vérifier, clients à relancer, renouvellements, commissions et tâches.</p></div><button class="btn primary" type="button" data-new-task="">+ Nouvelle tâche</button></div>
      ${groups.map(([title, list]) => list.length ? `<section class="card" style="margin-bottom:16px"><div class="hd"><h2>${title} <span class="faint">${list.length}</span></h2></div><div style="margin-top:6px">${list.map(todoRow).join('')}</div></section>` : '').join('') || '<div class="card empty">Tout est à jour 🎉</div>'}`;
  }

  // ---------- Sales ----------
  const LOST = {price: 'Trop cher', silent: 'Ne répond plus', competitor: 'Parti ailleurs', later: 'Pas maintenant', unfit: 'Pas pour nous', other: 'Autre raison'};
  const setSales = (c, stage) => act('set_sales', {email: c.email, stage, label: M.SALES.find(s => s.key === stage).label}, (c.name || c.email) + ' → ' + M.SALES.find(s => s.key === stage).label);
  const lostForm = c => dialog({title: 'Prospect perdu', ok: 'Classer perdu', body: `<p style="margin:0"><b data-no-i18n>${esc(c.name || c.email)}</b></p><label class="field">Pourquoi ?${pick(LOST, 'silent', 'name="reason"')}</label><p class="small muted" style="margin:0">Ses relances automatiques s'arrêtent. Tu pourras le reprendre depuis sa fiche.</p>`,
    onOk: f => act('set_sales', {email: c.email, lost: true, reason: f.reason.value, label: LOST[f.reason.value]}, 'Prospect classé perdu')});
  const moveSales = (c, v) => v === 'lost' ? lostForm(c) : setSales(c, v).catch(() => {});
  const salesPick = c => `<select class="input" data-sales="${esc(c.key)}" aria-label="Étape de la vente">${M.SALES.map(s => `<option value="${s.key}" ${s.key === M.salesStage(c) ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}<option value="lost">Perdu…</option></select>`;
  function viewSales() {
    const f = S.sales, now = Date.now(), all = M.salesClients(S.clients, now);
    const list = all.filter(c => (!f.service || c.service === f.service) && (!f.who || c.assigned === f.who) && M.matches(c, f.q));
    const month = now - 30 * DAY, won = S.clients.filter(c => c.firstPaidAt >= month), lost = S.clients.filter(c => c.stage === 'lost' && c.crm?.lost_reason && M.time(c.crm.updated_at) >= month);
    const engaged = all.filter(c => M.salesStage(c) !== 'new'), value = engaged.reduce((n, c) => n + M.dealValue(c).amount, 0);
    const why = Object.entries(LOST).map(([k, l]) => [l, lost.filter(c => c.crm.lost_reason === k).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    after.push(() => {
      $('#sales-q').addEventListener('input', e => { f.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#sales-q'); i.focus(); i.setSelectionRange(pos, pos); });
      $('#sales-service').addEventListener('change', e => { f.service = e.target.value; render(); });
      $('#sales-who').addEventListener('change', e => { f.who = e.target.value; render(); });
      $$('.tile').forEach(t => {
        t.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', t.dataset.key); t.classList.add('drag'); $('#lost-zone').hidden = false; });
        t.addEventListener('dragend', () => { t.classList.remove('drag'); if ($('#lost-zone')) $('#lost-zone').hidden = true; });
      });
      $$('[data-drop]').forEach(z => {
        z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('over'); });
        z.addEventListener('dragleave', () => z.classList.remove('over'));
        z.addEventListener('drop', e => { e.preventDefault(); z.classList.remove('over'); const c = S.byKey.get(e.dataTransfer.getData('text/plain')); if (c && M.salesStage(c) !== z.dataset.drop) moveSales(c, z.dataset.drop); });
      });
    });
    const kpi = (l, v, sub) => `<div class="kpi still"><span class="l">${l}</span><div class="v">${v}</div><div class="small muted">${sub}</div></div>`;
    return `<div class="ph"><div><h1>Prospects</h1><p>Chaque prospect, du premier message au paiement. Dès qu'il paie, il passe tout seul dans « Dossiers ».</p></div>
      <div class="row"><input class="input" id="sales-q" placeholder="Filtrer…" value="${esc(f.q)}" style="width:180px">
      <select class="input" id="sales-service" style="width:auto"><option value="">Tous les services</option>${Object.entries(M.SERVICES).map(([k, l]) => `<option value="${k}" ${f.service === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <select class="input" id="sales-who" style="width:auto"><option value="">Toute l'équipe</option>${S.team.map(n => `<option ${f.who === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div></div>
      <div class="kpis k4">${kpi('Ventes en discussion', money(value), '<span>' + num(engaged.length) + ' prospects contactés</span>')}${kpi('Nouveaux à contacter', num(all.length - engaged.length), '<span>jamais contactés par l\'équipe</span>')}${kpi('Gagnés', num(won.length), '<span>30 derniers jours</span>')}${kpi('Perdus', num(lost.length), why.length ? `<span>${esc(why[0][0])}</span> (${why[0][1]})` : '<span>30 derniers jours</span>')}</div>
      <div class="board">${M.SALES.map(s => { const items = list.filter(c => M.salesStage(c) === s.key).sort((a, b) => (M.time(M.nextTask(a)?.due_date) || Infinity) - (M.time(M.nextTask(b)?.due_date) || Infinity) || (b.lastActivity || 0) - (a.lastActivity || 0)), sum = items.reduce((n, c) => n + M.dealValue(c).amount, 0);
        return `<div class="col" data-drop="${s.key}"><h3><span class="dot" style="background:${s.color}"></span><span>${esc(s.label)}</span><span class="n">${items.length}${sum && s.key !== 'new' ? ' · ' + money(sum) : ''}</span></h3>${items.slice(0, 60).map(salesTile).join('') || '<div class="small faint" style="padding:8px">—</div>'}${items.length > 60 ? `<div class="small muted" style="padding:4px 8px">60 premiers affichés. Affine la recherche.</div>` : ''}</div>`; }).join('')}
        <div class="col lostz" id="lost-zone" data-drop="lost" hidden><h3>Perdu</h3><div class="small muted" style="padding:8px">Dépose la carte ici</div></div></div>`;
  }
  function salesTile(c) {
    const v = M.dealValue(c), t = M.nextTask(c), due = M.time(t?.due_date), late = due && due < M.startOfDay(Date.now());
    return `<div class="tile ${late ? 'late' : ''}" draggable="true" data-key="${esc(c.key)}" data-go="#/client/${enc(c.key)}"><b>${flag(c.country)}${esc(c.name || c.email)}</b><div class="s">${esc(c.enquiries[0]?.message || c.company || c.email)}</div>
      <div class="meta">${c.service ? `<span class="badge">${esc(M.SERVICES[c.service] || c.service)}</span>` : ''}${v.amount && !v.estimated ? `<span class="badge green">${money(v.amount)}</span>` : ''}${c.lastActivity ? `<span class="badge">${esc(ago(c.lastActivity))}</span>` : ''}${c.assigned ? `<span class="badge">👤 ${esc(c.assigned)}</span>` : ''}</div>
      ${t ? `<div class="next ${late ? 'late' : ''}">${icon('check')}<span>${esc(t.title)}</span>${due ? `<span>${esc(fmtShort(due))}</span>` : ''}</div>` : ''}<div class="row tact">${salesPick(c)}${c.phone ? waLink(c.phone, 'WhatsApp') : ''}</div></div>`;
  }

  // ---------- Pipeline ----------
  function viewPipeline() {
    const f = S.pipe;
    const list = M.pipelineItems(S.clients).filter(c => !c.archived && !['lost', 'lead'].includes(c.stage) && (c.stage !== 'completed' || (c.stageChangedAt && Date.now() - c.stageChangedAt < 60 * DAY))
      && (!f.service || c.service === f.service) && (!f.who || c.assigned === f.who) && M.matches(c, f.q));
    after.push(() => {
      $('#pipe-q').addEventListener('input', e => { S.pipe.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#pipe-q'); i.focus(); i.setSelectionRange(pos, pos); });
      $('#pipe-service').addEventListener('change', e => { S.pipe.service = e.target.value; render(); });
      $('#pipe-who').addEventListener('change', e => { S.pipe.who = e.target.value; render(); });
      $$('.tile').forEach(t => {
        t.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', t.dataset.key); t.classList.add('drag'); });
        t.addEventListener('dragend', () => t.classList.remove('drag'));
      });
      $$('.col').forEach(col => {
        col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); });
        col.addEventListener('dragleave', () => col.classList.remove('over'));
        col.addEventListener('drop', e => { e.preventDefault(); col.classList.remove('over'); const c = list.find(x => tileKey(x) === e.dataTransfer.getData('text/plain')); if (c && c.stage !== col.dataset.stage) setStage(c, col.dataset.stage); });
      });
    });
    const cols = M.STAGES.filter(s => !['lost', 'lead'].includes(s.key));
    return `<div class="ph"><div><h1>Dossiers</h1><p>Les sociétés payées, étape par étape. Glisse une carte pour la faire avancer : le client voit l'avancement dans son espace.</p></div>
      <div class="row"><input class="input" id="pipe-q" placeholder="Filtrer…" value="${esc(f.q)}" style="width:180px">
      <select class="input" id="pipe-service" style="width:auto"><option value="">Tous les services</option>${Object.entries(M.SERVICES).map(([k, l]) => `<option value="${k}" ${f.service === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <select class="input" id="pipe-who" style="width:auto"><option value="">Toute l'équipe</option>${S.team.map(n => `<option ${f.who === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div></div>
      <div class="board">${cols.map(s => { const items = list.filter(c => c.stage === s.key).sort((a, b) => (a.stageChangedAt || 0) - (b.stageChangedAt || 0)); return `<div class="col" data-stage="${s.key}"><h3><span class="dot" style="background:${s.color}"></span>${esc(s.label)}<span class="n">${items.length}</span></h3>${items.map(tile).join('') || '<div class="small faint" style="padding:8px">—</div>'}</div>`; }).join('')}</div>`;
  }
  // Date, amount and offer of the last payment.
  function paidInfo(c, before = '') {
    const p = M.lastPayment(c);
    if (!p) return '<span class="small faint">Aucun paiement trouvé</span>';
    return `<b>${p.at ? before + esc(fmtPaid(p.at)) : '—'}</b><div class="small muted"><span>${money(p.amount)}</span>${p.plan ? ` · <span>${esc(M.planLabel(p.plan))}</span>` : ''}</div>${p.refunded ? '<span class="badge amber">Remboursé</span>' : ''}`;
  }
  const tileKey = c => c.key + '|' + (c.dossier?.id || '');
  function tile(c) {
    const days = c.stageChangedAt ? Math.floor((Date.now() - c.stageChangedAt) / DAY) : null;
    const late = M.ACTIVE.has(c.stage) && days > 10;
    return `<div class="tile ${late ? 'late' : ''}" draggable="true" data-key="${esc(tileKey(c))}" data-go="#/client/${enc(c.key)}"><b>${flag(c.country)}${esc(c.name || c.email)}</b><div class="s">${esc(c.company || c.email)}</div><div class="meta">${c.service ? `<span class="badge">${esc(M.SERVICES[c.service] || c.service)}</span>` : ''}${c.docsToReview ? `<span class="badge red">${c.docsToReview} doc à vérifier</span>` : ''}${c.openTasks ? `<span class="badge blue">${c.openTasks} tâche</span>` : ''}${days !== null ? `<span class="badge ${late ? 'amber' : ''}">${dshort(days)}</span>` : ''}${c.assigned ? `<span class="badge">👤 ${esc(c.assigned)}</span>` : ''}</div></div>`;
  }
  async function setStage(c, stage) {
    await act('set_stage', {email: c.email, dossier_id: c.dossier?.id || null, stage, label: M.stageLabel(stage)}, (c.name || c.email) + ' → ' + M.stageLabel(stage));
  }

  // ---------- Clients ----------
  const inQueue = k => { const set = new Set(S.todos.filter(t => t.client && M.queueOf(t) === k).map(t => t.client)); return c => set.has(c); };
  // The first ones are buttons, the others are in the "Autres listes" menu. Each gives the test for one client.
  const LIST_FILTERS = [['all', 'Tous', () => () => true], ['leads', 'Prospects', () => c => c.stage === 'lead'], ['paid', 'Ont payé', () => c => c.isPaid], ['active', 'En cours', () => c => M.ACTIVE.has(c.stage)], ['files', 'Dossiers à traiter', () => inQueue('files')], ['requests', 'Demandes à répondre', () => inQueue('requests')], ['followups', 'À relancer', () => inQueue('followups')], ['blocked', 'Bloqués', () => inQueue('blocked')], ['completed', 'Terminés', () => c => c.stage === 'completed'],
    ['whatsapp', 'Via WhatsApp', () => c => c.enquiries.some(q => q.topic === 'WhatsApp')], ['old', 'Anciens prospects', () => c => M.oldLead(c, S.raw.followupSettings)], ['lost', 'Perdus', () => c => c.stage === 'lost'], ['archived', 'Archivés', () => c => c.archived]], CHIPS = 9;
  const nextStep = c => c.stage === 'completed' || c.stage === 'lost' ? 'Rien à faire' : M.GUIDE[c.stage]?.title || 'Attendre sa réponse';
  function viewClients() {
    const l = S.list;
    const base = S.clients.filter(c => l.filter === 'archived' ? c.archived : !c.archived);
    const fn = (LIST_FILTERS.find(f => f[0] === l.filter) || LIST_FILTERS[0])[2]();
    const counted = LIST_FILTERS.map(([k, label, f]) => { const t = f(); return [k, label, S.clients.filter(c => (k === 'archived' ? c.archived : !c.archived) && t(c)).length]; }), first = new Map();
    for (const t of S.todos) if (t.client && (!first.has(t.client) || t.priority < first.get(t.client).priority)) first.set(t.client, t);
    const sorters = {paid: M.byPayment, activity: (a, b) => (b.lastActivity || 0) - (a.lastActivity || 0), revenue: (a, b) => b.revenue - a.revenue, name: (a, b) => (a.name || a.email).localeCompare(b.name || b.email), created: (a, b) => (b.createdAt || 0) - (a.createdAt || 0)};
    const ckey = c => { const v = String(c.country || '').trim(); return /^[a-z]{2}$/i.test(v) ? v.toUpperCase() : v; };
    const counts = new Map(); base.filter(fn).forEach(c => { const k = ckey(c) || '-'; counts.set(k, (counts.get(k) || 0) + 1); });
    const clabel = k => k === '-' ? T('Pays inconnu') : (/^[A-Z]{2}$/.test(k) ? countryName(k) : k);
    const countries = [...counts.entries()].sort((a, b) => b[1] - a[1] || clabel(a[0]).localeCompare(clabel(b[0])));
    if (l.country && !counts.has(l.country)) l.country = '';
    const list = base.filter(c => fn(c) && M.matches(c, l.q) && (!l.country || (ckey(c) || '-') === l.country)).sort(sorters[l.sort]);
    after.push(() => {
      $('#list-q').addEventListener('input', e => { S.list.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#list-q'); i.focus(); i.setSelectionRange(pos, pos); });
      $$('[data-filter]').forEach(b => b.addEventListener('click', () => { S.list.filter = b.dataset.filter; render(); }));
      $('#list-more').addEventListener('change', e => { S.list.filter = e.target.value || 'all'; render(); });
      $('#list-sort').addEventListener('change', e => { S.list.sort = e.target.value; render(); });
      $('#list-country').addEventListener('change', e => { S.list.country = e.target.value; render(); });
      $('#export')?.addEventListener('click', () => exportCSV(list));
    });
    return `<div class="ph"><div><h1>Clients</h1><p>${S.clients.length} contacts : comptes du site, paiements Stripe, formulaires et clients ajoutés à la main.</p></div>${isAdmin() ? '<button class="btn" id="export" type="button">Exporter (CSV)</button>' : ''}</div>
      <div class="chips" style="margin-bottom:10px">${counted.slice(0, CHIPS).map(([k, label, n]) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="${l.filter === k}">${label}<span class="n">${n}</span></button>`).join('')}</div>
      <div class="row" style="margin-bottom:14px"><select class="input auto" id="list-more" aria-label="Autres listes"><option value="">Autres listes</option>${counted.slice(CHIPS).map(([k, label, n]) => `<option value="${k}" ${l.filter === k ? 'selected' : ''}>${label} (${n})</option>`).join('')}</select><select class="input" id="list-country" style="width:auto;max-width:220px" aria-label="Pays"><option value="">🌍 Tous les pays</option>${countries.map(([k, n]) => `<option value="${esc(k)}" ${l.country === k ? 'selected' : ''}>${/^[A-Z]{2}$/.test(k) ? flag(k) : ''}${esc(clabel(k))} (${n})</option>`).join('')}</select><input class="input" id="list-q" placeholder="Nom, email, société, téléphone…" value="${esc(l.q)}" style="width:240px"><select class="input" id="list-sort" style="width:auto">${[['paid', 'Dernier paiement'], ['activity', 'Activité récente'], ['created', 'Plus récents'], ['revenue', 'Chiffre d\'affaires'], ['name', 'Nom']].map(([k, t]) => `<option value="${k}" ${l.sort === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <section class="card people">${list.slice(0, 200).map(c => `<div class="person" data-go="#/client/${enc(c.key)}"><div class="p-a">${flag(c.country)}<b data-no-i18n>${esc(c.name || c.email)}</b><div class="s" data-no-i18n>${esc([c.company, c.name ? c.email : '', c.phone].filter(Boolean).join(' · '))}</div>${c.referredBy ? refBadge(c.referredBy) : ''}</div><div class="p-b">${c.stage === 'lead' ? salesBadge(c) : stageBadge(c.stage)}</div><div class="p-c"><small>À faire</small><span>${esc(first.get(c)?.title || nextStep(c))}</span></div><div class="p-d">${c.isPaid ? paidInfo(c, 'Payé le ') + (c.payments.length > 1 ? `<div class="small muted">${c.payments.length} paiements : ${money(c.revenue)}</div>` : '') : `<span class="small muted">${c.createdAt ? 'Contact ' + esc(ago(c.createdAt)) : ''}</span>`}</div><div class="p-e">${c.phone ? waLink(c.phone, 'WhatsApp') : ''}</div></div>`).join('') || '<div class="empty">Personne dans cette liste.</div>'}</section>${list.length > 200 ? '<p class="small muted">200 premiers résultats affichés. Affine la recherche.</p>' : ''}`;
  }
  const salesBadge = c => { const s = M.SALES.find(x => x.key === M.salesStage(c)) || M.SALES[0]; return `<span class="badge"><span class="dot" style="background:${s.color}"></span>${esc(s.label)}</span>`; };
  function stageBadge(key) { const s = M.STAGES[M.STAGE_INDEX[key]] || M.STAGES[0]; return `<span class="badge"><span class="dot" style="background:${s.color}"></span>${esc(s.short)}</span>`; }
  function refBadge(r) { return `<span class="badge blue">Affilié par <span data-no-i18n>${esc(r.name)}</span></span>`; }
  const REFERRAL_STATUS = {registered: ['Inscrit', ''], pending: ['Commande payée, à valider', 'amber'], approved: ['Validée', 'green'], paid: ['Payée', 'green'], rejected: ['Refusée', '']};
  // Client file: who brought this client, and where the commission stands.
  function referrerInfo(r) {
    if (!r) return 'Non affilié';
    return `${r.client ? `<a href="#/client/${enc(r.client.key)}" data-no-i18n><b>${esc(r.name)}</b></a>` : `<b data-no-i18n>${esc(r.name)}</b>`}${r.code && r.code !== r.name ? ` <code>${esc(r.code)}</code>` : ''}
      ${r.lines.map(l => { const [label, cls] = REFERRAL_STATUS[l.status] || [l.status, ''], service = M.referralService(l, S.payments || S.raw.payments); return `<div class="small muted" style="margin-top:3px"><span>${esc(service || 'Commission')}</span> <span>${money(l.commission)}</span> <span class="badge ${cls}">${esc(l.status === 'pending' ? 'À valider' : label)}</span></div>`; }).join('') || '<div class="small muted" style="margin-top:3px">Aucune commission pour le moment</div>'}`;
  }
  function exportCSV(list) {
    if (!isAdmin()) return;
    const cols = [['Nom', c => c.name], ['Email', c => c.email], ['Téléphone', c => c.phone], ['Pays', c => c.country], ['Société', c => c.company], ['Service', c => T(M.SERVICES[c.service] || '')], ['Affilié par', c => c.referredBy?.name], ['Étape', c => T(M.stageLabel(c.stage))], ['CA (USD)', c => c.revenue], ['Dernier paiement', c => c.lastPaidAt ? M.isoDay(c.lastPaidAt) : ''], ['Premier paiement', c => c.firstPaidAt ? M.isoDay(c.firstPaidAt) : ''], ['Renouvellement', c => c.renewalAt ? M.isoDay(c.renewalAt) : ''], ['Responsable', c => c.assigned]];
    csvFile('clients-luminos-' + M.isoDay(Date.now()), cols, list);
  }
  // Text that a spreadsheet would run as a formula is neutralised; numbers stay numbers.
  function csvFile(name, cols, list) {
    const cell = v => { let s = String(v ?? ''); if (typeof v !== 'number' && /^[=+\-@]/.test(s)) s = "'" + s; return '"' + (typeof v === 'number' && LANG === 'fr' ? s.replace('.', ',') : s).replace(/"/g, '""') + '"'; };
    const csv = '\ufeff' + [cols.map(c => cell(T(c[0]))).join(';'), ...list.map(c => cols.map(([, f]) => cell(f(c))).join(';'))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv'})); a.download = name + '.csv'; a.click();
  }

  // ---------- Client file ----------
  const OFFICIAL = [['certificate', 'Certificate of Incorporation'], ['articles', 'Articles of Association'], ['br_certificate', 'Business Registration Certificate'], ['directors_register', 'Register of Directors'], ['payment_confirmation', 'Payment Confirmation']];
  const NOTE_ICONS = {enquiry: '📨', note: '📝', call: '📞', whatsapp: '💬', email: '✉️', meeting: '🤝', status: '➡️', document: '📄', payment: '💳', affiliate: '🔗', system: '•'};
  function viewClient(key) {
    const c = S.byKey.get(key);
    if (!c) return `<div class="card empty">Client introuvable. <a href="#/clients">Retour à la liste</a></div>`;
    const tl = M.timeline(c);
    after.push(() => {
      $$('[data-stage-set]').forEach(b => b.addEventListener('click', () => { if (b.dataset.stageSet !== c.stage) setStage(c, b.dataset.stageSet); }));
      $('#note-form')?.addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target;
        if (!f.body.value.trim()) return;
        f.querySelector('button').disabled = true;
        try { await act('add_note', {email: c.email, kind: f.kind.value, body: f.body.value}, 'Note ajoutée'); } catch { f.querySelector('button').disabled = false; }
      });
      $('#edit-client').addEventListener('click', () => clientForm(c));
      $('#client-email').addEventListener('click', () => emailForm(c));
      $('#client-task').addEventListener('click', () => taskForm(c));
      $('[data-client-task]')?.addEventListener('click', () => taskForm(c));
      $$('[data-ctab]').forEach(b => b.addEventListener('click', () => { S.clientTab = b.dataset.ctab; render(); }));
      $$('[data-sales-set]').forEach(b => b.addEventListener('click', () => moveSales(c, b.dataset.salesSet)));
      $('#deal-form')?.addEventListener('submit', e => { e.preventDefault(); act('save_client', {email: c.email, fields: {deal_amount: e.target.amount.value}}, 'Montant enregistré').catch(() => {}); });
      $('#to-client')?.addEventListener('click', async () => { if (await confirmBox('Passer en dossier ?', 'Le prospect devient un client payé, à l\'étape « Paiement confirmé ».', 'Passer en dossier')) setStage(c, 'payment_confirmed').catch(() => {}); });
      if (c.profile && $('#client-acc')) clientAccounting(c);
      $$('[data-company-edit]').forEach(b => b.addEventListener('click', () => companyForm(c, c.companies[b.dataset.companyEdit])));
      $$('[data-open-creation]').forEach(b => b.addEventListener('click', () => creationForm(c, b.dataset.openCreation || null)));
      $('#add-company')?.addEventListener('click', () => companyForm(c, null));
      $$('[data-company-stage]').forEach(b => b.addEventListener('change', () => setStage(Object.assign(Object.create(c), {dossier: c.companies[b.dataset.companyStage].dossier}), b.value).catch(() => {})));
      $$('[data-assign]').forEach(b => b.addEventListener('change', () => act('doc_assign', {id: b.dataset.assign, table: b.dataset.table, dossier_id: b.value, user_id: c.profile.id, email: c.email}, 'Document rattaché').catch(() => {})));
      const inv = $('#invoices'); if (inv && typeof loadPaymentInvoices === 'function') loadPaymentInvoices(inv, '/api/admin-payments?invoices=1&email=' + enc(c.email), null, LANG);
    });
    const stages = M.STAGES;
    const curIdx = M.STAGE_INDEX[c.stage];
    const several = c.companies.length > 1 || c.unassigned.length > 0;
    const prospect = c.stage === 'lead' || c.stage === 'lost' && !c.isPaid;
    const tabs = [['suivi', 'Suivi', c.openTasks], ['societe', 'Société et documents', c.docsToReview + c.unassigned.length], ['argent', 'Paiements et comptabilité', 0]];
    const tab = tabs.some(t => t[0] === S.clientTab) ? S.clientTab : 'suivi';
    const panel = k => k === 'suivi' ? `<div class="grid g-main">
        <div class="grid" style="align-content:start">
          <section class="card"><div class="hd"><h2>Historique et notes</h2></div><div class="bd">
            <form id="note-form" class="grid" style="gap:8px;margin-bottom:10px"><textarea class="input" name="body" placeholder="Ajouter une note : appel, échange WhatsApp, décision…" maxlength="4000"></textarea>
              <div class="row" style="justify-content:space-between"><select class="input" name="kind" style="width:auto">${[['note', '📝 Note'], ['call', '📞 Appel'], ['whatsapp', '💬 WhatsApp'], ['email', '✉️ Email'], ['meeting', '🤝 Rendez-vous']].map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select><button class="btn primary sm">Ajouter</button></div></form>
            <ul class="tl">${tl.map(i => `<li><div class="ic">${NOTE_ICONS[i.kind] || '•'}</div><div><div class="body">${esc(i.text)}</div><div class="when">${esc(fmtDT(i.at))}${i.author ? ' · ' + esc(i.author) : ''}${i.editable ? ` · <button class="linkbtn" data-del-note="${i.id}">supprimer</button>` : ''}</div></div></li>`).join('') || '<li><div></div><div class="muted">Aucun historique.</div></li>'}</ul></div></section>
        </div>
        <div class="grid" style="align-content:start">
          <section class="card"><div class="hd"><h2>Tâches</h2></div><div class="bd">${c.tasks.length ? c.tasks.sort((a, b) => !!a.done_at - !!b.done_at || (M.time(a.due_date) || Infinity) - (M.time(b.due_date) || Infinity)).map(taskRow).join('') : '<div class="muted small">Aucune tâche.</div>'}</div></section>
          ${scheduledCard(c)}
          <section class="card"><div class="hd"><h2>Informations</h2></div><div class="bd"><dl class="kv">
            <dt>Email</dt><dd>${esc(c.email)}</dd><dt>Téléphone</dt><dd>${esc(c.phone || '—')}</dd><dt>Pays</dt><dd>${c.country ? flag(c.country) + esc(countryName(c.country)) : '—'}</dd>
            <dt>Société</dt><dd>${esc(c.company || '—')}${c.dossier?.company_name_2 ? `<div class="small muted">2e choix : ${esc(c.dossier.company_name_2)}<br>3e choix : ${esc(c.dossier.company_name_3 || '—')}</div>` : ''}</dd>
            ${c.dossier?.business_activity ? `<dt>Activité</dt><dd>${esc(c.dossier.business_activity)}</dd>` : ''}
            <dt>Service</dt><dd>${esc(M.SERVICES[c.service] || '—')}</dd><dt>Responsable</dt><dd>${esc(c.assigned || '—')}</dd>
            <dt>Renouvellement</dt><dd>${c.renewalAt ? esc(fmtDate(c.renewalAt)) + (c.renewalEstimated ? ' <span class="badge amber">estimé</span>' : '') : '—'}</dd>
            <dt>Client depuis</dt><dd>${esc(fmtDate(c.createdAt))}</dd><dt>Chiffre d'affaires</dt><dd><b>${money(c.revenue)}</b></dd>
            <dt>Affilié par</dt><dd>${referrerInfo(c.referredBy)}</dd>
            <dt>Origine</dt><dd>${esc([c.crm?.source, c.sources.map(s => ({account: 'compte site', payment: 'paiement Stripe', lead: 'formulaire', enquiry: 'demande via le site', crm: 'ajout manuel'})[s]).join(', ')].filter(Boolean).join(' · '))}</dd>
          </dl></div></section>
          ${followupStatus(c)}
          ${c.enquiries.length ? `<section class="card"><div class="hd"><h2>Demandes reçues</h2></div><div class="bd">${c.enquiries.map(q => `<div class="doc"><div class="tx"><b>${esc(M.SERVICES[q.service] || q.service)}</b>${q.topic ? ' · ' + esc(q.topic) : ''}<div class="s">${esc(fmtDT(M.time(q.created_at)))}${q.page ? ' · ' + esc(q.page) : ''}</div>${q.message ? `<p class="small" style="margin:6px 0 0;white-space:pre-wrap">${esc(q.message)}</p>` : ''}</div></div>`).join('')}</div></section>` : ''}
        </div></div>`
      : k === 'societe' ? `${several ? companySection(c) : ''}${several ? '' : `<div class="grid g2">${companyCards(c, c.companies[0])}</div>`}${c.profile ? `<div style="margin-top:16px">${creationCard(c)}</div>` : ''}`
      : `<div class="grid g2"><section class="card"><div class="hd"><h2>Paiements et factures</h2></div><div class="bd">${c.payments.length ? c.payments.slice().reverse().map(p => `<div class="doc"><div class="tx"><b>${money((p.amount_paid || 0) / 100)}</b> · ${esc(M.planLabel(p.plan) || 'Commande')}<div class="s">${esc(fmtPaid(M.time(p.recorded_at)))}${p.country ? ' · ' + flag(p.country) : ''}</div></div></div>`).join('') : '<div class="muted small">Aucun paiement.</div>'}<div id="invoices" class="small" style="margin-top:8px"></div></div></section><section class="card" id="client-acc"><div class="hd"><h2>Comptabilité</h2></div><div class="bd muted small">${c.profile ? 'Chargement…' : 'Le client n\'a pas encore d\'espace sur le site.'}</div></section></div>`;
    return `<div class="client-hd"><a class="btn ghost sm" href="#/${prospect ? 'ventes' : 'clients'}">← ${prospect ? 'Ventes' : 'Clients'}</a></div>
      <div class="client-hd"><div class="avatar">${esc((c.name || c.email).slice(0, 1))}</div><div style="flex:1;min-width:200px"><h1>${esc(c.name || c.email)}</h1><div class="muted">${flag(c.country)}${[c.company, M.SERVICES[c.service], c.country && countryName(c.country)].filter(Boolean).map(x => '<span>' + esc(x) + '</span>').join(' · ') || esc(c.email)}</div>${c.referredBy ? `<div style="margin-top:5px">${refBadge(c.referredBy)}</div>` : ''}</div>
        <div class="row">${c.phone ? waLink(c.phone, 'WhatsApp') : ''}<button class="btn sm" id="client-email" type="button">E-mail</button><button class="btn sm" id="client-task" type="button">+ Tâche</button>${c.profile ? '<button class="btn sm" id="add-company" type="button">+ Société</button>' : ''}<button class="btn sm primary" id="edit-client" type="button">Modifier</button></div></div>
      ${nextAction(c)}
      ${prospect ? salesCard(c) : `<section class="card" style="margin-bottom:16px" ${several && c.dossier ? 'hidden' : ''}><div class="bd"><div class="stepper">${stages.map((s, i) => s.key === 'lead' ? '' : `<button type="button" class="step ${s.key === 'lost' ? 'lost' : ''} ${s.key === c.stage ? 'cur' : (c.stage !== 'lost' && i < curIdx ? 'done' : '')}" data-stage-set="${s.key}" title="Passer à : ${esc(s.label)}">${esc(s.short)}</button>`).join('')}</div>
        <p class="small muted" style="margin:8px 0 0">Étape actuelle : <b>${esc(M.stageLabel(c.stage))}</b>${c.stageChangedAt ? ' <span>depuis ' + Math.floor((Date.now() - c.stageChangedAt) / DAY) + ' j. ' + (c.dossier ? 'Le client voit cette étape dans son espace.' : 'Pas d\'espace client sur le site : étape suivie dans le CRM.') + '</span>' : ''}</p></div></section>`}
      <div class="tabs" role="tablist">${tabs.map(([k, l, n]) => `<button type="button" role="tab" data-ctab="${k}" aria-selected="${k === tab}">${l}${n ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</div>
      ${panel(tab)}`;
  }
  // The one thing to do next for this client: the first to-do, else the next task, else nothing planned.
  function nextAction(c) {
    if (c.archived) return '';
    const todo = S.todos.filter(t => t.client === c).sort((a, b) => a.priority - b.priority)[0], task = M.nextTask(c);
    if (todo) return `<section class="card nexta"><div class="lab">Prochaine action</div>${todoRow(todo)}</section>`;
    if (task) return `<section class="card nexta"><div class="lab">Prochaine action</div>${todoRow({type: 'task', task, priority: 3, title: task.title})}</section>`;
    return ['completed', 'lost'].includes(c.stage) ? '' : `<section class="card nexta"><div class="lab">Prochaine action</div><div class="todo prio3"><div class="ic">${icon('check')}</div><div class="tx"><div>Rien de prévu avec ce client</div><div class="s">Ajoute une tâche pour ne pas l'oublier.</div></div><div class="act"><button class="btn sm" type="button" data-client-task>+ Tâche</button></div></div></section>`;
  }
  function salesCard(c) {
    if (c.stage === 'lost') return `<section class="card" style="margin-bottom:16px"><div class="bd row" style="justify-content:space-between"><div><b>Prospect perdu</b>${c.crm?.lost_reason ? ' · <span>' + esc(LOST[c.crm.lost_reason] || '') + '</span>' : ''}</div><button class="btn sm" type="button" data-sales-set="talking">Reprendre ce prospect</button></div></section>`;
    const cur = M.SALES.findIndex(s => s.key === M.salesStage(c)), v = M.dealValue(c);
    return `<section class="card" style="margin-bottom:16px"><div class="bd"><div class="stepper">${M.SALES.map((s, i) => `<button type="button" class="step ${i === cur ? 'cur' : i < cur ? 'done' : ''}" data-sales-set="${s.key}">${esc(s.label)}</button>`).join('')}<button type="button" class="step lost" data-sales-set="lost">Perdu…</button></div>
      <div class="row" style="justify-content:space-between;margin-top:10px"><form id="deal-form" class="row"><label class="row small muted" style="gap:6px">Montant de la vente (USD)<input class="input" type="number" name="amount" min="0" step="1" style="width:110px" value="${v.estimated ? '' : v.amount}" placeholder="${v.amount || ''}"></label><button class="btn sm">Enregistrer</button></form><button class="linkbtn" type="button" id="to-client">A payé hors du site ? Passer en dossier</button></div></div></section>`;
  }
  // Automatic emails that will leave soon. Those already sent are in the history.
  function scheduledCard(c) {
    const list = (S.raw.clientEmails || []).filter(e => !e.sent_at && e.email === c.key);
    if (!list.length) return '';
    const name = e => e.kind === 'stage' ? 'Étape : ' + M.stageLabel(e.ref.split(':')[1]) : e.kind === 'reject' ? 'Document à renvoyer' : 'Document officiel disponible';
    return `<section class="card"><div class="hd"><h2>E-mails programmés</h2></div><div class="bd">${list.map(e => `<div class="doc"><div class="tx"><b>${esc(name(e))}</b><div class="s">Part tout seul dans l'heure</div></div><button class="btn sm ghost" type="button" data-cancel-email="${e.id}">Annuler</button></div>`).join('')}</div></section>`;
  }
  function emailForm(c, preset = {}) {
    const key = crypto.randomUUID ? crypto.randomUUID() : '', lang = M.clientLang(c);
    const d = dialog({title: 'Écrire à ' + (c.name || c.email), ok: 'Envoyer', body: `<p class="small muted" style="margin:0" data-no-i18n>${esc(c.email)}</p><label class="field">Objet<input class="input" name="subject" required maxlength="150" value="${esc(preset.subject || '')}"></label>
      <label class="field">Message<textarea class="input" name="body" required maxlength="5000" style="min-height:170px" placeholder="Le « Bonjour » et la signature Luminos sont ajoutés automatiquement.">${esc(preset.body || '')}</textarea></label>
      <div class="row" style="justify-content:space-between"><label class="row small muted" style="gap:6px">Langue du client<select class="input" name="lang" style="width:auto" data-no-i18n>${Object.entries({fr: 'Français', en: 'English', es: 'Español', zh: '中文'}).map(([k, l]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${l}</option>`).join('')}</select></label><button class="btn sm" type="button" data-preview>Aperçu</button></div>`,
      onOk: f => act('send_email', {email: c.email, name: c.name, lang: f.lang.value, subject: f.subject.value, body: f.body.value, key}, 'E-mail envoyé')});
    $('[data-preview]', d.el).onclick = () => { const f = $('form', d.el).elements; mailPreview([['Aperçu', CE.manualEmail({lang: f.lang.value, name: c.name, subject: f.subject.value || '…', body: f.body.value || '…'})]]); };
  }
  // The real emails, drawn in a closed frame: nothing in them can run.
  const CE = window.LuminosClientEmails;
  function mailPreview(list) {
    const d = dialog({title: 'Aperçu de l\'e-mail', wide: true, body: `${list.length > 1 ? `<select class="input" id="mail-pick" aria-label="E-mail">${list.map(([l], i) => `<option value="${i}">${esc(l)}</option>`).join('')}</select>` : ''}<p class="small" style="margin:0"><span class="muted">Objet</span> : <b id="mail-subject" data-no-i18n></b></p><iframe id="mail-frame" sandbox title="E-mail"></iframe>`});
    const show = i => { $('#mail-subject', d.el).textContent = list[i][1].subject; $('#mail-frame', d.el).srcdoc = list[i][1].html; };
    $('#mail-pick', d.el)?.addEventListener('change', e => show(+e.target.value)); show(0);
  }
  const REASONS = {blurry: 'Photo floue ou difficile à lire', cropped: 'Document coupé', expired: 'Document expiré', mismatch: 'Nom ou adresse différent du dossier', wrong: 'Mauvais document', other: 'Autre raison'};
  function refuseForm(id, address) {
    const c = S.byKey.get(M.norm(address)), doc = c?.documents.find(x => x.id === id), on = S.raw.clientEmailSettings?.since;
    return new Promise(res => dialog({title: 'Refuser le document', ok: 'Refuser', danger: true, body: `<p style="margin:0"><b>${esc(M.DOC_LABELS[doc?.type] || doc?.name || 'Document')}</b></p><label class="field">Raison${pick(REASONS, 'blurry', 'name="reason"')}</label><label class="field">Précision pour le client (facultatif, dans sa langue)<textarea class="input" name="note" maxlength="500"></textarea></label>
      <p class="small muted" style="margin:0">${on ? 'Le client reçoit un e-mail dans sa langue avec la raison, et la voit dans son espace.' : 'Le client voit la raison dans son espace. Les e-mails automatiques sont désactivés : préviens-le toi-même.'}</p>`,
      onOk: async f => { await act('doc_status', {id, status: 'rejected', reason: f.reason.value, note: f.note.value}, 'Document refusé'); res(true); }}));
  }
  // "New company" in the client space: open once a formation is paid. The team opens it for payments the site cannot see.
  function creationCard(c) {
    const s = M.creationStatus(c), w = s.waiting;
    return `<section class="card"><div class="hd"><h2>Accès à la création</h2>${s.state === 'open' ? '<span class="badge green">Ouvert</span>' : '<span class="badge">À payer d\'abord</span>'}</div><div class="bd">
      ${w ? `<div class="doc"><div class="tx"><b>${esc(w.name || 'Société sans nom')}</b><div class="s">Dossier envoyé, aucun paiement trouvé</div></div><button class="btn sm" type="button" data-open-creation="${esc(w.id)}">Marquer payé</button></div>` : ''}
      <p class="small muted" style="margin-top:0">${s.state === 'open' ? 'Une création est payée : le client peut envoyer son dossier.' : 'Le client doit payer sur le site avant de déposer un dossier. S\'il a payé par virement ou avec une autre adresse, ouvre-lui l\'accès.'}</p>
      ${s.state === 'open' ? '' : '<button class="btn sm" type="button" data-open-creation="">Ouvrir une création</button>'}</div></section>`;
  }
  function creationForm(c, id) {
    dialog({title: id ? 'Marquer ce dossier payé' : 'Ouvrir une création', ok: id ? 'Marquer payé' : 'Ouvrir l\'accès',
      body: `<div class="grid g2" style="gap:10px"><label class="field">Montant reçu (USD)<input class="input" type="number" name="amount" min="1" step="0.01" value="1490" required></label>
        <label class="field">Payé comment ?<select class="input" name="reason">${['Virement', 'Stripe, autre adresse e-mail', 'Autre'].map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label></div><p class="small muted">Vérifie d'abord que l'argent est bien reçu.</p>`,
      onOk: f => act('open_creation', {user_id: c.profile.id, email: c.email, amount: f.amount.value, reason: f.reason.value, ...(id && {dossier_id: id})}, id ? 'Dossier marqué payé' : 'Création ouverte')});
  }
  // Documents of one company: sent by the client, then the official ones sent by the team.
  function companyCards(c, x) {
    const docs = x ? x.documents.filter(d => !d.superseded) : [], older = x ? x.documents.filter(d => d.superseded) : [], review = docs.filter(d => (d.status || 'received') === 'received');
    const official = x ? x.official : [];
    return `<section class="card"><div class="hd"><h2>Documents du client</h2>${review.length > 1 ? `<button class="btn sm" data-docs-all="${review.map(d => d.id).join(',')}" data-email="${esc(c.email)}">Tout valider</button>` : ''}</div><div class="bd">${docs.length ? docs.map(d => docRow(d, c)).join('') : `<div class="muted small">${c.profile ? 'Aucun document envoyé.' : 'Le client n\'a pas encore d\'espace sur le site.'}</div>`}${older.length ? `<details class="older"><summary class="small muted">Anciennes versions remplacées (${older.length})</summary>${older.map(d => docRow(d, c, true)).join('')}</details>` : ''}</div></section>
      ${c.profile ? `<section class="card"><div class="hd"><h2>Documents officiels envoyés</h2></div><div class="bd">${OFFICIAL.map(([k, label]) => { const d = official.find(o => o.doc_type === k); return `<div class="doc"><div class="tx"><b>${esc(label)}</b><div class="s">${d ? '✓ ' + esc(d.file_name || '') + ' · ' + esc(fmtDate(M.time(d.created_at))) : 'Pas encore envoyé'}</div></div>${d ? `<button class="btn sm" data-view-doc="${d.id}" data-table="official_documents">Voir</button><button class="btn sm ghost" data-del-official="${d.id}">Retirer</button>` : c.companies.length > 1 && !x.id ? '<span class="small faint">Crée d\'abord la fiche société</span>' : `<button class="btn sm" data-upload="${k}" data-label="${esc(label)}" data-user="${c.profile.id}" data-email="${esc(c.email)}" data-dossier="${esc(x?.id || '')}">Envoyer</button>`}</div>`; }).join('')}</div></section>` : ''}`;
  }
  const RENEWAL_BADGE = {later: ['', 'Plus tard'], open: ['amber', 'À renouveler'], late: ['red', 'En retard'], expired: ['red', 'En retard'], paid: ['green', 'Payé'], unknown: ['amber', 'Date inconnue']};
  const renewalBadge = x => { const [color, label] = RENEWAL_BADGE[M.renewalStatus(x).phase]; return `<span class="badge ${color}">${label}</span>`; };
  // One block per company when a client has several, plus the documents nobody could attach.
  function companySection(c) {
    const targets = c.companies.filter(x => x.id);
    return `${c.unassigned.length ? `<section class="card" style="margin-bottom:16px;border-color:var(--amber,#c77d14)"><div class="hd"><h2>Documents à rattacher <span class="faint">${c.unassigned.length}</span></h2></div><div class="bd"><p class="small muted" style="margin-top:0">Ces documents peuvent appartenir à plusieurs sociétés. Ouvre-les, puis choisis la bonne. Le client les voit dans « Documents à classer » en attendant.</p>${c.unassigned.map(d => `<div class="doc"><div class="tx"><b>${esc(M.DOC_LABELS[d.type] || d.name || 'Document')}</b><div class="s">${esc(d.file_name || '')} · ${esc(fmtDate(M.time(d.uploaded_at || d.created_at)))}</div></div><button class="btn sm" data-view-doc="${d.id}" data-table="${d.table}">Voir</button>${targets.length ? `<select class="input" style="width:auto" data-assign="${d.id}" data-table="${d.table}" aria-label="Société de ce document"><option value="">Choisir la société…</option>${targets.map(x => `<option value="${x.id}">${esc(companyName(x))}</option>`).join('')}</select>` : ''}</div>`).join('')}</div></section>` : ''}
      ${c.companies.map((x, i) => `<section class="card" style="margin-bottom:16px"><div class="hd"><h2>${esc(companyName(x, i))} <span class="small muted" style="font-weight:400">${esc(M.SERVICES[x.service] || '')}</span></h2><div class="row">${x.dossier ? `<select class="input" style="width:auto" data-company-stage="${i}" aria-label="Étape">${M.STAGES.filter(s => !['lead', 'lost'].includes(s.key)).map(s => `<option value="${s.key}" ${s.key === x.stage ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select>` : ''}<button class="btn sm" type="button" data-company-edit="${i}">${x.id ? 'Modifier' : 'Créer la fiche société'}</button></div></div>
        <div class="bd"><dl class="kv"><dt>Immatriculation</dt><dd>${esc(x.dossier?.incorporation_date ? fmtDate(M.time(x.dossier.incorporation_date)) : '—')}</dd><dt>Renouvellement</dt><dd>${x.renewalAt ? esc(fmtDate(x.renewalAt)) + (x.renewalEstimated ? ' <span class="badge amber">estimé</span>' : '') : '—'} ${renewalBadge(x)}</dd></dl>
        ${x.id ? '' : '<p class="small muted">Commande passée avant l\'espace client. Crée la fiche pour lui donner un nom et y ranger ses documents.</p>'}${x.several ? '<p class="small muted">Plusieurs créations payées : le client est prévenu à la date de la première. Crée une fiche par société pour les suivre séparément.</p>' : ''}${x.unsure ? '<p class="small muted">Un renouvellement payé n\'est rattaché à aucune société : renseigne la date de renouvellement de chaque société.</p>' : ''}
        <div class="grid g2" style="gap:12px;margin-top:12px">${companyCards(c, x)}</div></div></section>`).join('')}`;
  }
  function companyForm(c, x) {
    const d = x?.dossier || {}, first = x && !x.id;
    dialog({title: x?.id ? 'Modifier la société' : first ? 'Créer la fiche société' : 'Ajouter une société', ok: 'Enregistrer',
      body: `<div class="grid g2" style="gap:10px"><label class="field">Nom de la société<input class="input" name="company_name" maxlength="200" value="${esc(x?.name || '')}"></label>
        <label class="field">Service<select class="input" name="service">${Object.entries(M.SERVICES).filter(([k]) => ['hong_kong', 'china'].includes(k)).map(([k, l]) => `<option value="${k}" ${(x?.service || 'hong_kong') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="field">Date d'immatriculation<input class="input" type="date" name="incorporation_date" value="${esc(d.incorporation_date || (first && c.crm?.incorporation_date) || '')}"></label>
        <label class="field">Date de renouvellement<input class="input" type="date" name="renewal_date" value="${esc(d.renewal_date || (first && c.crm?.renewal_date) || '')}"></label></div>
        ${first ? '<p class="small muted">Le paiement et les documents de cette commande suivent la fiche.</p>' : ''}`,
      onOk: f => {
        const fields = Object.fromEntries(['company_name', 'service', 'incorporation_date', 'renewal_date'].map(k => [k, f[k].value])), base = {user_id: c.profile.id, email: c.email, fields};
        if (x?.id) return act('save_company', {...base, id: x.id}, 'Société enregistrée');
        const p = first && x.formation?.stripe_session_id ? x.formation : null;
        return act('add_company', {...base, stage: first ? x.stage : 'payment_confirmed', ...(first && {documents: x.documents.map(y => y.id), official_documents: x.official.map(y => y.id)}),
          ...(p && {payment: {id: p.stripe_session_id, amount: p.amount_paid, at: p.recorded_at}})}, 'Société ajoutée');
      }});
  }
  // Which company of the client a document belongs to (only worth saying when there are several).
  const companyName = (x, i) => x.name || 'Société ' + ((i ?? x.client.companies.indexOf(x)) + 1);
  function docCompany(d, c) {
    if (c.companies.length < 2) return '';
    const x = c.companies.find(y => y.documents.some(z => z.id === d.id));
    return ` <span class="badge ${x ? '' : 'amber'}">${esc(x ? companyName(x) : 'À rattacher')}</span>`;
  }
  function docRow(d, c, old, showCompany) {
    const st = d.status || 'received';
    if (old) return `<div class="doc"><div class="tx"><b>${esc(M.DOC_LABELS[d.type] || d.name || 'Document')}</b> <span class="badge">Remplacé</span><div class="s">${esc(d.file_name || '')} · ${esc(fmtDate(M.time(d.uploaded_at)))}</div></div><button class="btn sm ghost" data-view-doc="${d.id}" data-table="documents">Voir</button></div>`;
    return `<div class="doc"><div class="tx"><b>${esc(M.DOC_LABELS[d.type] || d.name || 'Document')}</b> ${st === 'verified' ? '<span class="badge green">Validé</span>' : st === 'rejected' ? '<span class="badge red">Refusé</span>' : '<span class="badge amber">À vérifier</span>'}${showCompany ? docCompany(d, c) : ''}${st === 'rejected' && d.reject_reason ? `<div class="small" style="color:var(--red)"><span>${esc(REASONS[d.reject_reason] || '')}</span>${d.reject_note ? ' · <span data-no-i18n>' + esc(d.reject_note) + '</span>' : ''}</div>` : ''}<div class="s">${esc(d.file_name || '')} · ${d.file_size ? Math.round(d.file_size / 1024) + ' Ko · ' : ''}${esc(fmtDate(M.time(d.uploaded_at)))}</div></div>
      <button class="btn sm" data-view-doc="${d.id}" data-table="documents">Voir</button>${st !== 'verified' ? `<button class="btn sm" data-doc="${d.id}" data-status="verified" data-email="${esc(c.email)}">Valider</button>` : ''}${st !== 'rejected' ? `<button class="btn sm ghost" data-doc="${d.id}" data-status="rejected" data-email="${esc(c.email)}">Refuser</button>` : ''}</div>`;
  }
  function taskRow(t) {
    const due = M.time(t.due_date), late = !t.done_at && due && due < M.startOfDay(Date.now());
    return `<div class="task ${t.done_at ? 'done' : ''}"><input type="checkbox" data-task-toggle="${t.id}" ${t.done_at ? 'checked' : ''} aria-label="Terminer"><span class="tt">${esc(t.title)}<div class="small ${late ? '' : 'muted'}" style="${late ? 'color:var(--red)' : ''}">${due ? 'Échéance ' + esc(fmtDate(due)) : 'Sans échéance'}${t.assigned_to ? ' · ' + esc(t.assigned_to) : ''}</div></span><button class="linkbtn" data-del-task="${t.id}">supprimer</button></div>`;
  }

  // ---------- Documents ----------
  function viewDocuments() {
    const f = S.docsFilter;
    const pick = c => c.currentDocs.filter(d => f === 'all' || (d.status || 'received') === f);
    const rows = S.clients.filter(c => pick(c).length).map(c => ({c, docs: pick(c), at: Math.max(...pick(c).map(d => M.time(d.uploaded_at) || 0))})).sort((a, b) => b.at - a.at);
    after.push(() => $$('[data-dfilter]').forEach(b => b.addEventListener('click', () => { S.docsFilter = b.dataset.dfilter; render(); })));
    const count = st => S.clients.reduce((n, c) => n + c.currentDocs.filter(d => st === 'all' || (d.status || 'received') === st).length, 0);
    return `<div class="ph"><div><h1>Documents</h1><p>Passeports, selfies et justificatifs envoyés par les clients, regroupés par client. Quand un client renvoie le même document, seule la dernière version compte.</p></div></div>
      <div class="chips" style="margin-bottom:12px">${[['received', 'À vérifier'], ['verified', 'Validés'], ['rejected', 'Refusés'], ['all', 'Tous']].map(([k, l]) => `<button class="chip" type="button" data-dfilter="${k}" aria-pressed="${f === k}">${l}<span class="n">${count(k)}</span></button>`).join('')}</div>
      ${rows.length ? rows.map(({c, docs}) => { const todo = docs.filter(d => (d.status || 'received') === 'received'); return `<section class="card" style="margin-bottom:12px"><div class="hd"><h2><a href="#/client/${enc(c.key)}">${flag(c.country)}${esc(c.name || c.email)}</a> <span class="small muted" style="font-weight:400">${esc(c.company || '')}</span></h2>${todo.length > 1 ? `<button class="btn sm" data-docs-all="${todo.map(x => x.id).join(',')}" data-email="${esc(c.email)}">Tout valider (${todo.length})</button>` : ''}</div><div class="bd">${docs.map(d => docRow(d, c, false, true)).join('')}</div></section>`; }).join('') : '<div class="card empty">Aucun document dans cette vue.</div>'}`;
  }

  // ---------- Team and access ----------
  function viewTeam() {
    const st = S.raw.staff || {};
    after.push(() => {
      $('#staff-form').addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target;
        if (f.pwd.value !== f.pwd2.value) { toast('Les deux mots de passe ne sont pas identiques', true); return; }
        await act('set_staff_password', {password: f.pwd.value}, 'Accès employé enregistré').catch(() => {});
      });
      $('#admin-form').addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target;
        if (f.pwd.value !== f.pwd2.value) { toast('Les deux mots de passe ne sont pas identiques', true); return; }
        try { await act('set_admin_password', {current: f.current.value, password: f.pwd.value}, 'Mot de passe admin modifié'); } catch {}
      });
      $('#fu-form')?.addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target;
        await act('followup_settings', {enabled: f.enabled.checked, old: f.old.checked, review_url: f.review.value.trim()}, 'Relances enregistrées').catch(() => {});
      });
      $('#staff-off')?.addEventListener('click', async () => { if (await confirmBox('Couper l\'accès employé ?', 'Les employés connectés seront déconnectés et ne pourront plus se connecter.', 'Couper l\'accès', true)) act('set_staff_password', {password: null}, 'Accès employé coupé').catch(() => {}); });
    });
    const can = [['Voir les clients, dossiers, documents et statistiques', 1, 1], ['Ajouter des notes et des tâches, changer les étapes', 1, 1], ['Valider ou refuser les documents', 1, 1], ['Exporter les contacts (CSV)', 1, 0], ['Modifier et valider les commissions, payer les affiliés', 1, 0], ['Gérer l\'accès employé', 1, 0], ['Changer le mot de passe admin', 1, 0]];
    return `<div class="ph"><div><h1>Équipe et accès</h1><p>Deux accès au dashboard : le tien (admin) et un accès employé.</p></div></div>
      <div class="grid g2">
        <section class="card"><div class="hd"><h2>Ce que chaque accès peut faire</h2></div><div class="bd"><table class="t"><thead><tr><th></th><th>Admin</th><th>Employé</th></tr></thead><tbody>
          ${can.map(([l, a, b]) => `<tr><td>${l}</td><td>${a ? '✅' : '—'}</td><td>${b ? '✅' : '🚫'}</td></tr>`).join('')}
        </tbody></table></div></section>
        <section class="card"><div class="hd"><h2>Mot de passe employé</h2>${st.enabled ? '<span class="badge green">Actif</span>' : '<span class="badge">Pas encore créé</span>'}</div><div class="bd">
          <p class="small muted" style="margin-top:0">${st.enabled ? 'Modifié le ' + esc(fmtDate(M.time(st.updatedAt))) + '. Le changer déconnecte tous les employés.' : 'Choisis un mot de passe et donne-le à tes employés. Ils se connectent sur la même page que toi.'}</p>
          <form id="staff-form" class="grid" style="gap:8px"><label class="field">Nouveau mot de passe (10 caractères minimum)<input class="input" name="pwd" type="password" minlength="10" maxlength="200" required autocomplete="new-password"></label><label class="field">Confirmer<input class="input" name="pwd2" type="password" minlength="10" maxlength="200" required autocomplete="new-password"></label>
          <div class="row" style="justify-content:space-between">${st.enabled ? '<button class="btn ghost" type="button" id="staff-off">Couper l\'accès employé</button>' : '<span></span>'}<button class="btn primary">Enregistrer</button></div></form></div></section>
        <section class="card"><div class="hd"><h2>Mon mot de passe admin</h2></div><div class="bd">
          <p class="small muted" style="margin-top:0">${st.adminChangedAt ? 'Modifié le ' + esc(fmtDate(M.time(st.adminChangedAt))) + '.' : 'Toujours le mot de passe d\'origine.'} Seul l'admin peut le changer. Les autres sessions admin ouvertes seront déconnectées.</p>
          <form id="admin-form" class="grid" style="gap:8px"><label class="field">Mot de passe actuel<input class="input" name="current" type="password" required autocomplete="current-password"></label><label class="field">Nouveau mot de passe (8 caractères minimum)<input class="input" name="pwd" type="password" minlength="8" maxlength="200" required autocomplete="new-password"></label><label class="field">Confirmer<input class="input" name="pwd2" type="password" minlength="8" maxlength="200" required autocomplete="new-password"></label>
          <div class="row" style="justify-content:flex-end"><button class="btn primary">Changer mon mot de passe</button></div></form></div></section>
        ${clientEmailCard()}
        ${followupCard()}
      </div>`;
  }

  function clientEmailCard() {
    const cs = S.raw.clientEmailSettings;
    if (!cs) return `<section class="card"><div class="hd"><h2>E-mails aux clients</h2><span class="badge">Pas encore installés</span></div><div class="bd small muted">Lance le script SUPABASE-CRM.sql dans Supabase (SQL Editor) pour les activer.</div></section>`;
    after.push(() => {
      $('#ce-form').addEventListener('submit', e => { e.preventDefault(); const f = e.target; act('client_email_settings', {enabled: f.enabled.checked, team: f.team.value.trim()}, 'Réglages enregistrés').catch(() => {}); });
      $('#ce-preview').addEventListener('click', () => {
        const lang = $('#ce-lang').value, who = {lang, name: 'Claire', company: 'Alpha Trading Limited'}, last = A.previousMonth(Date.now());
        mailPreview([...CE.STAGES.map(stage => ['Étape : ' + M.stageLabel(stage), CE.stageEmail({...who, stage, docs: []})]),
          ['Document à renvoyer', CE.rejectEmail({...who, docs: [{type: 'address_proof', reason: 'cropped'}]})], ['Document officiel disponible', CE.officialEmail({...who, docs: ['certificate', 'br_certificate']})],
          ...['d1', 'd3', 'd7'].map(step => ['Après paiement, espace pas activé, J+' + step.slice(1), CE.paidEmail({...who, step, missing: null, address: 'claire@exemple.com'})]),
          ['Après paiement, éléments manquants', CE.paidEmail({...who, step: 'd3', missing: ['selfie', 'address_proof'], address: 'claire@exemple.com'})], ['Relevé bancaire manquant', CE.accountingEmail({...who, month: last})]]);
      });
    });
    return `<section class="card"><div class="hd"><h2>E-mails aux clients</h2>${cs.since ? '<span class="badge green">Actifs</span>' : '<span class="badge">Désactivés</span>'}</div><div class="bd">
      <p class="small muted" style="margin-top:0">Le client est prévenu dans sa langue quand son dossier avance, quand un document est refusé ou quand un document officiel arrive. S'il a payé sans envoyer son dossier, il est relancé à J+1, J+3 et J+7. Si son relevé bancaire manque, il est relancé le 5 et le 12 du mois.</p>
      <form id="ce-form" class="grid" style="gap:10px"><label class="row" style="gap:8px"><input type="checkbox" name="enabled" ${cs.since ? 'checked' : ''}> E-mails automatiques activés</label>
        <label class="field">Alertes de l'équipe : adresse e-mail<input class="input" name="team" type="email" value="${esc(cs.team)}" placeholder="equipe@exemple.com"></label>
        <p class="small muted" style="margin:0">Elle reçoit chaque paiement, chaque dossier envoyé, chaque demande Chine ou visa, et le résumé du matin (8 h à Hong Kong). Vide : aucune alerte.</p>
        <div class="row" style="justify-content:space-between"><div class="row"><select class="input" id="ce-lang" style="width:auto" aria-label="Langue de l'aperçu" data-no-i18n><option value="fr">Français</option><option value="en">English</option><option value="es">Español</option><option value="zh">中文</option></select><button class="btn" type="button" id="ce-preview">Voir les e-mails</button></div><button class="btn primary">Enregistrer</button></div></form></div></section>`;
  }
  function followupCard() {
    const fs = S.raw.followupSettings;
    if (!fs) return `<section class="card"><div class="hd"><h2>Relances automatiques</h2><span class="badge">Pas encore installées</span></div><div class="bd small muted">Lance le script SUPABASE-LEAD-FOLLOWUPS.sql dans Supabase (SQL Editor) pour activer les relances.</div></section>`;
    const list = S.raw.followups || [];
    const month = Date.now() - 30 * DAY;
    const emails = list.reduce((n, f) => n + Object.values(f.email_sent || {}).filter(v => M.time(v) > month).length + (M.time(f.review_email_at) > month ? 1 : 0), 0);
    const was = list.reduce((n, f) => n + Object.values(f.whatsapp_sent || {}).filter(v => M.time(v) > month).length + (M.time(f.review_whatsapp_at) > month ? 1 : 0), 0);
    const admin = isAdmin();
    return `<section class="card"><div class="hd"><h2>Relances automatiques</h2>${fs.since ? '<span class="badge green">Actives</span>' : '<span class="badge">Désactivées</span>'}</div><div class="bd">
      <p class="small muted" style="margin-top:0">Chaque nouveau prospect reçoit un email à J+1, J+3 et J+7 (dans sa langue), sauf s'il paie, change d'étape, se désabonne ou si tu arrêtes ses relances. Les relances WhatsApp apparaissent dans « À faire » avec le message déjà écrit. Quand un dossier passe à « Terminé », le client reçoit une demande d'avis.</p>${fs.since ? '<p class="small muted">' + esc('Actives depuis le ' + fmtDate(M.time(fs.since)) + ' : seuls les prospects arrivés depuis sont relancés.') + '</p>' : ''}
      <p class="small" style="margin:0 0 10px">${esc('30 derniers jours : ' + emails + ' emails envoyés · ' + was + ' WhatsApp envoyés')}</p>
      <form id="fu-form" class="grid" style="gap:8px"><label class="row" style="gap:8px"><input type="checkbox" name="enabled" ${fs.since ? 'checked' : ''} ${admin ? '' : 'disabled'}> Relances activées</label>
        <label class="row" style="gap:8px"><input type="checkbox" name="old" ${fs.old ? 'checked' : ''} ${admin ? '' : 'disabled'}> Écrire aussi aux anciens prospects</label>
        <p class="small muted" style="margin:0">Seulement ceux arrivés depuis le 1er septembre 2026. Un seul email chacun, 40 par jour au maximum.</p>
        <label class="field">Lien pour laisser un avis (Google, Trustpilot…)<input class="input" name="review" type="url" placeholder="https://g.page/r/…" value="${esc(fs.reviewUrl || '')}" ${admin ? '' : 'disabled'}></label>
        <p class="small muted" style="margin:0">Sans lien, aucune demande d'avis n'est envoyée.</p>
        ${admin ? '<div class="row" style="justify-content:flex-end"><button class="btn primary">Enregistrer</button></div>' : '<p class="small faint" style="margin:0">Réservé à l\'admin</p>'}</form></div></section>`;
  }

  // ---------- Renewals ----------
  const renewalCompanies = () => S.clients.filter(c => !c.archived).flatMap(c => c.companies).filter(x => !['lead', 'lost'].includes(x.stage) && ['hong_kong', 'renewal', 'china'].includes(x.service));
  function viewRenewals() {
    const now = Date.now(), all = renewalCompanies();
    const list = all.filter(x => x.renewalAt).sort((a, b) => a.renewalAt - b.renewalAt), unknown = all.filter(x => !x.renewalAt);
    const buckets = [['En retard', x => x.renewalAt < now], ['Dans les 30 jours', x => x.renewalAt >= now && x.renewalAt < now + 30 * DAY], ['Dans 30 à 90 jours', x => x.renewalAt >= now + 30 * DAY && x.renewalAt < now + 90 * DAY], ['Plus tard', x => x.renewalAt >= now + 90 * DAY]];
    const paid = (S.payments || S.raw.payments || []).filter(p => p.plan === 'renewal').sort((a, b) => M.time(b.recorded_at) - M.time(a.recorded_at));
    const row = x => { const c = x.client; return `<tr class="click" data-go="#/client/${enc(c.key)}"><td><b>${esc(x.name || c.name || c.email)}</b><div class="small muted">${esc(x.name ? c.name || c.email : c.email)}</div></td><td>${x.renewalAt ? esc(fmtDate(x.renewalAt)) + (x.renewalEstimated ? ' <span class="badge amber">estimé</span>' : '') : '<span class="badge amber">Date inconnue</span>'}</td><td class="small muted hide-sm">${x.renewalAt ? dshort(Math.round((x.renewalAt - now) / DAY)) : ''}</td><td class="num">${c.phone ? waLink(c.phone, 'Relancer') : ''}</td></tr>`; };
    const block = (title, items) => items.length ? `<section class="card" style="margin-bottom:16px"><div class="hd"><h2>${title} <span class="faint">${items.length}</span></h2></div><div class="tablewrap"><table class="t" style="margin-top:8px"><tbody>${items.map(row).join('')}</tbody></table></div></section>` : '';
    return `<div class="ph"><div><h1>Renouvellements</h1><p>Date de renouvellement annuel de chaque société. « Estimé » = calculé depuis la date de paiement : renseigne la vraie date d'immatriculation dans la fiche pour l'affiner.</p></div></div>
      ${renewalEmailCard()}
      ${paid.length ? `<section class="card" style="margin-bottom:16px"><div class="hd"><h2>Renouvellements payés <span class="faint">${paid.length}</span></h2><span class="small muted">${money(paid.reduce((n, p) => n + (Number(p.amount_paid) || 0) / 100, 0))}</span></div><div class="tablewrap"><table class="t" style="margin-top:8px"><tbody>${paid.map(p => { const c = S.byKey.get(M.norm(p.email)); return `<tr class="click" data-go="#/client/${enc(M.norm(p.email))}"><td>${flag(p.country)}<b>${esc(c?.name || p.email)}</b><div class="small muted">${esc(p.company_name || c?.company || p.email)}</div></td><td class="small muted">${esc(fmtPaid(M.time(p.recorded_at)))}</td><td class="num"><b>${money((p.amount_paid || 0) / 100)}</b></td></tr>`; }).join('')}</tbody></table></div></section>` : ''}
      ${buckets.map(([title, f]) => block(title, list.filter(f))).join('') + block('Date à renseigner', unknown) || '<div class="card empty">Aucune date de renouvellement connue.</div>'}`;
  }
  // Emails to clients 3 months and 1 month before the date. Off by default; the list shows who would get one.
  function renewalEmailCard() {
    const rs = S.raw.renewalSettings;
    if (!rs) return `<section class="card" style="margin-bottom:16px"><div class="hd"><h2>Emails de renouvellement</h2><span class="badge">Pas encore installés</span></div><div class="bd small muted">Lance le script SUPABASE-COMPANIES.sql dans Supabase (SQL Editor) pour les activer.</div></section>`;
    const due = M.renewalEmails(S.clients, S.raw.renewals || []);
    const names = due.map(({x}) => `<li>${esc(x.name || x.client.name || x.client.email)} · ${esc(x.client.email)} · ${esc(fmtDate(x.renewalAt))}</li>`).join('');
    after.push(() => $('#renewal-emails')?.addEventListener('click', async () => {
      if (rs.since) { if (await confirmBox('Arrêter les emails de renouvellement ?', 'L\'avis reste visible dans l\'espace client.', 'Arrêter')) act('renewal_settings', {enabled: false}, 'Emails arrêtés').catch(() => {}); return; }
      if (await confirmBox('Activer les emails de renouvellement ?', due.length ? `<span>Au prochain envoi (chaque jour vers 8 h UTC), ces clients recevront un email :</span><ul>${names}</ul>` : 'Personne n\'est concerné aujourd\'hui.', 'Activer', true)) act('renewal_settings', {enabled: true}, 'Emails activés').catch(() => {});
    }));
    return `<section class="card" style="margin-bottom:16px"><div class="hd"><h2>Emails de renouvellement</h2>${rs.since ? '<span class="badge green">Actifs</span>' : '<span class="badge">Désactivés</span>'}</div><div class="bd"><p class="small muted" style="margin-top:0">Le client reçoit un email 3 mois avant la date, puis 1 mois avant s'il n'a pas payé, dans sa langue. L'avis dans son espace s'affiche toujours.</p>
      ${due.length ? `<details><summary class="small">${rs.since ? 'Prochain envoi' : 'Recevraient un email aujourd\'hui'} (${due.length})</summary><ul class="small">${names}</ul></details>` : '<p class="small">Aucun email à envoyer aujourd\'hui.</p>'}
      ${isAdmin() ? `<div class="row" style="justify-content:flex-end"><button class="btn ${rs.since ? '' : 'primary'}" id="renewal-emails" type="button">${rs.since ? 'Désactiver' : 'Activer les emails'}</button></div>` : '<p class="small faint" style="margin:0">Réservé à l\'admin</p>'}</div></section>`;
  }

  // ---------- Accounting ----------
  // Clients see the figures as soon as their document is read. Here the team corrects lines, sets the offshore
  // and filing status, and switches the service on.
  const A = window.LuminosAccounting;
  const ACC_CAT = {sales: 'Ventes', other_income: 'Autres revenus', goods: 'Marchandises et fournisseurs', shipping: 'Livraison', ads: 'Publicité', software: 'Abonnements et logiciels', salaries: 'Salaires et freelances', services: 'Comptable, avocat, conseil', hotels: 'Hôtels', flights: 'Billets d\'avion', transport: 'Taxis et transports', meals: 'Restaurants', rent: 'Loyer et bureau', telecom: 'Téléphone et internet', company: 'Frais de société et impôts', fees: 'Frais bancaires', cash: 'Retraits d\'espèces', misc: 'Autres', other_expense: 'À classer', transfer: 'Virement interne (non compté)', owner: 'Dirigeant (non compté)'};
  const ACC_TAX = {review: 'Offshore à l\'étude', onshore: 'Imposable à Hong Kong', offshore_claim: 'Demande offshore en cours', offshore_confirmed: 'Offshore confirmé'};
  const ACC_FILING = {none: 'Pas commencé', preparing: 'Comptes en préparation', audit: 'Audit', filed: 'Comptes déposés'};
  const ACC_ERR = {photo: 'Photo pas assez lisible', scan: 'PDF scanné illisible', balance: 'Les montants ne correspondent pas au solde', format: 'Présentation non reconnue', empty: 'Aucune opération trouvée', currency: 'Devise à préciser', password: 'PDF protégé par mot de passe', too_long: 'Document trop long', invoice: 'Facture incomplète', locked: 'Période déjà déposée', server: 'Erreur de lecture'};
  const pick = (map, value, attrs) => `<select class="input" style="width:auto" ${attrs}>${Object.entries(map).map(([k, l]) => `<option value="${k}" ${k === value ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const accClient = id => S.clients.find(c => c.profile?.id === id);
  const accYear = {}, accMonth = {}; let accOnly = false;

  function viewAccounting(id) {
    after.push(async () => {
      const box = $('#acc');
      try { const data = await getJSON('/api/admin?r=accounting' + (id ? '&user=' + enc(id) : '')); if (box.isConnected) id ? accSheet(box, id, data) : (S.acc = data, accList(box, data)); }
      catch (e) { if (e.message !== 'session') box.innerHTML = '<div class="card empty">Comptabilité indisponible. Le script <code>SUPABASE-ACCOUNTING.sql</code> doit être lancé une fois dans Supabase (SQL Editor).</div>'; }
    });
    return '<div id="acc"><div class="loading">Chargement…</div></div>';
  }

  // ----- Month by month
  const ACC_MONTH = {missing: ['red', 'Relevé manquant'], check: ['amber', 'À vérifier'], ready: ['blue', 'À clôturer'], closed: ['green', 'Clôturé'], current: ['', 'En cours'], none: ['off', 'Pas suivi']};
  const ACC_MARK = {missing: '!', check: '?', ready: '•', closed: '✓', current: '…', none: ''};
  const accFollowed = a => a.enabled || a.subscribed || a.yearly;
  const accStatus = (a, m) => accFollowed(a) || a.months[m] ? A.monthStatus(a.months[m], m, a.since, Date.now()) : 'none';
  const accMissing = clients => { const m = A.previousMonth(Date.now()); return clients.filter(a => accFollowed(a) && accStatus(a, m) === 'missing'); };
  const monthName = (m, o = {month: 'long', year: 'numeric'}) => new Date(m + 'T00:00:00Z').toLocaleDateString(LOC, {...o, timeZone: 'UTC'});
  const monthPill = (st, m, attrs = '') => `<span class="mp ${ACC_MONTH[st][0]}" title="${esc(monthName(m) + ' : ' + T(ACC_MONTH[st][1]))}" ${attrs} data-no-i18n>${esc(monthName(m, {month: 'short'}).replace('.', ''))}<i>${ACC_MARK[st]}</i></span>`;
  // Ask for a statement, by email (our template) or on WhatsApp. Both are kept in the history.
  function askButtons(c, m) {
    if (!c) return '';
    const n = String(c.phone || '').replace(/[^\d]/g, '');
    return `<button class="btn sm" type="button" data-ask="${esc(c.key)}" data-month="${m}">Relancer</button>${n.length >= 8 ? `<button class="btn sm ghost" type="button" data-askwa="${esc(c.key)}" data-month="${m}">WhatsApp</button>` : ''}`;
  }
  function bindAsk(box) {
    $$('[data-ask]', box).forEach(b => b.onclick = () => {
      const c = S.byKey.get(b.dataset.ask), month = b.dataset.month, mail = {lang: M.clientLang(c), name: c.name, month};
      const d = dialog({title: 'Demander le relevé', ok: 'Envoyer l\'e-mail', body: `<p style="margin:0"><b data-no-i18n>${esc(c.name || c.email)}</b> · <span data-no-i18n>${esc(monthName(month))}</span></p><p class="small muted" style="margin:0">E-mail envoyé tout de suite, dans la langue du client.</p><button class="btn sm" type="button" data-preview style="justify-self:start">Aperçu</button>`,
        onOk: () => act('ask_statement', {...mail, email: c.email, user_id: c.profile.id}, 'E-mail envoyé')});
      $('[data-preview]', d.el).onclick = () => mailPreview([['Aperçu', CE.accountingEmail(mail)]]);
    });
    $$('[data-askwa]', box).forEach(b => b.onclick = () => {
      const c = S.byKey.get(b.dataset.askwa), month = b.dataset.month;
      window.open('https://wa.me/' + String(c.phone).replace(/[^\d]/g, '') + '?text=' + enc(CE.statementText({lang: M.clientLang(c), name: c.name, month})), '_blank', 'noopener,noreferrer');
      act('add_note', {email: c.email, kind: 'whatsapp', body: 'Relevé bancaire de ' + monthName(month) + ' demandé sur WhatsApp'}, 'Relance notée dans l\'historique').catch(() => {});
    });
  }

  function accList(box, data) {
    const {clients, price} = data, last = A.previousMonth(Date.now()), months = A.lastMonths(Date.now(), 6), followed = clients.filter(accFollowed);
    const has = (a, st) => months.some(m => accStatus(a, m) === st), toCheck = a => a.failed || a.unsure;
    const FILTERS = [['all', 'Tous', () => true], ['missing', 'Relevé manquant', a => accFollowed(a) && accStatus(a, last) === 'missing'], ['check', 'À vérifier', toCheck], ['ready', 'À clôturer', a => has(a, 'ready')], ['off', 'Inactifs', a => !accFollowed(a)]];
    const base = a => S.accFilter === 'off' || accFollowed(a), fn = FILTERS.find(f => f[0] === S.accFilter)[2];
    const rank = a => (accStatus(a, last) === 'missing' ? 4 : 0) + (toCheck(a) ? 2 : 0) + (has(a, 'ready') ? 1 : 0);
    const list = clients.filter(a => base(a) && fn(a)).sort((a, b) => rank(b) - rank(a) || (M.time(b.last) || 0) - (M.time(a.last) || 0));
    const subs = clients.filter(a => a.subscribed).length, kpi = (l, v, sub) => `<div class="kpi still"><span class="l">${l}</span><div class="v">${v}</div><div class="small muted">${sub}</div></div>`;
    box.innerHTML = `<div class="ph"><div><h1>Comptabilité</h1><p>Le client dépose ses relevés, ses chiffres s'affichent aussitôt. Ici, tu suis chaque mois : reçu, vérifié, clôturé.</p></div><button class="btn primary" type="button" id="acc-on">Activer un client</button></div>
      <div class="kpis k4">${kpi('Clients suivis', num(followed.length), '<span>' + num(subs) + ' abonnés</span>')}${kpi('Revenu par mois', money(subs * price), '<span>abonnements en cours</span>')}${kpi('Relevés manquants', num(accMissing(clients).length), `<span data-no-i18n>${esc(monthName(last))}</span>`)}${kpi('À vérifier', num(clients.reduce((n, a) => n + a.unsure + a.failed, 0)), '<span>opérations et documents</span>')}</div>
      <div class="chips" style="margin-bottom:12px">${FILTERS.map(([k, l, f]) => `<button class="chip" type="button" data-accf="${k}" aria-pressed="${S.accFilter === k}">${l}<span class="n">${clients.filter(a => (k === 'off' || accFollowed(a)) && f(a)).length}</span></button>`).join('')}</div>
      <section class="card">${list.length ? `<div class="tablewrap"><table class="t"><thead><tr><th>Client</th><th>Six derniers mois</th><th>À vérifier</th><th class="hide-sm">Dépôt des comptes</th><th></th></tr></thead><tbody>${list.map(a => { const c = accClient(a.user_id);
        return `<tr class="click" data-go="#/comptabilite/${esc(a.user_id)}"><td><b data-no-i18n>${esc(c?.name || c?.email || T('Compte supprimé'))}</b> ${a.yearly ? `<span class="badge green">${a.yearly === 'yearly-100' ? 'Compta et audit, forte activité' : 'Compta et audit'}</span>` : a.subscribed ? '<span class="badge green">Abonné</span>' : a.enabled ? '<span class="badge">Offert</span>' : '<span class="badge">Inactif</span>'}<div class="small muted">${esc(c?.company || c?.email || '')}</div></td><td><div class="mps">${months.map(m => monthPill(accStatus(a, m), m)).join('')}</div></td><td>${a.failed ? `<span class="badge red">${a.failed} non lu${a.failed > 1 ? 's' : ''}</span> ` : ''}${a.unsure ? `<span class="badge amber">${a.unsure} à classer</span>` : ''}${toCheck(a) ? '' : '<span class="faint">—</span>'}</td><td class="hide-sm small">${esc(ACC_FILING[a.filing_status])}${a.filing_year ? ` <span class="muted">${a.filing_year}</span>` : ''}</td><td class="num">${accFollowed(a) && accStatus(a, last) === 'missing' ? askButtons(c, last) : ''}</td></tr>`; }).join('')}</tbody></table></div>` : `<div class="empty">${clients.length ? 'Aucun client dans cette vue.' : 'Aucun client n\'a encore la comptabilité.'}</div>`}</section>
      <div class="legend" style="margin-top:10px">${['missing', 'check', 'ready', 'closed', 'current'].map(k => `<span><span class="mp ${ACC_MONTH[k][0]}"><i>${ACC_MARK[k]}</i></span> <span>${ACC_MONTH[k][1]}</span></span>`).join('')}</div>`;
    $$('[data-accf]', box).forEach(b => b.onclick = () => { S.accFilter = b.dataset.accf; accList(box, data); });
    bindAsk(box);
    $('#acc-on').onclick = () => dialog({title: 'Activer la comptabilité', ok: 'Activer', body: `<label class="field">Client<select class="input" name="user" required><option value="">Choisir…</option>${S.clients.filter(c => c.profile && !clients.some(a => a.user_id === c.profile.id && accFollowed(a))).sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email)).map(c => `<option value="${esc(c.profile.id)}">${esc((c.name ? c.name + ' · ' : '') + c.email)}</option>`).join('')}</select></label><p class="small muted" style="margin:0">Les offres avec compta et audit, et les anciens abonnés, ont déjà l'accès.</p>`,
      onOk: async f => { await accPost({user_id: f.user.value, enabled: true}); location.hash = '#/comptabilite/' + f.user.value; }});
  }
  // Money in and out, twelve months side by side.
  function yearChart(f, month) {
    const W = 760, H = 190, B = 22, max = niceMax(Math.max(...f.months.flatMap(m => [m.income, m.expense]), 0)), w = W / 12, bar = (v, x, color, on) => { const h = (H - B - 8) * Math.max(v, 0) / max; return `<rect x="${x}" y="${H - B - h}" width="${w * .3}" height="${h}" rx="2" fill="${color}" opacity="${on ? 1 : .35}"/>`; };
    if (!f.months.some(m => m.income > 0 || m.expense > 0)) return '';
    return `<div class="chart" style="margin-top:14px"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Entrées et sorties par mois"><line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}" stroke="#e3e6eb"/>${f.months.map((m, i) => { const on = !month || m.month === month; return `<g><title>${esc(monthName(m.month) + ' : + ' + money(m.income) + ' / - ' + money(m.expense))}</title>${bar(m.income, i * w + w * .18, '#1f8a4c', on)}${bar(m.expense, i * w + w * .52, '#cd1238', on)}<text x="${i * w + w / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#6b7485">${esc(monthName(m.month, {month: 'short'}))}</text></g>`; }).join('')}</svg></div><div class="legend"><span><i style="background:#1f8a4c"></i><span>Ce qui rentre</span></span><span><i style="background:#cd1238"></i><span>Ce qui sort</span></span></div>`;
  }
  async function accPost(settings) { try { await post('accounting_settings', settings); S.acc = null; toast('Enregistré'); } catch (e) { toast(e.message, true); throw e; } }

  // Accounting in the client's file: where the months stand, and the way in.
  async function clientAccounting(c) {
    try { S.acc ||= await getJSON('/api/admin?r=accounting'); } catch { $('#client-acc .bd').textContent = T('Comptabilité indisponible.'); return; }
    const box = $('#client-acc .bd'), a = S.acc.clients.find(x => x.user_id === c.profile.id); if (!box) return;
    const last = A.previousMonth(Date.now());
    box.className = 'bd';
    box.innerHTML = a ? `<div class="mps">${A.lastMonths(Date.now(), 6).map(m => monthPill(accStatus(a, m), m)).join('')}</div><div class="row" style="margin-top:12px"><a class="btn sm" href="#/comptabilite/${esc(a.user_id)}">Ouvrir sa comptabilité</a>${accFollowed(a) && accStatus(a, last) === 'missing' ? askButtons(c, last) : ''}</div>` : '<p class="small muted" style="margin:0">Ce client n\'a pas la comptabilité.</p>';
    bindAsk(box);
  }

  function accSheet(box, id, d) {
    const c = accClient(id), years = [...new Set([...d.lines.map(l => +l.line_date.slice(0, 4)), new Date().getFullYear()])].sort((a, b) => b - a);
    const y = years.includes(accYear[id]) ? accYear[id] : d.lines.length ? +d.lines[0].line_date.slice(0, 4) : years[0], f = A.year(d.lines, y, d.rates, d.tax_status);
    const sum = (n, cur) => new Intl.NumberFormat(LOC, {style: 'currency', currency: cur}).format(n);
    if (!accMonth[id]?.startsWith(y + '-')) accMonth[id] = '';
    const month = accMonth[id], stats = A.monthsOf(d.lines, d.closed), since = A.firstMonth(d.files, d.lines, Date.now());
    const status = m => d.access || stats[m] ? A.monthStatus(stats[m], m, since, Date.now()) : 'none', st = month && status(month);
    const lines = d.lines.filter(l => (month ? A.monthOf(l.line_date) === month : +l.line_date.slice(0, 4) === y) && (!accOnly || l.flag));
    const invoices = d.files.filter(x => x.kind === 'sales_invoice' && x.status !== 'failed'), {unpaid} = A.matchInvoices(invoices, d.lines), owed = invoices.filter(x => unpaid.includes(x.id));
    const view = month ? f.months.find(x => x.month === month) : f, spend = A.EXPENSE.map(k => [k, -(view.byCategory[k] || 0)]).filter(x => x[1] > 0).sort((p, q) => q[1] - p[1]), top = spend[0]?.[1] || 1;
    box.innerHTML = `<div class="client-hd"><a class="btn ghost sm" href="#/comptabilite">← Comptabilité</a></div>
      <div class="ph"><div><h1>${esc(c?.name || c?.email || 'Compte supprimé')}</h1><p>${esc(c?.company || c?.email || '')}</p></div><div class="row"><select class="input" style="width:auto" id="acc-year" aria-label="Année">${years.map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join('')}</select>${c ? `<a class="btn" href="#/client/${enc(c.key)}">Fiche client</a>` : ''}</div></div>
      <section class="card" style="margin-bottom:16px"><div class="hd"><h2>Mois par mois</h2>${month ? '<button class="linkbtn" type="button" id="acc-all">Voir toute l\'année</button>' : '<span class="small muted">Clique sur un mois pour le vérifier</span>'}</div><div class="bd">
        <div class="mps big">${f.months.map(x => `<button type="button" data-acc-month="${x.month}" aria-pressed="${x.month === month}">${monthPill(status(x.month), x.month)}</button>`).join('')}</div>
        ${month ? `<div class="row monthbar"><div><b data-no-i18n>${esc(monthName(month))}</b> <span class="badge ${ACC_MONTH[st][0]}">${ACC_MONTH[st][1]}</span><div class="small muted">${{missing: 'Aucun relevé reçu pour ce mois.', check: 'Des opérations sont à classer avant de clôturer.', ready: 'Relevé reçu et classé. Vérifie, puis clôture.', closed: 'Vérifié par l\'équipe. Un nouveau relevé le rouvre.', current: 'Le mois n\'est pas terminé.', none: 'Avant le début du suivi.'}[st]}</div></div>
          <div class="row">${st === 'missing' ? askButtons(c, month) + '<button class="btn sm" type="button" data-acc-close="1">Aucune opération ce mois : clôturer</button>' : st === 'closed' ? '<button class="btn sm" type="button" data-acc-close="0">Rouvrir</button>' : st === 'ready' ? '<button class="btn sm primary" type="button" data-acc-close="1">Clôturer ce mois</button>' : ''}</div></div>` : ''}
        ${yearChart(f, month)}</div></section>
      <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${(month ? [['Ce qui rentre', view.income], ['Ce qui sort', view.expense], ['Résultat', view.result]] : [['Ce qui rentre', f.income], ['Ce qui sort', f.expense], ['Impôt estimé', f.tax], ['Ce qui reste', f.left]]).map(([l, v]) => `<div class="kpi still"><span class="l">${l}</span><div class="v">${esc(sum(v, 'USD'))}</div></div>`).join('')}</div>
      ${f.missing.length ? `<div class="banner"><b>Taux de change manquant :</b> ${esc(f.missing.join(', '))}</div>` : ''}
      <div class="grid g2" style="margin-bottom:16px"><section class="card"><div class="hd"><h2>Où part l'argent</h2></div><div class="bd bars wide">${spend.length ? spend.slice(0, 8).map(([k, v]) => `<div class="b"><span>${esc(ACC_CAT[k])}</span><div class="track"><div class="fill" style="width:${v / top * 100}%"></div></div><span class="num">${esc(sum(v, 'USD'))}</span></div>`).join('') : '<div class="muted small">Aucune dépense sur la période.</div>'}</div></section>
        <section class="card"><div class="hd"><h2>Factures pas encore payées <span class="faint">${owed.length}</span></h2></div><div class="bd">${owed.map(x => `<div class="doc"><div class="tx"><b data-no-i18n>${esc(x.details.number || x.file_name)}</b><div class="s">${esc(fmtDate(M.time(x.details.date)))}</div></div><b>${esc(sum(x.details.total, x.details.currency))}</b></div>`).join('') || '<div class="muted small">Aucune facture en attente.</div>'}</div></section></div>
      <section class="card" style="margin-bottom:16px"><div class="hd"><h2>Ce que le client voit</h2>${d.access ? `<span class="badge green">${d.enabled ? 'Accès ouvert' : 'Abonné'}</span>` : '<span class="badge">Inactif</span>'}</div><div class="bd row" style="align-items:end">
        <label class="field">Offshore${pick(ACC_TAX, d.tax_status, 'id="acc-tax"')}</label><label class="field">Dépôt des comptes ${y}${pick(ACC_FILING, d.filing_year === y ? d.filing_status : 'none', 'id="acc-filing"')}</label>
        ${d.access && !d.enabled ? '' : `<button class="btn" type="button" id="acc-access">${d.access ? 'Fermer l\'accès offert' : 'Ouvrir l\'accès'}</button>`}</div>
        <p class="small muted" style="margin:0;padding:0 16px 16px">À partir de l'audit, le client ne peut plus modifier cette année.</p></section>
      <section class="card" style="margin-bottom:16px"><div class="hd"><h2>Documents <span class="faint">${d.files.length}</span></h2></div><div class="bd">${d.files.map(x => `<div class="doc"><div class="tx"><b>${esc(x.file_name)}</b><div class="s">${esc(fmtDT(M.time(x.uploaded_at)))} · ${x.status === 'failed' ? `<span style="color:var(--red)">${esc(ACC_ERR[x.error] || ACC_ERR.server)}</span>` : `<span>${x.kind === 'sales_invoice' ? 'Facture' : 'Relevé'}</span>`}</div></div><div class="row"><button class="btn sm" type="button" data-acc-open="${esc(x.id)}">Ouvrir</button>${x.status === 'failed' ? `<button class="btn sm" type="button" data-acc-read="${esc(x.id)}">Relire</button>` : ''}<button class="btn sm ghost" type="button" data-acc-del="${esc(x.id)}">Retirer</button></div></div>`).join('') || '<div class="muted small">Aucun document.</div>'}</div></section>
      <section class="card"><div class="hd"><h2>Opérations <span class="faint">${lines.length}</span></h2><div class="row"><button class="chip" type="button" id="acc-only" aria-pressed="${accOnly}">À vérifier</button><button class="btn sm" type="button" id="acc-add">Ajouter une opération</button>${isAdmin() ? '<button class="btn sm" type="button" id="acc-csv">Exporter (CSV)</button>' : ''}</div></div>
        <div class="tablewrap"><table class="t" style="margin-top:8px"><thead><tr><th>Date</th><th>Libellé</th><th>Catégorie</th><th class="num">Montant</th><th></th></tr></thead><tbody>${lines.map(l => `<tr ${l.excluded ? 'style="opacity:.55"' : ''}><td style="white-space:nowrap">${esc(fmtDate(l.line_date))}</td><td data-no-i18n>${esc(l.description)}</td><td>${pick(ACC_CAT, l.category, `data-acc-cat="${esc(l.id)}" aria-label="Catégorie"`)} ${l.flag === 'unsure' ? '<span class="badge amber">à vérifier</span>' : l.flag === 'duplicate' ? '<span class="badge">déjà compté</span>' : ''}</td><td class="num">${esc(sum(l.amount, l.currency))}</td><td class="num"><button class="btn sm ghost" type="button" data-acc-edit="${esc(l.id)}">Corriger</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Aucune opération.</td></tr>'}</tbody></table></div></section>`;

    const run = async (body, ok) => {
      try { const next = await post('accounting', {user_id: id, ...body}); S.acc = null; if (ok) toast(ok); if (box.isConnected) accSheet(box, id, next); }
      catch (e) { toast('Modification impossible', true); throw e; }
    };
    const save = async v => { await accPost({user_id: id, ...v}); const next = await getJSON('/api/admin?r=accounting&user=' + enc(id)); if (box.isConnected) accSheet(box, id, next); };
    bindAsk(box);
    $$('[data-acc-month]', box).forEach(b => b.onclick = () => { accMonth[id] = b.dataset.accMonth === month ? '' : b.dataset.accMonth; accSheet(box, id, d); });
    $('#acc-all')?.addEventListener('click', () => { accMonth[id] = ''; accSheet(box, id, d); });
    $$('[data-acc-close]', box).forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { const next = await post('accounting_close', {user_id: id, month, closed: b.dataset.accClose === '1'}); toast(b.dataset.accClose === '1' ? 'Mois clôturé' : 'Mois rouvert'); S.acc = null; if (box.isConnected) accSheet(box, id, next); }
      catch { b.disabled = false; toast('Modification impossible', true); }
    });
    $('#acc-csv')?.addEventListener('click', () => {
      const rate = l => l.currency === 'USD' ? 1 : Number(d.rates?.[A.monthOf(l.line_date)]?.[l.currency]) || A.PEGGED[l.currency];
      csvFile('comptabilite-' + (c?.company || c?.name || 'client').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (month ? month.slice(0, 7) : y), [['Date', l => l.line_date], ['Libellé', l => l.description], ['Catégorie', l => T(ACC_CAT[l.category] || '')], ['Montant', l => l.amount], ['Devise', l => l.currency], ['Montant (USD)', l => rate(l) ? A.round(l.amount * rate(l)) : ''], ['Compté', l => T(l.excluded ? 'Non' : 'Oui')]], lines);
    });
    $('#acc-year').onchange = e => { accYear[id] = +e.target.value; accSheet(box, id, d); };
    $('#acc-only').onclick = () => { accOnly = !accOnly; accSheet(box, id, d); };
    $('#acc-tax').onchange = e => save({tax_status: e.target.value}).catch(() => {});
    $('#acc-filing').onchange = e => save({filing_status: e.target.value, filing_year: y}).catch(() => {});
    $('#acc-access')?.addEventListener('click', () => save({enabled: !d.enabled}).catch(() => {}));
    $$('[data-acc-cat]', box).forEach(s => s.onchange = () => run({do: 'line', id: s.dataset.accCat, category: s.value}, 'Catégorie enregistrée').catch(() => {}));
    $$('[data-acc-read]', box).forEach(b => b.onclick = () => { b.disabled = true; run({do: 'read', id: b.dataset.accRead}).catch(() => { b.disabled = false; }); });
    $$('[data-acc-del]', box).forEach(b => b.onclick = async () => { if (await confirmBox('Retirer ce document ?', 'Le document et ses opérations disparaissent aussi de l\'espace du client.', 'Retirer', true)) run({do: 'remove', id: b.dataset.accDel}, 'Document retiré').catch(() => {}); });
    $$('[data-acc-open]', box).forEach(b => b.onclick = async () => {
      const w = window.open('', '_blank');
      try { const {url} = await getJSON('/api/admin?r=accounting&file=' + enc(b.dataset.accOpen)); if (w) { w.opener = null; w.location = url; } else location.href = url; }
      catch { w?.close(); toast('Impossible d\'ouvrir ce document.', true); }
    });
    const fields = l => `<label class="field">Date<input class="input" type="date" name="day" required value="${esc(l?.line_date || '')}"></label>${l ? '' : '<label class="field">Libellé<input class="input" name="label" required maxlength="200"></label>'}<label class="field">Montant (négatif pour une dépense)<input class="input" type="number" step="0.01" name="amount" required value="${l ? l.amount : ''}"></label>`;
    $('#acc-add').onclick = () => dialog({title: 'Ajouter une opération', ok: 'Ajouter', body: fields() + `<label class="field">Devise<input class="input" name="cur" required pattern="[A-Za-z]{3}" value="USD"></label><label class="field">Catégorie${pick(ACC_CAT, 'misc', 'name="cat"')}</label>`,
      onOk: f => run({do: 'add', line_date: f.day.value, description: f.label.value, amount: +f.amount.value, currency: f.cur.value, category: f.cat.value}, 'Opération ajoutée')});
    $$('[data-acc-edit]', box).forEach(b => b.onclick = () => {
      const l = d.lines.find(x => x.id === b.dataset.accEdit);
      const box2 = dialog({title: 'Corriger l\'opération', body: `<p style="margin:0" data-no-i18n>${esc(l.description)}</p>${fields(l)}<label class="row small"><input type="checkbox" name="off" ${l.excluded ? 'checked' : ''}> Ne pas compter cette opération</label>${l.file_id ? '' : '<button class="btn sm" type="button" data-gone>Supprimer cette opération</button>'}`,
        onOk: f => run({do: 'line', id: l.id, line_date: f.day.value, amount: +f.amount.value, ...f.off.checked !== l.excluded && {excluded: f.off.checked}}, 'Opération corrigée')});
      const gone = $('[data-gone]', box2.el); if (gone) gone.onclick = () => run({do: 'removeLine', id: l.id}, 'Opération supprimée').then(box2.close, () => {});
    });
  }

  // ---------- Affiliates ----------
  const RATES = {'formation-1': 'Création HK', 'formation-complete': 'Création HK, compta et audit', 'formation-growth': 'Création HK, compta et audit, forte activité', renewal: 'Renouvellement', 'formation-2': 'Création HK 2 ans (ancienne offre)', accounting: 'Comptabilité mensuelle'};
  const rateText = (k, v) => k === 'accounting' ? num(v) + ' %' : money(v);
  // Amounts for everybody (id ''), for one affiliate, or for one to find by email or code (id 'new').
  function ratesForm(id) {
    const all = S.raw.affiliateRates, aff = S.raw.affiliates.find(a => a.id === id), mine = aff && all.affiliates[aff.id] || {};
    const profiles = new Map(S.raw.profiles.map(p => [p.id, p])), p = profiles.get(aff?.user_id);
    const choices = id === 'new' ? S.raw.affiliates.filter(a => !('joined_at' in a) || a.joined_at) : [];
    dialog({title: id ? 'Montants de cet affilié' : 'Montants de tous les affiliés',
      body: `${aff ? `<p style="margin:0"><b data-no-i18n>${esc(p?.full_name || p?.email || aff.referral_code)}</b> <code>${esc(aff.referral_code)}</code></p>` : ''}
        ${id === 'new' ? `<label class="field">Affilié (e-mail ou code)<input class="input" name="who" required list="aff-list" autocomplete="off"></label><datalist id="aff-list">${choices.map(a => `<option value="${esc(profiles.get(a.user_id)?.email || a.referral_code)}">${esc(a.referral_code)}</option>`).join('')}</datalist>` : ''}
        <p class="small muted" style="margin:0">${id ? 'Laisse une case vide pour garder le montant standard, affiché en gris.' : 'Les affiliés qui ont des montants personnalisés gardent les leurs.'}</p>
        <div class="grid g2 rates" style="gap:10px;align-items:end">${Object.entries(RATES).map(([k, l]) => `<label class="field"><span><span>${l}</span> <span>${k === 'accounting' ? '(% de chaque paiement)' : '(USD)'}</span></span><input class="input" name="${k}" type="number" inputmode="decimal" min="0" max="${all.max[k]}" step="0.01" ${id ? `placeholder="${all.standard[k]}" value="${mine[k] ?? ''}"` : `required value="${all.standard[k]}"`}></label>`).join('')}</div>
        <p class="small muted" style="margin:0">0 : aucune commission. Le nouveau montant vaut pour les prochains paiements.</p>`,
      onOk: f => {
        let target = aff;
        if (id === 'new') {
          const q = f.who.value.trim().toLowerCase();
          target = choices.find(a => a.referral_code.toLowerCase() === q || M.norm(profiles.get(a.user_id)?.email) === q);
          if (!target) { toast('Aucun affilié avec cet e-mail ou ce code', true); throw new Error('affiliate'); }
        }
        return act('affiliate_rates', {affiliate_id: target?.id || null, rates: Object.fromEntries(Object.keys(RATES).map(k => [k, f[k].value]))}, 'Montants enregistrés');
      }});
  }
  function refAmountForm(id) {
    const r = S.raw.referrals.find(x => x.id === id); if (!r) return;
    dialog({title: 'Modifier cette commission',
      body: `<p style="margin:0"><b data-no-i18n>${esc(r.referred_email || '—')}</b>${r.amount_paid ? ` · <span>Commande ${money(r.amount_paid / 100)}</span>` : ''}</p>
        <label class="field">Commission (USD)<input class="input" name="amount" type="number" inputmode="decimal" min="0.01" ${r.amount_paid ? `max="${r.amount_paid / 100}"` : ''} step="0.01" required value="${r.commission ?? ''}"></label>
        <p class="small muted" style="margin:0">Seule cette commission change. Il reste ensuite à la valider.</p>`,
      onOk: f => act('referral_amount', {id, amount: f.amount.value}, 'Commission modifiée')});
  }
  function viewAffiliates() {
    const raw = S.raw, profiles = new Map(raw.profiles.map(p => [p.id, p]));
    const joined = M.activeAffiliates(raw);
    const info = new Map(raw.payoutInfo.map(p => [p.user_id, p]));
    const affById = new Map(raw.affiliates.map(a => [a.id, a]));
    const who = a => { const p = profiles.get(a?.user_id); return p?.full_name || p?.email || '—'; };
    const tab = S.affTab;
    after.push(() => $$('[data-afftab]').forEach(b => b.addEventListener('click', () => { S.affTab = b.dataset.afftab; render(); })));
    const tot = k => joined.reduce((s, a) => s + (Number(a[k]) || 0), 0);
    let body = '';
    if (tab === 'payouts') {
      const reqs = raw.payoutRequests.slice().sort((a, b) => (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0) || M.time(b.created_at) - M.time(a.created_at));
      body = `<table class="t"><thead><tr><th>Affilié</th><th>Demandé le</th><th class="num">Montant</th><th>Stripe</th><th>Statut</th><th></th></tr></thead><tbody>${reqs.map(r => { const a = affById.get(r.affiliate_id), i = info.get(r.user_id); return `<tr><td><b>${esc(who(a) || profiles.get(r.user_id)?.email)}</b><div class="small muted">${esc(a?.referral_code || '')}</div></td><td>${esc(fmtDate(M.time(r.created_at)))}</td><td class="num"><b>${money(r.amount)}</b></td><td>${i?.stripe_onboarded ? '<span class="badge green">Connecté</span>' : i?.stripe_account_id ? '<span class="badge amber">Incomplet</span>' : '<span class="badge red">Non connecté</span>'}</td><td>${r.status === 'paid' ? '<span class="badge green">Payé ' + esc(fmtDate(M.time(r.processed_at))) + '</span>' : r.status === 'rejected' ? '<span class="badge">Refusé</span>' : '<span class="badge amber">En attente</span>'}</td><td class="num">${r.status === 'pending' ? (isAdmin() ? `<button class="btn sm red" data-pay="${r.id}">Payer via Stripe</button> <button class="btn sm ghost" data-reject-payout="${r.id}">Refuser</button>` : '<span class="small faint">Réservé à l\'admin</span>') : r.stripe_transfer_id ? `<span class="small faint">${esc(r.stripe_transfer_id)}</span>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Aucune demande de paiement.</td></tr>'}</tbody></table>`;
    } else if (tab === 'commissions') {
      const refs = raw.referrals.slice().sort((a, b) => M.time(b.created_at) - M.time(a.created_at));
      body = `<table class="t"><thead><tr><th>Client parrainé</th><th>Affilié</th><th>Date</th><th class="num">Commission</th><th>Statut</th><th></th></tr></thead><tbody>${refs.map(r => { const [l, cls] = REFERRAL_STATUS[r.status] || [r.status, '']; return `<tr><td><b>${esc(r.referred_email || '—')}</b>${(s => s ? `<div class="small muted"><span>${esc(s)}</span>${r.amount_paid ? ' · ' + money(r.amount_paid / 100) : ''}</div>` : r.amount_paid ? `<div class="small muted">Commande ${money(r.amount_paid / 100)}</div>` : '')(M.referralService(r, S.payments || raw.payments))}</td><td>${esc(who(affById.get(r.affiliate_id)))}</td><td>${esc(fmtDate(M.time(r.created_at)))}</td><td class="num">${money(r.commission)}</td><td><span class="badge ${cls}">${esc(l)}</span></td><td class="num">${r.status === 'pending' && isAdmin() ? `<button class="btn sm ghost" data-ref-amount="${r.id}">Modifier</button> ` : ''}${['pending', 'registered'].includes(r.status) && isAdmin() ? `<button class="btn sm" data-ref="${r.id}" data-status="approved">Valider</button> <button class="btn sm ghost" data-ref="${r.id}" data-status="rejected">Refuser</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Aucun parrainage.</td></tr>'}</tbody></table>`;
    } else if (tab === 'rates') {
      const all = raw.affiliateRates, own = a => all.affiliates[a.id];
      const cells = (r, mine) => Object.keys(RATES).map(k => `<td class="num">${mine && k in mine ? `<b>${rateText(k, mine[k])}</b>` : `<span class="${mine ? 'muted' : ''}">${rateText(k, r[k])}</span>`}</td>`).join('');
      const edit = id => `<td class="num">${isAdmin() ? `<button class="btn sm" type="button" data-rates="${id}">Modifier</button>` : ''}</td>`;
      const rows = all ? raw.affiliates.filter(a => own(a) || joined.includes(a)).sort((a, b) => !!own(b) - !!own(a) || who(a).localeCompare(who(b))) : [];
      body = all ? `<table class="t rates"><thead><tr><th>Affilié</th><th></th>${Object.values(RATES).map(l => `<th class="num">${l}</th>`).join('')}</tr></thead><tbody>
        <tr><td><b>Tous les affiliés</b><div class="small muted">Montant standard</div></td>${edit('')}${cells(all.standard)}</tr>
        ${rows.map(a => `<tr><td><b data-no-i18n>${esc(who(a))}</b><div class="small muted">${own(a) ? '<span class="badge blue">Montants personnalisés</span>' : 'Comme tous les affiliés'}</div></td>${edit(a.id)}${cells(all.standard, own(a) || {})}</tr>`).join('')}</tbody></table>` : '<div class="empty">Impossible de lire les montants. Recharge la page.</div>';
    } else {
      body = `<table class="t"><thead><tr><th>Affilié</th><th>Code</th><th class="num">Clics</th><th class="num">Parrainages</th><th class="num">Gagné</th><th class="num">À payer</th><th class="num">Payé</th><th>Stripe</th></tr></thead><tbody>${joined.sort((a, b) => (b.total_earned || 0) - (a.total_earned || 0) || (b.clicks || 0) - (a.clicks || 0)).map(a => { const i = info.get(a.user_id), p = profiles.get(a.user_id); return `<tr ${p ? `class="click" data-go="#/client/${enc(M.norm(p.email))}"` : ''}><td><b>${esc(who(a))}</b><div class="small muted">${esc(p?.email || '')} · depuis ${esc(fmtDate(M.time(a.joined_at || a.created_at)))}</div></td><td><code>${esc(a.referral_code)}</code></td><td class="num">${num(a.clicks || 0)}</td><td class="num">${raw.referrals.filter(r => r.affiliate_id === a.id).length}</td><td class="num">${money(a.total_earned)}</td><td class="num"><b>${money(a.pending_payout)}</b></td><td class="num">${money(a.paid_out)}</td><td>${i?.stripe_onboarded ? '<span class="badge green">OK</span>' : i?.stripe_account_id ? '<span class="badge amber">Incomplet</span>' : '<span class="badge">—</span>'}</td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">Aucun affilié actif pour le moment.</td></tr>'}</tbody></table>`;
    }
    return `<div class="ph"><div><h1>Affiliés</h1><p>Seules les personnes dont le lien a servi apparaissent ici : un clic, un parrainage ou un compte Stripe connecté.</p></div></div>
      <div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))"><div class="kpi"><span class="l">Affiliés actifs</span><div class="v">${joined.length}</div></div><div class="kpi"><span class="l">Commissions gagnées</span><div class="v">${money(tot('total_earned'))}</div></div><div class="kpi"><span class="l">À payer</span><div class="v">${money(tot('pending_payout'))}</div></div><div class="kpi"><span class="l">Déjà payé</span><div class="v">${money(tot('paid_out'))}</div></div></div>
      <div class="seg" role="group" style="margin-bottom:12px">${[['payouts', 'Demandes de paiement'], ['commissions', 'Commissions'], ['rates', 'Montants'], ['list', 'Affiliés']].map(([k, l]) => `<button type="button" data-afftab="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>
      <section class="card tablewrap">${body}</section>
      ${tab === 'rates' && raw.affiliateRates ? `<div class="row" style="justify-content:space-between;margin-top:12px"><p class="small muted" style="margin:0;flex:1 1 320px">Un changement vaut pour les prochains paiements. Les commissions déjà enregistrées gardent leur montant : celles qui attendent ta validation se modifient une par une dans l'onglet « Commissions ».</p>${isAdmin() ? '<button class="btn" type="button" data-rates="new">Montants d\'un autre affilié</button>' : ''}</div>` : ''}
      <p class="small muted">Fonctionnement : le lien <code>luminoscorp.com/?ref=CODE</code> est retenu 30 jours. Quand la personne paie, une commission « à valider » apparaît ici. Une fois validée, elle s'ajoute au solde de l'affilié, qui demande son paiement depuis son espace. Le virement part via Stripe Connect quand tu cliques sur « Payer via Stripe ».</p>`;
  }

  // ---------- Activity ----------
  function viewActivity() {
    const list = S.raw.notifications;
    after.push(() => $('#read-all')?.addEventListener('click', () => act('notifications_read', {}, 'Tout est marqué comme lu')));
    return `<div class="ph"><div><h1>Activité</h1><p>Inscriptions, documents envoyés, dossiers soumis, parrainages et demandes de paiement.</p></div>${list.some(n => !n.read) ? '<button class="btn" id="read-all" type="button">Tout marquer comme lu</button>' : ''}</div>
      <section class="card"><ul class="tl" style="padding:4px 16px">${list.map(n => { const c = n.user_id && S.clients.find(x => x.profile?.id === n.user_id); return `<li><div class="ic">${n.read ? '•' : '🔴'}</div><div><div><b>${esc(n.title || n.type || '')}</b> ${esc(n.message || '')}</div><div class="when">${esc(fmtDT(M.time(n.created_at)))}${c ? ` · <a href="#/client/${enc(c.key)}">Ouvrir la fiche</a>` : ''}</div></div></li>`; }).join('') || '<li><div></div><div class="muted">Aucune activité.</div></li>'}</ul></section>`;
  }

  // ---------- Pages of the nine tabs (January 2027) ----------
  const DEFAULT = '—';
  const badge = (cls, label) => `<span class="badge ${cls}">${esc(label)}</span>`;
  const pageHead = (title, text, right = '') => `<div class="ph"><div><h1>${esc(title)}</h1><p>${esc(text)}</p></div>${right}</div>`;
  const facts = list => `<div class="facts">${list.map(([label, value, note]) => `<div class="card"><span>${esc(label)}</span><b>${esc(value)}</b>${note ? `<small>${esc(note)}</small>` : ''}</div>`).join('')}</div>`;
  // cols: "#" = number, "|" = bar. rows: [cells (already escaped), address to open]
  const colClass = c => c[0] === '#' ? ' class="num"' : c[0] === '|' ? ' class="bar"' : '';
  const gridTable = (cols, rows, empty) => `<section class="card tablewrap wide-t${/^(Date|Numéro)$/.test(cols[0]) ? ' dated' : ''}">${rows.length ? `<table class="t"><thead><tr>${cols.map(c => `<th${colClass(c)}>${esc(c.replace(/^[#|]/, ''))}</th>`).join('')}</tr></thead><tbody>${rows.map(([cells, go]) => `<tr${go ? ` class="click" data-go="${go}"` : ''}>${cells.map((c, i) => `<td${colClass(cols[i])}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : `<div class="empty">${esc(empty)}</div>`}</section>`;
  const outLink = (url, label) => `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  const allPayments = () => (S.payments || S.raw.payments || []).slice().sort((a, b) => M.time(b.recorded_at) - M.time(a.recorded_at));
  const payer = p => { const c = S.byKey.get(M.norm(p.email)); return `${flag(p.country || c?.country)}<b data-no-i18n>${esc(c?.name || p.email)}</b>${c?.name ? `<div class="small muted" data-no-i18n>${esc(p.email)}</div>` : ''}`; };
  const paidCell = p => { const t = M.time(p.recorded_at); return `${esc(fmtDate(t))}<div class="small muted">${esc(paidTime(t))}</div>`; };
  const payerLink = p => '#/client/' + enc(M.norm(p.email));
  const amountOf = p => p.amount_paid ? money(p.amount_paid / 100) : DEFAULT;

  // ----- Sales
  function viewPayments() {
    const list = allPayments(), months = [...new Set(list.map(p => M.isoDay(M.time(p.recorded_at)).slice(0, 7)))];
    if (S.payMonth && !months.includes(S.payMonth)) S.payMonth = '';
    const shown = S.payMonth ? list.filter(p => M.isoDay(M.time(p.recorded_at)).startsWith(S.payMonth)) : list, sum = a => a.reduce((n, p) => n + (Number(p.amount_paid) || 0) / 100, 0), paid = shown.filter(p => p.amount_paid);
    const recent = list.filter(p => M.time(p.recorded_at) >= Date.now() - 30 * DAY);
    after.push(() => $('#pay-month').addEventListener('change', e => { S.payMonth = e.target.value; render(); }));
    return pageHead('Paiements', 'Du dernier client qui a payé au plus ancien.', `<select class="input auto" id="pay-month" aria-label="Mois"><option value="">Tous les mois</option>${months.map(k => `<option value="${k}" ${k === S.payMonth ? 'selected' : ''}>${esc(monthLabel(k))}</option>`).join('')}</select>`)
      + facts([['30 derniers jours', money(sum(recent)), `${recent.length} paiements`], [S.payMonth ? 'Mois choisi' : 'Depuis le début', money(sum(shown)), `${shown.length} paiements`], ['Panier moyen', paid.length ? money(Math.round(sum(paid) / paid.length)) : DEFAULT]])
      + gridTable(['Date', 'Client', '#Montant', 'Achat'], shown.map(p => [[paidCell(p), payer(p), `<b>${amountOf(p)}</b>`, `<span>${esc(p.plan ? M.planLabel(p.plan) : 'Commande')}</span>${p.refunded ? ' ' + badge('amber', 'Remboursé') : ''}`], payerLink(p)]), 'Aucun paiement.');
  }
  const viewServices = () => pageHead('Par service', 'Ventes et demandes des 30 derniers jours. Clique sur un service pour voir les personnes.') + `<div class="svcs">${serviceTiles()}</div>`;
  function viewSteps() {
    const st = stats(); after.push(bindPeriod);
    return `<div class="ph"><div><h1>Parcours d'achat</h1><p>À quel écran les visiteurs s'arrêtent avant de payer.</p></div>${periodPicker()}</div>${stepsCard(st)}`;
  }

  // ----- AI agents: what already works by itself, with its real state
  function viewAgents() {
    const now = Date.now(), month = now - 30 * DAY, recent = agentLog().filter(x => x.at >= month), count = k => recent.filter(x => x.agent === k).length;
    const fu = S.raw.followupSettings, rn = S.raw.renewalSettings, ce = S.raw.clientEmailSettings, sent = n => `${n} ces 30 derniers jours`, set = (href, label) => isAdmin() || href !== '#/equipe' ? `<a class="btn sm" href="${href}">${esc(label)}</a>` : '';
    const list = [
      ['Relances des prospects', 'Écrit un e-mail 1, 3 et 7 jours après une demande. S\'arrête dès que la personne paie.', fu?.since ? 'on' : 'off', sent(count('Relances des prospects')), set('#/equipe', 'Régler')],
      ['Renouvellements', 'Prévient le client par e-mail 3 mois puis 1 mois avant la date.', rn?.since ? 'on' : 'off', sent(count('Renouvellements')), set('#/renouvellements', 'Régler')],
      ['Suivi des clients', 'Écrit au client à chaque étape : paiement reçu, documents validés, société créée.', ce?.since ? 'on' : 'off', ce?.since ? sent(count('Suivi des clients')) : 'Éteint : l\'admin peut l\'allumer.', set('#/equipe', 'Régler')],
      ['Dossiers', 'Dès que les 3 documents sont validés, fait avancer le dossier et crée la tâche du dépôt.', 'on', sent(count('Dossiers')), set('#/dossiers', 'Voir')],
      ['Comptabilité', 'Lit les relevés et les factures déposés par les clients, et signale ce qui manque.', 'on', 'À chaque document déposé', set('#/comptabilite', 'Voir')],
      ['Moteurs de recherche', 'Annonce les pages nouvelles ou modifiées à Bing, que ChatGPT et Copilot utilisent.', 'on', 'À chaque mise en ligne du site', ''],
      ['Réponses WhatsApp', 'Répondrait aux premières questions et passerait la main quand la personne veut payer.', 'new', 'Il faut d\'abord relier WhatsApp Business.', ''],
      ['Articles de blog', 'Préparerait un article par semaine, relu par l\'équipe avant la mise en ligne.', 'new', 'Pas encore créé.', '']
    ];
    const state = {on: ['green', 'Actif'], off: ['amber', 'Éteint'], new: ['', 'À créer']};
    return pageHead('Agents IA', 'Le travail que le site fait tout seul, à ta place.', '<a class="btn" href="#/agents-journal">Ce qu\'ils ont fait</a>')
      + `<div class="agents">${list.map(([t, text, k, note, btn]) => `<section class="card"><div class="a-h"><h2>${esc(t)}</h2>${badge(...state[k])}</div><p>${esc(text)}</p><div class="a-f"><small>${esc(note)}</small>${btn}</div></section>`).join('')}</div>`;
  }
  const FU_STEP = {d1: 'Relance J+1', d3: 'Relance J+3', d7: 'Relance J+7', old: 'Ancien prospect relancé'};
  // Everything the automatic jobs did, from their own records.
  function agentLog() {
    const out = [], add = (at, agent, text, email) => { at = M.time(at); if (at) out.push({at, agent, text, email}); };
    for (const f of S.raw.followups) {
      for (const [k, at] of Object.entries(f.email_sent || {})) add(at, 'Relances des prospects', FU_STEP[k] || 'Relance', f.email);
      add(f.review_email_at, 'Relances des prospects', 'Demande d\'avis', f.email);
    }
    for (const r of S.raw.renewals) for (const [k, at] of Object.entries(r.emails || {})) add(at, 'Renouvellements', k === 'm3' ? 'Renouvellement dans 3 mois' : 'Renouvellement dans 1 mois', r.email);
    for (const e of S.raw.clientEmails) add(e.sent_at, 'Suivi des clients', ({stage: 'Étape du dossier', reject: 'Document à renvoyer', official: 'Document officiel prêt', paid: 'Espace client à ouvrir', accounting: 'Relevé bancaire demandé'})[e.kind] || 'E-mail au client', e.email);
    for (const n of S.raw.notes) if (n.author === 'Site' && /^Étape : /.test(n.body || '')) add(n.created_at, 'Dossiers', 'Dossier avancé à l\'étape suivante', n.email);
    return out.sort((a, b) => b.at - a.at);
  }
  function viewAgentLog() {
    const list = agentLog();
    return pageHead('Ce qu\'ils ont fait', 'Chaque action automatique, la plus récente en haut.')
      + gridTable(['Date', 'Agent', 'Action', 'Pour'], list.slice(0, 200).map(x => [[esc(fmtDT(x.at)), `<b>${esc(x.agent)}</b>`, esc(x.text), `<span data-no-i18n>${esc(S.byKey.get(M.norm(x.email))?.name || x.email)}</span>`], '#/client/' + enc(M.norm(x.email))]), 'Aucune action pour le moment.');
  }

  // ----- Blog
  const pagePath = v => '/' + String(v || '').replace(/^https?:\/\/[^/]+/, '').split(/[?#\s]/)[0].replace(/^\/+|\/+$/g, '').replace(/\.html$/, '');
  // The list comes from the site itself (sitemap and blog pages), so a new article shows up by itself.
  async function loadArticles() {
    if (S.articles) return S.articles;
    const read = async url => { try { const r = await fetch(url); return r.ok ? await r.text() : ''; } catch { return ''; } };
    const [map, ...blogs] = await Promise.all(['/sitemap.xml', '/blog', '/fr/blog', '/es/blog', '/zh/blog'].map(read)), known = new Map();
    for (const html of blogs) for (const a of new DOMParser().parseFromString(html, 'text/html').querySelectorAll('a[href*="/articles/"],a[href*="/guides/"]')) {
      const title = (a.querySelector('h2,h3,small + span') || a).textContent.replace(/\s+/g, ' ').trim(), path = pagePath(a.getAttribute('href'));
      if (title && !known.has(path)) known.set(path, {title, lang: a.hreflang});
    }
    const paths = [...new Set([...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => pagePath(m[1])).filter(p => /\/(articles|guides)\/./.test(p)))];
    if (!paths.length) throw Error('articles');
    return S.articles = paths.map(path => {
      const slug = path.split('/').pop().replace(/-/g, ' '), k = known.get(path);
      const lang = path.match(/^\/(fr|es|zh)\//)?.[1] || k?.lang?.slice(0, 2) || (/\b(societe|compte|pour|les|des|une|avec|sans|entreprise|facture|frais|virement|paiement|ou)\b/.test(slug) ? 'fr' : 'en');
      return {path, lang, title: k?.title || slug[0].toUpperCase() + slug.slice(1)};
    });
  }
  const loadMarketing = async () => S.marketing ||= await getJSON('/api/admin?r=marketing');
  // Page drawn once its figures have arrived.
  const later = (id, load, draw) => { after.push(async () => { let html; try { html = draw(await load()); } catch (e) { html = `<div class="card empty">${esc('Chiffres indisponibles pour le moment.')}</div>`; } const box = $('#' + id); if (box) { box.innerHTML = html; box.dispatchEvent(new Event('drawn')); } }); return `<div id="${id}" class="later"><div class="card empty">Chargement…</div></div>`; };
  const LANG_NAME = {fr: 'FR', en: 'EN', es: 'ES', zh: '中文'};
  function viewBlog() {
    const draw = () => {
      const v = S.marketing?.visits, from = Date.now() - 30 * DAY, asked = {}, q = S.blog.q.toLowerCase();
      for (const e of S.raw.enquiries) if (M.time(e.created_at) >= from) { const p = pagePath(e.page); asked[p] = (asked[p] || 0) + 1; }
      const all = S.articles.map(a => ({...a, visits: v?.pages[a.path] || 0, asks: asked[a.path] || 0})).sort((a, b) => b.visits - a.visits || b.asks - a.asks || a.title.localeCompare(b.title));
      const list = all.filter(a => (!S.blog.lang || a.lang === S.blog.lang) && (!q || (a.title + ' ' + a.path).toLowerCase().includes(q))), shown = list.slice(0, S.blog.max);
      return facts([['Articles et guides en ligne', num(all.length)], ['Visites arrivées par le blog', v ? num(all.reduce((n, a) => n + a.visits, 0)) : DEFAULT, '30 derniers jours'], ['Demandes venues du blog', num(all.reduce((n, a) => n + a.asks, 0)), '30 derniers jours']])
        + gridTable(['Article', 'Langue', '#Visites', '#Demandes', ''], shown.map(a => [[`<b data-no-i18n>${esc(a.title)}</b>`, LANG_NAME[a.lang] || a.lang, v ? num(a.visits) : DEFAULT, num(a.asks), `<a class="btn sm" href="${esc(a.path)}" target="_blank" rel="noopener">Ouvrir ↗</a>`]]), 'Aucun article trouvé.')
        + (list.length > shown.length ? `<button class="btn" type="button" id="blog-more">Voir la suite (${list.length - shown.length})</button>` : '');
    };
    const html = pageHead('Blog', 'Tous les articles et guides du site, les plus visités en haut.', `<div class="row"><input class="input" id="blog-q" type="search" placeholder="Chercher un article…" aria-label="Chercher un article…" value="${esc(S.blog.q)}"><select class="input auto" id="blog-lang" aria-label="Langue"><option value="">Toutes les langues</option>${Object.entries(LANG_NAME).map(([k, l]) => `<option value="${k}" ${S.blog.lang === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`)
      + later('blog-list', () => Promise.all([loadArticles(), loadMarketing().catch(() => null)]), draw);
    after.push(() => {
      const box = $('#blog-list'), again = () => { if (S.articles) { box.innerHTML = draw(); more(); } }, more = () => $('#blog-more')?.addEventListener('click', () => { S.blog.max += 100; again(); });
      box.addEventListener('drawn', more);
      $('#blog-q').addEventListener('input', e => { S.blog.q = e.target.value; again(); });
      $('#blog-lang').addEventListener('change', e => { S.blog.lang = e.target.value; again(); });
    });
    return html;
  }
  const ARTICLE = 'Article : '; // an article to write is a task whose title starts like this, so it also shows in "À faire"
  function viewBlogPlan() {
    const list = S.raw.tasks.filter(t => (t.title || '').startsWith(ARTICLE)), open = list.filter(t => !t.done_at).sort((a, b) => (M.time(a.due_date) || Infinity) - (M.time(b.due_date) || Infinity)), done = list.filter(t => t.done_at).slice(0, 20);
    const row = t => [[t.due_date ? esc(fmtDate(M.time(t.due_date))) : 'Sans date', `<b data-no-i18n>${esc(t.title.slice(ARTICLE.length))}</b>`, `<span data-no-i18n>${esc(t.assigned_to || DEFAULT)}</span>`, t.done_at ? badge('green', 'Écrit') : M.time(t.due_date) && M.time(t.due_date) < Date.now() - DAY ? badge('amber', 'En retard') : badge('', 'À écrire'), t.done_at ? '' : `<button class="btn sm" type="button" data-task-done="${t.id}">Fait ✓</button>`]];
    after.push(() => $('#add-article').addEventListener('click', () => dialog({title: 'Nouvel article à écrire', body: '<label class="field">Sujet<input class="input" name="subject" required maxlength="250"></label><div class="grid g2"><label class="field">Date prévue<input class="input" name="due" type="date"></label><label class="field">Pour<input class="input" name="who" maxlength="80"></label></div>',
      onOk: f => act('add_task', {title: ARTICLE + f.subject.value.trim(), due_date: f.due.value || null, assigned_to: f.who.value.trim()}, 'Article ajouté')})));
    return pageHead('Calendrier', 'Les prochains articles à écrire. Ils apparaissent aussi dans « À faire ».', '<button class="btn primary" type="button" id="add-article">+ Ajouter un article</button>') + gridTable(['Date', 'Article', 'Pour', 'État', ''], [...open, ...done].map(row), 'Aucun article prévu. Ajoute le premier.');
  }

  // ----- Marketing
  const CHANNELS = [['seo', 'SEO (Google)', ['google', 'bing']], ['google-ads', 'Annonces Google', ['google_ads']], ['meta-ads', 'Facebook et Instagram Ads', ['meta_ads']], ['geo', 'GEO (ChatGPT, Gemini)', []], ['social', 'Réseaux sociaux (gratuit)', ['instagram', 'facebook', 'youtube', 'tiktok', 'linkedin']], ['emails', 'E-mail marketing', ['email']], ['whatsapp', 'Messages WhatsApp', []], ['gbp', 'Google Business Profile', []], ['partner', 'Affiliés', ['partner']], ['direct', 'Direct ou inconnu', ['unknown']]];
  const OWN = new Set(['seo', 'google-ads', 'meta-ads', 'geo', 'emails', 'whatsapp', 'gbp']);
  const loadChannels = async () => { const [m, a] = await Promise.all([loadMarketing(), S.acquisition || getJSON('/api/admin-payments?acquisition=1').catch(() => null)]); if (a) S.acquisition = a; return m; };
  const soldBy = keys => S.acquisition && keys.length ? keys.reduce((n, k) => n + (S.acquisition.bySource[k]?.paid || 0), 0) : null;
  const shownNum = n => n === null || n === undefined ? DEFAULT : num(n);
  function viewMarketing() {
    return pageHead('Marketing', 'D\'où viennent les visiteurs et les ventes, canal par canal.') + later('mk', loadChannels, m => {
      const rows = CHANNELS.map(([k, label, keys]) => ({k, label, visits: m.visits ? m.visits.channels[k] || 0 : null, sold: soldBy(keys)})).sort((a, b) => (b.visits || 0) - (a.visits || 0)), max = Math.max(1, ...rows.map(r => r.visits || 0));
      return facts([['Visites', shownNum(m.visits?.total), '30 derniers jours'], ['Ventes dont on connaît l\'origine', S.acquisition ? num(rows.reduce((n, r) => n + (r.k === 'direct' ? 0 : r.sold || 0), 0)) : DEFAULT, '28 derniers jours'], ['Adresses dans la liste', shownNum(m.list?.active)]])
        + gridTable(['Canal', '|', '#Visites', '#Ventes'], rows.map(r => [[`<b>${esc(r.label)}</b>`, `<div class="track"><div class="fill" style="width:${(r.visits || 0) / max * 100}%"></div></div>`, shownNum(r.visits), shownNum(r.sold)], OWN.has(r.k) ? '#/' + r.k : ''])) + sinceNote(m);
    });
  }
  const sinceNote = m => m.visits?.since && M.time(m.visits.since) > Date.now() - 30 * DAY ? `<p class="small muted">Visites comptées depuis le ${esc(fmtDate(M.time(m.visits.since)))}.</p>` : '';
  const landing = (m, k, empty) => { const rows = m.visits?.landing[k] || []; return `<h2 class="sec-t">Pages où ils arrivent</h2>` + gridTable(['Page', '#Visites'], rows.map(([p, n]) => [[`<a href="${esc(p)}" target="_blank" rel="noopener" data-no-i18n>${esc(p === '/' ? 'luminoscorp.com' : p)}</a>`, num(n)]]), empty); };
  // What the site cannot know: the spending lives in the advertiser's own account.
  const notLinked = text => `<div class="note"><b>Pas encore relié</b><span>${esc(text)}</span></div>`;
  const channelPage = (k, title, text, url, label, note, empty, extra = () => '') => () => {
    const keys = CHANNELS.find(c => c[0] === k)[2];
    return pageHead(title, text, outLink(url, label)) + (note ? notLinked(note) : '') + later('mk', loadChannels, m => facts([['Visites', shownNum(m.visits ? m.visits.channels[k] || 0 : null), '30 derniers jours'], ...(keys.length ? [['Ventes', shownNum(soldBy(keys)), '28 derniers jours']] : [])]) + extra(m) + landing(m, k, empty) + sinceNote(m));
  };
  const viewSEO = channelPage('seo', 'SEO (Google)', 'Les visiteurs qui viennent des résultats gratuits de Google et Bing.', 'https://search.google.com/search-console', 'Search Console', 'Les mots cherchés et la place du site sur Google se lisent dans Search Console.', 'Aucune visite pour le moment.');
  const viewGoogleAds = channelPage('google-ads', 'Annonces Google', 'Les visiteurs qui ont cliqué sur une annonce.', 'https://ads.google.com', 'Google Ads', 'Les dépenses et les clics se lisent dans Google Ads. Les visites venues des annonces sont comptées à part depuis le 1er janvier 2027.', 'Aucune visite venue d\'une annonce pour le moment.');
  const viewMetaAds = channelPage('meta-ads', 'Facebook et Instagram Ads', 'Les visiteurs qui ont cliqué sur une publicité.', 'https://adsmanager.facebook.com', 'Gestionnaire de publicités', 'Les dépenses se lisent dans le Gestionnaire de publicités. Une publicité est reconnue si son lien finit par ?utm_source=meta_ads.', 'Aucune visite venue d\'une publicité pour le moment.');
  const viewGBP = channelPage('gbp', 'Google Business Profile', 'La fiche Luminos sur Google et Google Maps.', 'https://business.google.com', 'Google Business Profile', 'Les vues de la fiche et les avis se lisent chez Google. Pour compter ses visites ici, mets ce lien dans la fiche : www.luminoscorp.com/?utm_source=gbp', 'Aucune visite venue de la fiche pour le moment.');
  const viewGEO = channelPage('geo', 'GEO (ChatGPT, Gemini)', 'Les visiteurs envoyés par une intelligence artificielle qui a cité Luminos.', 'https://chatgpt.com', 'ChatGPT', '', 'Aucune visite pour le moment.',
    m => gridTable(['Assistant', '#Visites'], Object.entries(m.visits?.assistants || {}).sort((a, b) => b[1] - a[1]).map(([name, n]) => [[`<b data-no-i18n>${esc(name)}</b>`, num(n)]]), 'Aucune visite pour le moment.'));
  function viewEmails() {
    const month = Date.now() - 30 * DAY, names = {d1: 'Un jour après la demande', d3: 'Trois jours après', d7: 'Sept jours après', old: 'Anciens prospects'}, on = S.raw.followupSettings?.since;
    const sent = k => S.raw.followups.map(f => M.time(f.email_sent?.[k])).filter(Boolean);
    const rows = Object.entries(names).map(([k, label]) => [[`<b>${esc(label)}</b>`, k === 'old' ? badge(S.raw.followupSettings?.old ? 'green' : '', S.raw.followupSettings?.old ? 'Actif' : 'Éteint') : badge(on ? 'green' : 'amber', on ? 'Actif' : 'Éteint'), num(sent(k).filter(t => t >= month).length), num(sent(k).length)]]);
    return pageHead('E-mail marketing', 'La liste d\'adresses du site et les e-mails automatiques aux prospects.', isAdmin() ? '<a class="btn" href="#/equipe">Régler</a>' : '')
      + later('mk', loadMarketing, m => facts([['Adresses dans la liste', shownNum(m.list?.active)], ['Nouvelles adresses', shownNum(m.list?.fresh), '30 derniers jours'], ['Désabonnés', shownNum(m.list?.left)]]))
      + '<h2 class="sec-t">E-mails automatiques aux prospects</h2>' + gridTable(['E-mail', 'État', '#30 derniers jours', '#Depuis le début'], rows);
  }
  function viewWhatsApp() {
    const list = S.todos.filter(t => t.type === 'followup'), month = Date.now() - 30 * DAY;
    const sent = S.raw.followups.flatMap(f => Object.values(f.whatsapp_sent || {})).map(M.time).filter(t => t >= month).length, asked = S.raw.enquiries.filter(q => q.topic === 'WhatsApp' && M.time(q.created_at) >= month).length;
    return pageHead('Messages WhatsApp', 'Un clic ouvre WhatsApp avec le message déjà écrit dans la langue de la personne.')
      + facts([['À envoyer', num(list.length)], ['Envoyés', num(sent), '30 derniers jours'], ['Contacts reçus par WhatsApp', num(asked), '30 derniers jours']])
      + `<h2 class="sec-t">À envoyer</h2><section class="card">${list.slice(0, 40).map(todoRow).join('') || '<div class="empty">Aucune relance à envoyer.</div>'}</section>${list.length > 40 ? '<p class="small muted">Les 40 premières sont affichées : les suivantes arrivent quand tu envoies.</p>' : ''}`;
  }

  // ----- Invoices and quotes
  function viewInvoices() {
    const list = allPayments();
    after.push(() => $$('[data-invoice]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); const email = b.dataset.invoice;
      dialog({title: 'Factures', body: `<p class="muted" style="margin:0" data-no-i18n>${esc(email)}</p><div id="inv-list">Chargement…</div>`});
      loadPaymentInvoices($('#inv-list'), '/api/admin-payments?invoices=1&email=' + enc(email), null, LANG);
    })));
    return pageHead('Factures', 'Une facture est faite toute seule pour chaque paiement sur le site.') + gridTable(['Date', 'Client', '#Montant', 'Achat', ''], list.map(p => [[paidCell(p), payer(p), `<b>${amountOf(p)}</b>`, `<span>${esc(p.plan ? M.planLabel(p.plan) : 'Commande')}</span>${p.refunded ? ' ' + badge('amber', 'Remboursé') : ''}`, `<button class="btn sm" type="button" data-invoice="${esc(p.email)}">Voir la facture</button>`]]), 'Aucun paiement.');
  }
  const QUOTE = {draft: ['', 'Brouillon'], sent: ['amber', 'Envoyé'], accepted: ['green', 'Accepté'], refused: ['red', 'Refusé']};
  const quoteMoney = (q, loc = LOC) => new Intl.NumberFormat(loc, {style: 'currency', currency: q.currency, currencyDisplay: 'code', maximumFractionDigits: q.amount % 1 ? 2 : 0}).format(q.amount);
  function viewQuotes() {
    const list = S.raw.quotes;
    after.push(() => {
      $('#add-quote')?.addEventListener('click', () => quoteForm());
      $$('[data-quote-state]').forEach(s => s.addEventListener('change', () => act('quote_status', {number: s.dataset.quoteState, status: s.value}, 'Devis mis à jour').catch(() => render())));
      $$('[data-quote-edit]').forEach(b => b.addEventListener('click', () => quoteForm(list.find(q => q.number === b.dataset.quoteEdit))));
      $$('[data-quote-print]').forEach(b => b.addEventListener('click', () => printQuote(list.find(q => q.number === b.dataset.quotePrint))));
      $$('[data-quote-del]').forEach(b => b.addEventListener('click', async () => { if (await confirmBox('Supprimer ce devis ?', b.dataset.quoteDel, 'Supprimer', true)) act('delete_quote', {number: b.dataset.quoteDel}, 'Devis supprimé').catch(() => {}); }));
    });
    if (!list) return pageHead('Devis', 'Pour la Chine, les visas et les demandes sur mesure.') + '<div class="card empty">Chiffres indisponibles pour le moment.</div>';
    const open = list.filter(q => q.status === 'sent');
    return pageHead('Devis', 'Pour la Chine, les visas et les demandes sur mesure.', '<button class="btn primary" type="button" id="add-quote">+ Nouveau devis</button>')
      + (list.length ? facts([['En attente de réponse', num(open.length)], ['Acceptés', num(list.filter(q => q.status === 'accepted').length)], ['Devis créés', num(list.length)]]) : '')
      + gridTable(['Numéro', 'Date', 'Client', 'Service', '#Montant', 'État', ''], list.map(q => [[`<span data-no-i18n>${esc(q.number)}</span>`, esc(fmtDate(M.time(q.created_at))), `<a href="#/client/${enc(q.email)}" data-no-i18n><b>${esc(q.name || q.email)}</b></a>`, `<span data-no-i18n>${esc(q.service)}</span>`, `<b>${esc(quoteMoney(q))}</b>`,
        `<select class="input" data-quote-state="${esc(q.number)}" aria-label="État">${Object.entries(QUOTE).map(([k, [, l]]) => `<option value="${k}" ${k === q.status ? 'selected' : ''}>${l}</option>`).join('')}</select>`,
        `<div class="row nowrap"><button class="btn sm" type="button" data-quote-print="${esc(q.number)}">PDF</button><button class="btn sm" type="button" data-quote-edit="${esc(q.number)}">Modifier</button><button class="btn sm ghost" type="button" data-quote-del="${esc(q.number)}" aria-label="Supprimer">✕</button></div>`]]), 'Aucun devis. Crée le premier.');
  }
  function quoteForm(q = {}) {
    const opt = (list, v) => list.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('');
    dialog({title: q.number ? 'Modifier le devis' : 'Nouveau devis', body: `<label class="field">E-mail du client<input class="input" name="email" type="email" required maxlength="254" list="quote-clients" value="${esc(q.email)}"></label><datalist id="quote-clients" data-no-i18n>${S.clients.slice(0, 800).map(c => `<option value="${esc(c.email)}">${esc(c.name || '')}</option>`).join('')}</datalist>
      <label class="field">Nom du client<input class="input" name="client" maxlength="150" value="${esc(q.name)}"></label><label class="field">Service<input class="input" name="service" required maxlength="150" placeholder="Création de société en Chine" value="${esc(q.service)}"></label>
      <label class="field">Ce qui est compris<textarea class="input" name="details" rows="5" maxlength="3000" placeholder="Une ligne par élément">${esc(q.details)}</textarea></label>
      <div class="grid g2"><label class="field">Montant<input class="input" name="amount" type="number" min="0.01" step="0.01" required value="${q.amount || ''}"></label><label class="field">Monnaie<select class="input" name="currency">${opt([['USD', 'USD'], ['EUR', 'EUR'], ['HKD', 'HKD'], ['CNY', 'CNY']], q.currency)}</select></label>
      <label class="field">Valable jusqu'au<input class="input" name="valid" type="date" value="${esc(q.valid)}"></label><label class="field">Langue du devis<select class="input" name="lang" data-no-i18n>${opt([['fr', 'Français'], ['en', 'English'], ['es', 'Español'], ['zh', '中文']], q.lang)}</select></label></div>`,
      onOk: f => act('save_quote', {number: q.number, email: f.email.value, name: f.client.value, service: f.service.value, details: f.details.value, amount: f.amount.value, currency: f.currency.value, valid: f.valid.value || null, lang: f.lang.value}, 'Devis enregistré')});
    const mail = $('.dialog [name=email]'), name = $('.dialog [name=client]');
    mail.addEventListener('change', () => { const c = S.byKey.get(M.norm(mail.value)); if (c?.name && !name.value) name.value = c.name; });
  }
  // The quote as a page to print or save as PDF, in the client's language.
  function printQuote(q) {
    const [title, to, service, what, total, valid, on, loc] = {fr: ['Devis', 'Pour', 'Service', 'Ce qui est compris', 'Total', 'Valable jusqu\'au', 'Date', 'fr-FR'], en: ['Quote', 'For', 'Service', 'What is included', 'Total', 'Valid until', 'Date', 'en-GB'], es: ['Presupuesto', 'Para', 'Servicio', 'Qué incluye', 'Total', 'Válido hasta', 'Fecha', 'es-ES'], zh: ['报价单', '客户', '服务', '包含内容', '总计', '有效期至', '日期', 'zh-CN']}[q.lang] || [];
    const d = v => new Date(v).toLocaleDateString(loc, {day: 'numeric', month: 'long', year: 'numeric'}), w = window.open('', '_blank');
    if (!w) { toast('Autorise les fenêtres pour ce site, puis réessaie.', true); return; }
    w.document.write(`<!doctype html><html lang="${esc(q.lang)}"><head><meta charset="utf-8"><title>${esc(title + ' ' + q.number)}</title><style>body{font:15px/1.55 'DM Sans',Arial,'PingFang SC','Microsoft YaHei',sans-serif;color:#161e2b;max-width:720px;margin:48px auto;padding:0 24px}header{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #cd1238;padding-bottom:18px}h1{margin:0;font-size:30px}header div:last-child{text-align:right}small,dt{color:#5d6675}h2{font-size:15px;margin:28px 0 6px}p{margin:0}ul{margin:0;padding-left:20px}.total{display:flex;justify-content:space-between;border-top:1px solid #d9dde4;margin-top:32px;padding-top:16px;font-size:22px;font-weight:700}button{margin-top:36px;padding:10px 18px;font:inherit;font-weight:600}@media print{button{display:none}body{margin:0 auto}}</style></head><body>
      <header><div><h1>Luminos</h1><small>Hong Kong WinChine Limited<br>Unit 04–05, 16/F, The Broadway<br>54–62 Lockhart Road, Wan Chai, Hong Kong<br>www.luminoscorp.com</small></div><div><b>${esc(title)}</b><br>${esc(q.number)}<br><small>${esc(on)} : ${esc(d(q.created_at))}${q.valid ? `<br>${esc(valid)} ${esc(d(q.valid))}` : ''}</small></div></header>
      <h2>${esc(to)}</h2><p>${esc(q.name || '')}${q.name ? '<br>' : ''}${esc(q.email)}</p><h2>${esc(service)}</h2><p>${esc(q.service)}</p>${q.details ? `<h2>${esc(what)}</h2><ul>${q.details.split('\n').map(x => x.trim()).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <div class="total"><span>${esc(total)}</span><span>${esc(quoteMoney(q, loc))}</span></div><button onclick="print()">PDF</button></body></html>`);
    w.document.close(); setTimeout(() => w.print(), 400);
  }

  // ---------- Dialogs ----------
  function dialog({title, body, ok = 'Enregistrer', danger = false, onOk, wide = false}) {
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<form class="dialog ${wide ? 'viewer' : ''}" novalidate><div class="dh"><h2>${esc(title)}</h2><button class="btn ghost sm" type="button" data-close>✕</button></div><div class="db">${body}</div>${onOk ? `<div class="df"><button class="btn" type="button" data-close>Annuler</button><button class="btn ${danger ? 'red' : 'primary'}" type="submit">${esc(ok)}</button></div>` : ''}</form>`;
    const close = () => { o.remove(); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) close(); });
    o.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target;
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const b = f.querySelector('[type=submit]'); b.disabled = true;
      try { await onOk(f.elements); close(); } catch { b.disabled = false; }
    });
    document.body.append(o);
    setTimeout(() => o.querySelector('input,textarea,select')?.focus(), 30);
    return {close, el: o};
  }
  const confirmBox = (title, text, ok, danger) => new Promise(res => dialog({title, body: `<p style="margin:0">${text}</p>`, ok, danger, onOk: () => res(true)}).el.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.classList.contains('overlay')) res(false); }));

  function clientForm(c) {
    const v = c || {};
    const team = S.team.map(n => `<option value="${esc(n)}">`).join('');
    dialog({title: c ? 'Modifier la fiche' : 'Nouveau client', ok: c ? 'Enregistrer' : 'Créer la fiche',
      body: `<div class="grid g2" style="gap:10px">
        <label class="field">Email *<input class="input" name="email" type="email" required value="${esc(v.email || '')}" ${c ? 'readonly' : ''}></label>
        <label class="field">Nom complet<input class="input" name="full_name" value="${esc(v.name || '')}"></label>
        <label class="field">Téléphone / WhatsApp<input class="input" name="phone" value="${esc(v.phone || '')}"></label>
        <label class="field">Pays (code ISO, ex. FR)<input class="input" name="country" maxlength="2" value="${esc(v.country || '')}"></label>
        <label class="field">Société<input class="input" name="company" value="${esc(v.company || '')}"></label>
        <label class="field">Service<select class="input" name="service">${Object.entries(M.SERVICES).map(([k, l]) => `<option value="${k}" ${v.service === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="field">Responsable<input class="input" name="assigned_to" list="team" value="${esc(v.assigned || '')}"><datalist id="team">${team}</datalist></label>
        <label class="field">Origine (Instagram, bouche-à-oreille…)<input class="input" name="source" value="${esc(v.crm?.source || '')}"></label>
        <label class="field">Date d'immatriculation<input class="input" type="date" name="incorporation_date" value="${esc(v.crm?.incorporation_date || v.dossier?.incorporation_date || '')}"></label>
        <label class="field">Date de renouvellement<input class="input" type="date" name="renewal_date" value="${esc(v.crm?.renewal_date || v.dossier?.renewal_date || '')}"></label>
        ${c ? '' : `<label class="field">Étape<select class="input" name="stage">${M.STAGES.map(s => `<option value="${s.key}">${esc(s.label)}</option>`).join('')}</select></label>`}
        ${c ? `<label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="archived" ${c.archived ? 'checked' : ''}> Archiver ce contact</label>` : ''}
      </div>`,
      onOk: async f => {
        const fields = {};
        for (const k of ['full_name', 'phone', 'company', 'service', 'assigned_to', 'source', 'incorporation_date', 'renewal_date']) fields[k] = f[k].value;
        fields.country = f.country.value.trim().toUpperCase();
        if (f.stage) fields.stage = f.stage.value;
        if (f.archived) fields.archived = f.archived.checked;
        const email = f.email.value.trim().toLowerCase();
        await act('save_client', {email, fields, created: !c, dossier_id: c?.dossier?.id || null}, c ? 'Fiche enregistrée' : 'Client créé');
        if (!c) location.hash = '#/client/' + enc(email);
      }});
  }
  function taskForm(c) {
    dialog({title: 'Nouvelle tâche' + (c ? ' · ' + (c.name || c.email) : ''), ok: 'Ajouter',
      body: `<label class="field">Tâche *<input class="input" name="title" required maxlength="300" placeholder="Ex. Envoyer les statuts signés"></label>
        <div class="grid g2" style="gap:10px"><label class="field">Échéance<input class="input" type="date" name="due_date"></label><label class="field">Pour<input class="input" name="assigned_to" list="team2" value="${esc(S.me)}"><datalist id="team2">${S.team.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label></div>
        ${c ? '' : `<label class="field">Client (email, facultatif)<input class="input" name="email" type="email" list="emails"><datalist id="emails">${S.clients.slice(0, 400).map(x => `<option value="${esc(x.email)}">${esc(x.name)}</option>`).join('')}</datalist></label>`}`,
      onOk: f => act('add_task', {email: c ? c.email : (f.email.value.trim() || null), title: f.title.value, due_date: f.due_date.value || null, assigned_to: f.assigned_to.value}, 'Tâche ajoutée')});
  }
  async function approve(ids) {
    try {
      const res = await post('doc_status', {ids, status: 'verified'});
      toast(res.moved ? 'Documents validés : le dossier avance tout seul' : ids.length > 1 ? 'Documents validés' : 'Document validé');
      await reload(); return true;
    } catch (e) { toast(e.message, true); return false; }
  }
  async function viewDoc(table, id) {
    const d = dialog({title: 'Document', wide: true, body: '<div class="loading">Chargement…</div>'});
    try {
      const file = await getJSON('/api/admin?r=file&t=' + enc(table) + '&id=' + enc(id));
      const data = String(file.file_data || '');
      const m = data.match(/^data:([\w/+.-]+);base64,/);
      if (!m) throw new Error();
      const blob = await (await fetch(data)).blob();
      const url = URL.createObjectURL(blob);
      $('.db', d.el).innerHTML = (m[1].startsWith('image/') ? `<img src="${url}" alt="">` : m[1] === 'application/pdf' ? `<iframe src="${url}" title="Document"></iframe>` : '<p>Aperçu indisponible pour ce format.</p>') + `<a class="btn" href="${url}" download="${esc(file.file_name || 'document')}">Télécharger ${esc(file.file_name || '')}</a>`;
      const c = table === 'documents' && S.clients.find(x => x.documents.some(y => y.id === id)), doc = c && c.documents.find(y => y.id === id);
      if (doc && !doc.superseded) {
        const bar = document.createElement('div'); bar.className = 'df';
        bar.innerHTML = `<button class="btn" type="button" data-no>Refuser</button>${doc.status === 'verified' ? '<span class="badge green">Validé</span>' : '<button class="btn primary" type="button" data-yes>Valider</button>'}`;
        $('.dialog', d.el).append(bar);
        $('[data-no]', bar).onclick = () => refuseForm(id, c.email).then(() => d.close());
        $('[data-yes]', bar)?.addEventListener('click', async e => { e.target.disabled = true; if (await approve([id])) d.close(); else e.target.disabled = false; });
      }
    } catch { $('.db', d.el).innerHTML = '<div class="empty">Impossible d\'ouvrir ce document.</div>'; }
  }
  function upload({type, label, user, email, dossier}) {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'application/pdf,image/png,image/jpeg,image/webp';
    input.onchange = () => {
      const file = input.files[0]; if (!file) return;
      if (file.size > 3 * 1024 * 1024) { toast('Fichier trop lourd (3 Mo maximum)', true); return; }
      const reader = new FileReader();
      reader.onload = () => act('upload_official', {user_id: user, dossier_id: dossier || null, email, doc_type: type, name: label, file_name: file.name, file_size: file.size, file_data: reader.result}, label + ' envoyé au client');
      reader.readAsDataURL(file);
    };
    input.click();
  }

  // ---------- Search (Ctrl K) ----------
  function openSearch() {
    if ($('.cmdk')) return;
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = '<div class="dialog cmdk" role="dialog" aria-label="Recherche"><input placeholder="Rechercher un client, une société, un email, un téléphone…" aria-label="Recherche"><div class="res" role="listbox"></div></div>';
    document.body.append(o);
    const input = $('input', o), res = $('.res', o);
    let items = [], sel = 0;
    const draw = () => {
      const q = input.value.trim();
      items = q ? S.clients.filter(c => M.matches(c, q)).slice(0, 12) : S.clients.slice().sort((a, b) => (b.lastActivity || 0) - (a.lastActivity || 0)).slice(0, 8);
      sel = Math.min(sel, Math.max(0, items.length - 1));
      res.innerHTML = items.map((c, i) => `<div class="it" role="option" aria-selected="${i === sel}" data-i="${i}"><div class="avatar">${esc((c.name || c.email).slice(0, 1))}</div><div style="flex:1;min-width:0"><b>${esc(c.name || c.email)}</b><div class="small muted">${esc([c.email, c.company].filter(Boolean).join(' · '))}</div></div>${stageBadge(c.stage)}</div>`).join('') || '<div class="empty">Aucun résultat</div>';
    };
    const go = i => { const c = items[i]; if (!c) return; close(); location.hash = '#/client/' + enc(c.key); };
    const close = () => o.remove();
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
      else if (e.key === 'Enter') go(sel);
      else if (e.key === 'Escape') close();
    });
    res.addEventListener('click', e => { const it = e.target.closest('.it'); if (it) go(Number(it.dataset.i)); });
    o.addEventListener('click', e => { if (e.target === o) close(); });
    draw(); input.focus();
  }
  $('#search-open').addEventListener('click', openSearch);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('#app').hidden) { e.preventDefault(); openSearch(); } });
  $('#new-client').addEventListener('click', () => clientForm(null));

  // ---------- Delegated actions ----------
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-go],[data-docs-all],[data-doc],[data-view-doc],[data-ref],[data-ref-amount],[data-rates],[data-pay],[data-reject-payout],[data-task-done],[data-del-task],[data-del-note],[data-upload],[data-del-official],[data-new-task],[data-fu-send],[data-fu-stop],[data-cancel-email]');
    if (!t || t.closest('.overlay') && !t.closest('.dialog')) return;
    const d = t.dataset;
    if (d.go !== undefined) { if (e.target.closest('a,button,input,select')) return; location.hash = d.go; return; }
    e.preventDefault();
    if (d.viewDoc) return viewDoc(d.table, d.viewDoc);
    if (d.docsAll) return approve(d.docsAll.split(','));
    if (d.doc) return d.status === 'rejected' ? refuseForm(d.doc, d.email) : approve([d.doc]);
    if (d.cancelEmail) return act('cancel_email', {id: d.cancelEmail}, 'E-mail annulé').catch(() => {});
    if (d.rates !== undefined) return ratesForm(d.rates);
    if (d.refAmount) return refAmountForm(d.refAmount);
    if (d.ref) return act('referral_status', {id: d.ref, status: d.status}, d.status === 'approved' ? 'Commission validée et ajoutée au solde' : 'Commission refusée').catch(() => {});
    if (d.pay) {
      const r = S.raw.payoutRequests.find(x => x.id === d.pay);
      if (!await confirmBox('Payer cette commission ?', `Un virement Stripe de <b>${money(r?.amount)}</b> va partir vers le compte Stripe de l'affilié. Cette action est définitive.`, 'Payer maintenant', true)) return;
      return act('pay_payout', {id: d.pay}, 'Virement envoyé').catch(() => {});
    }
    if (d.rejectPayout) { if (await confirmBox('Refuser la demande ?', 'Le solde reste sur le compte de l\'affilié, qui pourra refaire une demande.', 'Refuser', true)) act('reject_payout', {id: d.rejectPayout}, 'Demande refusée').catch(() => {}); return; }
    if (d.taskDone) return act('toggle_task', {id: d.taskDone, done: true}, 'Tâche terminée').catch(() => {});
    if (d.delTask) { if (await confirmBox('Supprimer la tâche ?', 'Elle sera définitivement retirée.', 'Supprimer', true)) act('delete_task', {id: d.delTask}).catch(() => {}); return; }
    if (d.delNote) { if (await confirmBox('Supprimer la note ?', 'Elle sera définitivement retirée de l\'historique.', 'Supprimer', true)) act('delete_note', {id: d.delNote}).catch(() => {}); return; }
    if (d.upload) return upload({type: d.upload, label: d.label, user: d.user, email: d.email, dossier: d.dossier});
    if (d.delOfficial) { if (await confirmBox('Retirer ce document ?', 'Le client ne pourra plus le télécharger depuis son espace.', 'Retirer', true)) act('delete_official', {id: d.delOfficial}, 'Document retiré').catch(() => {}); return; }
    if (d.newTask !== undefined) return taskForm(null);
    if (d.fuSend) { window.open(d.wa, '_blank', 'noopener,noreferrer'); return act('followup_whatsapp', {email: d.email, step: d.fuSend}, 'Relance notée dans l\'historique').catch(() => {}); }
    if (d.fuStop) return act('followup_stop', {email: d.email, stop: d.fuStop === '1'}, d.fuStop === '1' ? 'Relances arrêtées pour ce client' : 'Relances réactivées').catch(() => {});
  });
  document.addEventListener('change', e => {
    const box = e.target.closest('[data-task-toggle]');
    const sale = e.target.closest('[data-sales]');
    if (sale) { const c = S.byKey.get(sale.dataset.sales), v = sale.value; if (v === 'lost') sale.value = M.salesStage(c); moveSales(c, v); }
    if (box) act('toggle_task', {id: box.dataset.taskToggle, done: box.checked}).catch(() => {});
  });

  function toast(text, bad) {
    const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = text; t.setAttribute('role', 'status');
    document.body.append(t); setTimeout(() => t.remove(), bad ? 4200 : 2400);
  }
})();
