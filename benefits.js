/* Benefits: tabs (click, arrow keys, swipe). data-auto: goes on by itself while on screen, until the visitor touches it. */
document.querySelectorAll('[data-av]').forEach(box => {
  const tabs = [...box.querySelectorAll('[role=tab]')], panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const auto = 'auto' in box.dataset && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  let now = 0, timer = 0, touched = false, x = null, y = 0;
  const show = i => {
    now = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === now); t.tabIndex = k === now ? 0 : -1; panels[k].hidden = k !== now; });
  };
  const stop = () => { clearInterval(timer); timer = 0; box.classList.remove('auto'); };
  const hand = i => { touched = true; stop(); show(i); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => hand(i));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); hand(now + d); tabs[now].focus(); }
    });
  });
  const area = panels[0].parentNode;
  area.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  area.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) hand(now + (dx < 0 ? 1 : -1));
  });
  if (auto) new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !touched && !timer) { box.classList.add('auto'); timer = setInterval(() => show(now + 1), 7000); }
    else if (!e.isIntersecting) stop();
  }, { threshold: .5 }).observe(box);
});
