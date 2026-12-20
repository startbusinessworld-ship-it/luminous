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
