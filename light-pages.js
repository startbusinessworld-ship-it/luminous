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
    [...list.children].slice(+list.dataset.short).forEach(item => item.classList.add('over'));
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

// PHONES: one swipe = one section, whatever its strength (owner, 27 December). A strong swipe used to fly over the steps of the box.
// Every place the page can stop at is a point {y, end}; a section taller than the window scrolls freely from y to end.
// Computers: only the steps of the box work this way, with the wheel or the trackpad.
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const root = document.documentElement, phone = matchMedia('(max-width:650px)'), box = document.querySelector('.kb');
  const all = q => [...document.querySelectorAll(q)], topOf = el => el.getBoundingClientRect().top + scrollY;
  const boxPoints = () => all('.kb-stop').map(el => { const y = Math.round(topOf(el)); return { y, end: y }; });
  function points() {
    const max = root.scrollHeight - innerHeight, list = boxPoints();
    const dock = parseFloat(getComputedStyle(root).getPropertyValue('--dock')) || 0; // the floating buttons cover this much at the bottom
    const film = document.querySelector('main>.film-track');
    if (film) {
      const y = Math.max(0, Math.round(topOf(film))), end = Math.round(topOf(film) + film.offsetHeight - film.firstElementChild.offsetHeight);
      list.push({ y, end: y }); if (end > y + 40) list.push({ y: end, end });
    }
    all('main>.section:not(.av-a),main>:is(.gb-wrap,.hub-services),.av-a :is(.av-top,.av-low)').forEach(el => {
      const y = Math.round(topOf(el)), over = el.offsetHeight - innerHeight, offers = [...el.querySelectorAll('.offer')];
      // the offers: the title with the first one, then one swipe for each of the others
      if (offers.length) {
        const bottom = o => Math.round(topOf(o) + o.offsetHeight) + dock + 10 - innerHeight;
        let stop = null; // offers already whole on the screen (their lists are folded) share one stop
        offers.forEach((o, i) => {
          const last = !offers[i + 1] && stop && topOf(o) - y - over >= 50; // whole at the end of the section
          if (!stop || !last && bottom(o) > stop.y + 3) list.push(stop = { y: i ? Math.round(topOf(o)) - 90 : y, end: 0 });
          stop.end = Math.max(stop.y, stop.end, offers[i + 1] ? bottom(o) : y + over);
        });
        return;
      }
      // a scroll of its own only when some content is cut off, not just the empty space at the bottom
      list.push({ y, end: over - parseFloat(getComputedStyle(el.querySelector('.ways') || el).paddingBottom) + (el.matches('.gb-wrap') ? 0 : dock) > 26 ? y + over : y });
    });
    list.push({ y: max, end: max });
    return list.filter(p => p.y <= max).map(p => ({ y: p.y, end: Math.min(p.end, max) })).sort((a, b) => a.y - b.y);
  }
  let moving = 0;
  function go(to) {
    const from = scrollY, t0 = performance.now(), time = Math.min(750, 420 + Math.abs(to - from) * .35), id = ++moving;
    root.style.scrollSnapType = 'none'; root.style.scrollBehavior = 'auto';
    const step = now => {
      if (id !== moving) return;
      const t = Math.min(1, (now - t0) / time);
      scrollTo(0, from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) return requestAnimationFrame(step);
      moving = 0; root.style.scrollSnapType = root.style.scrollBehavior = '';
    };
    requestAnimationFrame(step);
  }
  /* Where a movement leads from here; null: the browser scrolls by itself (inside a tall section, or at the ends of the page) */
  function next(list, down) {
    const at = scrollY; let i = 0;
    list.forEach((p, k) => { if (p.y <= at + 3) i = k; });
    const p = list[i];
    if (!p) return null;
    // the rest of a section a little taller than the window is one more step; an opened answer or a long text scrolls freely
    const near = innerHeight * .8;
    if (down && at < p.end - 3) return p.end - at < near ? p.end : null;
    if (down) return list[i + 1]?.y ?? null;
    if (at > p.y + 24) return at - p.y < near || p.end === p.y ? p.y : null;
    return i ? list[i - 1].end : null;
  }
  const typing = () => document.activeElement?.matches('input,textarea,select');
  /* A window, the open menu, or something that scrolls by itself */
  const own = (el, down) => {
    if (document.querySelector('dialog[open],nav.open') || el.closest?.('[role=dialog],textarea,select')) return true;
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(el).overflowY) && (down ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2)) return true;
    }
    return false;
  };
  /* This script alone moves the page on a phone: the browser's own snapping is off. Safari measures it on the tall window (its bars away) while
     innerHeight is the visible part, so it pulled the page back at each swipe and the visitor stayed stuck (guarantee, 27 December) */
  const own1 = () => root.classList.toggle('by-swipe', phone.matches);
  own1(); phone.addEventListener('change', own1);
  /* After a free scroll (inside a tall section, or started sideways) the page never rests between two sections */
  let free = false, touching = false, idle = 0;
  const settle = () => {
    if (!free || touching || moving || typing()) return;
    free = false;
    const at = scrollY, list = points();
    if (list.some(p => at >= p.y - 3 && at <= p.end + 3)) return;
    const near = list.flatMap(p => [p.y, p.end]).reduce((a, b) => Math.abs(b - at) < Math.abs(a - at) ? b : a, at + 1e6);
    if (near < 1e6 + at) go(near);
  };
  addEventListener('scroll', () => { if (free) { clearTimeout(idle); idle = setTimeout(settle, 180); } }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) addEventListener(type, e => {
    touching = e.touches.length > 0;
    if (mode === 'free' && phone.matches) { free = true; clearTimeout(idle); idle = setTimeout(settle, 180); }
  }, { passive: true });
  let x0 = 0, y0 = 0, mode = '', to = null, tried = null;
  addEventListener('touchstart', e => {
    touching = true;
    mode = e.touches.length > 1 || !phone.matches ? 'free' : moving ? 'spent' : '';
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (mode === 'free') return;
    if (e.touches.length > 1) { mode = 'free'; return; }
    const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
    if (!mode) {
      if (!dx && !dy) return;
      to = Math.abs(dx) > Math.abs(dy) || !e.cancelable || typing() || (visualViewport?.scale || 1) > 1.05 || own(e.target, dy < 0) ? null : next(points(), dy < 0);
      mode = to == null ? 'free' : 'held';
      if (to == null) return;
      /* same swipe, same place, same target as just before: something holds the page, go to the following section instead */
      const down = dy < 0, at = Math.round(scrollY);
      if (tried && tried.to === to && tried.down === down && Math.abs(tried.at - at) < 4) {
        const list = points(), more = down ? list.find(p => p.y > to + 3) : list.findLast?.(p => p.y < to - 3);
        if (more) to = more.y;
      }
      tried = { to, down, at };
    }
    if (e.cancelable) e.preventDefault();
    if (mode === 'held' && Math.abs(dy) > 16) { mode = 'spent'; go(to); }
  }, { passive: false });

  /* Computers: the box, one movement of the wheel or trackpad for each step; the run-on of a movement is not a second one */
  if (!box) return;
  let last = 0, low = 0, used = 0, sum = 0;
  addEventListener('wheel', e => {
    if (phone.matches || e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || own(e.target, e.deltaY > 0)) return;
    const list = boxPoints(), end = list.at(-1).y, down = e.deltaY > 0, size = Math.abs(e.deltaY * (e.deltaMode ? 33 : 1)), now = e.timeStamp;
    const fresh = now - last > 180 || size > 12 && size > low * 2.5 && now - used > 500;
    if (fresh) { low = size; sum = 0; if (now - used > 350) used = 0; }
    low = Math.min(low, size); last = now;
    const at = scrollY, leaving = down && at >= end - 3;
    if (!moving && (leaving && !used || at > end + 3 && (down || at - size > end))) return;
    if (e.cancelable) e.preventDefault();
    /* someone who keeps turning the wheel is not held for ever */
    if (moving || used && !(now - used > 1300 && size >= 40)) return;
    if ((sum += size) < 10) return;
    const y = at > end + 3 ? end : leaving ? null : next(list, down);
    used = now; sum = 0;
    if (y != null) go(y); else if (leaving) used = 0;
  }, { passive: false });
})();

// Computers: the three offers are side by side, their lists unfold together so that they can be compared (same lines in light-pages.js and formation-pricing.js)
document.querySelectorAll('.offers .offer-all').forEach((list, i, all) => list.addEventListener('toggle', () => {
  if (matchMedia('(min-width:901px)').matches) all.forEach(other => { other.open = list.open; });
}));
