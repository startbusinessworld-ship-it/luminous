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

// Keep links to a specific duration in sync with the native radio group.
(() => {
  const group = document.querySelector('.plan-bundle');
  if (!group) return;
  function selectLinkedPlan() {
    if (!/^#plan-[123]$/.test(location.hash)) return;
    const input = group.querySelector(location.hash);
    if (input) input.checked = true;
  }
  selectLinkedPlan();
  window.addEventListener('hashchange', selectLinkedPlan);
  group.addEventListener('change', event => {
    if (event.target.name === 'duration') {
      history.replaceState(history.state, '', '#' + event.target.id);
    }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('viewing-plans', entry.isIntersecting);
    }).observe(group);
  }
})();
