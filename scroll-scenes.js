/* Home page: only the opening film is played by the scroll; below it the page scrolls as usual, with light entrances
   (lightEntrances). The Hong Kong pages, which start with the box (kit-box.js), only get these entrances. The home had a scene for every section until December 25, 2026: see the history.
   The film stays on screen for a while and is drawn from p, from 0 (it fills the window) to 1 (it leaves), so scrolling
   up plays it backwards. x, from 0 to 1, is the moment after: it goes away through the top.
   The class "scenes" is set in the page head, never with reduced motion nor in the very tall
   window search engines read the page with: nothing runs then. */
(() => {
const root = document.documentElement;
if (!root.classList.contains('scenes')) return;
const $ = (q, el = document) => el.querySelector(q), all = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = x => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
if (!$('.film-track')) {
  lightEntrances();
  /* While the e-mail field is on screen, no floating "Start now" beside its own button */
  const intro = $('.hk-intro');
  if (intro) new IntersectionObserver(([e]) => root.classList.toggle('on-news', e.isIntersecting), { rootMargin: '-35% 0px' }).observe(intro);
  return;
}
const touch = matchMedia('(pointer:coarse)').matches;
/* Time to read. PACE: how much scroll a scene takes (1 = the lengths written below). PLAY: the scene is over
   at this share of its scroll, and the section then stays still, complete, before it leaves */
const PACE = 1.7, PLAY = .86;
/* The title comes in over the film at this share of the scene */
const OPEN = .04;
let W = 0, H = 0, tall = false, dirty = true, y = scrollY;

const el3 = (el, transform, opacity = 1) => { el.style.transform = transform; el.style.opacity = opacity >= 1 ? '' : opacity; };
/* ---- The scenes ---- */
const scenes = [];
/* len = how long the section stays, in % of the window height (computer, phone) */
function scene(id, len, make) {
  const el = document.getElementById(id) || $(id.startsWith('.') ? id : '#none');
  if (!el) return;
  let track = el.parentElement;
  if (!track.classList.contains('film-track')) { track = document.createElement('div'); el.replaceWith(track); track.append(el); }
  track.classList.add('sc-track');
  /* A length of 0 everywhere: not pinned at all */
  if (len[0] || len[1] || id === 'hero') el.classList.add('sc'); else el.style.position = 'relative';
  if (getComputedStyle(el).color === 'rgb(255, 255, 255)') el.classList.add('sc-dark');
  const veil = document.createElement('i'); veil.className = 'sc-veil'; veil.setAttribute('aria-hidden', 'true'); el.append(veil);
  const S = { el, track, len, pin: 0, top: 0, run: 1, boxes: new Map(), last: '',
    veil: v => { veil.style.opacity = v; },
    /* Place in the section, without the movement itself (offsetTop ignores transforms) */
    box(q) {
      let b = S.boxes.get(q);
      if (!b) { b = { x: 0, y: 0, w: q.offsetWidth, h: q.offsetHeight }; for (let n = q; n && n !== el; n = n.offsetParent) { b.x += n.offsetLeft; b.y += n.offsetTop; } S.boxes.set(q, b); }
      return b;
    },
  };
  S.draw = make(S, q => $(q, el), q => all(q, el).filter(n => n.offsetWidth));
  scenes.push(S);
}

/* The film stays full screen and goes on; the title and the buttons come up over it */
const video = document.getElementById('trailer');
/* A visitor from a Google ad gets the title and the buttons at once */
let filmOff = false;
/* Computer: the title stays while the wheel movement that brought the visitor back up to it goes on (openingSteps) */
let kept = false;
const direct = /[?&](gclid|gbraid|wbraid|gad_source)=/.test(location.search);
/* An upright phone (same query in scroll-scenes.css) */
const upright = matchMedia('(max-width:680px) and (max-aspect-ratio:7/10)');
scene('hero', direct ? [0, 0] : [60, 60], (S, one) => {
  S.held = direct;
  /* First screen: the film, the sound and the arrow. One scroll: the title, the e-mail field and the arrow rise together over
     the film, which goes dark behind them (newsletter.css). Visitors from an ad get the title and the buttons at once instead */
  const form = one('.hero-news'), more = one('[data-film-enter]').cloneNode(true);
  form.after(more);
  S.el.classList.add(direct ? 'no-news' : 'has-news');
  S.head = () => $('.site-header').offsetHeight;
  const shade = document.createElement('i'), bar = one('.film-bar');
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
  /* The arrow, and "Skip" beside the sound: down to the title and the e-mail field */
  for (const q of ['[data-film-enter]', '[data-film-skip]']) one('.film-bar ' + q).addEventListener('click', () => scrollTo({ top: S.top + S.run, behavior: 'smooth' }));
  more.addEventListener('click', () => scrollTo({ top: S.top + S.run + S.h, behavior: 'smooth' }));
  return p => {
    /* The first scroll is enough: the movement then plays by itself, and backwards when the visitor returns to the top */
    const open = p > OPEN || kept;
    S.el.classList.toggle('is-open', open);
    if (video.controls) video.controls = false;
    root.classList.toggle('on-film', !open);
    /* On a phone the film is a band. From an ad it stands above the text; otherwise it grows to fill the window behind it */
    if (direct) { shade.style.opacity = 1; video.style.transform = tall ? `translate3d(0,${upright.matches ? H * .16 - W * 9 / 32 - S.head() : -H * .09}px,0)` : ''; }
    else video.style.transform = open && tall ? `translate3d(0,${H * .07}px,0) scale(${Math.max(1, H / (W * 9 / 16)) * 1.03})` : '';
  };
});
/* The film and its sound go on behind the title, and stop when the next section takes over the window */
function runFilm() {
  const S = scenes[0], away = (y - S.top - S.run) / H, stop = away > .55;
  if (stop !== filmOff) { filmOff = stop; stop ? video.pause() : video.play().catch(() => {}); }
  video.volume = 1 - seg(away, .05, .55);
  /* Home on an upright phone: the floating "Start now" waits until the one under the title has left */
  root.classList.toggle('home-first', upright.matches && away < .6);
  /* The same with the field, on every screen: no other button beside it */
  root.classList.toggle('on-news', !S.held && away < .6);
}

/* ---- Below the film: light entrances only ----
   Same movement as the rest of the site (.luminos-reveal), given to every section and played again on the way back up. */
function lightEntrances() {
  const parts = all(`.section-heading,.section>.wrap>:is(.eyebrow,h2,.section-intro,.profile-tabs,#profile-panel,.plan-bundle,.hero-art),
    .banking-grid>div>:is(.eyebrow,h2,.body-large),.pay-panel,.bank-strip-intro,.offshore-grid>*,.hk-picture,.kit-copy,
    .office-feedback-photo,.office-feedback-copy,.team-gallery,.reviews-copy,.review-visual,.faq-grid>*,.contact-grid>*,.hub-who-grid>*,.flow,.cmp>*`)
    .filter(q => !q.closest('.sc,.luminos-reveal,.hub-services') && !$('.luminos-reveal', q));
  parts.forEach(q => q.classList.add('luminos-reveal'));
  const seen = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting, intersectionRatio, boundingClientRect: r }) => {
    if (intersectionRatio >= .08) target.classList.add('is-visible');
    else if (!isIntersecting) { target.classList.toggle('is-above', r.bottom <= 0); target.classList.remove('is-visible'); }
  }), { threshold: [0, .08] });
  all('main .luminos-reveal').forEach(q => { if (!q.closest('.sc')) seen.observe(q); });
}

lightEntrances();

/* ---- Home: "Three ways to do business in Asia" ----
   The title and the three choices come in together, and again each time the section comes back, from above or from below. */
const ways = $('.hub-services');
function drawWays() {
  if (!ways) return;
  const { top, bottom } = ways.getBoundingClientRect(), h = innerHeight;
  if (top < h * .62 && bottom > h * .2) ways.classList.add('is-in');
  else if (top >= h || bottom <= 0) ways.classList.remove('is-in');
}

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
    const h = S.el.offsetHeight;
    S.run = Math.max(1, Math.round(H * S.len[W > 980 ? 0 : 1] / 100 * PACE));
    S.track.style.height = h + S.run + 'px';
    S.el.style.top = S.pin + 'px';
  }
  for (const S of scenes) { let t = 0; for (let n = S.track; n; n = n.offsetParent) t += n.offsetTop; S.top = t - S.pin; S.h = S.el.offsetHeight; S.last = ''; }
  /* Phones: the sound button stands right above the first line of the title (scroll-scenes.css) */
  const first = all('.hero-copy>:is(.eyebrow,h1)', scenes[0].el).find(q => q.offsetHeight);
  if (first) scenes[0].el.style.setProperty('--sound', scenes[0].box(first).y - 44 - 16 + 'px');
  dirty = true;
}
function draw() {
  for (const S of scenes) {
    const p = S.held ? 1 : clamp((y - S.top) / (S.run * PLAY)), e = S.held ? 1 : clamp((y - (S.top + S.pin - H)) / (H - S.pin));
    const near = y > S.top + S.pin - H && y < S.top + S.run + S.h + 40;
    const low = S.top + S.run + S.pin + S.h - y, from = Math.min(H, S.pin + S.h);
    const x = S.held || p < 1 ? 0 : clamp((from - low) / from);
    const key = [p, e, near && p === 1 ? y : 0, kept].join();
    if (key === S.last || (!near && S.last)) { if (near || S.off) continue; }
    S.last = key; S.off = !near;
    if (!x) leave(S, 0);
    S.draw(p, e);
    if (x) leave(S, x);
  }
  runFilm();
  drawWays();
}
function tick() {
  const d = scrollY - y;
  if (Math.abs(d) > .3) { y = Math.abs(d) > H * 3 ? scrollY : y + d * (touch ? .22 : .1); dirty = true; }
  else if (d) { y = scrollY; dirty = true; }
  if (dirty) { dirty = false; draw(); }
  requestAnimationFrame(tick);
}
/* ---- Computer, the opening in two steps ----
   One movement of the wheel or of the trackpad brings the title and the e-mail field, and nothing else moves; the next one goes
   down the page. The run-on of a movement never counts as a second one. The same on the way back up: the title first, then the film.
   Only the wheel is concerned: the keyboard, the scroll bar and the buttons go where they like. */
function openingSteps(S) {
  const READ = 900;  /* the title stays at least this long (ms) */
  let last = 0, start = 0, low = 0, slow = 0, sum = 0, stop = 0, fresh = true, idle = 0;
  const jump = top => { scrollTo({ top, behavior: 'instant' }); y = top; dirty = true; };
  const rest = () => {
    if (kept && scrollY < S.top + S.run) jump(S.top + S.run);
    kept = false; dirty = true;
  };
  const wait = () => { clearTimeout(idle); idle = setTimeout(rest, 280); };
  addEventListener('scroll', () => {
    if (!kept) return;
    if (performance.now() - last > 600) { kept = false; dirty = true; } else wait();
  }, { passive: true });
  addEventListener('wheel', event => {
    if (event.ctrlKey || event.defaultPrevented || Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.target.closest?.('dialog,[role=dialog]')) return;
    const now = event.timeStamp, d = event.deltaY * (event.deltaMode ? 33 : 1), size = Math.abs(d), speed = size / Math.max(8, now - last), title = S.top + S.run, at = scrollY;
    if (!d) return;
    /* A new movement: after a pause, or when the run-on, which only slows down, picks up speed again
       (size and speed: a busy page gives several small steps as a big one) */
    if (now - last > 200 || (now - start > 500 && size >= 12 && size > low * 2.5 && speed > slow * 2.5)) { start = now; low = size; slow = Infinity; sum = 0; fresh = true; }
    low = Math.min(low, size); slow = Math.min(slow, speed); last = now; sum += d;
    const hold = () => { if (event.cancelable) event.preventDefault(); };
    if (at > title + 1) { stop = 0; if (d < 0) { kept = true; wait(); } return; }
    if (kept || at > S.top + S.run * PLAY * OPEN) {
      if (kept) { wait(); if (!stop) { stop = now; fresh = false; } }
      /* Someone who keeps turning the wheel is not held for ever */
      if (stop && !(fresh && now - stop > READ) && !(now - stop > 2500 && size >= 40)) return hold();
      if (d > 0) { stop = 0; if (at < title - 1) { hold(); jump(title); } kept = false; return; }
      hold(); kept = false; stop = now; fresh = false; jump(S.top);
      return;
    }
    if (d < 0) return;
    hold();
    if (!fresh || sum < 12) return;
    stop = now; fresh = false; jump(title);
  }, { passive: false });
}
if (!touch && !direct) openingSteps(scenes[0]);

/* A link to a section goes to the section once it is in place, not to the start of its scene */
const settled = S => S.top + S.run;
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
  if (S === scenes[0] && event.target.closest('.film-bar')) return;
  if (y < S.top + S.run) scrollTo({ top: S.top + S.run, behavior: 'instant' });
});
let size = '';
new ResizeObserver(() => { const now = scenes.map(S => S.el.offsetHeight).join() + root.clientWidth + innerHeight; if (now !== size) { size = now; measure(); } land(); }).observe($('main'));
for (const S of scenes) new ResizeObserver(() => measure()).observe(S.el);
addEventListener('resize', measure);
/* A page opened on a section stays on it while the images and the font settle above, until the visitor moves */
let landing = false;
function land() {
  if (!landing) return;
  const top = goal(location.hash);
  if (top != null) scrollTo({ top, behavior: 'instant' });
  else document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
}
for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, () => { landing = false; }, { passive: true });
addEventListener('load', () => { landing = location.hash.length > 1; measure(); land(); setTimeout(() => { landing = false; }, 4000); });
/* The font can arrive after the first drawing and move the title without changing the size of the section */
document.fonts?.addEventListener('loadingdone', measure);
measure();
tick();
})();
