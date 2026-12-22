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

// Hero trailer: starts by itself, with sound when the browser allows it. Most browsers refuse sound
// before the visitor has touched the page: it then starts muted and the first tap, click or key turns
// the sound on, from the beginning. The player controls stay hidden until the visitor clicks the video.
(() => {
  const video = document.getElementById('trailer');
  const button = document.querySelector('[data-trailer-sound]');
  if (!video || !button) return;
  const gestures = ['click', 'touchend', 'keydown'];
  const soundOn = () => {
    button.hidden = true;
    gestures.forEach(type => document.removeEventListener(type, onGesture, true));
  };
  const withSound = () => {
    video.muted = false;
    video.currentTime = 0;
    return video.play().then(soundOn);
  };
  const muted = () => {
    video.muted = true;
    button.hidden = false;
    return video.play();
  };
  function onGesture(event) {
    // A scroll gives no permission to play sound; links, buttons and pop-ups keep their own job.
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    if (event.target.closest && event.target.closest('a,button,input,select,textarea,summary,dialog,video')) return;
    const box = video.getBoundingClientRect();
    if (video.ended || box.bottom < 0 || box.top > innerHeight) return;
    withSound().catch(() => muted().catch(() => {}));
  }
  gestures.forEach(type => document.addEventListener(type, onGesture, true));
  button.addEventListener('click', () => { withSound().then(() => video.focus()).catch(() => {}); });
  // First click on the picture: show the controls (and turn the sound on, or replay, if needed) without
  // pausing. From there the player works as usual.
  const reveal = event => {
    if (video.controls) return;
    event.preventDefault();
    if (video.muted || video.ended) withSound().catch(() => {});
    // After this click is over, so that the browser does not also take it as "pause".
    setTimeout(() => { video.controls = true; }, 0);
  };
  video.style.cursor = 'pointer';
  video.tabIndex = 0;
  video.addEventListener('click', reveal);
  video.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') reveal(event); });
  withSound().catch(muted).catch(() => {
    // Autoplay refused altogether (data saver, low power mode): poster and player controls, sound ready.
    video.muted = false;
    video.controls = true;
    button.hidden = true;
  });
})();

// Comparison: "See more" opens the rows under the first one.
(() => {
  const button = document.querySelector('[data-compare-more]');
  if (!button) return;
  const table = button.closest('table');
  button.addEventListener('click', () => {
    const open = table.classList.toggle('is-open');
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? button.dataset.compareLess : button.dataset.compareMore;
    if (!open) table.scrollIntoView({ block: 'nearest' });
  });
})();

// How it works: the steps play one after the other while the section is on screen. Pointing at it
// pauses, choosing a step stops the automatic play. Nothing moves by itself with reduced motion.
(() => {
  const root = document.querySelector('[data-flow-root]');
  if (!root || !('IntersectionObserver' in window)) return;
  const items = [...root.querySelectorAll('.flow-list li')];
  const scenes = [...root.querySelectorAll('.flow-scene')];
  const duration = 7000;
  let auto = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  let index = 0, visible = false, held = false, left = duration, started = 0, timer;
  const stop = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    left -= performance.now() - started;
  };
  const run = () => {
    stop();
    root.classList.toggle('is-playing', auto);
    root.classList.toggle('is-held', held || !visible);
    if (!auto || held || !visible) return;
    started = performance.now();
    timer = setTimeout(() => { timer = null; show((index + 1) % items.length); }, Math.max(0, left));
  };
  const show = next => {
    stop();
    index = next;
    left = duration;
    items.forEach((item, i) => {
      item.classList.toggle('is-on', i === index);
      item.classList.toggle('is-past', i < index);
      item.querySelector('button').setAttribute('aria-current', i === index ? 'step' : 'false');
    });
    scenes.forEach((scene, i) => scene.classList.toggle('is-on', i === index));
    run();
  };
  const hold = value => { held = value; run(); };
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hold(true); });
  root.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') hold(false); });
  root.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) hold(true); });
  root.addEventListener('focusout', () => hold(false));
  items.forEach((item, i) => item.querySelector('button').addEventListener('click', () => { auto = false; show(i); }));
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible && !root.classList.contains('is-live')) { root.classList.add('is-live'); show(0); } else run();
  }, { threshold: 0.35 }).observe(root);
})();
