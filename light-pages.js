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

// A link to a folded text opens it
{
  const open = id => {
    const fold = id ? document.getElementById(id) : null;
    if (fold?.matches('details')) { fold.open = true; fold.scrollIntoView(); }
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) open(link.getAttribute('href').slice(1));
  });
  open(location.hash.slice(1));
}

// The floating buttons step aside while the payment cards, the bank logos or the team buttons are on screen
{
  const seen = new Set(), watch = new IntersectionObserver(entries => {
    for (const entry of entries) seen[entry.isIntersecting ? 'add' : 'delete'](entry.target);
    document.documentElement.classList.toggle('on-pay', seen.size > 0);
  });
  document.querySelectorAll('#paiements,.lite-banks,.who-act').forEach(block => watch.observe(block));
}
