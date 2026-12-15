// Open a chat only. Never send a customer's application data in this URL.
(() => {
  const messages = {
    "en": "Hello Luminos, I would like to renew my Hong Kong company. What are the next steps?",
    "fr": "Bonjour Luminos, je souhaite renouveler ma société à Hong Kong. Quelle est la marche à suivre ?",
    "es": "Hola Luminos, quiero renovar mi empresa en Hong Kong. ¿Cuáles son los pasos a seguir?",
    "zh": "您好，我想办理香港公司年审。请问需要哪些步骤？"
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
