// Three e-mails to the people who asked for the free guide and did nothing else: 2, 5 and 9 days after the guide (lib/guide-email.js sends the guide).
// Called every hour by lib/lead-followups.js. OFF while START is null: the owner has to say yes first. Only people who asked for the guide after START.
// What was sent is kept in lead_followups.email_sent (g1, g2, g3). Someone who becomes a prospect, a client, pays or unsubscribes gets nothing more.
const {kit, pickLang, DAY} = require('../followup-texts.js');
const SITE = 'https://www.luminoscorp.com';
const START = null; // e.g. '2027-01-02T00:00:00Z'
const STEPS = [['g1', 2], ['g2', 5], ['g3', 9]], EXPIRES = 11, PER_RUN = 10, PER_DAY = 40;
const P = {en: '', fr: '/fr', es: '/es', zh: '/zh'};
const COMPARE = {en: '/articles/hong-kong-or-china-company', fr: '/articles/societe-hong-kong-ou-chine', es: '/es/articles/empresa-hong-kong-o-china', zh: '/zh/articles/hong-kong-or-china-company'};
const start = l => '/start?lang=' + l, offers = l => P[l] + '/hong-kong#pricing', compare = l => COMPARE[l], guarantee = l => P[l] + '/guarantee';

const T = {
  fr: {hi: 'Bonjour,', footer: 'Vous recevez cet e-mail parce que vous avez demandé le guide sur luminoscorp.com.', unsubscribe: 'Se désabonner',
    g1: {eyebrow: 'Votre projet', subject: 'Hong Kong ou Chine : quelle société pour vous ?', title: 'Une question suffit pour choisir',
      body: ['Vous avez demandé notre guide il y a deux jours. Avant d’aller plus loin, posez-vous une seule question : où sont vos clients ?'],
      list: ['En dehors de la Chine : une société à Hong Kong vous convient souvent.', 'En Chine continentale : une société chinoise est souvent plus adaptée.', 'Un peu des deux : répondez à cet e-mail en nous disant ce que vous vendez. Nous vous aidons à choisir.'],
      button: ['Lire le comparatif', compare]},
    g2: {eyebrow: 'Après la création', subject: 'Et une fois votre société créée ?', title: 'Vous n’êtes pas seul après la création',
      body: ['Créer la société prend quelques jours. Ensuite, vous vous occupez de vos clients, et nous pouvons nous occuper du reste avec vous :'],
      list: ['Le compte professionnel : nous vous aidons à choisir l’établissement et à préparer la demande. C’est lui qui décide de l’ouverture.', 'La comptabilité et l’audit : vous déposez vos relevés et vos factures, notre équipe s’occupe du reste.', 'Vos questions : une personne connaît votre dossier et vous répond.'],
      after: ['La comptabilité et l’audit dépendent de l’offre choisie. Le détail est sur notre site.'], button: ['Voir ce que chaque offre comprend', offers]},
    g3: {eyebrow: 'Notre garantie', subject: 'Société créée, ou 100 % remboursé', title: 'Vous pouvez commencer sereinement',
      body: ['Confier sa société à une équipe que l’on n’a jamais rencontrée demande de la confiance. Voici notre engagement : si votre société n’est pas créée, nous vous rendons tout ce que vous avez payé, frais officiels compris. Il nous faut seulement des documents exacts et complets.', 'Deux avis de clients, publiés sur Trustpilot :'],
      quotes: [['« Société ouverte en 5 jours. Excellent suivi. »', 'Berrajah'], ['« Bon service, très content de travailler avec eux, équipe rapide et honnête. »', 'Clem']],
      after: ['Les délais varient selon le dossier.', 'C’est le dernier e-mail de cette série. Quand vous serez prêt, tout se fait en ligne.'], button: ['Commencer mon dossier', start], link: ['Lire les conditions de la garantie', guarantee]}},
  en: {hi: 'Hi,', footer: 'You are receiving this email because you asked for the guide on luminoscorp.com.', unsubscribe: 'Unsubscribe',
    g1: {eyebrow: 'Your project', subject: 'Hong Kong or China: which company for you?', title: 'One question is enough to choose',
      body: ['You asked for our guide two days ago. Before you go any further, ask yourself just one question: where are your customers?'],
      list: ['Outside China: a Hong Kong company is often a good fit.', 'In mainland China: a Chinese company is often a better fit.', 'A bit of both: reply to this email and tell us what you sell. We’ll help you choose.'],
      button: ['Read the comparison', compare]},
    g2: {eyebrow: 'After the setup', subject: 'What happens once your company is set up?', title: 'You are not on your own afterwards',
      body: ['Setting up the company takes a few days. After that, you look after your customers, and we can look after the rest with you:'],
      list: ['The business account: we help you choose a provider and prepare the application. The provider decides whether to open it.', 'Accounting and audit: you upload your statements and invoices, and our team does the rest.', 'Your questions: one person knows your file and answers you.'],
      after: ['Accounting and audit depend on the offer you choose. The details are on our website.'], button: ['See what each offer includes', offers]},
    g3: {eyebrow: 'Our guarantee', subject: 'Company set up, or 100% refunded', title: 'You can start with peace of mind',
      body: ['Trusting your company to a team you have never met is a big step. Here is our commitment: if your company is not created, we give you back everything you paid, official fees included. All we need is accurate and complete documents.', 'Two client reviews, published on Trustpilot:'],
      quotes: [['“Company opened in 5 days. Excellent follow-up.”', 'Berrajah'], ['“Good service, very happy to work with them, fast and honest team.”', 'Clem']],
      after: ['Timing varies from one file to another.', 'This is the last email in this series. When you are ready, everything is done online.'], button: ['Start my file', start], link: ['Read the guarantee conditions', guarantee]}},
  es: {hi: 'Hola:', footer: 'Recibe este correo porque pidió la guía en luminoscorp.com.', unsubscribe: 'Darse de baja',
    g1: {eyebrow: 'Su proyecto', subject: 'Hong Kong o China: ¿qué empresa le conviene?', title: 'Una pregunta basta para elegir',
      body: ['Hace dos días pidió nuestra guía. Antes de seguir, hágase una sola pregunta: ¿dónde están sus clientes?'],
      list: ['Fuera de China: una empresa en Hong Kong suele ser adecuada.', 'En China continental: una empresa china suele ser más adecuada.', 'Un poco de ambos: responda a este correo y díganos qué vende. Le ayudamos a elegir.'],
      button: ['Leer la comparación', compare]},
    g2: {eyebrow: 'Después de la creación', subject: '¿Y una vez creada su empresa?', title: 'Después de la creación, no está solo',
      body: ['Crear la empresa lleva unos días. Después, usted se ocupa de sus clientes y nosotros podemos ocuparnos del resto con usted:'],
      list: ['La cuenta de empresa: le ayudamos a elegir la entidad y a preparar la solicitud. La entidad decide si la abre.', 'La contabilidad y la auditoría: usted sube extractos y facturas, y nuestro equipo hace el resto.', 'Sus preguntas: una persona conoce su expediente y le responde.'],
      after: ['La contabilidad y la auditoría dependen de la oferta elegida. El detalle está en nuestra web.'], button: ['Ver lo que incluye cada oferta', offers]},
    g3: {eyebrow: 'Nuestra garantía', subject: 'Empresa creada o 100 % reembolsado', title: 'Puede empezar con tranquilidad',
      body: ['Confiar su empresa a un equipo que no conoce en persona requiere confianza. Este es nuestro compromiso: si su empresa no se crea, le devolvemos todo lo que ha pagado, tasas oficiales incluidas. Solo necesitamos documentos exactos y completos.', 'Dos opiniones de clientes, publicadas en Trustpilot:'],
      quotes: [['«Empresa abierta en 5 días. Excelente seguimiento.»', 'Berrajah'], ['«Buen servicio, muy contento de trabajar con ellos, un equipo rápido y honesto.»', 'Clem']],
      after: ['Los plazos varían según el expediente.', 'Este es el último correo de esta serie. Cuando quiera empezar, todo se hace en línea.'], button: ['Empezar mi expediente', start], link: ['Leer las condiciones de la garantía', guarantee]}},
  zh: {hi: '您好：', footer: '您收到此邮件是因为您在 luminoscorp.com 上索取了指南。', unsubscribe: '退订',
    g1: {eyebrow: '您的项目', subject: '香港还是内地：哪种公司适合您？', title: '一个问题就能帮您选择',
      body: ['两天前您索取了我们的指南。在继续之前，请先想一个问题：您的客户在哪里？'],
      list: ['在中国以外：香港公司通常比较合适。', '在中国内地：内地公司通常更合适。', '两边都有：回复此邮件，告诉我们您销售什么，我们帮您选择。'],
      button: ['阅读对比文章', compare]},
    g2: {eyebrow: '公司成立之后', subject: '公司成立之后呢？', title: '成立之后，我们继续协助您',
      body: ['注册公司只需几天。之后您专心服务客户，其余事务我们可以与您一起处理：'],
      list: ['公司账户：我们帮您选择机构并准备申请，是否开户由该机构决定。', '会计与审计：您上传对账单和发票，其余由我们的团队完成。', '您的疑问：有专人熟悉您的档案并为您解答。'],
      after: ['会计与审计服务取决于您选择的方案，详情请见我们的网站。'], button: ['查看各方案内容', offers]},
    g3: {eyebrow: '我们的保障', subject: '公司成立，否则 100% 退款', title: '您可以安心开始',
      body: ['把公司交给从未见过面的团队，需要信任。我们的承诺是：如果您的公司未能成立，我们退还您支付的全部费用，包括官方费用。我们只需要准确、完整的文件。', '两位客户在 Trustpilot 上发表的评价：'],
      quotes: [['“公司五天就开好了，跟进非常好。”', 'Berrajah'], ['“服务很好，与他们合作很愉快，团队高效诚实。”', 'Clem']],
      after: ['办理时间因具体情况而异。', '这是本系列的最后一封邮件。准备好后，全部手续都可在线办理。'], button: ['开始办理', start], link: ['查看保障条件', guarantee]}}
};
const IMAGE = {g1: 'hong-kong.jpg', g2: 'team-office.jpg', g3: 'kit.jpg'};

function email(step, {lang, unsubscribeUrl}) {
  const l = pickLang(lang), t = T[l], m = t[step], {layout, para, numbered, button, esc, FONT, RED, INK, MUTED} = kit;
  const [label, page] = m.button, url = SITE + page(l), more = m.link && SITE + m.link[1](l);
  const said = (m.quotes || []).map(([q, who]) => `<p style="margin:0 0 14px;padding:14px 18px;background:#F6F8FC;border-radius:10px;font-family:${FONT};font-size:16px;line-height:25px;color:${INK}">${esc(q)}<br><span style="font-size:14px;color:${MUTED}">${esc(who)}</span></p>`).join('');
  const content = para(t.hi) + m.body.map(para).join('') + numbered(m.list || []) + said + (m.after || []).map(para).join('') + button(label, url, RED)
    + (more ? `<p style="margin:14px 0 0;text-align:center;font-family:${FONT};font-size:15px"><a href="${esc(more)}" style="color:${RED};font-weight:bold;text-decoration:none">${esc(m.link[0])}</a></p>` : '');
  return {subject: m.subject,
    html: layout({lang: l, subject: m.subject, preview: m.body[0], image: IMAGE[step], width: 600, eyebrow: m.eyebrow, title: m.title, content, footer: t.footer, unsubscribeUrl, unsubscribe: t.unsubscribe}),
    text: [t.hi, '', ...m.body, ...(m.list || []).map((x, i) => `${i + 1}. ${x}`), ...(m.quotes || []).map(q => q.join(' ')), ...(m.after || []), '', `${label}: ${url}`, ...(more ? [`${m.link[0]}: ${more}`] : []), '', 'Luminos · luminoscorp.com', '', t.footer, `${t.unsubscribe}: ${unsubscribeUrl}`].join('\n')};
}

// Day the guide was asked for: written in the page ("guide 2026-12-30T18:04Z /fr"), else the day the address arrived.
const askedAt = row => Date.parse(/^guide (\d{4}-\d\d-\d\dT[\d:]+Z)/.exec(row.page || '')?.[1] || row.created_at);

// Who gets which e-mail now. Pure: used by the job and by the tests. known: addresses of the prospects and clients.
function plan(rows, followups, known, {start = START, now = Date.now()} = {}) {
  if (!start) return [];
  const byEmail = new Map(followups.map(f => [f.email, f])), keys = STEPS.map(s => s[0]);
  const today = followups.filter(f => keys.some(k => now - Date.parse(f.email_sent?.[k]) < DAY)).length;
  return rows.flatMap(row => {
    const f = byEmail.get(row.email) || {}, asked = askedAt(row), age = (now - asked) / DAY;
    if (!/^guide\b/.test(row.page || '') || row.unsubscribed_at || f.unsubscribed_at || f.stopped_at || known.has(row.email) || !(asked >= Date.parse(start)) || age > EXPIRES) return [];
    const due = STEPS.filter(s => age >= s[1]).pop()?.[0];
    // Never twice, and never an earlier one after a later one
    if (!due || keys.slice(keys.indexOf(due)).some(k => f.email_sent?.[k])) return [];
    return [{email: row.email, lang: row.lang, token: row.token, step: due}];
  }).slice(0, Math.max(0, Math.min(PER_RUN, PER_DAY - today)));
}

async function run({db, clients, followups, paid}) {
  if (!START || !process.env.RESEND_API_KEY) return {sent: 0, skipped: 'off'};
  const {data, error} = await db.from('newsletter_subscribers').select('email,lang,page,token,created_at,unsubscribed_at').like('page', 'guide%').is('unsubscribed_at', null).order('created_at', {ascending: false}).limit(1000);
  if (error) throw error;
  let sent = 0, failed = 0;
  for (const item of plan(data, followups, new Set(clients.map(c => c.key)))) {
    try {
      const table = () => db.from('lead_followups');
      const made = await table().upsert({email: item.email, lang: pickLang(item.lang)}, {onConflict: 'email'}).select().single();
      if (made.error) throw made.error;
      if (await paid(item.email)) { await table().update({stopped_at: new Date().toISOString(), stop_reason: 'paid'}).eq('email', item.email); continue; }
      const unsubscribeUrl = `${SITE}/api/project-lead?action=newsletter-unsubscribe&t=${item.token}`;
      const response = await fetch('https://api.resend.com/emails', {method: 'POST', signal: AbortSignal.timeout(10000), headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': `luminos-guide-${item.token}-${item.step}`},
        body: JSON.stringify({from: 'Luminos <confirmations@luminoscorp.com>', reply_to: 'contact.winchine@gmail.com', to: item.email, ...email(item.step, {...item, unsubscribeUrl}),
          headers: {'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'}})});
      if (!response.ok) throw new Error('Resend ' + response.status);
      const at = new Date().toISOString(), saved = await table().update({email_sent: {...(made.data.email_sent || {}), [item.step]: at}, updated_at: at}).eq('email', item.email);
      if (saved.error) throw saved.error;
      sent++;
    } catch (problem) { failed++; console.error('Guide follow-up failed', item.step, problem.message); }
  }
  return {sent, failed};
}
module.exports = {plan, email, run, STEPS, START};
