/* The green company box on the Hong Kong pages: it opens as the visitor scrolls, and its certificate comes out.
   Everything follows one number, p, from 0 (the section arrives) to 1 (it leaves), so scrolling up plays it backwards.
   The markup comes from scripts/build_kit_box.py. The images are real footage, cut into one image per step of scroll. */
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
const touch = matchMedia('(pointer:coarse)').matches;
let W = 0, H = 0, tall = false, dpr = 1, dirty = true, y = scrollY, top = 0, len = 1, near = false, asked = false;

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
const FOCUS = [[.505, .36], [.2, .105], [.655, .74]];
function box(p) {
  const o = seg(p, .09, .36), i = Math.round(ease(o) * (N - 1)), r = place(ease(o));
  const lift = seg(p, .42, .58), e = ease(lift), doc = $('kb-doc');
  drawBox($('kb-canvas'), i, r, lift > 0);
  $('kb-veil').style.opacity = .82 * ease(seg(p, .45, .58));
  doc.style.visibility = lift > 0 ? 'visible' : 'hidden';
  if (lift > 0) {
    const S = SRC.map(([x, y]) => [r.x + x * r.w, r.y + y * r.h]);
    const cs = [0, 1].map(k => S.reduce((a, q) => a + q[k], 0) / 4);
    const a0 = Math.atan2(S[1][1] - S[0][1], S[1][0] - S[0][0]), rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    /* 0 = whole page, then a close-up on each detail */
    const zoom = [ease(seg(p, .64, .69)), ease(seg(p, .74, .79)), ease(seg(p, .84, .89))];
    let f = [.5, .5]; FOCUS.forEach((q, k) => { f = [lerp(f[0], q[0], zoom[k]), lerp(f[1], q[1], zoom[k])]; });
    const h = (tall ? Math.min(H * .58, W * .84 / .708) : H * .8) * lerp(1, tall ? 1.75 : 1.8, zoom[0]) * lerp(1, .84, zoom[2]);
    const w = h * .708, cd = tall ? [W * .5, H * .66] : [W * lerp(.685, .74, zoom[0]), H * .53];
    const c = [lerp(cs[0], cd[0], e), lerp(cs[1], cd[1], e) - Math.sin(lift * Math.PI) * H * .06];
    const q = docLocal.map(([x, y], k) => {
      const s = rot([S[k][0] - cs[0], S[k][1] - cs[1]], -a0), d = [(x - f[0]) * w, (y - f[1]) * h];
      const v = rot([lerp(s[0], d[0], e), lerp(s[1], d[1], e)], a0 * (1 - e));
      return [c[0] + v[0], c[1] + v[1]];
    });
    onto(doc, 708, 1000, q);
    doc.style.setProperty('--sh', e);
    doc.style.opacity = seg(lift, 0, .04);
    doc.querySelectorAll('b').forEach((b, k) => { b.style.opacity = Math.min(seg(p, [.67, .77, .87][k], [.7, .8, .9][k]), 1 - seg(p, [.73, .83, 2][k], [.75, .85, 3][k])); });
  }
  cap($('kb-c0'), p, 0, 0, .09, .13);
  cap($('kb-c1'), p, .14, .19, .42, .46);
  cap($('kb-c2'), p, .48, .55, .62, .65);
  cap($('kb-c3'), p, .66, .7, .73, .76);
  cap($('kb-c4'), p, .76, .8, .83, .86);
  cap($('kb-c5'), p, .86, .9);
}

function measure() {
  W = document.documentElement.clientWidth; H = $('kb-stage').clientHeight;
  tall = W <= 820 || W <= H; dpr = Math.min(devicePixelRatio || 1, big ? 1.75 : 2);
  top = track.getBoundingClientRect().top + scrollY; len = track.offsetHeight - H; dirty = true;
}
function tick() {
  if (!near) return;
  const d = scrollY - y;
  if (Math.abs(d) > .3) { y = calm || Math.abs(d) > H * 3 ? scrollY : y + d * (touch ? .22 : .1); dirty = true; }
  if (dirty) { dirty = false; box(clamp((y - top) / len)); }
  requestAnimationFrame(tick);
}
/* Nothing is downloaded or drawn until the visitor gets close */
new IntersectionObserver(([e]) => {
  const was = near; near = e.isIntersecting;
  if (near && !asked) { asked = true; loadFrames(); }
  if (near && !was) { y = scrollY; measure(); tick(); }
}, { rootMargin: '120% 0px' }).observe(track);
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
})();
