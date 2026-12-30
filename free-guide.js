// Free guide by e-mail: the address goes to /api/project-lead (lib/newsletter.js), which sends the guide (lib/guide-email.js).
// The block is written in the home, Hong Kong and /free-guide pages. On the articles this file adds it before the footer: floating-actions.js
// loads it there, never on the locked articles. The words come from scripts/build_free_guide.py: change them there.
(() => {
  const T = {"en": {"kicker": "Free guide", "h": "Your company in Hong Kong: the short guide", "p": "Is it for you, what to prepare, how it works. 8 pages, made for your phone.", "field": "Your email address", "send": "Send me the guide", "wait": "Sending…", "leave": "We send you the guide, then our news and offers. Unsubscribe at any time.", "privacy": "Privacy", "wrong": "This address doesn’t look right. Please check it.", "fail": "It didn’t work. Please try again in a moment.", "done": "Your guide is on its way", "sent": "We have just sent it to {}. Nothing after two minutes? Look in your spam folder.", "ready": "Your guide is ready", "here": "Open it here:", "open": "Open the guide", "alt": "Cover of the guide", "pdf": "/downloads/hong-kong-company-guide.pdf"}, "fr": {"kicker": "Guide gratuit", "h": "Votre société à Hong Kong : le petit guide", "p": "Est-ce pour vous, quoi préparer, comment ça se passe. 8 pages, faites pour votre téléphone.", "field": "Votre adresse e-mail", "send": "Recevoir le guide", "wait": "Envoi…", "leave": "Nous vous envoyons le guide, puis nos actualités et nos offres. Désinscription à tout moment.", "privacy": "Confidentialité", "wrong": "Cette adresse ne semble pas correcte. Vérifiez-la.", "fail": "L’envoi n’a pas marché. Réessayez dans un instant.", "done": "Votre guide est en route", "sent": "Nous venons de l’envoyer à {}. Rien au bout de deux minutes ? Regardez dans vos indésirables.", "ready": "Votre guide est prêt", "here": "Ouvrez-le ici :", "open": "Ouvrir le guide", "alt": "Couverture du guide", "pdf": "/downloads/guide-societe-hong-kong.pdf"}, "es": {"kicker": "Guía gratuita", "h": "Su empresa en Hong Kong: la guía breve", "p": "Si es para usted, qué preparar y cómo funciona. 8 páginas pensadas para su teléfono.", "field": "Correo electrónico", "send": "Recibir la guía", "wait": "Enviando…", "leave": "Le enviamos la guía y, después, nuestras noticias y ofertas. Baja en cualquier momento.", "privacy": "Privacidad", "wrong": "Este correo no parece correcto. Conviene revisarlo.", "fail": "No ha funcionado. Inténtelo de nuevo en un momento.", "done": "Su guía está en camino", "sent": "Acabamos de enviarla a {}. ¿No ha llegado en dos minutos? Mire en su carpeta de spam.", "ready": "Su guía está lista", "here": "Ábrala aquí:", "open": "Abrir la guía", "alt": "Portada de la guía", "pdf": "/downloads/guia-empresa-hong-kong.pdf"}, "zh": {"kicker": "免费指南", "h": "您的香港公司：简明指南", "p": "适合谁、需要准备什么、如何办理。共 8 页，专为手机阅读设计。", "field": "您的邮箱地址", "send": "获取指南", "wait": "正在发送…", "leave": "我们会把指南发送给您，之后还会发送资讯和优惠。可随时退订。", "privacy": "隐私政策", "wrong": "邮箱地址似乎有误，请检查。", "fail": "发送失败，请稍后再试。", "done": "指南已发出", "sent": "我们刚刚把指南发送到 {}。两分钟后仍未收到？请查看垃圾邮件文件夹。", "ready": "您的指南已准备好", "here": "点击打开：", "open": "打开指南", "alt": "指南封面", "pdf": "/downloads/hong-kong-company-guide-zh.pdf"}};
  const code = (document.documentElement.lang || 'en').slice(0, 2), lang = T[code] ? code : 'en', c = T[lang];
  const block = () => `<div class="fg"><div class="fg-txt"><p class="fg-k">${c.kicker}</p><h2>${c.h}</h2><p class="fg-p">${c.p}</p>
<form class="fg-form" data-guide-form novalidate><div class="fg-row"><input name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="${c.field}" aria-label="${c.field}" required><button type="submit">${c.send}</button></div>
<div class="fg-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><p class="fg-note" role="status">${c.leave} <a href="/privacy">${c.privacy}</a></p></form></div>
<div class="fg-pic">${[5, 4, 1].map(n => `<img src="/photos/guide/${lang}-${n}.webp" alt="${n === 1 ? c.alt : ''}" width="486" height="864" loading="lazy" decoding="async">`).join('')}</div></div>`;

  function start(form) {
    const input = form.elements.email, button = form.querySelector('button'), note = form.querySelector('[role=status]'), rest = note.innerHTML;
    const error = text => { note.classList.toggle('is-error', !!text); input.toggleAttribute('aria-invalid', !!text); if (text) note.textContent = text; else note.innerHTML = rest; };
    input.addEventListener('input', () => { if (note.classList.contains('is-error')) error(''); });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error(c.wrong); input.focus(); return; }
      button.disabled = true; button.textContent = c.wait;
      let answer = null;
      try {
        const response = await fetch('/api/project-lead', {method: 'POST', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({kind: 'guide', email, website: form.elements.website.value, lang, page: location.pathname})});
        answer = await response.json();
      } catch {}
      if (!answer?.saved) { button.disabled = false; button.textContent = c.send; error(c.fail); return; }
      // The address is typed by the visitor: written as text, never as HTML
      const box = document.createElement('div'), title = document.createElement('strong'), text = document.createElement('p');
      box.className = 'fg-done'; box.tabIndex = -1; box.setAttribute('role', 'status');
      title.textContent = answer.sent ? c.done : c.ready;
      text.textContent = answer.sent ? c.sent.replace('{}', email) : c.here;
      box.append(title, text);
      // The message could not leave: nobody goes away without the guide
      if (!answer.sent) { const link = document.createElement('a'); link.href = c.pdf; link.target = '_blank'; link.rel = 'noopener'; link.textContent = c.open; box.append(link); }
      form.replaceWith(box); box.focus({preventScroll: true});
    });
  }
  function run() {
    const footer = document.querySelector('body>footer');
    if (!document.querySelector('[data-guide-form]') && footer) {
      const place = document.createElement('aside');
      place.className = 'fg-aside'; place.setAttribute('aria-label', c.kicker); place.innerHTML = block();
      footer.before(place);
    }
    document.querySelectorAll('[data-guide-form]').forEach(start);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
