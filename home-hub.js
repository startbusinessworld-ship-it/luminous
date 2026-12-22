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

// Hero trailer: the video starts by itself, muted (browsers refuse autoplay with sound).
// The button restarts it from the beginning with sound and shows the normal player controls.
(() => {
  const video = document.getElementById('trailer');
  const button = document.querySelector('[data-trailer-sound]');
  if (!video || !button) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    video.muted = false;
    video.currentTime = 0;
    video.controls = true;
    button.hidden = true;
    video.play().catch(() => {});
    video.focus();
  });
  video.addEventListener('ended', () => { video.controls = true; });
  // Autoplay refused (data saver, low power mode): leave the first frame with the player controls.
  const start = video.play();
  if (start) start.catch(() => { video.controls = true; });
})();
