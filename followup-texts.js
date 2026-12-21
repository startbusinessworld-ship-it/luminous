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

  // Email for a step: {subject, html, text}. `unsubscribeUrl` goes in the footer.
  function email(step, {lang, name, service, reviewUrl, unsubscribeUrl} = {}) {
    const l = pickLang(lang), t = T[l], m = t[step], n = firstName(name), [s, g, page, start] = svc(l, service);
    const wa = `https://wa.me/${WHATSAPP}`;
    let paragraphs, button;
    if (step === 'd1') { paragraphs = [m.body(s)]; button = [m.button, wa]; }
    else if (step === 'd3') { paragraphs = [m.body()]; button = [start, SITE + page]; }
    else if (step === 'd7') { paragraphs = [m.body(g)]; button = [m.button, wa]; }
    else { paragraphs = [m.body()]; button = [m.button, reviewUrl]; }
    const list = step === 'd3' ? (HOW[l][service] || HOW[l].hong_kong) : [];
    const subject = m.subject(s);
    const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eff1f5;font-family:Arial,Helvetica,sans-serif"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#fff;border-top:6px solid #ac1535;border-radius:12px"><tr><td style="padding:28px;color:#15233b">
<p style="margin:0;font-size:25px;font-weight:bold">Luminos</p><p lang="zh" style="margin:0;font-size:12px;letter-spacing:5px">徕米诺</p>
<h1 style="margin:28px 0 14px;font-size:28px;line-height:34px;color:#15233b">${esc(m.title)}</h1>
<p style="font-size:16px;line-height:25px;margin:0 0 12px">${esc(t.hi(n))}</p>
${paragraphs.map(p => `<p style="font-size:16px;line-height:25px;margin:0 0 12px">${esc(p)}</p>`).join('')}
${list.length ? `<ol style="font-size:16px;line-height:25px;padding-left:22px;margin:0 0 12px">${list.map(x => `<li style="margin:0 0 6px">${esc(x)}</li>`).join('')}</ol>` : ''}
${button[1] ? `<a href="${esc(button[1])}" style="display:block;margin:24px 0;padding:17px 12px;background-color:#a51535;border:2px solid #89112c;border-radius:7px;color:#fff;font-weight:bold;font-size:18px;text-align:center;text-decoration:none">${esc(button[0])} &rarr;</a>` : ''}
<p style="margin:0;color:#41516a;font-size:14px;line-height:21px">Luminos · WhatsApp +852 6645 5426 · <a href="${SITE}" style="color:#41516a">luminoscorp.com</a></p>
<p style="margin:20px 0 0;color:#526175;font-size:12px">${esc(t.footer)}${unsubscribeUrl ? ` <a href="${esc(unsubscribeUrl)}" style="color:#526175">${esc(t.unsubscribe)}</a>` : ''}</p></td></tr></table></td></tr></table>`;
    const text = [t.hi(n), '', ...paragraphs, ...list.map((x, i) => `${i + 1}. ${x}`), '', button[1] ? `${button[0]}: ${button[1]}` : '', '', 'Luminos · WhatsApp +852 6645 5426', '', t.footer + (unsubscribeUrl ? ' ' + t.unsubscribe + ': ' + unsubscribeUrl : '')].join('\n');
    return {subject, html, text};
  }

  const api = {DAY, STEPS, EXPIRES, WHATSAPP, dueStep, whatsappText, email, pickLang, firstName};
  root.LuminosFollowups = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
