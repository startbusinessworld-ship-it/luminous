/* Floating WhatsApp button: a short form (email + WhatsApp number + pre-filled message)
   before WhatsApp opens. The contact is saved as an enquiry (topic "WhatsApp") for the admin,
   then WhatsApp opens with the message and the Google Ads "WhatsApp click" conversion fires. */
(function () {
  if (window.luminosWaForm) return;
  window.luminosWaForm = true;
  var NUMBER = '85266455426';
  // /start and /formation get their language after this script has loaded: read it when the form opens.
  var pageLang = function () { return (document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); };
  var lang = pageLang();
  var path = location.pathname.replace(/^\/(fr|es|zh)(?=\/|$)/, '') || '/';
  var service = /china-visa/.test(path) ? 'china_visa' : /^\/china/.test(path) ? 'china' : 'hong_kong';
  var generic = path === '/' || path === '/index.html';

  var T = {
    en: {title: 'Chat with us on WhatsApp', lead: 'Leave your email and WhatsApp number, then send your message. Our team replies quickly.',
      email: 'Email', phone: 'WhatsApp number', phoneHint: '+33 6 12 34 56 78', msg: 'Your message', send: 'Open WhatsApp', close: 'Close',
      errEmail: 'Please enter a valid email.', errPhone: 'Please enter your WhatsApp number with the country code.',
      m: {generic: 'Hello Luminos, I have a question about your services.', hong_kong: 'Hello Luminos, I would like to set up my company in Hong Kong. Can you help me?',
        china: 'Hello Luminos, I would like to set up my company in mainland China. Can you help me?', china_visa: 'Hello Luminos, I would like to get a visa for China. Can you help me?'}},
    fr: {title: 'Discutons sur WhatsApp', lead: 'Laissez votre e-mail et votre numéro WhatsApp, puis envoyez votre message. Notre équipe vous répond rapidement.',
      email: 'E-mail', phone: 'Numéro WhatsApp', phoneHint: '+33 6 12 34 56 78', msg: 'Votre message', send: 'Ouvrir WhatsApp', close: 'Fermer',
      errEmail: 'Saisissez un e-mail valide.', errPhone: 'Saisissez votre numéro WhatsApp avec l’indicatif du pays.',
      m: {generic: 'Bonjour Luminos, j’ai une question sur vos services.', hong_kong: 'Bonjour Luminos, je souhaite créer ma société à Hong Kong. Pouvez-vous m’aider ?',
        china: 'Bonjour Luminos, je souhaite créer ma société en Chine continentale. Pouvez-vous m’aider ?', china_visa: 'Bonjour Luminos, je souhaite obtenir un visa pour la Chine. Pouvez-vous m’aider ?'}},
    es: {title: 'Hablemos por WhatsApp', lead: 'Deje su e-mail y su número de WhatsApp y envíe su mensaje. Nuestro equipo responde rápido.',
      email: 'E-mail', phone: 'Número de WhatsApp', phoneHint: '+34 612 34 56 78', msg: 'Su mensaje', send: 'Abrir WhatsApp', close: 'Cerrar',
      errEmail: 'Introduzca un e-mail válido.', errPhone: 'Introduzca su número de WhatsApp con el prefijo del país.',
      m: {generic: 'Hola Luminos, tengo una pregunta sobre sus servicios.', hong_kong: 'Hola Luminos, quiero crear mi empresa en Hong Kong. ¿Pueden ayudarme?',
        china: 'Hola Luminos, quiero crear mi empresa en China continental. ¿Pueden ayudarme?', china_visa: 'Hola Luminos, quiero obtener un visado para China. ¿Pueden ayudarme?'}},
    zh: {title: '通过 WhatsApp 联系我们', lead: '留下您的邮箱和 WhatsApp 号码，然后发送消息。我们的团队会尽快回复。',
      email: '邮箱', phone: 'WhatsApp 号码', phoneHint: '+86 138 0000 0000', msg: '您的留言', send: '打开 WhatsApp', close: '关闭',
      errEmail: '请输入有效的邮箱。', errPhone: '请输入带国家区号的 WhatsApp 号码。',
      m: {generic: '您好 Luminos，我想咨询你们的服务。', hong_kong: '您好 Luminos，我想在香港注册公司，可以帮我吗？',
        china: '您好 Luminos，我想在中国内地注册公司，可以帮我吗？', china_visa: '您好 Luminos，我想办理中国签证，可以帮我吗？'}}
  };
  var L = T[lang] || T.en;

  var css = '.waf{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:flex-end;padding:20px;background:#0c142559}' +
    '.waf[hidden]{display:none}' +
    '.waf-box{position:relative;width:min(380px,100%);background:#fff;color:#101827;border-radius:16px;box-shadow:0 24px 60px #0c142540;padding:22px 22px 20px;font:15px/1.45 "DM Sans",Arial,sans-serif;margin-bottom:84px}' +
    '.waf-h{display:flex;align-items:center;gap:10px;margin:0 30px 6px 0;font-size:19px;font-weight:600;letter-spacing:-.2px}' +
    '.waf-h i{display:inline-flex;width:34px;height:34px;border-radius:50%;background:#25D366;align-items:center;justify-content:center;flex:none}' +
    '.waf-h svg,.waf-send svg{width:20px;height:20px;flex:none}' +
    '.waf form{display:block;margin:0;padding:0;border:0;background:none;box-shadow:none;max-width:none;width:auto}' +
    '.waf p{margin:0 0 14px;color:#59667B;font-size:14px}' +
    '.waf label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}' +
    '.waf input,.waf textarea{width:100%;box-sizing:border-box;border:1px solid #d5dae3;border-radius:9px;padding:10px 12px;font:inherit;color:inherit;background:#F6F8FC}' +
    '.waf textarea{min-height:78px;resize:vertical}' +
    '.waf input:focus,.waf textarea:focus{outline:2px solid #25D366;border-color:#25D366;background:#fff}' +
    '.waf-err{color:#D91E43;font-size:13px;margin:8px 0 0;min-height:0}' +
    '.waf-send{margin-top:14px;width:100%;border:0;border-radius:9px;background:#25D366;color:#fff;font:600 16px/1 "DM Sans",Arial,sans-serif;padding:14px;cursor:pointer;display:flex;gap:8px;align-items:center;justify-content:center}' +
    '.waf-send:hover{background:#1ebe5b}' +
    '.waf-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:50%;background:#F6F8FC;color:#59667B;font-size:20px;line-height:1;cursor:pointer}' +
    '@media(max-width:650px){.waf{align-items:flex-end;justify-content:center;padding:12px}.waf-box{margin-bottom:0}}';

  var ICON = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.5-4-.1-.2-1-1.4-1-2.6s.7-1.9.9-2.1c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1 1 2 1.3 2.3 1.4.3.2.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.1z"/></svg>';

  var root, form;
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div');
    root.className = 'waf'; root.hidden = true;
    root.innerHTML = '<div class="waf-box" role="dialog" aria-modal="true" aria-labelledby="waf-title">' +
      '<button class="waf-x" type="button" aria-label="' + L.close + '">×</button>' +
      '<h2 class="waf-h" id="waf-title"><i>' + ICON + '</i><span></span></h2><p></p>' +
      '<form novalidate><label for="waf-email"></label><input id="waf-email" type="email" autocomplete="email" required>' +
      '<label for="waf-phone"></label><input id="waf-phone" type="tel" autocomplete="tel" inputmode="tel" required>' +
      '<label for="waf-msg"></label><textarea id="waf-msg" maxlength="1500"></textarea>' +
      '<div class="waf-err" role="alert"></div><button class="waf-send" type="submit">' + ICON + '<span></span></button></form></div>';
    root.querySelector('.waf-h span').textContent = L.title;
    root.querySelector('.waf-box > p').textContent = L.lead;
    root.querySelector('label[for=waf-email]').textContent = L.email;
    root.querySelector('label[for=waf-phone]').textContent = L.phone;
    root.querySelector('#waf-phone').placeholder = L.phoneHint;
    root.querySelector('label[for=waf-msg]').textContent = L.msg;
    root.querySelector('.waf-send span').textContent = L.send;
    root.querySelector('#waf-msg').value = given = L.m[generic ? 'generic' : service];
    try {
      var saved = JSON.parse(localStorage.getItem('lum_wa_contact') || '{}');
      if (saved.email) root.querySelector('#waf-email').value = saved.email;
      if (saved.phone) root.querySelector('#waf-phone').value = saved.phone;
    } catch (e) {}
    document.body.appendChild(root);
    form = root.querySelector('form');
    root.querySelector('.waf-x').addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !root.hidden) close(); });
    form.addEventListener('submit', submit);
  }
  var opener, given;
  function open(e, link) {
    e.preventDefault();
    opener = link;
    if (lang !== pageLang()) {
      lang = pageLang(); L = T[lang] || T.en;
      if (root) { root.remove(); root = null; }
    }
    if (!root) build();
    var preset = '';
    try { preset = (new URL(link.href).searchParams.get('text') || '').replace(/^\[[^\]]*\]\s*/, ''); } catch (x) {}
    // Closed and opened again: a message the visitor has started to write stays.
    var box = root.querySelector('#waf-msg');
    if (!box.value.trim() || box.value === given) box.value = given = preset || L.m[generic ? 'generic' : service];
    root.hidden = false;
    var first = root.querySelector('#waf-email');
    (first.value ? root.querySelector('#waf-msg') : first).focus();
  }
  function close() { root.hidden = true; if (opener) opener.focus(); }

  function submit(e) {
    e.preventDefault();
    var email = root.querySelector('#waf-email').value.trim();
    var phone = root.querySelector('#waf-phone').value.trim();
    var msg = root.querySelector('#waf-msg').value.trim() || L.m[generic ? 'generic' : service];
    var err = root.querySelector('.waf-err');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = L.errEmail; root.querySelector('#waf-email').focus(); return; }
    if ((phone.match(/\d/g) || []).length < 7) { err.textContent = L.errPhone; root.querySelector('#waf-phone').focus(); return; }
    err.textContent = '';
    try { localStorage.setItem('lum_wa_contact', JSON.stringify({email: email, phone: phone})); } catch (x) {}

    // Open WhatsApp right away (inside the click, so the browser does not block it).
    var label = window.luminosChannel && window.luminosChannel.label;
    var ref = window.luminosRef ? window.luminosRef() : '';
    if (ref) label = 'Partenaire ' + ref;
    var text = (label ? '[' + label + '] ' : '') + msg;
    var url = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(text);
    var win = window.open(url, '_blank');
    if (win) { try { win.opener = null; } catch (x) {} }
    if (window.luminosWaConversion) window.luminosWaConversion();

    var body = JSON.stringify({kind: 'enquiry', email: email, phone: phone, service: service, topic: 'WhatsApp',
      message: msg, page: (location.pathname + (label ? ' · ' + label : '')).slice(0, 120), lang: lang});
    try {
      fetch('/api/project-lead', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: body, keepalive: true}).catch(function () {});
    } catch (x) {}
    root.hidden = true;
    given = root.querySelector('#waf-msg').value;
    if (!win) location.href = url;
  }

  // Every link to the Luminos WhatsApp number opens the form first.
  var OURS = /^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i;
  function isOurs(a) {
    if (!a || a.hasAttribute('data-wa-direct') || a.closest('#form-status')) return false;
    var href = a.getAttribute('href') || '';
    return OURS.test(href) && href.indexOf(NUMBER) !== -1;
  }
  window.luminosWaFormHandles = isOurs;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (isOurs(a)) open(e, a);
  });
})();
