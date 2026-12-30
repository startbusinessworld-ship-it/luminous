// The e-mail that carries the free guide (scripts/build_free_guide.py). Same look as the other e-mails: kit of followup-texts.js. No price in it.
const {kit, pickLang} = require('../followup-texts.js');
const SITE = 'https://www.luminoscorp.com';
const T = {
  en: {pdf: 'hong-kong-company-guide.pdf', page: '/hong-kong', subject: 'Your guide: a company in Hong Kong', eyebrow: 'Free guide', title: 'Here is your guide',
    body: ['Thank you for your interest. Your guide has 8 short pages, made for your phone.'], button: 'Open my guide', inside: 'You will find:',
    list: ['Whether a Hong Kong company is right for you.', 'The five things to prepare.', 'The four steps, up to your company documents.'],
    after: 'A question about your project? Simply reply to this email.', more: 'See what Luminos does for you', footer: 'You are receiving this email because you asked for the guide on luminoscorp.com.', unsubscribe: 'Unsubscribe'},
  fr: {pdf: 'guide-societe-hong-kong.pdf', page: '/fr/hong-kong', subject: 'Votre guide : une société à Hong Kong', eyebrow: 'Guide gratuit', title: 'Voici votre guide',
    body: ['Merci de votre intérêt. Votre guide fait 8 pages courtes, à lire sur votre téléphone.'], button: 'Ouvrir mon guide', inside: 'Vous y trouverez :',
    list: ['Si une société à Hong Kong vous convient.', 'Les cinq choses à préparer.', 'Les quatre étapes, jusqu’aux documents de votre société.'],
    after: 'Une question sur votre projet ? Répondez simplement à cet e-mail.', more: 'Voir ce que Luminos fait pour vous', footer: 'Vous recevez cet e-mail parce que vous avez demandé le guide sur luminoscorp.com.', unsubscribe: 'Se désabonner'},
  es: {pdf: 'guia-empresa-hong-kong.pdf', page: '/es/hong-kong', subject: 'Su guía: una empresa en Hong Kong', eyebrow: 'Guía gratuita', title: 'Aquí tiene su guía',
    body: ['Gracias por su interés. La guía tiene 8 páginas breves, pensadas para leer en el teléfono.'], button: 'Abrir mi guía', inside: 'En ella encontrará:',
    list: ['Si le conviene una empresa en Hong Kong.', 'Las cinco cosas que hay que preparar.', 'Los cuatro pasos, hasta los documentos de su empresa.'],
    after: '¿Tiene una pregunta sobre su proyecto? Responda a este correo.', more: 'Ver lo que Luminos hace por usted', footer: 'Recibe este correo porque pidió la guía en luminoscorp.com.', unsubscribe: 'Darse de baja'},
  zh: {pdf: 'hong-kong-company-guide-zh.pdf', page: '/zh/hong-kong', subject: '您的指南：香港公司', eyebrow: '免费指南', title: '这是您的指南',
    body: ['感谢您的关注。指南共 8 页，内容简短，适合在手机上阅读。'], button: '打开指南', inside: '指南内容：',
    list: ['香港公司是否适合您。', '需要准备的五样东西。', '从开始到拿到公司文件的四个步骤。'],
    after: '对您的项目有疑问？直接回复此邮件即可。', more: '了解 Luminos 为您做什么', footer: '您收到此邮件是因为您在 luminoscorp.com 上索取了这份指南。', unsubscribe: '退订'}
};
module.exports = function guideEmail({lang, unsubscribeUrl}) {
  const l = pickLang(lang), t = T[l], {layout, para, numbered, button, esc, FONT, RED} = kit, url = `${SITE}/downloads/${t.pdf}`, more = SITE + t.page;
  const cover = `<p style="margin:22px 0 0;text-align:center"><a href="${url}"><img src="${SITE}/media/email/guide-${l}.jpg" width="176" height="313" alt="${esc(t.button)}" style="border:0;border-radius:10px"></a></p>`;
  const content = t.body.map(para).join('') + cover + button(t.button, url, RED) + `<div style="height:14px"></div>` + para(t.inside) + numbered(t.list) + para(t.after)
    + `<p style="margin:4px 0 0;font-family:${FONT};font-size:16px"><a href="${more}" style="color:${RED};font-weight:bold;text-decoration:none">${esc(t.more)} &rarr;</a></p>`;
  return {subject: t.subject,
    html: layout({lang: l, subject: t.subject, preview: t.body[0], image: 'hong-kong.jpg', width: 600, eyebrow: t.eyebrow, title: t.title, content, footer: t.footer, unsubscribeUrl, unsubscribe: t.unsubscribe}),
    text: [...t.body, '', `${t.button}: ${url}`, '', t.inside, ...t.list.map(x => '- ' + x), '', t.after, '', `${t.more}: ${more}`, '', 'Luminos · luminoscorp.com', '', t.footer, `${t.unsubscribe}: ${unsubscribeUrl}`].join('\n')};
};
