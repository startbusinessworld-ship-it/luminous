// Opens the "Set up my company" chooser (Hong Kong / China / visa). Without the dialog
// API the links fall back to the #choose anchor, which still lists the three options.
(() => {
  const dialog = document.getElementById('choose');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-chooser]');
    if (!trigger) return;
    event.preventDefault();
    dialog.showModal();
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  if (location.hash === '#choose') dialog.showModal();
})();

// Hero trailer: swap the poster for the YouTube player on click (plain link without JavaScript).
(() => {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-trailer]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.trailer}?autoplay=1&rel=0&playsinline=1&hl=${link.dataset.lang}`;
    frame.title = link.getAttribute('aria-label');
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    link.replaceWith(frame);
    frame.focus();
  });
})();
