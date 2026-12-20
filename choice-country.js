// Step "How can we help?": pick Hong Kong or China first, then the service.
(() => {
  const step = document.getElementById('choice-step');
  if (!step) return;
  const panes = [...step.querySelectorAll('.choice-pane')];
  const show = name => {
    panes.forEach(p => { p.hidden = p.dataset.pane !== name; });
    const target = step.querySelector(`[data-pane="${name}"] .option`);
    if (target && name !== 'country') target.focus({preventScroll: true});
  };
  step.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => show(b.dataset.go)));
  // Back inside a country returns to the country choice, not to the previous step.
  const bindBack = () => step.querySelectorAll('.pane-back').forEach(b => { b.onclick = () => show('country'); });
  bindBack(); setTimeout(bindBack, 0);
  // Reset to the country choice each time the step is shown again.
  new MutationObserver(() => { if (!step.hidden) show('country'); }).observe(step, {attributes: true, attributeFilter: ['hidden']});
  const messages = {
    en: 'Hello Luminos, I would like to renew my company in mainland China. Could you send me a quote?',
    fr: 'Bonjour Luminos, je souhaite renouveler ma société en Chine continentale. Pouvez-vous m’envoyer un devis ?',
    es: 'Hola Luminos, quisiera renovar mi empresa en China continental. ¿Podrían enviarme un presupuesto?',
    zh: '您好，我想为我在中国内地的公司办理年审，请问可以报价吗？'
  };
  const refresh = () => {
    const lang = (document.querySelector('.locale-picker select')?.value || document.documentElement.lang || 'en').slice(0, 2);
    const text = messages[lang] || messages.en;
    step.querySelectorAll('[data-renew-china]').forEach(a => { a.href = 'https://wa.me/85266455426?text=' + encodeURIComponent(text); });
  };
  refresh();
  step.querySelectorAll('[data-renew-china]').forEach(a => { a.addEventListener('pointerdown', refresh); a.addEventListener('focus', refresh); a.addEventListener('click', refresh); });
})();
