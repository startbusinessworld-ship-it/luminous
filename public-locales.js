(() => {
  const lang = document.documentElement.dataset.publicLang;
  if (!lang) return;
  try { localStorage.setItem('lum_lang', lang); } catch {}
  for (const menu of document.querySelectorAll('.public-locales')) {
    for (const link of menu.querySelectorAll('a[hreflang]')) {
      const target = new URL(link.href);
      target.search = location.search;
      if (location.hash && menu.dataset.sharedAnchors === 'true') target.hash = location.hash;
      link.href = target.href;
    }
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); }
    });
    document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
  }
})();
