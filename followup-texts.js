// Prospect follow-ups: when each step is due and what it says (email + WhatsApp), in EN / FR / ES / ZH.
// Loaded in the admin (window.LuminosFollowups) and by lib/lead-followups.js (require).
(function (root) {
  const DAY = 86400000;
  // Follow-up steps after the first contact. A step is no longer sent once the next one is due,
  // and nothing is sent more than 2 days after the last step.
  const STEPS = [{key: 'd1', after: 1 * DAY}, {key: 'd3', after: 3 * DAY}, {key: 'd7', after: 7 * DAY}];
  const EXPIRES = 9 * DAY;
  const WHATSAPP = '85266455426';
  const SITE = 'https://www.luminoscorp.com';

  // The step to send now (or null): the latest step already due, if it was not sent yet
  // and no later step was sent. `sent` holds the keys already done on this channel.
  function dueStep(firstAt, now, sent) {
    const age = now - firstAt;
    if (!Number.isFinite(age) || age < STEPS[0].after || age > EXPIRES) return null;
    let due = null;
    for (const s of STEPS) if (age >= s.after) due = s.key;
    const order = STEPS.map(s => s.key);
    const done = order.filter(k => sent && sent[k]);
    if (done.some(k => order.indexOf(k) >= order.indexOf(due))) return null;
    return due;
  }

  const LANGS = ['en', 'fr', 'es', 'zh'];
  const pickLang = lang => LANGS.includes(String(lang || '').slice(0, 2).toLowerCase()) ? String(lang).slice(0, 2).toLowerCase() : 'en';
  const firstName = name => String(name || '').trim().split(/\s+/)[0].slice(0, 40);

  // What the prospect asked about, in each language: [service name, goal, page to continue, button].
  const SERVICE = {
    en: {
      hong_kong: ['your Hong Kong company', 'set up your company in Hong Kong', '/start', 'Start my company'],
      china: ['your company in mainland China', 'set up your company in mainland China', '/china#contact', 'Get my quote'],
      china_visa: ['your China visa', 'get your China visa', '/china-visa#contact', 'Get my quote'],
      renewal: ['the renewal of your Hong Kong company', 'renew your Hong Kong company', '/renewal', 'Renew my company']
    },
    fr: {
      hong_kong: ['votre société à Hong Kong', 'créer votre société à Hong Kong', '/start', 'Créer ma société'],
      china: ['votre société en Chine continentale', 'créer votre société en Chine continentale', '/fr/china#contact', 'Recevoir mon devis'],
      china_visa: ['votre visa pour la Chine', 'obtenir votre visa pour la Chine', '/fr/china-visa#contact', 'Recevoir mon devis'],
      renewal: ['le renouvellement de votre société à Hong Kong', 'renouveler votre société à Hong Kong', '/renewal', 'Renouveler ma société']
    },
    es: {
      hong_kong: ['tu empresa en Hong Kong', 'crear tu empresa en Hong Kong', '/start', 'Crear mi empresa'],
      china: ['tu empresa en China continental', 'crear tu empresa en China continental', '/es/china#contact', 'Recibir mi presupuesto'],
      china_visa: ['tu visado para China', 'obtener tu visado para China', '/es/china-visa#contact', 'Recibir mi presupuesto'],
      renewal: ['la renovación de tu empresa en Hong Kong', 'renovar tu empresa en Hong Kong', '/renewal', 'Renovar mi empresa']
    },
    zh: {
      hong_kong: ['您的香港公司', '在香港注册公司', '/start', '开始注册公司'],
      china: ['您在中国内地的公司', '在中国内地注册公司', '/zh/china#contact', '获取报价'],
      china_visa: ['您的中国签证', '办理中国签证', '/zh/china-visa#contact', '获取报价'],
      renewal: ['您香港公司的续期', '为您的香港公司续期', '/renewal', '为公司续期']
    }
  };

  // How it works (step d3), per service.
  const HOW = {
    en: {
      hong_kong: ['You tell us about your business and choose your company name.', 'You send your passport and proof of address online.', 'We register your company in Hong Kong and help you open your business account.'],
      china: ['You tell us about your project.', 'We send you a quote based on your situation.', 'Our team in Guangzhou handles the formation, tax registration, audit and renewal.'],
      china_visa: ['You tell us about your trip and your situation.', 'We send you a quote.', 'Our team in Guangzhou helps you prepare your visa application.'],
      renewal: ['You confirm your renewal.', 'We prepare and file the documents.', 'Your company stays in good standing for another year.']
    },
    fr: {
      hong_kong: ['Vous nous parlez de votre activité et choisissez le nom de votre société.', 'Vous envoyez votre passeport et un justificatif de domicile en ligne.', 'Nous immatriculons votre société à Hong Kong et vous aidons à ouvrir votre compte professionnel.'],
      china: ['Vous nous présentez votre projet.', 'Nous vous envoyons un devis adapté à votre situation.', 'Notre équipe à Guangzhou s\'occupe de la création, de l\'enregistrement fiscal, de l\'audit et du renouvellement.'],
      china_visa: ['Vous nous parlez de votre voyage et de votre situation.', 'Nous vous envoyons un devis.', 'Notre équipe à Guangzhou vous aide à préparer votre demande de visa.'],
      renewal: ['Vous confirmez le renouvellement.', 'Nous préparons et déposons les documents.', 'Votre société reste en règle pour une année de plus.']
    },
    es: {
      hong_kong: ['Nos cuentas tu actividad y eliges el nombre de tu empresa.', 'Envías tu pasaporte y un comprobante de domicilio en línea.', 'Registramos tu empresa en Hong Kong y te ayudamos a abrir tu cuenta de empresa.'],
      china: ['Nos presentas tu proyecto.', 'Te enviamos un presupuesto según tu situación.', 'Nuestro equipo en Guangzhou se encarga de la constitución, el registro fiscal, la auditoría y la renovación.'],
      china_visa: ['Nos cuentas tu viaje y tu situación.', 'Te enviamos un presupuesto.', 'Nuestro equipo en Guangzhou te ayuda a preparar tu solicitud de visado.'],
      renewal: ['Confirmas la renovación.', 'Preparamos y presentamos los documentos.', 'Tu empresa sigue en regla un año más.']
    },
    zh: {
      hong_kong: ['告诉我们您的业务并选择公司名称。', '在线提交护照和地址证明。', '我们在香港为您注册公司，并协助您开立公司账户。'],
      china: ['告诉我们您的项目。', '我们根据您的情况发送报价。', '我们的广州团队负责公司注册、税务登记、审计和续期。'],
      china_visa: ['告诉我们您的行程和情况。', '我们为您发送报价。', '我们的广州团队协助您准备签证申请。'],
      renewal: ['确认续期。', '我们准备并递交文件。', '您的公司再保持一年良好状态。']
    }
  };

  const T = {
    en: {
      hi: n => n ? `Hi ${n},` : 'Hi,',
      d1: {subject: s => `Any questions about ${s}?`, title: 'Any questions?', body: s => `Thanks for getting in touch with Luminos. Do you have any questions about ${s}? Reply to this email or message us on WhatsApp: someone from our team answers you directly.`, button: 'Chat with us on WhatsApp'},
      d3: {subject: () => 'How it works with Luminos, step by step', title: 'How it works', body: () => 'Everything is done 100% remotely, you don’t need to travel:', button: null},
      d7: {subject: () => 'Should we keep your file open?', title: 'Should we keep your file open?', body: g => `We haven’t heard back from you, so this is our last message. If now isn’t the right time, no problem. If you still want to ${g}, reply to this email or write to us on WhatsApp and we’ll pick up where we left off.`, button: 'Write to us on WhatsApp'},
      review: {subject: () => 'Would you leave us a review?', title: 'Thank you for trusting Luminos', body: () => 'Your file is complete. Would you take one minute to share your experience? Your review helps other entrepreneurs choose with confidence.', button: 'Leave a review'},
      footer: 'You are receiving this email because you contacted Luminos.', unsubscribe: 'Unsubscribe',
      wa: {
        d1: (n, s) => `Hi ${n || ''}, this is the Luminos team 👋 You contacted us about ${s}. Do you have any questions? We’re here to help.`.replace(' ,', ','),
        d3: (n, s) => `Hi ${n || ''}, just checking in 🙂 Would you like us to walk you through the next steps for ${s}? It only takes a few minutes.`.replace(' ,', ','),
        d7: (n, s, g) => `Hi ${n || ''}, this is our last message 🙂 If you still want to ${g}, just reply here and we’ll pick up where we left off.`.replace(' ,', ','),
        review: (n, url) => `Hi ${n || ''}, thank you for trusting Luminos 🙏 Would you take one minute to leave us a review? ${url}`.replace(' ,', ',')
      }
    },
    fr: {
      hi: n => n ? `Bonjour ${n},` : 'Bonjour,',
      d1: {subject: s => `Des questions sur ${s} ?`, title: 'Des questions ?', body: s => `Merci d’avoir contacté Luminos. Avez-vous des questions sur ${s} ? Répondez à cet email ou écrivez-nous sur WhatsApp : un membre de notre équipe vous répond directement.`, button: 'Nous écrire sur WhatsApp'},
      d3: {subject: () => 'Comment ça se passe avec Luminos, étape par étape', title: 'Comment ça se passe', body: () => 'Tout se fait 100 % à distance, sans vous déplacer :', button: null},
      d7: {subject: () => 'On garde votre dossier ouvert ?', title: 'On garde votre dossier ouvert ?', body: g => `Nous n’avons pas eu de nouvelles, c’est donc notre dernier message. Si ce n’est pas le bon moment, aucun souci. Si vous voulez toujours ${g}, répondez à cet email ou écrivez-nous sur WhatsApp et on reprend là où on s’est arrêtés.`, button: 'Nous écrire sur WhatsApp'},
      review: {subject: () => 'Vous nous laissez un avis ?', title: 'Merci pour votre confiance', body: () => 'Votre dossier est terminé. Auriez-vous une minute pour partager votre expérience ? Votre avis aide d’autres entrepreneurs à choisir en confiance.', button: 'Laisser un avis'},
      footer: 'Vous recevez cet email parce que vous avez contacté Luminos.', unsubscribe: 'Se désabonner',
      wa: {
        d1: (n, s) => `Bonjour ${n || ''}, ici l’équipe Luminos 👋 Vous nous avez contactés au sujet de ${s}. Avez-vous des questions ? On est là pour vous aider.`.replace(' ,', ','),
        d3: (n, s) => `Bonjour ${n || ''}, je reviens vers vous 🙂 Voulez-vous qu’on vous explique les prochaines étapes pour ${s} ? Ça ne prend que quelques minutes.`.replace(' ,', ','),
        d7: (n, s, g) => `Bonjour ${n || ''}, c’est notre dernier message 🙂 Si vous voulez toujours ${g}, répondez simplement ici et on reprend là où on s’est arrêtés.`.replace(' ,', ','),
        review: (n, url) => `Bonjour ${n || ''}, merci pour votre confiance 🙏 Auriez-vous une minute pour nous laisser un avis ? ${url}`.replace(' ,', ',')
      }
    },
    es: {
      hi: n => n ? `Hola ${n}:` : 'Hola:',
      d1: {subject: s => `¿Tienes preguntas sobre ${s}?`, title: '¿Tienes preguntas?', body: s => `Gracias por contactar con Luminos. ¿Tienes alguna pregunta sobre ${s}? Responde a este email o escríbenos por WhatsApp: alguien de nuestro equipo te responde directamente.`, button: 'Escríbenos por WhatsApp'},
      d3: {subject: () => 'Cómo funciona con Luminos, paso a paso', title: 'Cómo funciona', body: () => 'Todo se hace 100 % a distancia, sin viajar:', button: null},
      d7: {subject: () => '¿Mantenemos tu expediente abierto?', title: '¿Mantenemos tu expediente abierto?', body: g => `No hemos sabido de ti, así que este es nuestro último mensaje. Si ahora no es el momento, no pasa nada. Si todavía quieres ${g}, responde a este email o escríbenos por WhatsApp y retomamos donde lo dejamos.`, button: 'Escríbenos por WhatsApp'},
      review: {subject: () => '¿Nos dejas una reseña?', title: 'Gracias por confiar en Luminos', body: () => 'Tu expediente está completo. ¿Tienes un minuto para compartir tu experiencia? Tu reseña ayuda a otros emprendedores a elegir con confianza.', button: 'Dejar una reseña'},
      footer: 'Recibes este email porque contactaste con Luminos.', unsubscribe: 'Darse de baja',
      wa: {
        d1: (n, s) => `Hola ${n || ''}, somos el equipo de Luminos 👋 Nos contactaste sobre ${s}. ¿Tienes alguna pregunta? Estamos aquí para ayudarte.`.replace(' ,', ','),
        d3: (n, s) => `Hola ${n || ''}, te escribo de nuevo 🙂 ¿Quieres que te expliquemos los siguientes pasos para ${s}? Solo lleva unos minutos.`.replace(' ,', ','),
        d7: (n, s, g) => `Hola ${n || ''}, este es nuestro último mensaje 🙂 Si todavía quieres ${g}, responde aquí y retomamos donde lo dejamos.`.replace(' ,', ','),
        review: (n, url) => `Hola ${n || ''}, gracias por confiar en Luminos 🙏 ¿Tienes un minuto para dejarnos una reseña? ${url}`.replace(' ,', ',')
      }
    },
    zh: {
      hi: n => n ? `${n}，您好：` : '您好：',
      d1: {subject: s => `关于${s}，您有什么问题吗？`, title: '您有什么问题吗？', body: s => `感谢您联系 Luminos。关于${s}，您有什么问题吗？直接回复此邮件或通过 WhatsApp 联系我们，我们的团队会直接为您解答。`, button: '通过 WhatsApp 联系我们'},
      d3: {subject: () => 'Luminos 的办理流程', title: '办理流程', body: () => '全程远程办理，无需亲自前往：', button: null},
      d7: {subject: () => '需要为您保留资料吗？', title: '需要为您保留资料吗？', body: g => `我们还没有收到您的回复，这是我们的最后一封邮件。如果现在时机不合适，没关系。如果您仍然想${g}，请回复此邮件或通过 WhatsApp 联系我们，我们会从上次的进度继续。`, button: '通过 WhatsApp 联系我们'},
      review: {subject: () => '能为我们留下评价吗？', title: '感谢您信任 Luminos', body: () => '您的业务已办理完成。能否花一分钟分享您的体验？您的评价能帮助其他创业者放心选择。', button: '留下评价'},
      footer: '您收到此邮件是因为您曾联系过 Luminos。', unsubscribe: '退订',
      wa: {
        d1: (n, s) => `${n ? n + '，' : ''}您好，这里是 Luminos 团队 👋 您之前咨询过${s}。请问有什么问题吗？我们随时为您解答。`,
        d3: (n, s) => `${n ? n + '，' : ''}您好 🙂 需要我们为您介绍${s}的下一步吗？只需几分钟。`,
        d7: (n, s, g) => `${n ? n + '，' : ''}您好，这是我们的最后一条消息 🙂 如果您仍然想${g}，直接在这里回复，我们会从上次的进度继续。`,
        review: (n, url) => `${n ? n + '，' : ''}您好，感谢您信任 Luminos 🙏 能否花一分钟为我们留下评价？${url}`
      }
    }
  };

  const svc = (lang, service) => SERVICE[lang][service] || SERVICE[lang].hong_kong;

  // WhatsApp text the team sends by hand for a step (d1, d3, d7 or review).
  function whatsappText(step, {lang, name, service, reviewUrl} = {}) {
    const l = pickLang(lang), t = T[l].wa, n = firstName(name), [s, g] = svc(l, service);
    return step === 'review' ? t.review(n, reviewUrl || '') : t[step](n, s, g);
  }

  const esc = v => String(v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

  // Extra words of the designed emails (labels, team card, trust points), per language.
  const X = {
    en: {eyebrow: {d1: 'Your project', d3: 'How it works', d7: 'Last message', review: 'Thank you'}, orReply: 'Or simply reply to this email.',
      team: 'Ailoun and Lina from the Luminos team answer you personally on WhatsApp.', trust: ['100% remote', 'Real team on the ground', 'Company kit delivered'],
      proof: 'Your certificate, your company kit, and a team you can reach every day.', stars: 'Your review takes one minute', site: 'Visit luminoscorp.com', tagline: 'Hong Kong & mainland China company formation'},
    fr: {eyebrow: {d1: 'Votre projet', d3: 'Comment ça se passe', d7: 'Dernier message', review: 'Merci'}, orReply: 'Ou répondez simplement à cet email.',
      team: 'Ailoun et Lina, de l’équipe Luminos, vous répondent personnellement sur WhatsApp.', trust: ['100 % à distance', 'Une vraie équipe sur place', 'Kit de société livré'],
      proof: 'Votre certificat, votre kit de société, et une équipe joignable chaque jour.', stars: 'Votre avis prend une minute', site: 'Visiter luminoscorp.com', tagline: 'Création de société à Hong Kong et en Chine continentale'},
    es: {eyebrow: {d1: 'Tu proyecto', d3: 'Cómo funciona', d7: 'Último mensaje', review: 'Gracias'}, orReply: 'O responde directamente a este email.',
      team: 'Ailoun y Lina, del equipo de Luminos, te responden personalmente por WhatsApp.', trust: ['100 % a distancia', 'Un equipo real sobre el terreno', 'Kit de empresa entregado'],
      proof: 'Tu certificado, tu kit de empresa y un equipo disponible cada día.', stars: 'Tu reseña lleva un minuto', site: 'Visitar luminoscorp.com', tagline: 'Creación de empresas en Hong Kong y China continental'},
    zh: {eyebrow: {d1: '您的项目', d3: '办理流程', d7: '最后一封邮件', review: '感谢'}, orReply: '也可以直接回复此邮件。',
      team: 'Luminos 团队的 Ailoun 和 Lina 会在 WhatsApp 上亲自为您解答。', trust: ['全程远程办理', '本地真实团队', '寄送公司套装'],
      proof: '您的注册证书、公司套装，以及每天都能联系到的团队。', stars: '评价只需一分钟', site: '访问 luminoscorp.com', tagline: '香港及中国内地公司注册'}
  };
  const IMG = SITE + '/media/email/';
  const NAVY = '#0C1425', RED = '#D91E43', INK = '#15233b', MUTED = '#59667B', GREEN = '#25D366';
  const FONT = "'DM Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

  function heroFor(step, service) {
    const china = service === 'china' || service === 'china_visa';
    if (step === 'd1') return ['team-office.jpg', 600, 380];
    if (step === 'd3') return china ? ['china-tax-bureau.jpg', 600, 380] : ['kit.jpg', 600, 380];
    if (step === 'd7') return china ? ['guangzhou.jpg', 600, 320] : ['hong-kong.jpg', 600, 320];
    return ['kit-delivery.jpg', 600, 400];
  }
  const button = (label, href, color, icon) => `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:26px 0 10px"><tr><td align="center" bgcolor="${color}" style="border-radius:10px;background:${color}">
<a href="${esc(href)}" style="display:block;padding:17px 18px;font-family:${FONT};font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:10px">${icon ? `<img src="${IMG}${icon}" width="20" height="20" alt="" style="vertical-align:-4px;margin-right:8px;border:0">` : ''}${esc(label)}&nbsp;&rarr;</a></td></tr></table>`;

  // Invitation at the bottom of every email. The link opens a page where the person signs up (news.html): it never signs anybody up by itself.
  const NEWS = {
    en: ['Want Hong Kong and China news by email?', 'Yes, sign me up'],
    fr: ['Recevoir les actualités de Hong Kong et de Chine par e-mail ?', 'Oui, m’inscrire'],
    es: ['¿Quieres recibir por correo las noticias de Hong Kong y China?', 'Sí, suscribirme'],
    zh: ['想通过邮件接收香港和中国内地的资讯吗？', '是的，我要订阅']
  };
  const newsUrl = l => `${SITE}/news?lang=${l}`;
  const newsText = l => `${NEWS[l][0]} ${NEWS[l][1]}: ${newsUrl(l)}`;

  // Shared frame of every designed email: header, photo, title, footer.
  function layout({lang, subject, preview, image, width, eyebrow, title, content, footer, unsubscribeUrl, unsubscribe}) {
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#EEF1F6">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview.slice(0, 110))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF1F6"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:22px 20px 18px;border-bottom:3px solid ${RED}"><a href="${SITE}"><img src="${IMG}logo-white.png" width="200" height="62" alt="Luminos 徕米诺" style="display:block;border:0"></a></td></tr>
<tr><td style="padding:0;line-height:0"><img src="${IMG}${image}" width="${width}" alt="" style="display:block;width:100%;max-width:${width}px;height:auto;border:0"></td></tr>
<tr><td style="padding:30px 32px 32px">
<p style="margin:0 0 10px;font-family:${FONT};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${RED};font-weight:bold"><span style="display:inline-block;width:7px;height:7px;border-radius:4px;background:${RED};vertical-align:1px;margin-right:7px"></span>${esc(eyebrow)}</p>
<h1 style="margin:0 0 18px;font-family:${FONT};font-size:28px;line-height:34px;font-weight:600;letter-spacing:-0.4px;color:${INK}">${esc(title)}</h1>
${content}
</td></tr>
<tr><td align="center" style="padding:16px 32px;border-top:1px solid #E4E8EF;font-family:${FONT};font-size:14px;line-height:21px;color:${MUTED}">${esc(NEWS[lang][0])} <a href="${newsUrl(lang)}" style="color:${RED};font-weight:bold">${esc(NEWS[lang][1])}</a></td></tr>
<tr><td bgcolor="${NAVY}" style="background:${NAVY};padding:24px 32px;text-align:center">
<p style="margin:0 0 6px;font-family:${FONT};font-size:14px;color:#ffffff;font-weight:bold">Luminos <span style="font-weight:normal;color:#9AA6BA">徕米诺</span></p>
<p style="margin:0 0 12px;font-family:${FONT};font-size:13px;line-height:19px;color:#9AA6BA">${esc(X[lang].tagline)}</p>
<p style="margin:0 0 14px;font-family:${FONT};font-size:13px"><a href="https://wa.me/${WHATSAPP}" style="color:#ffffff;text-decoration:none">WhatsApp +852 6645 5426</a> <span style="color:#59667B">&nbsp;·&nbsp;</span> <a href="${SITE}" style="color:#ffffff;text-decoration:none">luminoscorp.com</a></p>
<p style="margin:0;font-family:${FONT};font-size:11px;line-height:17px;color:#7D899C">${esc(footer)}${unsubscribeUrl ? ` <a href="${esc(unsubscribeUrl)}" style="color:#7D899C">${esc(unsubscribe)}</a>` : ''}</p>
</td></tr></table></td></tr></table></body></html>`;
  }
  const para = txt => `<p style="margin:0 0 14px;font-family:${FONT};font-size:16px;line-height:26px;color:${INK}">${esc(txt)}</p>`;

  const numbered = list => list.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 4px">${list.map((item, i) => `<tr><td width="44" valign="top" style="padding:0 0 14px"><div style="width:32px;height:32px;line-height:32px;border-radius:16px;background:${RED};color:#fff;text-align:center;font-family:${FONT};font-weight:bold;font-size:15px">${i + 1}</div></td><td valign="top" style="padding:5px 0 14px;font-family:${FONT};font-size:16px;line-height:24px;color:${INK}">${esc(item)}</td></tr>`).join('')}</table>` : '';

  // Renewal reminder, sent 3 months and 1 month before a company's date.
  const RENEWAL = {
    en: {eyebrow: 'Annual renewal', loc: 'en-GB', co: 'Your company', subject: (c, d) => `${c}: renewal due ${d}`, title: 'Time to renew your company', on: 'by', around: 'around',
      body: (c, d) => `${c} must be renewed ${d}. You can do it now, online, in a few minutes:`, steps: ['Open the “Renewal” tab in your client space.', 'Send your documents, as you did when you set up the company.', 'Pay online. We handle the filing in Hong Kong.'],
      china: (c, d) => `${c} must be renewed ${d}. Write to us on WhatsApp and we will send you a quote.`, button: 'Renew my company', ask: 'Get my quote on WhatsApp', login: e => `Sign in, or create your account, with this email address: ${e}`, footer: 'You are receiving this email because Luminos looks after your company.'},
    fr: {eyebrow: 'Renouvellement annuel', loc: 'fr-FR', co: 'Votre société', subject: (c, d) => `${c} : à renouveler ${d}`, title: 'C’est le moment de renouveler votre société', on: 'avant le', around: 'vers le',
      body: (c, d) => `${c} est à renouveler ${d}. Vous pouvez le faire dès maintenant, en ligne, en quelques minutes :`, steps: ['Ouvrez l’onglet « Renouvellement » de votre espace client.', 'Envoyez vos documents, comme pour la création de votre société.', 'Payez en ligne. Nous nous occupons du dépôt à Hong Kong.'],
      china: (c, d) => `${c} est à renouveler ${d}. Écrivez-nous sur WhatsApp et nous vous envoyons un devis.`, button: 'Renouveler ma société', ask: 'Recevoir mon devis sur WhatsApp', login: e => `Connectez-vous, ou créez votre compte, avec cette adresse : ${e}`, footer: 'Vous recevez cet email parce que Luminos s’occupe de votre société.'},
    es: {eyebrow: 'Renovación anual', loc: 'es-ES', co: 'Tu empresa', subject: (c, d) => `${c}: renovación ${d}`, title: 'Es momento de renovar tu empresa', on: 'antes del', around: 'hacia el',
      body: (c, d) => `${c} debe renovarse ${d}. Puedes hacerlo ya, en línea, en unos minutos:`, steps: ['Abre la pestaña «Renovación» de tu espacio de cliente.', 'Envía tus documentos, como al crear la empresa.', 'Paga en línea. Nosotros nos ocupamos del trámite en Hong Kong.'],
      china: (c, d) => `${c} debe renovarse ${d}. Escríbenos por WhatsApp y te enviamos un presupuesto.`, button: 'Renovar mi empresa', ask: 'Recibir mi presupuesto por WhatsApp', login: e => `Inicia sesión, o crea tu cuenta, con esta dirección: ${e}`, footer: 'Recibes este email porque Luminos se ocupa de tu empresa.'},
    zh: {eyebrow: '年度续期', loc: 'zh-CN', co: '您的公司', subject: (c, d) => `${c}：请于${d}续期`, title: '您的公司需要续期了', on: '', around: '',
      body: (c, d) => `${c}需于${d}续期。现在即可在线办理，只需几分钟：`, steps: ['打开客户空间中的“续期”页面。', '像注册公司时一样上传文件。', '在线付款，我们负责在香港递交。'],
      china: (c, d) => `${c}需于${d}续期。请通过 WhatsApp 联系我们获取报价。`, button: '为公司续期', ask: '通过 WhatsApp 获取报价', login: e => `请使用此邮箱登录或注册账户：${e}`, footer: '您收到此邮件是因为 Luminos 正在为您的公司提供服务。'}
  };
  function renewalEmail({lang, name, company, due, estimated, china, address}) {
    const l = pickLang(lang), r = RENEWAL[l], c = company || r.co;
    const date = new Date(due).toLocaleDateString(r.loc, {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
    const when = l === 'zh' ? date + (estimated ? '左右' : '前') : (estimated ? r.around : r.on) + ' ' + date;
    const subject = r.subject(c, when), body = (china ? r.china : r.body)(c, when), steps = china ? [] : r.steps;
    const url = china ? `https://wa.me/${WHATSAPP}` : SITE + '/dashboard?tab=renewal', label = china ? r.ask : r.button, login = address && !china ? r.login(address) : '';
    const content = para(T[l].hi(firstName(name))) + para(body) + numbered(steps) + button(label, url, china ? GREEN : RED, china ? 'whatsapp.png' : '')
      + (login ? `<p style="margin:0;text-align:center;font-family:${FONT};font-size:14px;color:${MUTED}">${esc(login)}</p>` : '');
    const html = layout({lang: l, subject, preview: body, image: china ? 'guangzhou.jpg' : 'hong-kong.jpg', width: 600, eyebrow: r.eyebrow, title: r.title, content, footer: r.footer});
    const text = [T[l].hi(firstName(name)), '', body, ...steps.map((s, i) => `${i + 1}. ${s}`), '', `${label}: ${url}`, login, '', newsText(l), '', 'Luminos · WhatsApp +852 6645 5426 · luminoscorp.com', '', r.footer].join('\n');
    return {subject, html, text};
  }

  // Email for a step: {subject, html, text}. `unsubscribeUrl` goes in the footer.
  function email(step, {lang, name, service, reviewUrl, unsubscribeUrl} = {}) {
    const l = pickLang(lang), t = T[l], x = X[l], m = t[step], n = firstName(name), [s, g, page, start] = svc(l, service);
    const wa = `https://wa.me/${WHATSAPP}`;
    const body = step === 'd1' ? m.body(s) : step === 'd7' ? m.body(g) : m.body();
    const list = step === 'd3' ? (HOW[l][service] || HOW[l].hong_kong) : [];
    const subject = m.subject(s);
    const [hero, hw, hh] = heroFor(step, service);
    const p = para;
    let main = '';
    if (step === 'd1' || step === 'd7') main = button(m.button, wa, GREEN, 'whatsapp.png') + `<p style="margin:0;text-align:center;font-family:${FONT};font-size:14px;color:${MUTED}">${esc(x.orReply)}</p>`;
    else if (step === 'd3') main = button(start, SITE + page, RED) + `<p style="margin:0;text-align:center;font-family:${FONT};font-size:14px"><a href="${wa}" style="color:#128C4B;font-weight:bold;text-decoration:none"><img src="${IMG}whatsapp-green.png" width="16" height="16" alt="" style="vertical-align:-3px;margin-right:6px;border:0">WhatsApp +852 6645 5426</a></p>`;
    else main = (reviewUrl ? button(m.button, reviewUrl, RED) : '');
    const steps = numbered(list);
    const trust = step === 'd3' && (service || 'hong_kong') === 'hong_kong' ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 6px;background:#F6F8FC;border-radius:10px"><tr>${x.trust.map(w => `<td align="center" width="33%" style="padding:14px 6px;font-family:${FONT};font-size:13px;line-height:18px;color:${INK};font-weight:bold"><span style="color:${RED};font-size:16px">&#10003;</span><br>${esc(w)}</td>`).join('')}</tr></table>` : '';
    const team = step === 'd1' || step === 'd7' ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:26px 0 0;border-top:1px solid #E4E8EF"><tr><td style="padding:20px 0 0" width="112" valign="middle"><img src="${IMG}ailoun.jpg" width="48" height="48" alt="Ailoun" style="border-radius:24px;border:2px solid #fff;display:inline-block;vertical-align:middle"><img src="${IMG}lina.jpg" width="48" height="48" alt="Lina" style="border-radius:24px;border:2px solid #fff;display:inline-block;vertical-align:middle;margin-left:-10px"></td><td style="padding:20px 0 0;font-family:${FONT};font-size:14px;line-height:21px;color:${MUTED}" valign="middle">${esc(x.team)}</td></tr></table>` : '';
    const photos = step === 'd3' ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td width="50%" style="padding-right:6px"><img src="${IMG}certificate.jpg" width="262" alt="" style="width:100%;height:auto;border-radius:10px;display:block;border:0"></td><td width="50%" style="padding-left:6px"><img src="${IMG}office.jpg" width="262" alt="" style="width:100%;height:auto;border-radius:10px;display:block;border:0"></td></tr><tr><td colspan="2" style="padding-top:10px;font-family:${FONT};font-size:13px;line-height:19px;color:${MUTED};text-align:center">${esc(x.proof)}</td></tr></table>` : '';
    const stars = step === 'review' ? `<p style="margin:4px 0 0;text-align:center;font-size:30px;letter-spacing:6px;color:#F5B301">&#9733;&#9733;&#9733;&#9733;&#9733;</p><p style="margin:2px 0 0;text-align:center;font-family:${FONT};font-size:13px;color:${MUTED}">${esc(x.stars)}</p>` : '';
    const html = layout({lang: l, subject, preview: body, image: hero, width: hw, eyebrow: x.eyebrow[step], title: m.title,
      content: `${p(t.hi(n))}${p(body)}${steps}${trust}${stars}${main}${photos}${team}`, footer: t.footer, unsubscribeUrl, unsubscribe: t.unsubscribe});
    const cta = step === 'd3' ? `${start}: ${SITE}${page}` : step === 'review' ? (reviewUrl ? `${m.button}: ${reviewUrl}` : '') : `${m.button}: ${wa}`;
    const text = [t.hi(n), '', body, ...list.map((item, i) => `${i + 1}. ${item}`), '', cta, '', newsText(l), '', 'Luminos · WhatsApp +852 6645 5426 · luminoscorp.com', '', t.footer + (unsubscribeUrl ? ' ' + t.unsubscribe + ': ' + unsubscribeUrl : '')].join('\n');
    return {subject, html, text};
  }

  const api = {DAY, STEPS, EXPIRES, WHATSAPP, dueStep, whatsappText, email, renewalEmail, pickLang, firstName};
  root.LuminosFollowups = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
