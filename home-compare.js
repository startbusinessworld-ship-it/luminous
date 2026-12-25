// Home, "Hong Kong or China?": the video and the table work together. While the video talks about a country,
// its column stands out and the matching row lights up. The times come from CUES in scripts/compare_copy.py.
(() => {
  const root = document.getElementById('compare');
  if (!root) return;
  const video = root.querySelector('video'), table = root.querySelector('.cmp-table'), more = root.querySelector('.cmp-more');
  const cues = JSON.parse(root.dataset.cues);
  video.controls = false;

  function follow() {
    const cue = video.ended ? null : cues.filter(c => c[0] <= video.currentTime).pop();
    const [, side, row] = cue || [];
    root.classList.toggle('is-hk', side === 'hk');
    root.classList.toggle('is-cn', side === 'cn');
    root.querySelectorAll('[data-row]').forEach(r => r.classList.toggle('is-now', !!row && r.dataset.row === row));
  }

  function start(at) {
    root.classList.add('is-playing');
    video.controls = true;
    // play() comes first: iPhones only accept it straight from the tap
    video.play().catch(() => {});
    if (at === undefined) return;
    if (video.readyState) video.currentTime = at;
    else video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true });
  }

  ['timeupdate', 'seeked'].forEach(type => video.addEventListener(type, follow));
  video.addEventListener('ended', () => {
    follow();
    video.controls = false;
    root.classList.remove('is-playing');
  });
  root.querySelector('.cmp-poster').addEventListener('click', () => { start(); video.focus({ preventScroll: true }); });
  root.querySelectorAll('.cmp-jump').forEach(b => b.addEventListener('click', () => start(+b.dataset.at)));

  more.addEventListener('click', () => {
    const open = table.classList.toggle('is-open');
    more.setAttribute('aria-expanded', open);
    more.textContent = open ? more.dataset.less : more.dataset.more;
    if (!open) table.scrollIntoView({ block: 'nearest' });
  });

  // The floating buttons step aside while this section's own buttons are on screen
  const shown = new Set();
  const own = new IntersectionObserver(entries => {
    entries.forEach(e => shown[e.isIntersecting ? 'add' : 'delete'](e.target));
    document.documentElement.classList.toggle('on-compare', shown.size > 0);
  });
  root.querySelectorAll('.cmp-go,.cmp-both a').forEach(q => own.observe(q));
})();
