/* Home page and Hong Kong pages, scene by scene down to the section LAST; below it the page scrolls as usual. Each section stays on screen for a while and the scroll plays it: a scene is a function
   of one number, p, from 0 (the section has just filled the window) to 1 (it leaves), so scrolling up plays it
   backwards. e, from 0 to 1, is the moment before: the section comes up from the bottom of the window.
   x, from 0 to 1, is the moment after: it folds away through the top, and unfolds when the visitor comes back up.
   At p = 1 every section is exactly the normal one: same texts, same links, same layout.
   The class "scenes" is set in the page head, never with reduced motion nor in the very tall
   window search engines read the page with: nothing runs then. */
(() => {
const root = document.documentElement;
if (!root.classList.contains('scenes')) return;
const $ = (q, el = document) => el.querySelector(q), all = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = x => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3;
const hk = !!$('.hk-hero');
/* The last section played by the scroll (its id). The ones below only get light entrances: see lightEntrances.
   To move the limit, change the id: every section of the home still has its scene */
const LAST = document.getElementById(hk ? 'hero' : 'testimonials');
const touch = matchMedia('(pointer:coarse)').matches;
/* Time to read. PACE: how much scroll a scene takes (1 = the lengths written below). PLAY: the scene is over
   at this share of its scroll, and the section then stays still, complete, before it leaves */
const PACE = 1.7, PLAY = .86;
let W = 0, H = 0, tall = false, dirty = true, y = scrollY;

/* ---- Tools for the scenes ---- */
const el3 = (el, transform, opacity = 1) => { el.style.transform = transform; el.style.opacity = opacity >= 1 ? '' : opacity; };
/* A text or a line comes in from below (or from the side) */
const come = (el, t, dy = 40, dx = 0) => el && el3(el, t >= 1 ? '' : `translate3d(${(1 - out(t)) * dx}px,${(1 - out(t)) * dy}px,0)`, t);
/* Several, one after the other, between a and b */
const line = (els, p, a, b, dy, dx) => els.forEach((el, i) => { const s = (b - a) / (els.length + 1); come(el, seg(p, a + i * s, a + (i + 2) * s), dy, dx); });
/* An element goes from "big", somewhere in the window, to its own place in the page. t: 0 = big, 1 = in place */
function dock(S, el, t, big) {
  if (!el) return;
  el.classList.toggle('sc-up', t < 1);
  if (t >= 1) { el3(el, ''); return; }
  const b = S.box(el), k = ease(t), s = Math.exp(lerp(Math.log(big.s), 0, k));
  const dx = (big.x - b.x - b.w / 2) * (1 - k), dy = (big.y - S.pin - b.y - b.h / 2) * (1 - k);
  el3(el, `perspective(1600px) translate3d(${dx}px,${dy}px,0) scale(${s}) rotateY(${(big.ry || 0) * (1 - k)}deg) rotateZ(${(big.rz || 0) * (1 - k)}deg)`, big.o ?? 1);
}
const cover = b => Math.max(W / b.w, H / b.h) * 1.02;
/* A card is shown to the visitor, large, in the middle of the window, then goes to its place */
function show(S, el, p, a, b, side = 1, share = .74) {
  if (!el) return 0;
  const box = S.box(el), t = seg(p, a, b), came = out(clamp(t / .3)), go = seg(t, .58, 1);
  const s = Math.min(H * share / box.h, W * .88 / box.w, 2.4);
  dock(S, el, go, { x: W / 2 + (1 - came) * W * .75 * side, y: H * .53, s, ry: (1 - came) * -60 * side, rz: (1 - came) * 5 * side, o: clamp(t * 12) });
  return came * (1 - ease(go));
}
/* Titles: word after word */
function words(title) {
  if (!title) return () => {};
  const list = [];
  const split = node => { for (const c of [...node.childNodes]) {
    if (c.nodeType === 1) { split(c); continue; }
    if (c.nodeType !== 3 || !c.data.trim()) continue;
    const f = document.createDocumentFragment();
    for (const part of c.data.split(/(\s+)/)) {
      if (!part.trim()) { f.append(part); continue; }
      const w = document.createElement('span'); w.className = 'sc-w'; w.textContent = part; list.push(w); f.append(w);
    }
    c.replaceWith(f);
  } };
  split(title);
  return t => list.forEach((w, i) => { const k = out(clamp(t * 1.8 - .8 * i / list.length)); el3(w, k >= 1 ? '' : `translate3d(0,${(1 - k) * 60}px,0) rotate(${(1 - k) * 5}deg)`, k); });
}

/* ---- The scenes ---- */
const scenes = [];
/* len = how long the section stays, in % of the window height (computer, phone).
   key = what must be on screen during the scene when the section is taller than the window (one for all, or computer and phone).
   A length of 0 on a phone: the section scrolls as usual and its parts come in one by one. */
function scene(id, len, make, key) {
  const el = document.getElementById(id) || $(id.startsWith('.') ? id : '#none');
  if (!el || LAST.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) return;
  let track = el.parentElement;
  if (!track.classList.contains('film-track')) { track = document.createElement('div'); el.replaceWith(track); track.append(el); }
  track.classList.add('sc-track');
  /* A length of 0 everywhere: not pinned at all */
  if (len[0] || len[1] || id === 'hero') el.classList.add('sc'); else el.style.position = 'relative';
  if (getComputedStyle(el).color === 'rgb(255, 255, 255)') el.classList.add('sc-dark');
  const veil = document.createElement('i'); veil.className = 'sc-veil'; veil.setAttribute('aria-hidden', 'true'); el.append(veil);
  const S = { el, track, len, key, pin: 0, top: 0, run: 1, boxes: new Map(), last: '',
    veil: v => { veil.style.opacity = v; },
    /* Place in the section, without the movement itself (offsetTop ignores transforms) */
    box(q) {
      let b = S.boxes.get(q);
      if (!b) { b = { x: 0, y: 0, w: q.offsetWidth, h: q.offsetHeight }; for (let n = q; n && n !== el; n = n.offsetParent) { b.x += n.offsetLeft; b.y += n.offsetTop; } S.boxes.set(q, b); }
      return b;
    },
    /* What is still under the window during the scene comes in later, when the page moves on */
    late: q => S.box(q).y + S.pin > H * .95,
    seen: (q, far = .24) => seg(y + H - (S.top + S.run + S.pin) - S.box(q).y - S.pin, 0, H * far) };
  S.draw = make(S, q => $(q, el), q => all(q, el).filter(n => n.offsetWidth));
  scenes.push(S);
}
/* Lines of a section: with the scene if they are in the window, on their own if they are below */
const flow = (S, els, p, a, b, dy, dx) => { const now = els.filter(q => !S.late(q)); line(now, p, a, b, dy, dx); els.forEach(q => { if (S.late(q)) come(q, S.seen(q), dy, dx); }); };

/* 1. The film stays full screen and goes on; the title and the buttons come up over it */
const video = document.getElementById('trailer');
/* A visitor from a Google ad gets the title and the buttons at once */
let filmOff = false;
const direct = /[?&](gclid|gbraid|wbraid|gad_source)=/.test(location.search);
/* On an upright phone: the title and the two buttons are there at once, under the film (same query in scroll-scenes.css) */
const upright = matchMedia('(max-width:680px) and (max-aspect-ratio:7/10)');
/* The scroll of the hero: the title with the e-mail field (NEWS = fully there, HOLD = until then), then the buttons take the place of the field */
const NEWS = .64, HOLD = .82;
scene('hero', direct ? [0, 0] : [138, 128], (S, one) => {
  S.held = direct;
  /* The field and its arrow, and the buttons, share one place (.hero-swap in newsletter.css) */
  const form = one('.hero-news'), actions = one('.actions'), swap = document.createElement('div'), next = document.createElement('div'), more = one('[data-film-enter]').cloneNode(true);
  swap.className = 'hero-swap'; next.className = 'hero-next';
  actions.before(swap);
  const news = document.createElement('div');
  news.append(form, more); next.append(actions, ...(hk ? [one('.hero-assurance')] : []));
  swap.append(news, next);
  /* First screen, over the film: start, and sign in (the floating button and the link of the menu, side by side) */
  const entry = document.createElement('div');
  entry.className = 'hero-entry';
  for (const [link, look] of [[$('.floating-start'), 'button'], [$('#navigation a[href^="/login"]'), 'hero-login']]) if (link) { const a = link.cloneNode(true); a.className = look; entry.append(a); }
  one('.trailer-sound').after(entry);
  S.head = () => $('.site-header').offsetHeight;
  const shade = document.createElement('i'), bar = one('.film-bar'), texts = [...(hk ? ['.eyebrow', 'h1', '.lead'] : ['h1']).map(one), news];
  shade.className = 'sc-shade'; shade.setAttribute('aria-hidden', 'true');
  one('[data-film]').append(shade);
  video.loop = true;
  /* Phones: the film alone, full size, with its sound. The iPhone only opens its own player */
  const wide = one('[data-film-wide]');
  bar.append(wide);
  wide.addEventListener('click', async () => {
    video.muted = false;
    if (!video.requestFullscreen) { video.webkitEnterFullscreen?.(); return; }
    try { await video.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) {}
  });
  video.addEventListener('webkitendfullscreen', () => setTimeout(() => { if (!filmOff) video.play().catch(() => {}); }, 300));
  /* The Hong Kong film is an 8-minute guide: with the sound on, the visitor gets the player to move around in it */
  if (hk) for (const type of ['volumechange', 'fullscreenchange']) video.addEventListener(type, () => { S.last = ''; dirty = true; });
  /* Where the page stands when the field is there */
  S.news = () => S.top + S.run * PLAY * (NEWS + HOLD) / 2;
  one('.film-bar [data-film-enter]').addEventListener('click', () => scrollTo({ top: S.news(), behavior: 'smooth' }));
  more.addEventListener('click', () => scrollTo({ top: S.top + S.run, behavior: 'smooth' }));
  return whole => {
    const p = seg(whole, 0, NEWS);
    const open = p > .12;
    S.el.classList.toggle('is-open', open);
    const player = hk && !video.muted && (!open && !tall || document.fullscreenElement === video);
    if (video.controls !== player) video.controls = player;
    root.classList.toggle('on-film', p < .5);
    bar.style.opacity = open ? seg(p, .12, .3) : 1 - seg(p, .04, .12);
    shade.style.opacity = ease(seg(p, .1, .6));
    /* On a phone the film is a band: it moves up to make room for the text */
    const k = ease(seg(p, .1, .7)), first = upright.matches ? [one('h1')] : [];
    video.style.transform = tall ? `translate3d(0,${first.length ? k * (H * .16 - W * 9 / 32 - S.head()) : -H * (hk ? .27 : .09) * k}px,0)` : '';
    /* From under the film and its buttons to their own place */
    let top = first.length && S.head() + W * 9 / 16 + 80;
    for (const t of first) { el3(t, k < 1 ? `translate3d(0,${(top - S.box(t).y) * (1 - k)}px,0)` : ''); top += t.offsetHeight + 24; }
    entry.style.top = first.length ? top - S.head() - W * 9 / 16 - 12 + 'px' : '';
    const rest = texts.filter(t => !first.includes(t));
    line(rest, p, first.length ? .6 : .15, first.length ? .95 : .85, 90);
    texts.forEach(t => { t.style.visibility = p > .15 || first.includes(t) ? '' : 'hidden'; });
    /* The field leaves, the buttons come. */
    const gone = seg(whole, HOLD, .91), came = seg(whole, .9, 1);
    if (gone) { el3(news, `translate3d(0,${-30 * gone}px,0)`, 1 - gone); if (gone === 1) news.style.visibility = 'hidden'; }
    come(next, came);
    next.style.visibility = came ? '' : 'hidden';
    root.classList.toggle('on-news', !came);
  };
});
/* The film and its sound go on behind the title, and stop when the next section takes over the window */
function runFilm() {
  const S = scenes[0], away = (y - S.top - S.run) / H, stop = away > .55;
  if (stop !== filmOff) { filmOff = stop; stop ? video.pause() : video.play().catch(() => {}); }
  video.volume = 1 - seg(away, .05, .55);
  /* Home on an upright phone: the floating "Start now" waits until the one under the title has left */
  root.classList.toggle('home-first', !hk && upright.matches && away < .6);
}

/* 4 and 6. A photo fills the window, then takes its place, and the text lights up line by line */
const photo = (frameQ, textQ, focus, round) => (S, one, list) => {
  const title = words(one('h2')), frame = one(frameQ), texts = all(textQ, S.el);
  return (p, e) => {
    const b = S.box(frame), t = seg(p, round ? .26 : .1, .66), s = cover(b), grow = round ? ease(seg(p, 0, .24)) : 1;
    /* The faces (focus = their height in the photo) stay in the middle of the window */
    const half = b.h * s / 2;
    dock(S, frame, t, { x: W / 2, y: Math.min(half, Math.max(H - half, H / 2 + (1 - 2 * focus) * half)), s });
    /* The second one opens like the eye of a camera */
    frame.style.clipPath = grow < 1 ? `circle(${lerp(9, 75, grow)}% at 50% ${focus * 100}%)` : '';
    S.veil(t < 1 ? (round ? 1 - ease(t) : 0) : 0);
    const img = $('img', frame);
    if (img) img.style.transform = t < 1 ? `scale(${lerp(1.16, 1, ease(seg(p, 0, .66)))})` : '';
    const first = S.late(texts[0]);
    title(S.late(one('h2')) ? S.seen(one('h2')) : seg(p, .5, .8));
    flow(S, texts, p, .56, .98, 26);
  };
};
/* ---- Sections of the home page ---- */
function homeScenes() {
  /* 3. How it works: the screen turns on itself between two steps, and changes when it is edge-on */
  scene('process', [420, 400], (S, one, list) => {
    const title = words(one('h2')), stage = one('.flow-stage'), steps = all('.flow-list li', S.el), rest = [one('.eyebrow'), one('.section-heading>p')];
    /* The scroll chooses the step: the automatic play of home-hub.js never starts */
    one('.flow').classList.add('is-live');
    let at = -1;
    return (p, e) => {
      title(seg(e, .45, 1)); line(rest, e, .5, 1);
      /* One turn between two steps: whole number = the step, decimals = how far the screen has turned */
      const n = steps.length - 1, at01 = seg(p, 0, .94) * (n + 1) - .5, k = Math.min(n, Math.max(0, at01)), turned = Math.floor(k) + ease(seg(k % 1, .32, .68)), now = Math.round(turned), turn = (turned - now) * 180;
      root.classList.toggle('on-steps', e > .5 && y < S.top + S.run + H * .3);
      if (now !== at && e > .3) { at = now; $('button', steps[now]).click(); }
      const up = out(seg(e, .3, 1)), end = 1 - seg(p, .88, 1);
      el3(stage, `perspective(1500px) translate3d(0,${(1 - up) * 160}px,0) rotateX(${(1 - up) * 50 + 4 * end}deg) rotateY(${turn + end * (Math.sin(p * 9) * 6 - 9)}deg) scale(${lerp(.8, 1, up)})`, clamp(e * 3 - .6));
      if (W > 980) line(steps, e, .5, 1, 0, -80);
    };
  }, '.flow');

  scene('about-us', [150, 120], photo('.hero-art', '.eyebrow,.hub-who-grid>div:last-child>p:not(.eyebrow),li,.button', .32));

  /* 8. The video fills the window and takes its place, then Hong Kong and China come in face to face */
  scene('compare', [210, 160], (S, one, list) => {
    const title = words(one('h2')), box = one('.cmp-video'), film = one('video'), sides = all('.cmp-top a', S.el), versus = one('.cmp-vs span'), rest = [one('.eyebrow'), one('.section-heading>p')];
    const under = all('.cmp-table tbody,.cmp-table tfoot', S.el);
    const cells = all('.cmp-table tbody:not(.cmp-rest) tr>*>*,.cmp-table tfoot td>a,.cmp-both', S.el);
    return (p, e) => {
      const t = seg(p, .1, .56), b = S.box(box);
      film.controls = t >= 1;
      S.veil(tall ? 1 - ease(t) : 0);
      dock(S, box, t, { x: W / 2, y: H / 2, s: tall ? W / b.w * 1.02 : cover(b) });
      title(tall ? seg(e, .4, 1) : seg(p, .4, .62)); line(rest, tall ? e : p, tall ? .5 : .42, tall ? 1 : .66);
      sides.forEach((a, i) => { const u = 1 - out(seg(p, .54, .82)); el3(a, u ? `perspective(1300px) translate3d(${(i ? 1 : -1) * u * W * .4}px,0,0) rotateY(${(i ? -1 : 1) * u * 50}deg)` : '', 1 - u); });
      under.forEach(part => { part.style.opacity = p < .84 ? seg(p, .68, .84) : ''; });
      const v = seg(p, .78, .92), back = 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2;
      el3(versus, v >= 1 ? '' : `scale(${Math.max(0, back)}) rotate(${(1 - v) * -200}deg)`, v ? 1 : 0);
      flow(S, cells.filter(c => c.offsetWidth), p, .8, .99, 40);
    };
  }, '.cmp-table thead');

  /* 5. The team: each one steps forward, then they stand together */
  scene('people', [230, 190], (S, one, list) => {
    const title = words(one('h2')), faces = all('.team-portraits img', S.el), texts = all('.team-gallery-note,.team-copy>p,.team-points span,.team-copy>a,.section-page-link', S.el);
    return p => {
      S.veil(.94 * Math.max(...faces.map((face, i) => show(S, face, p, .0 + i * .23, .3 + i * .23, i % 2 ? -1 : 1, .78))));
      title(S.late(one('h2')) ? S.seen(one('h2')) : seg(p, .7, .92));
      flow(S, texts, p, .74, .99, 30);
    };
  });

  scene('office-feedback', [170, 130], photo('.office-feedback-photo>a', '.eyebrow,.office-feedback-copy>p:not(.eyebrow),.office-feedback-copy>a,figcaption', .27, true));

  /* 7. Reviews: one at a time, large enough to be read, then side by side */
  scene('testimonials', [240, 110], (S, one, list) => {
    const title = words(one('h2')), cards = all('.review-card,.review-visual>a', S.el), rest = all('.review-visual figcaption,.pricing-note', S.el);
    return (p, e) => {
      title(seg(e, .45, 1)); come(one('.eyebrow'), seg(e, .5, .9));
      const on = cards.filter(c => c.offsetWidth), n = 1 / on.length;
      S.veil(.94 * Math.max(...on.map((card, i) => show(S, card, p, i * n * .94, (i + 1) * n * .94 + .04, i % 2 ? -1 : 1, .8))));
      flow(S, rest, p, .85, 1);
    };
  }, '.review-visual>a');

  /* 9. Questions: they open one after the other. A tap on one, and the visitor is in charge */
  scene('faq', [190, 170], (S, one, list) => {
    const title = words(one('h2')), box = one('.faq-list'), items = all('details', box);
    let auto = true, at = -1, width = 0;
      items.forEach(d => $('summary', d).addEventListener('click', event => { if (event.isTrusted) auto = false; }));
    return (p, e) => {
      /* Room for the longest answer, so that nothing jumps */
      if (width !== W) { width = W; box.style.minHeight = ''; const was = items.map(d => d.open); items.forEach(d => { d.open = false; }); const h0 = box.offsetHeight; let more = 0; items.forEach(d => { d.open = true; more = Math.max(more, box.offsetHeight - h0); d.open = false; }); items.forEach((d, i) => { d.open = was[i]; }); box.style.minHeight = h0 + more + 'px'; }
      title(seg(e, .45, 1)); line(all('.faq-grid>div:first-child>:not(h2)', S.el), e, .5, 1); line(items, e, .4, 1, 0, 140);
      const now = p < .06 ? -1 : Math.min(items.length - 1, Math.floor(seg(p, .06, .98) * items.length));
      if (auto && now !== at) items.forEach((d, i) => { d.open = i === now; });
      at = now;
    };
  });

  /* 10. The form stands up in front of the visitor */
  scene('contact', [70, 40], (S, one) => {
    const title = words(one('h2')), form = one('form'), texts = all('.contact-grid>div>:not(h2)', S.el);
    form.style.transformOrigin = '50% 100%';
    return (p, e) => {
      title(seg(e, .4, 1)); line(texts, e, .45, 1);
      const t = S.held ? 1 : S.late(form) || tall ? S.seen(form) : e * .55 + p * .9, u = 1 - out(clamp(t));
      el3(form, u ? `perspective(1300px) translate3d(0,${u * 110}px,0) rotateX(${u * 58}deg) scale(${1 - u * .12})` : '', clamp(t * 3));
    };
  });

  /* 11. The guides pass by, sideways */
  scene('resources', [230, 250], (S, one) => {
    const title = words(one('h2')), row = one('.resource-grid'), cards = [...row.children], rest = [one('.eyebrow'), one('.section-heading>a')];
    const travel = () => Math.max(0, row.offsetWidth - W + 2 * S.box(row).x);
    /* With the keyboard, the page follows the card */
    S.focus = target => { const card = target.closest('.resource-grid>a'); return card ? .04 + .92 * clamp((card.offsetLeft - cards[0].offsetLeft) / travel()) : 0; };
    return (p, e) => {
      title(seg(e, .45, 1)); line(rest, e, .5, 1);
      const x = travel() * seg(p, .04, .96);
      row.style.transform = `translate3d(${-x}px,0,0)`;
      cards.forEach((card, i) => {
        const b = S.box(card), d = (b.x + b.w / 2 - x - W / 2) / W, u = 1 - out(seg(e, .3 + i * .1, .9 + i * .1));
        el3(card, `perspective(1300px) translate3d(${u * 260}px,0,${-Math.min(1, Math.abs(d)) * 90}px) rotateY(${Math.max(-1, Math.min(1, d)) * -24}deg)`, 1 - u);
        const img = $('img', card); if (img) img.style.objectPosition = `${50 + Math.max(-1, Math.min(1, d)) * 40}% 50%`;
      });
    };
  });
}

/* ---- Below LAST: light entrances only ----
   Same movement as the rest of the site (.luminos-reveal), given to every section and played again on the way back up. */
function lightEntrances() {
  const parts = all(`.section-heading,.section>.wrap>:is(.eyebrow,h2,.section-intro,.profile-tabs,#profile-panel,.plan-bundle,.hero-art),
    .banking-grid>div>:is(.eyebrow,h2,.body-large),.pay-panel,.bank-strip-intro,.offshore-grid>*,.hk-picture,.hk-skyline,.kit-copy,
    .office-feedback-photo,.office-feedback-copy,.team-gallery,.reviews-copy,.review-visual,.faq-grid>*,.contact-grid>*,.hub-who-grid>*,.hub-grid,.cmp-table,.cmp-both`)
    .filter(q => !q.closest('.sc,.luminos-reveal') && !$('.luminos-reveal', q));
  parts.forEach(q => q.classList.add('luminos-reveal'));
  const seen = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting, intersectionRatio, boundingClientRect: r }) => {
    if (intersectionRatio >= .08) target.classList.add('is-visible');
    else if (!isIntersecting) { target.classList.toggle('is-above', r.bottom <= 0); target.classList.remove('is-visible'); }
  }), { threshold: [0, .08] });
  all('main .luminos-reveal').forEach(q => { if (!q.closest('.sc')) seen.observe(q); });
}

homeScenes();
lightEntrances();

/* The way out, which is also the way in when scrolling up: the section leans back, and stands up again */
function leave(S, x) {
  if (!x && !S.x) return;
  S.x = x;
  if (S === scenes[0]) { $('[data-film]', S.el).style.transform = x ? `scale(${1 + x * .18})` : ''; return; }
  for (const part of S.el.children) {
    if (part.classList.contains('sc-veil')) continue;
    part.style.transformOrigin = x ? `${W / 2 - part.offsetLeft}px ${S.h - part.offsetTop}px` : '';
    el3(part, x ? `perspective(1300px) translate3d(0,${x * 70}px,0) rotateX(${x * 46}deg) scale(${1 - x * .16})` : '', 1 - x * .75);
  }
}

/* ---- Loop: only the sections on screen are drawn, and only when something moved ---- */
scenes.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1);
function measure() {
  W = root.clientWidth; H = $('.sc-veil', scenes[0].el).offsetHeight; tall = W <= 680 || W <= H;
  root.style.setProperty('--bar', $('.site-header').offsetHeight + 'px');
  for (const S of scenes) {
    S.boxes.clear();
    const h = S.el.offsetHeight, key = S.key && $(Array.isArray(S.key) ? S.key[W > 980 ? 0 : 1] : S.key, S.el);
    /* Taller than the window: the scene is played once its main block is in the window */
    /* "See more" makes the comparison longer: its scene stays where it was */
    if (!$('.is-open.cmp-table', S.el)) S.pin = key && h > H ? Math.min(0, Math.max(H - h, H - 24 - S.box(key).y - S.box(key).h)) : 0;
    S.run = Math.max(1, Math.round(H * S.len[W > 980 ? 0 : 1] / 100 * PACE));
    S.track.style.height = h + S.run + 'px';
    S.el.style.top = S.pin + 'px';
  }
  for (const S of scenes) { let t = 0; for (let n = S.track; n; n = n.offsetParent) t += n.offsetTop; S.top = t - S.pin; S.h = S.el.offsetHeight; S.last = ''; }
  dirty = true;
}
function draw() {
  for (const S of scenes) {
    const p = S.held ? 1 : clamp((y - S.top) / (S.run * PLAY)), e = S.held ? 1 : clamp((y - (S.top + S.pin - H)) / (H - S.pin));
    const near = y > S.top + S.pin - H && y < S.top + S.run + S.h + 40;
    const low = S.top + S.run + S.pin + S.h - y, from = Math.min(H, S.pin + S.h);
    const x = S.held || p < 1 ? 0 : clamp((from - low) / from);
    const key = [p, e, near && p === 1 ? y : 0].join();
    if (key === S.last || (!near && S.last)) { if (near || S.off) continue; }
    S.last = key; S.off = !near;
    if (!x) leave(S, 0);
    S.draw(p, e);
    if (x) leave(S, x);
  }
  runFilm();
}
function tick() {
  const d = scrollY - y;
  if (Math.abs(d) > .3) { y = Math.abs(d) > H * 3 ? scrollY : y + d * (touch ? .22 : .1); dirty = true; }
  else if (d) { y = scrollY; dirty = true; }
  if (dirty) { dirty = false; draw(); }
  requestAnimationFrame(tick);
}
/* A link to a section goes to the section once it is in place, not to the start of its scene */
const settled = S => S.top + S.run * (S.el.id === 'resources' ? .02 : S.el.id === 'faq' ? .1 : 1);
const target = hash => scenes.find(S => '#' + S.el.id === hash);
/* A link to something inside a section */
const inside = hash => {
  let q;
  try { q = hash.length > 1 && $(hash); } catch (e) {}
  const S = q && scenes.find(s => s.el.contains(q));
  if (!S) return null;
  const place = S.box(q).y + S.pin - 100;
  return S.run > 1 ? S.top + S.run + Math.max(0, place) : S.top + place;
};
const goal = hash => { const S = target(hash); return S ? settled(S) : inside(hash); };
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]'), top = link ? goal(link.getAttribute('href')) : null;
  if (top == null || event.defaultPrevented) return;
  event.preventDefault();
  history.pushState(null, '', link.getAttribute('href'));
  scrollTo({ top, behavior: 'instant' });
});
/* The keyboard, and a form being filled in: what is reached is in place at once */
document.addEventListener('focusin', event => {
  const S = scenes.find(s => s.el.contains(event.target));
  if (!S || !event.target.matches(':focus-visible')) return;
  if (S.el.id === 'contact') { S.held = true; dirty = true; return; }
  if (S === scenes[0] && event.target.closest('.film-bar')) return;
  if (S === scenes[0] && event.target.closest('.hero-news') && !S.held) { if (y < S.top + S.run * PLAY * NEWS || y > S.top + S.run * PLAY * HOLD) scrollTo({ top: S.news(), behavior: 'instant' }); return; }
  if (S.focus) scrollTo({ top: S.top + S.run * PLAY * S.focus(event.target), behavior: 'instant' });
  else if (y < S.top + S.run) scrollTo({ top: S.top + S.run, behavior: 'instant' });
});
let size = '';
new ResizeObserver(() => { const now = scenes.map(S => S.el.offsetHeight).join() + root.clientWidth + innerHeight; if (now !== size) { size = now; measure(); } }).observe($('main'));
for (const S of scenes) new ResizeObserver(() => measure()).observe(S.el);
addEventListener('resize', measure);
addEventListener('load', () => { measure(); const top = goal(location.hash);
  if (top != null) scrollTo({ top, behavior: 'instant' });
  else if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); });
/* The font can arrive after the first drawing and move the title without changing the size of the section */
document.fonts?.addEventListener('loadingdone', measure);
measure();
tick();
})();
