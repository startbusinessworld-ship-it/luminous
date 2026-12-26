// Home, "Hong Kong or China?": the picture starts the video and comes back at the end.
(() => {
  const root = document.getElementById('compare');
  if (!root) return;
  const video = root.querySelector('video');
  video.controls = false;

  root.querySelector('.cmp-poster').addEventListener('click', () => {
    root.classList.add('is-playing');
    video.controls = true;
    video.play().catch(() => {});
    video.focus({ preventScroll: true });
  });
  video.addEventListener('ended', () => {
    video.controls = false;
    root.classList.remove('is-playing');
  });

  // The floating buttons step aside: the section has its own
  new IntersectionObserver(([entry]) => document.documentElement.classList.toggle('on-compare', entry.isIntersecting)).observe(root);
})();
