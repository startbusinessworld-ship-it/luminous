"""Build /china and /china-visa (EN, FR, ES, ZH) from the Hong Kong page shell."""
import re, json, html as H, sys
import link_arrows
import china_articles
import build_guarantee
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from service_copy import CHINA, VISA
R = Path(__file__).resolve().parents[1]; HOST = 'https://www.luminoscorp.com'
LANGS = ['en', 'fr', 'es', 'zh']
def P(lg, path): return path if lg == 'en' else f'/{lg}{path}'
NAV = {'en': ['Hong Kong', 'China', 'China visas', 'Business accounts', 'Our team', 'Guides'],
       'fr': ['Hong Kong', 'Chine', 'Visas Chine', 'Comptes bancaires', 'Notre équipe', 'Guides'],
       'es': ['Hong Kong', 'China', 'Visados China', 'Cuentas de empresa', 'Nuestro equipo', 'Guías'],
       'zh': ['香港', '中国内地', '中国签证', '商业账户', '我们的团队', '指南']}
BOTTOM = {'en': 'Company formation · China visas', 'fr': 'Création de société · Visas Chine', 'es': 'Constitución de empresas · Visados para China', 'zh': '公司注册 · 中国签证'}

def shell(lg, path, c):
    s = build_guarantee.clean((R / P(lg, '/hong-kong').lstrip('/')).with_suffix('.html').read_text())
    head = s[:s.index('</head>')]
    url = HOST + P(lg, path); e = H.escape
    head = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', head)
    head = re.sub(r'<title>[^<]*</title>', f'<title>{e(c["title"])}</title>', head, count=1)
    for k in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        head = re.sub(rf'(<meta {k} content=")[^"]*"', lambda m: m.group(1) + e(c['desc']) + '"', head)
    for k in ('property="og:title"', 'name="twitter:title"'):
        head = re.sub(rf'(<meta {k} content=")[^"]*"', lambda m: m.group(1) + e(c['title']) + '"', head)
    head = re.sub(r'(property="og:url" content=")[^"]*"', rf'\g<1>{url}"', head)
    head = re.sub(r'(property="og:image" content=")[^"]*"', rf'\g<1>{HOST}/photos/share/{P(lg, path).strip("/").replace("/", "-")}.jpg"', head)
    head = re.sub(r'(<link rel="alternate" hreflang="(en|fr|es|zh|x-default)" href=")[^"]*"',
                  lambda m: m.group(1) + HOST + P('en' if m.group(2) == 'x-default' else m.group(2), path) + '"', head)
    head = re.sub(r'<link rel="preload" as="image"[^>]*>', '', head)
    head = re.sub(r'<script type="application/json" id="localized-profile-copy">[\s\S]*?</script>', '', head)
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebPage', '@id': url + '#webpage', 'url': url, 'name': c['title'], 'description': c['desc'], 'inLanguage': lg,
         'isPartOf': {'@id': f'{HOST}/#website'}},
        {'@type': 'Service', 'name': c['title'].split(' | ')[0], 'description': c['desc'], 'provider': {'@id': f'{HOST}/#organization'}, 'url': url},
        {'@type': 'FAQPage', '@id': url + '#faq', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in c['faq']]}]}
    head = re.sub(r'<script type="application/ld\+json">[\s\S]*?</script>', '', head)
    head += '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
    head += '<link rel="stylesheet" href="/service-pages.css?v=1"></head>'
    body_start = s[s.index('</head>') + 7:s.index('<header')]
    body_start = re.sub(r'<aside id="resume-project"[\s\S]*?</aside>', '', body_start)
    header = s[s.index('<header'):s.index('</header>') + 9]
    header = re.sub(r'<details class="public-locales"[\s\S]*?</details>',
                    lambda m: re.sub(r'href="[^"]*" hreflang="(en|fr|es|zh)"', lambda k: f'href="{P(k.group(1), path)}" hreflang="{k.group(1)}"', m.group(0)), header, count=1)
    n = NAV[lg]
    cur = lambda p: ' aria-current="page"' if p == path else ''
    bank = re.search(r'<a class="bank-nav"[^>]*>', header).group(0)
    nav = (f'<a href="{P(lg,"/hong-kong")}">🇭🇰 {n[0]}</a><a href="{P(lg,"/china")}"{cur("/china")}>🇨🇳 {n[1]}</a><a href="{P(lg,"/china-visa")}"{cur("/china-visa")}>{n[2]}</a>'
           f'{bank}{n[3]}</a><a href="{P(lg,"/our-team")}">{n[4]}</a><a href="{P(lg,"/blog")}">{n[5]}</a>')
    header = re.sub(r'(<nav id="navigation"[^>]*>)[\s\S]*?(</nav>)', lambda m: m.group(1) + nav + m.group(2), header, count=1)
    i = s.index('<section class="contact section"'); contact = s[i:s.index('</section>', i) + 10]
    opts = ''.join(f'<option>{o}</option>' for o in c['options'])
    contact = re.sub(r'(<select id="project-service" name="service">)[\s\S]*?(</select>)', lambda m: m.group(1) + opts + m.group(2), contact)
    contact = re.sub(r'<a class="benefit-guide"[^>]*>[\s\S]*?</a>', '', contact, count=1)
    contact = re.sub(r'(<h2>)[\s\S]*?(</h2>)', lambda m: m.group(1) + c['c_h2'] + m.group(2), contact, count=1)
    contact = re.sub(r'(</h2><p>)[^<]*(</p>)', lambda m: m.group(1) + c['c_p'] + m.group(2), contact, count=1)
    contact = contact.replace('href="#hong-kong"', f'href="{P(lg,"/hong-kong")}"')
    tail = s[s.index('<footer>'):]
    foot = n[:3]
    tail = re.sub(r'<a href="#hong-kong">[^<]*</a><a href="/(?:[a-z]{2}/)?china-mainland">[^<]*</a>',
                  f'<a href="{P(lg,"/hong-kong")}">{foot[0]}</a><a href="{P(lg,"/china")}">{foot[1]}</a><a href="{P(lg,"/china-visa")}">{foot[2]}</a>', tail, count=1)
    tail = re.sub(r'(<div class="wrap footer-bottom"><span>.*?</span><span>)[^<]*(</span>)', lambda m: m.group(1) + BOTTOM[lg] + m.group(2), tail, count=1)
    tail = re.sub(r'<a class="logo" href="#"', f'<a class="logo" href="{P(lg,"/") if lg=="en" else "/"+lg}"', tail, count=1)
    tail = re.sub(r'<a class="floating-start" href="[^"]*"', '<a class="floating-start" href="#contact"', tail, count=1)
    tail = re.sub(r'(<a class="floating-start"[^>]*><span>)[^<]*', lambda m: m.group(1) + c['cta'], tail, count=1)
    tail = tail.replace('href="#people"', f'href="{P(lg,"/our-team")}"')
    return head + body_start + header, contact, tail

def hero(c, media):
    return (f'<section class="hero service-hero" id="hero"><div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> {c["eyebrow"]}</p>'
            f'<h1>{c["h1a"]}<br><span>{c["h1b"]}</span></h1><p class="lead">{c["lead"]}</p>'
            f'<div class="actions"><a class="button" href="#contact">{c["cta"]} <span>↗</span></a><a class="text-link" href="#about">{c["more"]} <span>↓</span></a></div>'
            f'<div class="hero-assurance"><span>{c["assure"]}</span></div></div>'
            f'<div class="hero-art">{media}<div class="city-label"><span>🇨🇳</span> {c["label"]} <span class="city-line"></span> 23.1291° N / 113.2644° E</div>'
            f'<div class="hero-card"><div class="hero-card-icon">↗</div><div><small>{c["card_small"]}</small><strong>{c["card"]}</strong></div></div><div class="art-corner" aria-hidden="true"></div></div></section>')

def heading(eyebrow, h2, p):
    return f'<div class="section-heading"><div><p class="eyebrow">{eyebrow}</p><h2>{h2}</h2></div><p>{p}</p></div>'

def video(src, poster, label=''):
    return f'<video src="{src}" poster="{poster}" autoplay muted loop playsinline preload="metadata" aria-label="{H.escape(label)}"></video>'

def kit(eyebrow, h2, p, figs, copy, sid):
    fig = ''.join(f'<figure>{m}<figcaption>{cap}</figcaption></figure>' for m, cap in figs)
    return f'<section class="section company-kit service-kit" id="{sid}"><div class="wrap">{heading(eyebrow, h2, p)}<div class="kit-grid">{fig}{copy}</div></div></section>'

def steps(c, cls=''):
    li = ''.join(f'<li><span>0{i+1}</span><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(c['steps']))
    return f'<section class="section process {cls}" id="process"><div class="wrap">{heading(c["p_eyebrow"], c["p_h2"], c["p_p"])}<ol class="steps">{li}</ol></div></section>'

def faq(c):
    d = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in c['faq'])
    return (f'<section class="section faq" id="faq"><div class="wrap faq-grid"><div><p class="eyebrow">{c["f_eyebrow"]}</p><h2>{c["f_h2"]}</h2>'
            f'<a href="https://wa.me/85266455426" class="text-link">WhatsApp <span>↗</span></a></div><div class="faq-list">{d}</div></div></section>')

def china(lg):
    c = CHINA[lg]; top, contact, tail = shell(lg, '/china', c)
    img = lambda n, alt='', w=1200, h=1600: f'<img src="/photos/china/{n}.webp" alt="{H.escape(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async">'
    h = hero(c, video('/media/china/tax-office-street.mp4', '/media/china/tax-office-street.jpg', c['g_cap'][0]))
    ben = ''.join(f'<article><span class="line-icon">{i}</span><div><h3>{t}</h3><p>{d}</p></div></article>' for i, t, d in c['benefits'])
    why = (f'<section class="section why" id="about"><div class="wrap">{heading(c["w_eyebrow"], c["w_h2"], c["w_p"])}<div class="why-grid">'
           f'<div class="hk-picture service-picture">{img("tax-service-center", c["g_cap"][0])}<div><span>{c["pic_tag"]}</span><strong>{c["pic"]}</strong></div></div>'
           f'<div class="benefits">{ben}</div></div></div></section>')
    photos = ['business-licence-v2', 'tax-bureau-yuexiu', 'company-seals', 'tax-service-center']
    cards = ''.join(f'<article class="solution-card{" featured" if i==0 else ""}"><div class="solution-heading"><span class="number">{n}</span><span class="solution-icon">↗</span></div><h3>{t}</h3>'
                    f'<figure class="approach-photo">{img(photos[i])}</figure><p>{d}</p><a href="#contact" class="text-link">{c["cta"]} <span>↗</span></a></article>'
                    for i, (n, t, d) in enumerate(c['cards']))
    sol = f'<section class="section solutions service-cards" id="services"><div class="wrap">{heading(c["s_eyebrow"], c["s_h2"], c["s_p"])}<div class="solution-grid">{cards}</div></div></section>'
    ground = kit(c['g_eyebrow'], c['g_h2'], c['g_p'],
                 [(img('tax-bureau-yuexiu', c['g_cap'][0]), c['g_cap'][0]), (video('/media/china/tax-office-hall.mp4', '/media/china/tax-office-hall.jpg', c['g_cap'][1]), c['g_cap'][1])],
                 f'<div class="kit-copy"><p class="eyebrow">{c["s_eyebrow"]}</p><h3>{c["cards"][1][1]}</h3><p>{c["cards"][1][2]}</p><a class="text-link" href="#contact">{c["cta"]} <span>↗</span></a></div>', 'ground')
    items = ''.join(f'<li><strong>{t}</strong>{d}</li>' for t, d in c['k_items'])
    docs = kit(c['k_eyebrow'], c['k_h3'].replace('<br>', ' '), c['k_p'],
               [(img('business-licence-v2', c['k_cap'][0]), c['k_cap'][0]), (img('company-seals', c['k_cap'][1]), c['k_cap'][1])],
               f'<div class="kit-copy"><ul>{items}</ul><a class="text-link" href="#contact">{c["cta"]} <span>↗</span></a></div>', 'documents')
    main = '\n'.join([h, why, sol, ground, docs, steps(c), faq(c), china_articles.section(lg), contact])
    out = R / (P(lg, '/china').lstrip('/') + '.html'); out.write_text(link_arrows.clean(top + '\n<main id="main">\n' + main + '\n</main>' + tail)); print(out)

def visa(lg):
    c = VISA[lg]; top, contact, tail = shell(lg, '/china-visa', c)
    h = hero(c, f'<img src="/photos/china/foreigner-application-v2.webp" alt="{H.escape(c["g_cap"][1])}" width="1200" height="1600" fetchpriority="high">')
    cards = ''.join(f'<article class="solution-card"><div class="solution-heading"><span class="number">{tag}</span><span class="solution-icon">↗</span></div><h3>{t}</h3><p>{d}</p>'
                    f'<a href="#contact" class="text-link">{c["cta"]} <span>↗</span></a></article>' for i, (tag, t, d) in enumerate(c['types']))
    types = f'<section class="section solutions visa-types" id="about"><div class="wrap">{heading(c["t_eyebrow"], c["t_h2"], c["t_p"])}<div class="solution-grid">{cards}</div></div></section>'
    ground = kit(c['g_eyebrow'], c['g_h2'], c['g_p'],
                 [(video('/media/china/visa-client-support.mp4', '/media/china/visa-client-support.jpg', c['g_cap'][0]), c['g_cap'][0]),
                  (f'<img src="/photos/china/foreigner-application-v2.webp" alt="{H.escape(c["g_cap"][1])}" width="1200" height="1600" loading="lazy">', c['g_cap'][1])],
                 f'<div class="kit-copy"><p class="eyebrow">{c["g_eyebrow"]}</p><h3>{c["card"]}</h3><p>{c["assure"]}</p><a class="text-link" href="#contact">{c["cta"]} <span>↗</span></a></div>', 'ground')
    main = '\n'.join([h, types, ground, steps(c), faq(c), contact])
    out = R / (P(lg, '/china-visa').lstrip('/') + '.html'); out.write_text(link_arrows.clean(top + '\n<main id="main">\n' + main + '\n</main>' + tail)); print(out)

for lg in LANGS:
    china(lg); visa(lg)

# The guarantee goes back on the China pages (the visa pages have none).
build_guarantee.main()
# Google Images: alt text from each card's title, then the image sitemap.
import runpy as _runpy
for _s in ('fill_image_alts.py', 'build_image_sitemap.py'):
    _runpy.run_path(str(Path(__file__).resolve().parent / _s), run_name='__main__')
