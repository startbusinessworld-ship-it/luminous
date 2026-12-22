// Home page motion: each block comes into place as the visitor scrolls, with a little inertia, and the cards
// answer to the mouse. Decoration only: the design, the texts and the links do not change. Nothing runs with
// reduced motion, and without this file the page is simply still.
(() => {
  // Search engines read the page in one very tall window: nothing may be waiting for a scroll there.
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('ResizeObserver' in window) || innerHeight > 2600) return;
  const root = document.documentElement;
  const all = (q, el = document) => [...el.querySelectorAll(q)];
  const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const wide = () => innerWidth > 760;
  root.classList.add('motion');

  const items = [];
  // p goes from 0 (the block enters at the bottom of the window) to 1 (it has reached "to", a share of the window height).
  const add = (el, draw, { from = 1, to = .62, delay = 0, anchor = el } = {}) => {
    if (!el) return null;
    const item = { el, draw, from, to, delay, anchor, now: -1, goal: 0, rx: 0, ry: 0, trx: 0, try_: 0 };
    el.classList.add('mo');
    items.push(item);
    return item;
  };
  const out = t => 1 - (1 - t) ** 3;
  const back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const rest = (el, p) => { if (p > .999) { el.style.transform = el.style.opacity = el.style.filter = ''; return true; } return false; };

  // Titles: word after word, out of a blur.
  for (const title of all('main .section h2')) {
    const words = [], text = title.innerHTML;
    const split = node => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 1) { split(child); continue; }
        if (child.nodeType !== 3 || !child.data.trim()) continue;
        const parts = document.createDocumentFragment();
        for (const part of child.data.split(/(\s+)/)) {
          if (!part.trim()) { parts.append(part); continue; }
          const word = document.createElement('span');
          word.className = 'mo-w';
          word.textContent = part;
          words.push(word);
          parts.append(word);
        }
        child.replaceWith(parts);
      }
    };
    split(title);
    // Once in place, the title is plain text again: translation tools and search in the page read it whole.
    let whole = false;
    add(title, p => p > .999 ? (whole || root.matches('.translated-ltr,.translated-rtl') || (title.innerHTML = text), whole = true) : whole || words.forEach((word, i) => {
      const t = out(Math.min(1, Math.max(0, p * 1.7 - .7 * i / words.length)));
      word.style.transform = `translate3d(0,${(1 - t) * 46}px,0) rotate(${(1 - t) * 5}deg)`;
      word.style.opacity = t;
      if (wide()) word.style.filter = `blur(${(1 - t) * 9}px)`;
    }), { to: .7 });
  }

  const tilt = item => {
    if (!item || !mouse) return;
    const { el } = item;
    el.classList.add('mo-tilt');
    for (const name of ['mo-glare', 'mo-edge']) { const i = document.createElement('i'); i.className = name; i.setAttribute('aria-hidden', 'true'); el.append(i); }
    el.addEventListener('pointermove', event => {
      const box = el.getBoundingClientRect(), x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      item.trx = (.5 - y) * 9; item.try_ = (x - .5) * 11;
      el.classList.add('is-hot'); wake();
    });
    el.addEventListener('pointerleave', () => { item.trx = item.try_ = 0; el.classList.remove('is-hot'); wake(); });
  };
  const lean = item => item.rx || item.ry ? ` rotateX(${item.rx}deg) rotateY(${item.ry}deg)` : '';

  // Three cards dealt like a hand: stacked in the middle, then each goes to its place. On a phone they stand up one by one.
  const deal = (cards, spread) => cards.forEach((card, i) => {
    const item = add(card, p => {
      const t = out(p), u = 1 - t;
      if (rest(card, p) && !item.rx && !item.ry) return;
      const column = wide() ? 1 - i % 3 : 0;
      card.style.transform = `perspective(1200px) translate3d(${column * u * spread}%,${u * (wide() ? 130 : 70)}px,${-u * 260}px) rotateZ(${-column * u * 9}deg) rotateX(${u * (wide() ? 18 : 38)}deg)` + lean(item);
      card.style.opacity = Math.min(1, p * 2.4);
    }, { to: wide() ? .5 : .66, anchor: wide() ? card.parentElement : card });
    tilt(item);
  });
  // Side by side under the finger (phones, tablets), the service cards slide in from the right, one behind the other.
  const row = document.querySelector('.hub-grid');
  if (innerWidth > 980) deal(all('.hub-services .hub-card'), 104);
  else all('.hub-services .hub-card').forEach((card, i) => add(card, p => {
    if (rest(card, p)) return;
    const u = 1 - out(p);
    card.style.transform = `perspective(1100px) translate3d(${u * (90 + i * 60)}px,0,0) rotateY(${u * -28}deg)`;
    card.style.opacity = Math.min(1, p * 2.2);
  }, { to: .6, anchor: row }));
  all('.resource-grid').forEach(grid => { const cards = all(':scope > a', grid); for (let i = 0; i < cards.length; i += 3) deal(cards.slice(i, i + 3), 60); });

  // Hong Kong and China come from each side and meet on the "VS".
  const sides = all('.cmp-top a'), versus = document.querySelector('.cmp-vs span');
  sides.forEach((side, i) => {
    const sign = i ? 1 : -1;
    add(side, p => { if (rest(side, p)) return; const u = 1 - out(p); side.style.transform = `perspective(1100px) translate3d(${sign * u * 70}%,0,0) rotateY(${-sign * u * 48}deg)`; side.style.opacity = Math.min(1, p * 2); }, { to: .5, anchor: side.parentElement });
  });
  add(versus, p => {
    const t = Math.max(0, (p - .55) / .45);
    versus.classList.toggle('mo-ring', t > .9);
    if (rest(versus, p)) return;
    versus.style.transform = `scale(${Math.max(0, back(t))}) rotate(${(1 - t) * -200}deg)`; versus.style.opacity = t ? 1 : 0;
  }, { to: .46, anchor: sides[0] && sides[0].parentElement });

  // Pictures open like a window while the photo settles.
  for (const frame of all('.hub-who .hero-art,.office-feedback-photo>a,.review-visual>a')) {
    const image = frame.querySelector('img');
    if (!image) continue;
    add(frame, p => {
      const u = 1 - out(p);
      if (p > .999) { frame.style.clipPath = frame.style.transform = image.style.transform = ''; return; }
      frame.style.clipPath = `inset(${u * 24}% ${u * 30}% ${u * 24}% ${u * 30}% round 28px)`;
      frame.style.transform = `translate3d(0,${u * 60}px,0)`;
      image.style.transform = `scale(${1 + u * .45})`;
    }, { to: .34 });
  }

  // The services video and the step screen stand up from the floor, like the film at the top of the page.
  for (const screen of all('.hub-about .hero-video,.hub-flow .flow-stage,.contact form')) {
    const item = add(screen, p => {
      if (rest(screen, p)) return;
      const u = 1 - out(p);
      screen.style.transform = `perspective(1300px) translate3d(0,${u * 90}px,0) rotateX(${u * 46}deg) scale(${1 - u * .14})`;
      screen.style.opacity = Math.min(1, p * 2.6);
    }, { to: .42 });
    if (item) screen.style.transformOrigin = '50% 100%';
  }

  // The team turns to face the visitor.
  all('.team-portraits img').forEach((face, i) => add(face, p => {
    if (rest(face, p)) return;
    const u = 1 - out(Math.min(1, Math.max(0, p * 1.5 - i * .25)));
    face.style.transform = `perspective(900px) translate3d(0,${u * (90 + i * 30)}px,0) rotateY(${u * -70}deg)`; face.style.opacity = 1 - u * u;
  }, { to: .45, anchor: face.parentElement }));

  // Lines, one after the other.
  const lines = [['.hub-who li', 60], ['.team-points span', 40], ['.flow-list li', 70], ['.faq-list details', 60], ['.review-card', 0], ['.cmp-both', 0]];
  for (const [query, side] of lines) all('main ' + query).forEach(line => {
    const item = add(line, p => {
      if (rest(line, p) && !item.rx && !item.ry) return;
      const u = 1 - out(p);
      line.style.transform = side ? `translate3d(${u * side}px,0,0)` : `perspective(1000px) translate3d(0,${u * 60}px,0) rotateX(${u * 24}deg)` + lean(item);
      line.style.opacity = 1 - u;
    }, { to: .74 });
    if (query === '.review-card') tilt(item);
  });
  for (const text of all('main .section .eyebrow,main .section-heading>p,main .section-heading>a')) add(text, p => { if (rest(text, p)) return; const u = 1 - out(p); text.style.transform = `translate3d(0,${u * 24}px,0)`; text.style.opacity = 1 - u; }, { to: .78 });

  // A red light follows the mouse on the dark sections, and the main buttons lean towards it.
  if (mouse) {
    for (const dark of all('.hub-hero,.our-team,.hub-flow,.hub-compare,.contact.section')) {
      const light = document.createElement('i');
      light.className = 'mo-light'; light.setAttribute('aria-hidden', 'true');
      dark.classList.add('mo-dark'); dark.prepend(light);
      dark.addEventListener('pointermove', event => { const box = dark.getBoundingClientRect(); light.style.setProperty('--mx', event.clientX - box.left + 'px'); light.style.setProperty('--my', event.clientY - box.top + 'px'); dark.classList.add('is-hot'); });
      dark.addEventListener('pointerleave', () => dark.classList.remove('is-hot'));
    }
    for (const button of all('main .button:not(.hub-more),.floating-start,.floating-contact')) {
      button.addEventListener('pointermove', event => { const box = button.getBoundingClientRect(); button.style.translate = `${(event.clientX - box.left - box.width / 2) * .16}px ${(event.clientY - box.top - box.height / 2) * .28}px`; });
      button.addEventListener('pointerleave', () => { button.style.translate = ''; });
    }
  }

  const progress = document.createElement('i');
  progress.className = 'mo-line'; progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  // Positions are read without the movement itself (offsetTop ignores transforms).
  const top = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
  let running = false, end = 1, last = 0;
  const measure = () => {
    end = Math.max(1, root.scrollHeight - innerHeight);
    for (const item of items) item.top = top(item.anchor);
    wake();
  };
  // If anything goes wrong, everything is shown at once.
  const frame = now => {
    try { step(now); } catch (error) {
      root.classList.remove('motion');
      for (const el of all('.mo,.mo *')) el.style.transform = el.style.opacity = el.style.filter = el.style.clipPath = '';
      console.error(error);
    }
  };
  const step = now => {
    // Same speed on every screen, fast or slow.
    const share = 1 - .87 ** (Math.min(100, last ? now - last : 16.7) / 16.7);
    last = now;
    const h = innerHeight, y = scrollY;
    let busy = false;
    progress.style.transform = `scaleX(${Math.min(1, y / end)})`;
    for (const item of items) {
      // Near the end of the page there may be no scroll left: the block is then complete at the very bottom.
      const start = item.top - h * item.from, stop = Math.min(item.top - h * item.to, end - 2);
      item.goal = item.held ? 1 : Math.min(1, Math.max(0, (y - Math.min(start, stop - 1)) / Math.max(1, stop - Math.min(start, stop - 1))));
      const before = item.now;
      item.now = before < 0 ? item.goal : before + (item.goal - before) * share;
      if (Math.abs(item.goal - item.now) < .0008) item.now = item.goal;
      item.rx += (item.trx - item.rx) * .14; item.ry += (item.try_ - item.ry) * .14;
      if (Math.abs(item.rx - item.trx) + Math.abs(item.ry - item.try_) < .02) { item.rx = item.trx; item.ry = item.try_; }
      const leaning = item.rx !== item.lrx || item.ry !== item.lry;
      if (before !== item.now || leaning) { item.draw(item.now); item.el.classList.toggle('mo-on', item.now > 0 && item.now < 1); item.lrx = item.rx; item.lry = item.ry; busy = true; }
    }
    if (busy) requestAnimationFrame(frame); else { running = false; last = 0; }
  };
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  // Keyboard and in-page search: what is reached is shown at once.
  document.addEventListener('focusin', event => { for (const item of items) if (item.el.contains(event.target)) { item.held = true; item.now = 1; item.draw(1); } });
  measure();
})();
