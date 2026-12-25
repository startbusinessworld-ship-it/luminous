// Shorter home and Hong Kong page (scripts/light_pages.py)

// Client reviews: the row is doubled, then moves by half its width, for ever (light-pages.css)
for (const box of document.querySelectorAll('[data-avis]')) {
  const row = box.querySelector('.avis-row'), full = box.querySelector('.avis-full');
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    for (const card of [...row.children]) {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('button')?.setAttribute('tabindex', '-1');
      row.append(copy);
    }
    box.style.setProperty('--avis-time', row.scrollWidth / 2 / 42 + 's'); // 42 pixels a second
    box.classList.add('moving');
  } else box.tabIndex = 0;
  // A long review opens whole, above the row that keeps moving
  row.addEventListener('click', event => {
    const card = event.target.closest('.avis-more')?.closest('.avis-card');
    if (!card) return;
    const parts = [...card.children].filter(part => !part.matches('button')).map(part => part.cloneNode(true));
    full.querySelector('div').replaceChildren(...parts);
    full.showModal();
  });
  full.addEventListener('click', event => { if (event.target === full) full.close(); });
}

// On a phone, long lists start short, so that their section holds on one screen
if (matchMedia('(max-width:650px)').matches) {
  for (const list of document.querySelectorAll('[data-short]')) {
    const { short, tall = short } = list.dataset; // items shown, and on a tall phone
    [...list.children].slice(innerHeight > 710 ? tall : short).forEach(item => item.classList.add('over'));
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'lite-all';
    more.textContent = list.dataset.more;
    more.addEventListener('click', () => {
      const next = list.querySelector('.over');
      list.classList.remove('is-short');
      (next?.querySelector('summary') || next)?.focus?.({ preventScroll: true });
      more.remove();
    });
    list.classList.add('is-short');
    list.after(more);
  }
}

// A link to a folded text or question opens it
{
  const open = id => {
    const fold = id ? document.getElementById(id) : null;
    if (!fold?.matches('details')) return;
    const list = fold.closest('.is-short');
    if (list) list.nextElementSibling.click();
    fold.open = true;
    fold.scrollIntoView();
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) open(link.getAttribute('href').slice(1));
  });
  open(location.hash.slice(1));
}

// The floating buttons step aside while a section that has its own buttons is under them, at the bottom of the screen
{
  const seen = new Set(), watch = new IntersectionObserver(entries => {
    for (const entry of entries) seen[entry.isIntersecting ? 'add' : 'delete'](entry.target);
    document.documentElement.classList.toggle('on-pay', seen.size > 0);
  }, { rootMargin: '-86% 0px 0px 0px' });
  document.querySelectorAll('#banking,#people,#guarantee,#pricing,#faq,#details,#resources,.lite-avis,.lite-photo,.av-low').forEach(block => watch.observe(block));
}
