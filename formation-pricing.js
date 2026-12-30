(() => {
  const menu = document.getElementById('navigation');
  const toggle = document.querySelector('.menu-toggle');
  function showMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  }
  toggle.addEventListener('click', () => {
    showMenu(!menu.classList.contains('open'));
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      showMenu(false);
      toggle.focus();
    }
  });

  const form = document.querySelector('#question');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = [form.dataset.greeting];
    for (const field of form.querySelectorAll('input,textarea')) {
      if (!field.value.trim()) {
        field.value = '';
        field.reportValidity();
        return;
      }
      text.push(field.labels[0].firstChild.textContent + ' — ' + field.value.trim());
    }
    const target = new URL('https://wa.me/85266455426');
    const label = window.luminosChannel?.label;
    target.searchParams.set('text', (label ? '[' + label + '] ' : '') + text.join('\n'));
    location.assign(target.href);
  });
  form.hidden = false;
})();

// The floating buttons step aside while the offers, which have their own, are on screen.
(() => {
  const offers = document.querySelector('.offers');
  if (offers && 'IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('viewing-plans', entry.isIntersecting);
  }).observe(offers);
})();

// Computers: the three offers are side by side, their lists unfold together so that they can be compared (same lines in light-pages.js and formation-pricing.js)
document.querySelectorAll('.offers .offer-all').forEach((list, i, all) => list.addEventListener('toggle', () => {
  if (matchMedia('(min-width:901px)').matches) all.forEach(other => { other.open = list.open; });
}));
