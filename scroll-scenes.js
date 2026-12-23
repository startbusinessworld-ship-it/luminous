/* Home page and Hong Kong pages, scene by scene. Each section stays on screen for a while and the scroll plays it: a scene is a function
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
/* The Hong Kong pages have their own sections, some of them under the same names as the home */
const hk = !!$('.hk-hero');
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
  if (!el) return;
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
scene('hero', direct ? [0, 0] : [90, 80], (S, one) => {
  S.held = direct;
  const shade = document.createElement('i'), bar = one('.film-bar'), texts = (hk ? ['.eyebrow', 'h1', '.lead', '.actions', '.hero-assurance'] : ['h1', '.actions']).map(one);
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
  one('[data-film-enter]').addEventListener('click', () => scrollTo({ top: S.top + S.run, behavior: 'smooth' }));
  return p => {
    const open = p > .12;
    S.el.classList.toggle('is-open', open);
    const player = hk && !video.muted && (!open && !tall || document.fullscreenElement === video);
    if (video.controls !== player) video.controls = player;
    root.classList.toggle('on-film', p < .5);
    bar.style.opacity = open ? seg(p, .12, .3) : 1 - seg(p, .04, .12);
    shade.style.opacity = ease(seg(p, .1, .6));
    /* On a phone the film is a band: it moves up to make room for the text */
    video.style.transform = tall ? `translate3d(0,${-H * (hk ? .27 : .09) * ease(seg(p, .1, .7))}px,0)` : '';
    line(texts, p, .15, .85, 90);
    texts.forEach(t => { t.style.visibility = p > .15 ? '' : 'hidden'; });
  };
});
/* The film and its sound go on behind the title, and stop when the next section takes over the window */
function runFilm() {
  const S = scenes[0], away = (y - S.top - S.run) / H, stop = away > .55;
  if (stop !== filmOff) { filmOff = stop; stop ? video.pause() : video.play().catch(() => {}); }
  video.volume = 1 - seg(away, .05, .55);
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
/* ---- Sections of the home page only ---- */
function homeScenes() {
  /* 2. Services: the three cards are presented one by one, then line up */
  scene('services', [270, 190], (S, one, list) => {
    const title = words(one('h2')), cards = all('.hub-card', S.el), row = one('.hub-grid'), rest = [one('.eyebrow'), one('.section-heading>p')];
    let auto = -1;
    return (p, e) => {
      title(seg(e, .45, 1)); line(rest, e, .5, 1);
      if (W > 980) {
        if (auto >= 0) { auto = -1; }
        S.veil(.93 * Math.max(...cards.map((card, i) => show(S, card, p, .02 + i * .31, .33 + i * .31, i % 2 ? -1 : 1))));
        return;
      }
      /* On a phone they stay side by side: the scroll brings each one under the thumb, and the finger can still push them */
      S.veil(0);
      const max = row.scrollWidth - row.clientWidth, t = p * 2.6 - .3, k = clamp((Math.floor(t) + ease(seg(t % 1, .25, .75))) / 2);
      if (t > 0 && Math.abs(k - auto) > .001) { auto = k; row.style.scrollSnapType = 'none'; row.scrollLeft = k * max; if (k === 0 || k === 1 || k === .5) row.style.scrollSnapType = ''; }
      cards.forEach((card, i) => { const u = 1 - out(seg(e, .4 + i * .12, 1)), d = i - k * 2; el3(card, `perspective(1100px) translate3d(${u * 160}px,0,${-Math.abs(d) * 70}px) rotateY(${d * -16}deg)`, 1 - u); });
    };
  }, '.hub-grid');

  /* 3. How it works: the screen turns on itself between two steps, and changes when it is edge-on */
  scene('process', [250, 230], (S, one, list) => {
    const title = words(one('h2')), stage = one('.flow-stage'), steps = all('.flow-list li', S.el), rest = [one('.eyebrow'), one('.section-heading>p')];
    /* The scroll chooses the step: the automatic play of home-hub.js never starts */
    one('.flow').classList.add('is-live');
    let at = -1;
    return (p, e) => {
      title(seg(e, .45, 1)); line(rest, e, .5, 1);
      const a = ease(seg(p, .28, .4)), b = ease(seg(p, .62, .74)), turn = t => t < .5 ? t * 180 : t * 180 - 180, now = a < .5 ? 0 : b < .5 ? 1 : 2;
      root.classList.toggle('on-steps', e > .5 && y < S.top + S.run + H * .3);
      if (now !== at && e > .3) { at = now; $('button', steps[now]).click(); }
      const up = out(seg(e, .3, 1)), end = 1 - seg(p, .84, 1);
      el3(stage, `perspective(1500px) translate3d(0,${(1 - up) * 160}px,0) rotateX(${(1 - up) * 50 + 4 * end}deg) rotateY(${turn(a) + turn(b) + end * (Math.sin(p * 9) * 6 - 9)}deg) scale(${lerp(.8, 1, up)})`, clamp(e * 3 - .6));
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
}

/* ---- Sections of the Hong Kong pages only ---- */
/* On a phone, tall blocks scroll as usual: each one tips up as it comes in */
const tip = (S, el, dx = 0) => { const t = S.seen(el, .3), u = 1 - out(t); el3(el, u ? `perspective(1100px) translate3d(${u * dx}px,${u * 70}px,0) rotateX(${u * 34}deg) scale(${1 - u * .08})` : '', clamp(t * 2.5)); };
/* Blocks presented one by one, large, then put in their place */
const parade = (S, els, p, a, b, share) => {
  if (!S.len[W > 980 ? 0 : 1]) { S.veil(0); els.forEach((q, i) => tip(S, q, i % 2 ? 60 : -60)); return; }
  const n = (b - a) / els.length;
  S.veil(.94 * Math.max(...els.map((q, i) => show(S, q, p, a + i * n, a + (i + 1.12) * n, i % 2 ? -1 : 1, share))));
};
/* The links and notes at the end of a section */
const after = (S, q, p, a = .85) => flow(S, all(q, S.el), p, a, 1, 30);

function hongKongScenes() {
  /* The advantages: the photo fills the window, moves back beside the list, and the list lights up */
  scene('hong-kong', [190, 110], (S, one) => {
    const title = words(one('h2')), rest = [one('.eyebrow'), one('.section-heading>p')], frame = one('.hk-picture'), items = all('.benefits article', S.el), view = one('.hk-skyline');
    return (p, e) => {
      title(seg(e, .3, .8)); line(rest, e, .35, .9);
      const b = S.box(frame), t = seg(p, .08, .5), s = cover(b), half = b.h * s / 2;
      dock(S, frame, t, { x: W / 2, y: Math.min(half, Math.max(H - half, H / 2 + .36 * half)), s });
      const img = $('img', frame); if (img) img.style.transform = t < 1 ? `scale(${lerp(1.14, 1, ease(t))})` : '';
      flow(S, items, p, .4, .98, 50, 90);
      after(S, '.section-page-link', p, .9);
      const v = S.seen(view, .7), u = 1 - out(v);
      el3(view, u ? `perspective(1300px) translate3d(0,${u * 90}px,0) rotateX(${u * 38}deg) scale(${1 - u * .28})` : '', clamp(v * 4));
    };
  }, ['.why-grid', '.hk-picture']);

  /* Bank account: the three steps, one at a time */
  scene('banking', [200, 150], (S, one) => {
    const title = words(one('h2')), rest = [one('.eyebrow'), one('.body-large')], steps = all('.banking-step', S.el);
    return (p, e) => {
      title(seg(e, .4, 1)); line(rest, e, .45, 1);
      parade(S, steps, p, 0, .82, .5);
      after(S, '.bank-benefit-links,.button,.fine', p, .78);
    };
  });

  /* Stripe, Airwallex, PayPal and Wise: each card is shown in full, then joins the others */
  scene('paiements', [320, 0], (S, one) => {
    const title = words(one('h2')), cards = all('.pay-panel', S.el);
    /* A link to one of the cards goes to the moment it is shown */
    S.spot = q => S.len[W > 980 ? 0 : 1] ? .01 + .24 * (cards.indexOf(q) + .5) : null;
    return (p, e) => { title(seg(e, .15, .7)); parade(S, cards, p, .01, .97, .8); };
  }, '.pay-grid');

  /* The band of bank logos: its three parts come in, no more */
  scene('.bank-strip', [0, 0], (S, one) => {
    const title = words(one('h2')), parts = [...S.el.children].filter(q => q.tagName !== 'I');
    return () => { title(S.seen(one('h2'), .35)); parts.forEach((q, i) => come(q, S.seen(q, .3), 60, i === 1 ? 120 : 0)); };
  });

  /* Offshore: the three examples, one after the other */
  scene('offshore', [120, 60], (S, one) => {
    const title = words(one('h2')), rest = [one('.eyebrow'), one('.body-large'), one('.text-link')], box = one('.offshore-explanation'), parts = [...box.children];
    return (p, e) => {
      title(seg(e, .4, 1)); line(rest, e, .5, 1);
      const now = parts.filter(q => !S.late(q));
      now.forEach((q, i) => {
        const k = Math.floor(i / 2), a = .02 + k * .24, t = seg(p, a + (i % 2) * .06, a + .22), u = 1 - out(t);
        el3(q, u ? `perspective(1100px) translate3d(${u * 180}px,0,0) rotateY(${u * -42}deg)` : '', t);
      });
      parts.forEach(q => { if (S.late(q)) come(q, S.seen(q), 0, 90); });
    };
  });

  /* Three activities: the panel turns on itself, and changes when it is edge-on. A click on a tab, and the visitor is in charge */
  scene('activities', [240, 200], (S, one) => {
    const title = words(one('h2')), tabs = all('[data-profile]', S.el), panel = one('#profile-panel');
    let auto = true, at = 0, width = 0, room = 0;
    tabs.forEach(b => b.addEventListener('click', event => { if (event.isTrusted) auto = false; }));
    return (p, e) => {
      title(seg(e, .4, 1)); come(one('.eyebrow'), seg(e, .45, .9)); line(tabs, e, .55, 1);
      const a = ease(seg(p, .26, .4)), b = ease(seg(p, .6, .74)), turn = t => t < .5 ? t * 180 : t * 180 - 180, now = a < .5 ? 0 : b < .5 ? 1 : 2;
      if (auto && now !== at) { at = now; tabs[now].click(); }
      /* Room for the longest text, so that nothing jumps */
      if (width !== W) { width = W; room = 0; panel.style.minHeight = ''; }
      if (panel.offsetHeight > room) { room = panel.offsetHeight; panel.style.minHeight = room + 'px'; }
      const u = 1 - out(seg(e, .3, 1)), tilt = 1 - seg(p, .84, 1);
      el3(panel, u || p < 1 ? `perspective(1700px) translate3d(0,${u * 150}px,0) rotateX(${u * 44 + tilt * 3}deg) rotateY(${auto ? turn(a) + turn(b) : 0}deg) scale(${lerp(.95, 1, 1 - tilt) - u * .1})` : '', clamp(e * 3 - .6));
    };
  }, '#profile-panel');

  /* Why Luminos: the scroll turns the cards, the finger and the arrows still can */
  scene('services', [240, 190], (S, one) => {
    const title = words(one('h2')), rest = [one('.eyebrow'), one('.section-heading>p')], view = one('.approach-motion-viewport'), cards = all('.solution-card', S.el);
    let auto = -1;
    if (view) view.style.scrollBehavior = 'auto';
    return (p, e) => {
      title(seg(e, .3, .9)); line(rest, e, .35, .95);
      if (!view) return;
      const max = view.scrollWidth - view.clientWidth, k = ease(seg(p, .1, .95));
      if (p > .02 && p < 1 && Math.abs(k - auto) > .001) { auto = k; view.style.scrollSnapType = 'none'; view.scrollLeft = k * max; }
      if (p === 1) view.style.scrollSnapType = '';
      cards.forEach((card, i) => {
        const x = card.offsetLeft - cards[0].offsetLeft + card.offsetWidth / 2 - view.scrollLeft - view.clientWidth / 2, d = Math.max(-1, Math.min(1, x / view.clientWidth)), u = 1 - out(seg(e, .35 + i * .1, 1)), flat = 1 - seg(p, .92, 1);
        el3(card, u || flat ? `perspective(1300px) translate3d(${u * 220}px,0,${-Math.abs(d) * 90 * flat}px) rotateY(${d * -26 * flat}deg)` : '', 1 - u);
      });
      after(S, '.section-page-link', p, .85);
    };
  }, '.approach-motion-viewport');

  /* The four steps come forward in turn */
  scene('process', [240, 0], (S, one) => {
    const title = words(one('h2')), rest = [one('.eyebrow'), one('.section-heading>p')], steps = all('.steps li', S.el);
    return (p, e) => { title(seg(e, .4, .95)); line(rest, e, .45, 1); parade(S, steps, p, 0, .86, .62); after(S, '.process-note,.section-page-link', p, .82); };
  });

  /* The box and the stamps: the photo that was at the top of the page */
  scene('coffret', [100, 60], (S, one) => {
    const art = one('.hero-art'), img = one('.hero-art>img'), label = one('.city-label'), card = one('.hero-card');
    return (p, e) => {
      const t = seg(e, .25, 1) * .55 + seg(p, 0, .5) * .45, u = 1 - out(t);
      el3(art, u ? `perspective(1500px) translate3d(0,${u * 130}px,0) rotateX(${u * 52}deg) rotateZ(${u * -4}deg) scale(${1 - u * .3})` : '', clamp(t * 4));
      img.style.transform = p < 1 ? `scale(${lerp(1.16, 1, ease(p))})` : '';
      come(label, seg(p, .3, .55), -30); come(card, seg(p, .45, .8), 90);
    };
  });

  /* The two photos of the file, then the list of documents */
  scene('dossier', [190, 0], (S, one) => {
    const title = words(one('h2')), rest = [one('.eyebrow'), one('.section-heading>p')], photos = all('.kit-grid figure', S.el), texts = all('.kit-copy>:not(ul),.kit-copy li', S.el);
    return (p, e) => { title(seg(e, .25, .85)); line(rest, e, .3, .9); parade(S, photos, p, 0, .68, .9); flow(S, texts, p, .62, .99, 24, 60); };
  }, '.kit-grid');

  /* The plans stand up in front of the visitor */
  scene('pricing', [90, 40], (S, one) => {
    const title = words(one('h2')), rest = [one('.eyebrow'), one('.section-intro')], box = one('.plan-bundle'), options = all('.bundle-option', S.el), lines = all('.bundle-cta,.bundle-panel li', S.el);
    box.style.transformOrigin = '50% 100%';
    return (p, e) => {
      title(seg(e, .3, .9)); line(rest, e, .35, .95);
      const t = seg(e, .35, 1) * .5 + seg(p, 0, .45) * .5, u = 1 - out(t);
      el3(box, u ? `perspective(1400px) translate3d(0,${u * 110}px,0) rotateX(${u * 56}deg) scale(${1 - u * .14})` : '', clamp(t * 3));
      options.forEach((q, i) => come(q, seg(p, .2 + i * .14, .55 + i * .14), 0, i ? 160 : -160));
      flow(S, lines.filter(q => q.offsetWidth), p, .5, 1, 18);
      after(S, '.pricing-note,.section-page-link', p, .85);
    };
  }, '.pricing-grid');
}

if (hk) hongKongScenes(); else homeScenes();

/* ---- Sections of both ---- */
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
  S.pan = hk;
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
    /* pan: a section taller than the window passes by during its scene, from its top to its bottom */
    S.end = S.pan && h > H ? H - h : S.pin;
    S.run += S.pin - S.end;
    if (S.end === S.pin) S.el.style.top = S.pin + 'px';
  }
  for (const S of scenes) { let t = 0; for (let n = S.track; n; n = n.offsetParent) t += n.offsetTop; S.top = t - S.pin; S.h = S.el.offsetHeight; S.last = ''; }
  dirty = true;
  pan();
}
function draw() {
  for (const S of scenes) {
    const p = S.held ? 1 : clamp((y - S.top) / (S.run * PLAY)), e = S.held ? 1 : clamp((y - (S.top + S.pin - H)) / (H - S.pin));
    const near = y > S.top + S.pin - H && y < S.top + S.run + S.h + 40;
    const low = S.top + S.run + S.end + S.h - y, from = Math.min(H, S.end + S.h);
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
const pan = () => { for (const S of scenes) if (S.end !== S.pin) S.el.style.top = lerp(S.pin, S.end, clamp((scrollY - S.top) / S.run)) + 'px'; };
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
  const S = q && scenes.find(s => s.el.contains(q)), at = S && S.spot && S.spot(q);
  if (!S) return null;
  if (at) return S.top + S.run * at;
  const place = S.box(q).y + S.end - 100;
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
  if (S.focus) scrollTo({ top: S.top + S.run * PLAY * S.focus(event.target), behavior: 'instant' });
  else if (y < S.top + S.run) scrollTo({ top: S.top + S.run, behavior: 'instant' });
});
let size = '';
new ResizeObserver(() => { const now = scenes.map(S => S.el.offsetHeight).join() + root.clientWidth + innerHeight; if (now !== size) { size = now; measure(); } }).observe($('main'));
for (const S of scenes) new ResizeObserver(() => measure()).observe(S.el);
addEventListener('resize', measure);
addEventListener('scroll', pan, { passive: true });
addEventListener('load', () => { measure(); const top = goal(location.hash); if (top != null) scrollTo({ top, behavior: 'instant' }); });
measure();
tick();
})();
