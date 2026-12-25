// Open a chat only. Never send a customer's application data in this URL.
(() => {
  const messages = {
    "en": "Hello Luminos, I would like to renew my Hong Kong company. How does it work, and what is included?",
    "fr": "Bonjour Luminos, je souhaite renouveler ma société à Hong Kong. Comment ça se passe et que comprend le renouvellement ?",
    "es": "Hola Luminos, quisiera renovar mi empresa en Hong Kong. ¿Cómo funciona y qué incluye la renovación?",
    "zh": "您好，我想为我的香港公司办理年审。请问流程是怎样的？包含哪些服务？"
  };
  function whatsApp(locale) {
    const text = Object.hasOwn(messages, locale) ? messages[locale] : messages.en;
    return 'https://wa.me/85266455426?text=' + encodeURIComponent(text);
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = whatsApp;
    return;
  }
  const params = new URLSearchParams(location.search);
  function destination() {
    const locale = document.querySelector('.locale-picker select')?.value ||
      params.get('lang') || document.documentElement.lang;
    return whatsApp(locale);
  }
  function refresh() {
    document.querySelectorAll('[data-renew-contact]').forEach(link => { link.href = destination(); });
  }
  refresh();
  document.querySelector('.locale-picker select')?.addEventListener('change', refresh);
  if (document.getElementById('renewal-title') || ['service','plan','type'].some(key => params.get(key) === 'renewal')) {
    location.replace(destination());
  }
})();
