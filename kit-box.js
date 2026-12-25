/* The green company box on the Hong Kong pages: it opens as the visitor scrolls, and its certificate comes out.
   Everything follows one number, p, from 0 (the section arrives) to 1 (it leaves), so scrolling up plays it backwards.
   Three equal steps of scroll (--kb-step in kit-box.css): the box opens, the certificate comes out, the questions take its place.
   On a phone one swipe is one step: the page stops at the end of each (light-pages.css).
   The markup and the answers come from scripts/build_kit_box.py. The images are real footage, cut into one image per step of scroll. */
(() => {
const $ = id => document.getElementById(id);
const track = $('kit-box');
if (!track) return;
const clamp = x => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const out = t => 1 - (1 - t) ** 3;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0, H = 0, tall = false, dpr = 1, dirty = true, y = scrollY, top = 0, step = 1, near = false, asked = false, under = 0;

/* Text that comes in between a and b, and leaves between c and d */
function cap(el, p, a, b, c = 2, d = 3, move = 46) {
  const i = a === b ? 1 : out(seg(p, a, b)), o = ease(seg(p, c, d));
  el.style.opacity = i * (1 - o);
  el.style.transform = calm ? '' : `translate3d(0,${(1 - i) * move - o * move}px,0)`;
}

/* ---- Real video of the box, cut into images: one image per step of scroll ---- */
const big = Math.min(innerWidth, screen.width) > 820;
const DIR = big ? '/media/kit-box/d' : '/media/kit-box/m', N = big ? 107 : 54, FW = big ? 1400 : 960, FH = big ? 1154 : 792;
const frames = [];
let blank;
/* The images come in four packs: every 4th image first, so the box can already open while the rest arrives */
async function loadFrames() {
  /* The closed box first, alone: the page starts with it (preloaded in the page head) */
  const first = new Image();
  first.src = '/media/kit-box/start.webp';
  first.decode().then(() => { frames[0] ||= first; dirty = true; }).catch(() => {});
  for (const k of [0, 1, 2, 3]) {
    try {
      const rows = await (await fetch(`${DIR}${k}.json`)).json();
      await Promise.all(rows.map(async ([i, b64]) => {
        const img = new Image();
        img.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: 'image/webp' }));
        await img.decode();
        if (i < 0) blank = img; else frames[i] = img;
      }));
    } catch (e) { console.warn('Images du coffret non chargées', k, e); }
    dirty = true;
  }
}
const frameAt = i => { for (let d = 0; d < N; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } };

function fit(cv) {
  const w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv._k = ''; }
  return cv.getContext('2d');
}
/* Where the video sits: right side on a computer, bottom on a phone */
function place(open) {
  if (tall) { const w = Math.max(W * 1.03, Math.min(W * 1.42, H * .78)), h = w * FH / FW; return { x: lerp(W / 2 - w * .53, W / 2 - w * .5, open), y: H - h * .93 - H * .05, w, h }; }
  const h = H * 1.1, w = h * FW / FH;
  return { x: W - w * .97, y: -H * .05, w, h };
}
function drawBox(cv, i, r, showBlank) {
  const c = fit(cv), img = showBlank && blank ? blank : frameAt(i);
  const key = [img && img.src, r.x | 0, r.y | 0, r.w | 0].join();
  if (!img || cv._k === key) return;
  cv._k = key;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#0c1425'; c.fillRect(0, 0, W, H);
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, r.x, r.y, r.w, r.h);
  const fade = (x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [o, a] of stops) g.addColorStop(o, `rgba(12,20,37,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  if (tall) fade(0, r.y - 1, 0, r.y + r.h * .42, [[0, 1], [.25, .82], [1, 0]]);
  else fade(r.x - 1, 0, r.x + r.w * .46, 0, [[0, 1], [.35, .8], [1, 0]]);
  fade(0, H * .8, 0, r.y + r.h * .985, [[0, 0], [1, 1]]);
}

/* Lays a flat w x h element on any four corners (top-left, top-right, bottom-right, bottom-left) */
function onto(el, w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  el.style.transform = `matrix3d(${m.map(v => +v.toFixed(8)).join()})`;
}

const docLocal = [[0, 0], [1, 0], [1, 1], [0, 1]];
/* Corners of the real certificate inside the last video image */
const SRC = [[1165, 780], [745, 920], [468, 564], [830, 488]].map(([x, y]) => [x / 1400, y / 1154]);
/* Where the box is after q steps: open at 1, its certificate out and readable at 2 */
const at = q => q < 1 ? q * OPEN : OPEN + (q - 1) * (1 - OPEN);
const OPEN = .57;
function box(p) {
  const o = seg(p, .13, .53), i = Math.round(ease(o) * (N - 1)), r = place(ease(o));
  const lift = seg(p, .62, .86), e = ease(lift), doc = $('kb-doc');
  drawBox($('kb-canvas'), i, r, lift > 0);
  $('kb-veil').style.opacity = .82 * ease(seg(p, .67, .86));
  doc.style.visibility = lift > 0 ? 'visible' : 'hidden';
  if (lift > 0) {
    const S = SRC.map(([x, y]) => [r.x + x * r.w, r.y + y * r.h]);
    const cs = [0, 1].map(k => S.reduce((a, q) => a + q[k], 0) / 4);
    const a0 = Math.atan2(S[1][1] - S[0][1], S[1][0] - S[0][0]), rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    /* On a phone it stays clear of the text above it */
    const h = tall ? Math.min(H * .58, W * .84 / .708, H * .95 - under) : H * .8;
    const w = h * .708, cd = tall ? [W * .5, Math.max(H * .66, under + h / 2)] : [W * .685, H * .53];
    const c = [lerp(cs[0], cd[0], e), lerp(cs[1], cd[1], e) - Math.sin(lift * Math.PI) * H * .06];
    const q = docLocal.map(([x, y], k) => {
      const s = rot([S[k][0] - cs[0], S[k][1] - cs[1]], -a0), d = [(x - .5) * w, (y - .5) * h];
      const v = rot([lerp(s[0], d[0], e), lerp(s[1], d[1], e)], a0 * (1 - e));
      return [c[0] + v[0], c[1] + v[1]];
    });
    onto(doc, 708, 1000, q);
    doc.style.setProperty('--sh', e);
    doc.style.opacity = seg(lift, 0, .04);
  }
  cap($('kb-c0'), p, 0, 0, .13, .19);
  cap($('kb-c1'), p, .21, .28, .6, .66);
  cap($('kb-c2'), p, .71, .81);
}

/* After the certificate, x goes from 0 to 1: its text leaves and the questions take its place in the same screen */
const wrap = track.querySelector('.kb-docwrap'), skip = track.querySelector('.kb-skip');
let asking = false;
function questions(x) {
  const c2 = $('kb-c2'), c3 = $('kb-c3'), on = x > .2;
  if (x > 0) cap(c2, 1, 0, 0, 1 - x * 4, 2 - x * 4);
  c2.style.visibility = x >= .25 ? 'hidden' : '';
  cap(c3, x, .16, .38);
  /* On a phone the questions need the whole screen, so the certificate slides back down */
  const gone = tall ? ease(seg(x, 0, .26)) : 0;
  wrap.style.opacity = 1 - gone; wrap.style.transform = gone ? `translate3d(0,${gone * H * .3}px,0)` : '';
  if (on === asking) return;
  asking = on; c3.classList.toggle('is-on', on);
  if (!on) hide(false);
}

/* A tap on a question: its answer comes over the certificate on a sheet of paper */
const sheet = $('kb-sheet'), sheetTitle = sheet.querySelector('h3'), sheetText = sheet.querySelector('.kb-text'), more = sheet.querySelector('.kb-more');
const asks = [...track.querySelectorAll('.kb-ask button')], answers = JSON.parse($('kb-answers').textContent);
let open = null;
function hide(back) {
  if (!open) return;
  const last = open; open = null;
  last.setAttribute('aria-expanded', 'false');
  track.classList.remove('has-answer'); sheet.inert = true;
  if (back) last.focus({ preventScroll: true });
}
function show(button) {
  if (open === button) return hide(true);
  if (open) {
    open.setAttribute('aria-expanded', 'false');
    /* The next sheet comes from below, like the first one */
    sheet.style.transition = 'none'; track.classList.remove('has-answer'); sheet.offsetWidth; sheet.style.transition = '';
  }
  const [lines, article, plans] = answers[asks.indexOf(button)];
  sheetTitle.textContent = button.textContent;
  /* Our own text, with <mark> on the advantages. The two offers come right after the first line */
  sheetText.replaceChildren(...lines.map(t => Object.assign(document.createElement('p'), { innerHTML: t })));
  if (plans) sheetText.firstChild.after(Object.assign(document.createElement('div'), { className: 'kb-plans', innerHTML: plans }));
  more.hidden = !article; if (article) more.href = article;
  open = button; button.setAttribute('aria-expanded', 'true');
  track.classList.add('has-answer'); sheet.inert = false;
  sheetTitle.focus({ preventScroll: true });
}
asks.forEach(b => b.addEventListener('click', () => show(b)));
sheet.querySelector('.kb-x').addEventListener('click', () => hide(true));
addEventListener('keydown', e => { if (e.key === 'Escape') hide(true); });
/* A tap or a click beside the sheet closes it. Not when the press started inside, to select some text */
let inside = false;
const own = e => sheet.contains(e.target) || !!e.target.closest?.('.kb-ask button');
addEventListener('pointerdown', e => { inside = own(e); }, true);
addEventListener('click', e => { if (open && !inside && !own(e)) hide(false); });
/* Past the box, the sheet closes: the floating buttons it hides on phones come back */
addEventListener('scroll', () => { if (open && track.getBoundingClientRect().bottom < innerHeight - 60) hide(false); }, { passive: true });

function measure() {
  W = document.documentElement.clientWidth; H = $('kb-stage').clientHeight;
  tall = W <= 820 || W <= H; dpr = Math.min(devicePixelRatio || 1, big ? 1.75 : 2);
  const last = $('kb-c2'); under = last.offsetTop + last.offsetHeight + 18;
  top = track.getBoundingClientRect().top + scrollY; step = (track.offsetHeight - H) / 3; dirty = true;
}
/* First screen: the main title and the arrow. The arrow goes as soon as the visitor scrolls, and leads to the open box.
   "Skip" is there while the box opens; on the first screen and beside the questions, scrolling is enough */
const start = $('kb-c0');
const root = document.documentElement;
let moved = null;
function firstScreen() {
  const away = y > top + 8;
  skip.classList.toggle('is-off', !away || asking);
  start.inert = y > top + step * .28;
  /* The e-mail field under the questions has its own start button: no floating one beside it */
  root.classList.toggle('on-ask', asking && y < top + track.offsetHeight - H * .6);
  if (away === moved) return;
  moved = away; start.classList.toggle('is-moved', away);
}
start.querySelector('.kb-arrow').addEventListener('click', () => scrollTo({ top: top + step, behavior: calm ? 'instant' : 'smooth' }));
function tick() {
  if (!near) return;
  const d = scrollY - y;
  if (Math.abs(d) > .3) { y = calm || Math.abs(d) > H * 3 ? scrollY : y + d * .1; dirty = true; }
  if (dirty) { dirty = false; const q = (y - top) / step; box(clamp(at(q))); questions(clamp(q - 2)); firstScreen(); }
  requestAnimationFrame(tick);
}
/* Nothing is downloaded or drawn until the visitor gets close */
new IntersectionObserver(([e]) => {
  const was = near; near = e.isIntersecting;
  if (!near) root.classList.remove('on-ask');
  if (near && !asked) { asked = true; loadFrames(); }
  if (near && !was) { y = scrollY; measure(); tick(); }
}, { rootMargin: '120% 0px' }).observe(track);
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
})();
