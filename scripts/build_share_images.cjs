#!/usr/bin/env node
/* Images shown when a link to the site is shared (WhatsApp, Facebook, LinkedIn, X...).
 *
 * For every public page (video pages keep their own poster) this renders a
 * 1200x630 JPG in photos/share/ from the page's own <h1>, and points og:image /
 * twitter:image to it. Run it LAST, after the page generators, which may put an
 * older image back:
 *
 *   npm i --prefix /tmp/share-assets flag-icons @fontsource-variable/noto-sans-sc
 *   node scripts/build_share_images.cjs [--tags-only] [page.html ...]
 *
 * SVG and missing images are not displayed by these apps, hence JPG only.
 */
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), SITE = 'https://www.luminoscorp.com', OUT = 'photos/share';
const ASSETS = process.env.SHARE_ASSETS || '/tmp/share-assets/node_modules';
const SKIP = /^(luminous\/|(..\/)?videos\/)|^(admin|dashboard|confirm|success|resume|login|blog-template|og-generator)\.html$/;
const args = process.argv.slice(2), tagsOnly = args.includes('--tags-only'), only = args.filter(a => a.endsWith('.html'));

const LABEL = {
  hk: { en: 'Hong Kong', fr: 'Hong Kong', es: 'Hong Kong', zh: '香港' },
  cn: { en: 'Mainland China', fr: 'Chine continentale', es: 'China continental', zh: '中国内地' },
  both: { en: 'Hong Kong and China', fr: 'Hong Kong et Chine', es: 'Hong Kong y China', zh: '香港与中国内地' },
  visa: { en: 'China visas', fr: 'Visas pour la Chine', es: 'Visados para China', zh: '中国签证' },
};
const E = f => `photos/editorial/${f}.webp`;
// Main pages: [photo, horizontal crop, topic]
const MAIN = {
  home: ['photos/hong-kong.jpg', '30%', 'both'],
  'hong-kong': ['photos/luminos-hong-kong-company-kit.jpg', '55%', 'hk'],
  china: ['photos/guangzhou.jpg', '62%', 'cn'],
  'china-visa': ['photos/china-arrivals.jpg', '22%', 'visa'],
  'our-team': ['photos/ailoun-office-portrait-polished.webp', '50%', 'both'],
  pricing: [E('documents-creation-societe'), '20%', 'hk'],
  solutions: [E('enregistrement-societe-hong-kong'), '45%', 'hk'],
  'how-it-works': [E('entrepreneur-etranger-hong-kong'), '45%', 'hk'],
  'why-hong-kong': [E('hong-kong-drapeau'), '20%', 'hk'],
  blog: ['photos/luminos-guide-hong-kong-night.webp', '85%', 'hk'],
  start: ['photos/hong-kong.jpg', '30%', 'both'],
};
// Articles without a photo of their own: first rule matching the address wins.
const RULES = [
  [/singap/, 'hong-kong-drapeau', '20%'],
  [/shopify|ecommerce|e-commerce|online|en-ligne|store|boutique|sell|vendre|vender/, 'ecommerce-international', '50%'],
  [/stripe|card|carte|tarjeta|payment-link|lien-de-paiement|enlace|airwallex|bank|bancaire|compte|cuenta|account(?!ing)/, 'compte-professionnel-international', '45%'],
  [/currenc|devise|divisa|payment|paiement|encaiss/, 'currency-settlement', '60%'],
  [/supplier|fournisseur|sourcing|factory|usine/, 'atelier-production-chine', '55%'],
  [/ship|stock|warehouse|entrepot|logisti|export|import|customs|douane/, 'warehouse-stock', '30%'],
  [/tax|impot|impuesto|fiscal|offshore|profit|benefic|audit/, 'fiscalite-offshore', '60%'],
  [/address|adresse|domicili|secretary|secretaire|mail|courrier/, 'domiciliation-bureau-hong-kong', '90%'],
  [/renew|renouvel|annual|annuel|deadline|calendar|record|registre|compta|accounting|invoice|facture/, 'documents-creation-societe', '20%'],
  [/director|dirigeant|shareholder|associe|founder|fondateur|non-resident|abroad|etranger|remote|distance|travel/, 'entrepreneur-etranger-hong-kong', '45%'],
  [/plan|cost|prix|cout|coste|price|partner|partenaire|affili/, 'plan-business-fournisseurs', '80%'],
];

// Photo chosen for each image, kept so a new run gives the same result. Edit a line to change a photo.
const PICKS = path.join(__dirname, 'share-photos.json');
const picks = fs.existsSync(PICKS) ? JSON.parse(fs.readFileSync(PICKS, 'utf8')) : {};

const decode = s => s.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&rsquo;/g, '’')
  .replace(/&quot;/g, '"').replace(/&nbsp;/g, '\u00a0').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, m => m.includes('\u00a0') ? '\u00a0' : ' ').trim().replace(/ ([:?!;»])/g, "\u00a0$1").replace(/(\w)'(\w)/g, "$1’$2").replace(/(\w)-(?=\w)/g, "$1-\u2060");
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function describe(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const h1 = (src.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
  if (!h1) return null;
  const lang = (src.match(/<html[^>]*lang="(..)/) || [, 'en'])[1];
  const route = file.replace(/\.html$/, '').replace(/^index$/, 'home').replace(/^(es|fr|zh)$/, '$1/home');
  const key = route.replace(/^(es|fr|zh)\//, '');
  const span = h1.match(/^([\s\S]*?)<br[^>]*><span[^>]*>([\s\S]*?)<\/span>\s*$/);
  const title = span ? [decode(span[1]), decode(span[2])] : [decode(h1), ''];
  const text = (key + ' ' + title.join(' ')).toLowerCase();
  let photo, x = '50%', topic;
  if (MAIN[key]) [photo, x, topic] = MAIN[key];
  else {
    const cn = /\bchina\b|chine\b|中国/.test(text), hk = /hong|香港/.test(text);
    topic = /(sell|vente)-europe/.test(key) ? 'both' : /visa/.test(text) && cn && !hk ? 'visa' : cn && hk ? 'both' : cn ? 'cn' : 'hk';
    const own = [...src.matchAll(/og:image" content="([^"]*)"/g)].map(m => m[1])
      .concat([...src.matchAll(/<img[^>]+src="([^"]*)"/g)].map(m => m[1]))
      .map(u => u.replace(SITE, '').replace(/^\//, '').split('?')[0])
      .find(u => /^photos\/(?!share|brands|article-covers|stripe|dossiers-hong-kong).*\.(webp|jpe?g)$/.test(u) && !/-640|-600w|team-|review|cutout|-only/.test(u) && fs.existsSync(path.join(ROOT, u)));
    const rule = RULES.find(r => r[0].test(text));
    if (own) photo = own;
    else if (topic === 'both') photo = E('hong-kong-ou-chine-dossiers');
    else if (topic === 'visa') [photo, x] = MAIN['china-visa'];
    else if (topic === 'cn') photo = E('atelier-production-chine');
    else if (rule) { photo = E(rule[1]); x = rule[2]; }
    else [photo, x] = MAIN.solutions;
  }
  const id = route.replace(/\//g, '-');
  if (picks[id]) [photo, x] = picks[id]; else picks[id] = [photo, x];
  return { file, lang, topic, photo, x, title, out: `${OUT}/${id}.jpg` };
}

function tag(p) {
  const f = path.join(ROOT, p.file), url = `${SITE}/${p.out}`;
  let s = fs.readFileSync(f, 'utf8');
  const before = s, alt = esc(p.title.filter(Boolean).join(' ').replace(/\u2060/g, ''));
  s = s.replace(/<meta (?:property="og:image(?::(?:width|height|alt|type))?"|name="twitter:image(?::alt)?") content="[^"]*"\s*\/?>/g, '');
  let block = `<meta property="og:image" content="${url}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${alt}"><meta name="twitter:image" content="${url}">`;
  if (!/name="twitter:card"/.test(s)) block += '<meta name="twitter:card" content="summary_large_image">';
  else s = s.replace(/(name="twitter:card" content=")summary"/, '$1summary_large_image"');
  if (!/property="og:title"/.test(s)) {
    const t = (s.match(/<title>([^<]*)<\/title>/) || [])[1], d = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    if (t) block += `<meta property="og:title" content="${t.replace(/"/g, '&quot;')}">`;
    if (d) block += `<meta property="og:description" content="${d}">`;
  }
  s = s.replace(/<title>/, () => block + '<title>'); // early in <head>: some apps only read the start of a page
  if (s !== before) fs.writeFileSync(f, s);
}

const b64 = f => fs.readFileSync(f).toString('base64');
const flag = c => `<img class="flag" src="file://${ASSETS}/flag-icons/flags/4x3/${c}.svg">`;
function shell() {
  const noto = fs.readFileSync(`${ASSETS}/@fontsource-variable/noto-sans-sc/index.css`, 'utf8').replace(/url\(\.\//g, `url(file://${ASSETS}/@fontsource-variable/noto-sans-sc/`);
  return `<!doctype html><meta charset="utf-8"><style>${noto}
@font-face{font-family:DM;src:url(data:font/woff2;base64,${b64(ROOT + '/fonts/dm-sans-stripe.woff2')});font-weight:400 800}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0c1425;color:#fff;font-family:DM,"Noto Sans SC Variable",sans-serif;position:relative}
#photo{position:absolute;right:0;top:0;width:560px;height:630px;object-fit:cover}
.fade{position:absolute;right:0;top:0;width:562px;height:630px;background:linear-gradient(90deg,#0c1425 0,#0c1425b8 16%,#0c142530 42%,#0c142500 65%)}
.glow{position:absolute;inset:0;background:radial-gradient(ellipse 620px 420px at 30% 0,#7b214a66,transparent),radial-gradient(ellipse 500px 400px at 0 100%,#163d6966,transparent)}
.beam{position:absolute;height:3px;border-radius:3px;transform:rotate(-20deg);background:linear-gradient(90deg,transparent,#d30932 45%,#ffb8ce 70%,transparent);box-shadow:0 0 14px #ef386c90}
.logo{position:absolute;left:64px;top:46px;display:flex;align-items:center;gap:14px}.logo svg{width:74px;height:62px}.logo b{font-size:42px;font-weight:550;letter-spacing:-.045em;line-height:1;display:block}.logo small{font:500 20px "Noto Sans SC Variable";letter-spacing:.12em;display:block;margin-top:5px}
#box{position:absolute;left:64px;top:158px;width:625px;height:340px;display:flex;align-items:center}
h1{font-weight:600;letter-spacing:-.045em;line-height:1.08;text-wrap:balance}h1 span{display:block;padding-bottom:.12em;background:linear-gradient(100deg,#ff8fa3,#ffd9d6 95%);-webkit-background-clip:text;color:transparent}
.zh h1{letter-spacing:0;line-height:1.24;word-break:auto-phrase}
#eye{position:absolute;left:64px;bottom:52px;display:flex;align-items:center;gap:14px;font-size:30px;font-weight:500;color:#e6ecf6;white-space:nowrap}.flag{height:33px;width:44px;border-radius:5px;display:block}
</style><body><img id="photo"><div class="fade"></div><div class="glow"></div><div class="beam" style="left:270px;top:560px;width:460px;opacity:.7"></div><div class="beam" style="left:330px;top:60px;width:420px;opacity:.75"></div>
<div class="logo"><svg viewBox="0 0 60 50"><ellipse cx="30" cy="28" rx="27" ry="9" transform="rotate(-25 30 28)" fill="none" stroke="#fff" stroke-width="2"/><path d="M31 24V4a20 20 0 0 1 20 20ZM27 28v20A20 20 0 0 1 7 28Z" fill="#fff"/></svg><div><b>Luminos</b><small>徕米诺</small></div></div>
<div id="box"><h1></h1></div><div id="eye"></div>`;
}

async function render(pages) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch(), html = path.join(require('os').tmpdir(), 'share-shell.html');
  fs.writeFileSync(html, shell());
  const queue = [...pages], small = [];
  await Promise.all([0, 1, 2].map(async () => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto('file://' + html);
    for (let p; (p = queue.shift());) {
      const flags = { hk: ['hk'], cn: ['cn'], both: ['hk', 'cn'], visa: ['cn'] }[p.topic].map(flag).join('');
      const size = await page.evaluate(async a => {
        const img = document.getElementById('photo'); img.src = a.photo; img.style.objectPosition = a.x + ' 50%';
        document.body.className = a.lang; document.documentElement.lang = a.lang;
        const h = document.querySelector('h1'), box = document.getElementById('box');
        h.textContent = a.title[0]; if (a.title[1]) { const s = document.createElement('span'); s.textContent = a.title[1]; h.append(s); }
        document.getElementById('eye').innerHTML = a.flags + '<i style="font-style:normal"></i>'; document.querySelector('#eye i').textContent = a.label;
        await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready;
        let n = 80; do { h.style.fontSize = n + 'px'; n -= 2; } while (n > 30 && (h.offsetHeight > box.clientHeight || h.scrollWidth > box.clientWidth));
        await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        return n + 2;
      }, { ...p, flags, label: LABEL[p.topic][p.lang], photo: 'file://' + path.join(ROOT, p.photo) });
      if (size < 46) small.push(`${size}px ${p.file}`);
      await page.screenshot({ path: path.join(ROOT, p.out), type: 'jpeg', quality: 78 });
    }
  }));
  await browser.close();
  if (small.length) console.log('Long titles, small text:\n' + small.join('\n'));
}

(async () => {
  const files = only.length ? only : execSync('git ls-files "*.html"', { cwd: ROOT, encoding: 'utf8' }).trim().split('\n');
  const pages = files.filter(f => !SKIP.test(f)).map(describe).filter(Boolean);
  fs.mkdirSync(path.join(ROOT, OUT), { recursive: true });
  if (!tagsOnly) await render(pages);
  if (!process.env.NO_TAGS) pages.forEach(tag);
  fs.writeFileSync(PICKS, '{\n' + Object.keys(picks).sort().map(k => `${JSON.stringify(k)}: ${JSON.stringify(picks[k])}`).join(',\n') + '\n}\n');
  console.log(`${pages.length} pages`);
})();
