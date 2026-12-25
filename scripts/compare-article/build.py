#!/usr/bin/env python3
"""Build the "Hong Kong or China?" comparison article in EN, FR, ES and ZH.

Copy: copy_en_fr.py and copy_es_zh.py. Each page is independent (no hreflang, no link to a translation).
Also writes the covers and adds the pages to the blog lists, sitemap.xml and watch-videos.json. Safe to rerun.
Run from the repository root: python3 scripts/compare-article/build.py, then scripts/build_watch_pages.py
"""
import html, json, re, subprocess, sys
from pathlib import Path
from urllib.parse import quote
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(HERE), str(ROOT / 'scripts')]
from copy_en_fr import EN, FR
from copy_es_zh import ES, ZH
from locked_pages import write_page

SITE, DATE = 'https://www.luminoscorp.com', '2026-12-22'
LINES = json.loads((HERE / 'transcripts.json').read_text())
PRE = {'en': '', 'fr': '/fr', 'es': '/es', 'zh': '/zh'}
BLOG = {lg: PRE[lg] + '/blog' for lg in PRE}
UI = {
    'en': dict(skip='Skip to the guide', home='Home', crumb='Breadcrumb', all='Explore all Luminos guides', novid='Your browser cannot play this video.', open='Open the video', watch='Watch this video on its own page'),
    'fr': dict(skip='Aller au guide', home='Accueil', crumb='Fil d’Ariane', all='Voir tous les guides Luminos', novid='Votre navigateur ne peut pas lire cette vidéo.', open='Ouvrir la vidéo', watch='Voir cette vidéo sur sa page'),
    'es': dict(skip='Ir a la guía', home='Inicio', crumb='Ruta de navegación', all='Ver todas las guías de Luminos', novid='Su navegador no puede reproducir este vídeo.', open='Abrir el vídeo', watch='Ver este vídeo en su página'),
    'zh': dict(skip='跳到指南', home='首页', crumb='面包屑导航', all='查看全部 Luminos 指南', novid='您的浏览器无法播放此视频。', open='打开视频', watch='在独立页面观看此视频'),
}
SOURCES = [
    ('Hong Kong Companies Registry, incorporation of a local limited company', 'https://www.cr.gov.hk/en/faq/local-company/incorporation.htm'),
    ('Hong Kong Companies Registry, directors and company secretaries', 'https://www.cr.gov.hk/en/faq/local-company/directors-secretary.htm'),
    ('Hong Kong Inland Revenue Department, profits tax', 'https://www.ird.gov.hk/eng/tax/bus_pft.htm'),
    ('Hong Kong Inland Revenue Department, territorial source principle', 'https://www.ird.gov.hk/eng/paf/bus_pft_tsp.htm'),
    ('China Briefing, setting up a WFOE in China', 'https://www.china-briefing.com/news/setting-up-a-wfoe-in-china-complete-guide/'),
    ('China Briefing, annual corporate income tax reconciliation 2026', 'https://www.china-briefing.com/news/china-annual-cit-reconciliation-2026-guide/'),
    ('China Briefing, tax incentives for small businesses to the end of 2027', 'https://www.china-briefing.com/news/china-extends-multiple-tax-incentives-for-small-businesses-to-the-end-of-2027/'),
]
PHOTOS = {  # key: (file, class, AI-generated?)
    'top': ('/photos/editorial/hong-kong-ou-chine-dossiers.webp', ' cmpa-top', True),
    'freelance': ('/photos/editorial/freelance-domicile-societe-hong-kong.webp', '', True),
    'shop': ('/photos/editorial/boutique-chine-continentale.webp', '', True),
    'factory': ('/photos/editorial/atelier-production-chine.webp', '', True),
    'kit': ('/photos/coffret-retouche.jpeg', ' cmpa-tall', False),
    'tax': ('/photos/china/tax-bureau-yuexiu.webp', ' cmpa-tall', False),
}
e = lambda s: html.escape(s, quote=True)


def figure(k, key):
    src, cls, ai = PHOTOS[key]
    w, h = Image.open(ROOT / src[1:]).size
    alt = k['alts'][key]
    stop = '。' if k['lang'] == 'zh' else '. '
    return (f'<figure class="luminos-editorial reading-photo{cls}"><img src="{src}" alt="{e(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async">'
            f'<figcaption>{e(alt)}{stop}{k["ai"] if ai else k["real"]}</figcaption></figure>')


def table(k, hk, cn):
    hkn, cnn = k['names']
    rows = ''.join(f'<tr><th scope="row">{a}</th><td data-c="🇭🇰 {hkn}">{x}</td><td data-c="🇨🇳 {cnn}">{y}</td></tr>' for a, x, y in k['rows'])
    return (f'<table class="cmpa-table"><thead><tr><th scope="col">{k["crit"]}</th><th scope="col"><a href="{hk}">🇭🇰 {hkn}</a></th><th scope="col"><a href="{cn}">🇨🇳 {cnn}</a></th></tr></thead><tbody>{rows}</tbody></table>')


def tax_table(k):
    h = k['tax_h']
    rows = ''.join(f'<tr><th scope="row">{r[0]}</th>' + ''.join(f'<td data-c="{e(h[i])}">{r[i]}</td>' for i in (1, 2)) + f'<td data-c="{e(h[3])}"><b>{r[3]}</b></td></tr>' for r in k['taxrows'])
    return '<table class="cmpa-table cmpa-tax"><thead><tr>' + ''.join(f'<th scope="col">{x}</th>' for x in h) + f'</tr></thead><tbody>{rows}</tbody></table>'


def org(k):
    o = k['org']
    return (f'<div class="cmpa-org"><div>{o[0]}</div><i aria-hidden="true">↓</i><div><b>{o[1]}</b><small>{o[2]}</small></div>'
            f'<i>↓ <small>{o[3]}</small></i><div><b>{o[4]}</b><small>{o[5]}</small></div></div>')


def h1_of(route):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', (ROOT / (route[1:] + '.html')).read_text(), re.S)
    return html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip()


def seconds(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)], capture_output=True, text=True).stdout
    return round(float(out), 1)


def cover(k):
    import base64
    img = base64.b64encode((ROOT / PHOTOS['top'][0][1:]).read_bytes()).decode()
    if k['lang'] == 'zh':
        lines = k['title'].replace('？', '？\n').split('\n')
    else:
        lines, cur = [], ''
        for w in k['title'].split():
            if len(cur) + len(w) + 1 > 30 and cur:
                lines.append(cur); cur = w
            else:
                cur = (cur + ' ' + w).strip()
        lines.append(cur)
    y0 = 337 - (len(lines) - 1) * 26
    spans = ''.join(f'<tspan x="68" y="{y0 + i * 52}">{e(l)}</tspan>' for i, l in enumerate(lines))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" role="img" aria-label="{e(k["title"])}">'
            '<defs><linearGradient id="g"><stop offset="0" stop-color="#161E2B" stop-opacity="0.99"/><stop offset=".7" stop-color="#161E2B" stop-opacity=".84"/><stop offset="1" stop-color="#161E2B" stop-opacity=".18"/></linearGradient></defs>'
            f'<image width="1200" height="675" href="data:image/webp;base64,{img}" preserveAspectRatio="xMidYMid slice"/>'
            '<rect width="1200" height="675" fill="url(#g)"/><rect x="68" y="58" width="90" height="8" rx="4" fill="#DE2910"/>'
            '<text x="68" y="117" fill="white" font-family="Arial,sans-serif" font-size="24" letter-spacing="4">LUMINOS CORP</text>'
            f'<text font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="white">{spans}</text>'
            '<text x="68" y="610" fill="white" font-family="Arial,sans-serif" font-size="22">luminoscorp.com</text></svg>')


def build(k):
    lg, route, u = k['lang'], k['route'], UI[k['lang']]
    url, slug = SITE + route, route.rsplit('/', 1)[1]
    hk, cn = PRE[lg] + '/hong-kong', PRE[lg] + '/china'
    media = '/media/reels/blog/' + ('' if lg == 'en' else lg + '/') + 'hong-kong-or-china'
    secs = seconds(ROOT / (media[1:] + '.mp4'))
    cover_name = slug if lg != 'zh' else slug + '-zh'
    cover_path = f'/photos/article-covers/{cover_name}.svg'
    (ROOT / cover_path[1:]).write_text(cover(k))

    blog = (ROOT / (BLOG[lg][1:] + '.html')).read_text()
    header = re.search(r'<header class="unified-header".*?</header>', blog, re.S).group(0)
    header = re.sub(rf'<a href="{BLOG[lg]}" hreflang="{lg}" lang="{lg}" aria-current="page">', f'<a href="{route}" hreflang="{lg}" lang="{lg}" aria-current="page">', header)
    footer = re.search(r'<footer class="unified-footer".*?</footer>', blog, re.S).group(0)
    beacon = re.search(r'<script defer src="https://static\.cloudflareinsights.*?</script><script defer src="/visit\.js"></script>', blog).group(0)

    start = f'/start?service=formation&amp;lang={lg}'
    wa = 'https://wa.me/85266455426?text=' + quote(k['msg'])
    c = k['cta']
    cta2 = (f'<div class="cmpa-cta"><a href="{hk}"><span aria-hidden="true">🇭🇰</span>{c[0]}</a><a href="{cn}"><span aria-hidden="true">🇨🇳</span>{c[1]}</a>'
            f'<a class="cmpa-wa" href="{wa}" target="_blank" rel="noopener">{c[2]}</a></div>')
    body = []
    for sid, h2, content in k['s']:
        if content is None:
            content = figure(k, 'top') + table(k, hk, cn)
        content = content.replace('{hk}', hk).replace('{cn}', cn).replace('{CTA2}', cta2).replace('{TAX}', tax_table(k)).replace('{ORG}', org(k))
        content = re.sub(r'\{fig:(\w+)\}', lambda m: figure(k, m[1]), content)
        body.append(f'<h2 id="{sid}">{h2}</h2>{content}')
    faq = ''.join(f'<h3>{e(q)}</h3><p>{e(a)}</p>' for q, a in k['faq'])
    body.append(f'<section class="guide-topic" id="faq"><h2>{k["faq_h"]}</h2>{faq}</section>')
    body.append(f'<div class="luminos-action" data-position="closing"><a href="{start}">{k["inv"][2]}</a></div>')
    rel = ''.join(f'<li><a href="{r}">{e(t or h1_of(r))}</a></li>' for r, t in k['rel'])
    body.append(f'<section class="reel-related"><h2>{k["rel_h"]}</h2><ul>{rel}<li><a href="{BLOG[lg]}">{u["all"]}</a></li></ul></section>')
    src = ''.join(f'<li><a href="{h}" target="_blank" rel="noopener">{e(t)}</a></li>' for t, h in SOURCES)
    body.append(f'<section class="reel-sources editorial-references"><h2>{k["src_h"]}</h2><p>{k["chk"]}</p><ul lang="en">{src}</ul></section>')
    toc = ''.join(f'<li><a href="#{s[0]}">{s[1]}</a></li>' for s in k['s']) + f'<li><a href="#faq">{k["faq_h"]}</a></li>'

    org_ld = {'@type': 'Organization', 'name': 'Luminos', 'url': SITE}
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', '@id': url + '#article', 'headline': k['title'], 'description': k['desc'], 'datePublished': DATE, 'dateModified': DATE,
         'inLanguage': lg, 'mainEntityOfPage': url, 'author': org_ld, 'publisher': {**org_ld, 'logo': {'@type': 'ImageObject', 'url': SITE + '/logo.svg'}},
         'image': SITE + PHOTOS['top'][0], 'video': {'@id': url + '#video'}},
        {'@type': 'VideoObject', '@id': url + '#video', 'name': k['vtitle'], 'description': k['desc'], 'thumbnailUrl': [f'{SITE}{media}.webp'], 'contentUrl': f'{SITE}{media}.mp4',
         'uploadDate': DATE + 'T12:00:00+00:00', 'duration': f'PT{secs}S', 'inLanguage': lg, 'publisher': {'@type': 'Organization', 'name': 'Luminos'}, 'isFamilyFriendly': True},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': u['home'], 'item': SITE + (PRE[lg] or '/')},
            {'@type': 'ListItem', 'position': 2, 'name': k['bc'][0], 'item': SITE + BLOG[lg]},
            {'@type': 'ListItem', 'position': 3, 'name': k['title'], 'item': url}]},
        {'@type': 'FAQPage', '@id': url + '#faqpage', 'inLanguage': lg, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in k['faq']]}]}
    t, d = e(k['title']), e(k['desc'])
    watch = f'{PRE[lg]}/videos/{slug}'
    page = f'''<!doctype html>
<html lang="{lg}" data-public-lang="{lg}"><head><script async src="/google-ads.js"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t} | Luminos</title><meta name="description" content="{d}"><link rel="canonical" href="{url}"><link rel="icon" href="/favicon.svg">
<meta property="og:type" content="article"><meta property="og:site_name" content="Luminos"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}{PHOTOS['top'][0]}"><meta property="og:video" content="{SITE}{media}.mp4"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{SITE}{PHOTOS['top'][0]}"><meta property="article:published_time" content="{DATE}"><meta property="article:modified_time" content="{DATE}">
<link rel="stylesheet" href="/site-design.css?v=bank-hub"><link rel="stylesheet" href="/public-locales.css"><link rel="stylesheet" href="/reel-guides.css?v=1"><link rel="stylesheet" href="/article-photos.css?v=20261211b"><link rel="stylesheet" href="/article-actions.css?v=formation-2"><link rel="stylesheet" href="/article-reading.css?v=1"><link rel="stylesheet" href="/article-compare.css?v=1"><script src="/site-design.js?v=localized-links-1" defer></script><script src="/public-locales.js" defer></script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script></head>
<body data-page="reel-guide"><a class="skip-link" href="#guide">{u['skip']}</a>{header}
<main id="guide"><section class="reel-hero"><div class="reel-intro"><nav class="reel-breadcrumb" aria-label="{u['crumb']}"><a href="{BLOG[lg]}">{k['bc'][0]}</a><span aria-hidden="true">/</span><span>{k['cat']}</span></nav><p class="reel-kicker">🇭🇰 🇨🇳 {k['kicker']}</p><h1>{k['title']}</h1><p class="reel-lead">{k['lead']}</p><aside class="formation-invite" data-position="intro" aria-labelledby="formation-invite-title"><strong class="formation-invite__title" id="formation-invite-title">{k['inv'][0]}</strong><span class="formation-invite__copy">{k['inv'][1]}</span><a class="formation-invite__button" href="{start}">{k['inv'][2]}</a></aside><details class="reading-contents guide-contents"><summary>{k['toc']}</summary><ol>{toc}</ol></details><p class="reel-byline">{k['byline']}</p><a class="reel-text-link" href="#practical-guide">{k['read']}</a></div>
<figure class="reel-player"><video controls playsinline preload="none" poster="{media}.webp" width="720" height="1280" aria-label="{e(k['vtitle'])}"><source src="{media}.mp4" type="video/mp4"><p>{u['novid']} <a href="{media}.mp4">{u['open']}</a></p></video><figcaption>{k['vcap']} <a class="watch-link" href="{watch}">{u['watch']}</a></figcaption></figure></section>
<article class="reel-article" id="practical-guide">{''.join(body)}</article></main>{footer}
{beacon}
</body></html>
'''
    out = ROOT / (route[1:] + '.html')
    out.parent.mkdir(parents=True, exist_ok=True)
    write_page(out, page)

    # Blog list of the same language
    bp = ROOT / (BLOG[lg][1:] + '.html')
    if route not in blog:
        if lg in ('en', 'fr'):
            i = blog.index('<a class="archive-item"')
            blog = blog[:i] + f'<a class="archive-item" data-topic="4" href="{route}" hreflang="{lg}"><small>{k["cat"]}</small><span>{t}</span></a>\n    ' + blog[i:]
            n = str(blog.count('<a class="archive-item"'))
            blog = re.sub(r'(class="archive-status"[^>]*>)\d+', r'\g<1>' + n, blog)
            blog = re.sub(r'(class="archive-jump"[^>]*>\D*)\d+', r'\g<1>' + n, blog)
        g = blog.index('<ul class="plain-guide-grid">') + len('<ul class="plain-guide-grid">')
        p = PHOTOS['top'][0]
        blog = blog[:g] + f'\n      <li>\n        <a href="{route}"><h2>{t}</h2><img src="{p}" width="1200" height="800" alt="{e(k["alts"]["top"])}" loading="lazy" decoding="async"></a>\n        <p>{d}</p>\n      </li>' + blog[g:]
        bp.write_text(blog)

    sm = ROOT / 'sitemap.xml'
    s = sm.read_text()
    if f'<loc>{url}</loc>' not in s:
        sm.write_text(s.replace('</urlset>', f'  <url><loc>{url}</loc><lastmod>{DATE}</lastmod></url>\n</urlset>'))

    wv = ROOT / 'scripts/watch-videos.json'
    data = [v for v in json.loads(wv.read_text()) if not (v['slug'] == slug and v['lang'] == lg)]
    data.append(dict(slug=slug, lang=lg, title=k['vtitle'], description=k['desc'], transcript=('' if lg == 'zh' else ' ').join(re.sub(r'(?<=[，。？、：]) ', '', x) for x in LINES[lg]),
                     src=media + '.mp4', poster=media + '.webp', duration=secs, upload=DATE + 'T12:00:00+00:00', related=[dict(href=route, title=k['title'], lang=lg)]))
    wv.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    print(route, secs)


for k in (EN, FR, ES, ZH):
    build(k)
