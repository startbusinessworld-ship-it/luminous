"""The free guide sent by e-mail (owner's request, 30 December 2026): "Your company in Hong Kong", 8 pages in PDF.

All the words of the site are here. Run `python3 scripts/build_free_guide.py`: it writes /free-guide (4 languages), the last section
of the home and Hong Kong pages (between <!-- free-guide --> marks) and the words of free-guide.js, which adds the same block at the
end of the articles that are NOT locked. build_home.py imports this file. The e-mail is in lib/guide-email.js, the PDFs in downloads/.
Safe to run again. No price in these texts.
"""
import json, re
from html import escape as e
from pathlib import Path
R = Path(__file__).resolve().parents[1]; HOST = 'https://www.luminoscorp.com'
V = 1
LANGS = ('en', 'fr', 'es', 'zh')
PDF = dict(en='/downloads/hong-kong-company-guide.pdf', fr='/downloads/guide-societe-hong-kong.pdf', es='/downloads/guia-empresa-hong-kong.pdf', zh='/downloads/hong-kong-company-guide-zh.pdf')
T = {
'en': dict(
    kicker='Free guide', h='Your company in Hong Kong: the short guide', p='Is it for you, what to prepare, how it works. 8 pages, made for your phone.',
    field='Your email address', send='Send me the guide', wait='Sending…',
    leave='We send you the guide, then our news and offers. Unsubscribe at any time.', privacy='Privacy',
    wrong='This address doesn’t look right. Please check it.', fail='It didn’t work. Please try again in a moment.',
    done='Your guide is on its way', sent='We have just sent it to {}. Nothing after two minutes? Look in your spam folder.',
    ready='Your guide is ready', here='Open it here:', open='Open the guide',
    title='Free guide: your company in Hong Kong', desc='A free 8-page guide to read on your phone: who a Hong Kong company is for, what to prepare and how it works. Sent by email.',
    inside='In the guide', list=[('Is it for you?', 'Four situations where a Hong Kong company fits, and one where China suits you better.'), ('What to prepare', 'Five things. Your phone is enough.'),
        ('How it works', 'The four steps, from your idea to your company documents.'), ('Your business account', 'The three questions to answer before you apply.')],
    alt='Cover of the guide', home='Back to site', more='See the offers'),
'fr': dict(
    kicker='Guide gratuit', h='Votre société à Hong Kong : le petit guide', p='Est-ce pour vous, quoi préparer, comment ça se passe. 8 pages, faites pour votre téléphone.',
    field='Votre adresse e-mail', send='Recevoir le guide', wait='Envoi…',
    leave='Nous vous envoyons le guide, puis nos actualités et nos offres. Désinscription à tout moment.', privacy='Confidentialité',
    wrong='Cette adresse ne semble pas correcte. Vérifiez-la.', fail='L’envoi n’a pas marché. Réessayez dans un instant.',
    done='Votre guide est en route', sent='Nous venons de l’envoyer à {}. Rien au bout de deux minutes ? Regardez dans vos indésirables.',
    ready='Votre guide est prêt', here='Ouvrez-le ici :', open='Ouvrir le guide',
    title='Guide gratuit : votre société à Hong Kong', desc='Un guide gratuit de 8 pages à lire sur votre téléphone : à qui convient une société à Hong Kong, quoi préparer et comment ça se passe. Envoyé par e-mail.',
    inside='Dans le guide', list=[('Est-ce pour vous ?', 'Quatre situations où une société à Hong Kong convient, et une où la Chine vous va mieux.'), ('Quoi préparer ?', 'Cinq choses. Votre téléphone suffit.'),
        ('Comment ça se passe ?', 'Les quatre étapes, de votre idée aux documents de votre société.'), ('Votre compte professionnel', 'Les trois questions auxquelles répondre avant la demande.')],
    alt='Couverture du guide', home='Retour au site', more='Voir les offres'),
'es': dict(
    kicker='Guía gratuita', h='Su empresa en Hong Kong: la guía breve', p='Si es para usted, qué preparar y cómo funciona. 8 páginas pensadas para su teléfono.',
    field='Correo electrónico', send='Recibir la guía', wait='Enviando…',
    leave='Le enviamos la guía y, después, nuestras noticias y ofertas. Baja en cualquier momento.', privacy='Privacidad',
    wrong='Este correo no parece correcto. Conviene revisarlo.', fail='No ha funcionado. Inténtelo de nuevo en un momento.',
    done='Su guía está en camino', sent='Acabamos de enviarla a {}. ¿No ha llegado en dos minutos? Mire en su carpeta de spam.',
    ready='Su guía está lista', here='Ábrala aquí:', open='Abrir la guía',
    title='Guía gratuita: su empresa en Hong Kong', desc='Una guía gratuita de 8 páginas para leer en el teléfono: a quién le conviene una empresa en Hong Kong, qué preparar y cómo funciona. Por correo electrónico.',
    inside='En la guía', list=[('¿Es para usted?', 'Cuatro situaciones en las que conviene una empresa en Hong Kong, y una en la que le va mejor China.'), ('¿Qué preparar?', 'Cinco cosas. Basta con su teléfono.'),
        ('¿Cómo funciona?', 'Los cuatro pasos, de su idea a los documentos de su empresa.'), ('Su cuenta de empresa', 'Las tres preguntas que debe responder antes de solicitarla.')],
    alt='Portada de la guía', home='Volver al sitio', more='Ver las ofertas'),
'zh': dict(
    kicker='免费指南', h='您的香港公司：简明指南', p='适合谁、需要准备什么、如何办理。共 8 页，专为手机阅读设计。',
    field='您的邮箱地址', send='获取指南', wait='正在发送…',
    leave='我们会把指南发送给您，之后还会发送资讯和优惠。可随时退订。', privacy='隐私政策',
    wrong='邮箱地址似乎有误，请检查。', fail='发送失败，请稍后再试。',
    done='指南已发出', sent='我们刚刚把指南发送到 {}。两分钟后仍未收到？请查看垃圾邮件文件夹。',
    ready='您的指南已准备好', here='点击打开：', open='打开指南',
    title='免费指南：您的香港公司', desc='一份 8 页的免费指南，适合手机阅读：香港公司适合谁、需要准备什么、如何办理。通过邮件发送。',
    inside='指南内容', list=[('适合您吗？', '四种适合香港公司的情况，以及一种更适合内地公司的情况。'), ('需要准备什么', '只需五样，用手机就能完成。'),
        ('如何办理', '从想法到拿到公司文件，共四步。'), ('您的公司账户', '申请之前需要回答的三个问题。')],
    alt='指南封面', home='返回网站', more='查看方案'),
}
for c in T.values(): c['h'] = c['h'].replace('Hong Kong', 'Hong\u00a0Kong')
P = lambda lg, path: path if lg == 'en' else f'/{lg}{path}'
ASSETS = f'<link rel="stylesheet" href="/free-guide.css?v={V}"><script src="/free-guide.js?v={V}" defer></script>'

def nb(s): return re.sub(r' (?=[?!:;»])', '\u00a0', s)
def block(lg, tag='h2'):
    """Words, form and the three pages of the guide. free-guide.js builds the same one from the same words (block())."""
    c = {k: nb(v) if lg == 'fr' and isinstance(v, str) else v for k, v in T[lg].items()}
    pics = ''.join(f'<img src="/photos/guide/{lg}-{n}.webp" alt="{e(c["alt"]) if n == 1 else ""}" width="486" height="864" loading="{"eager" if tag == "h1" else "lazy"}" decoding="async">' for n in (5, 4, 1))
    return (f'<div class="fg"><div class="fg-txt"><p class="fg-k">{c["kicker"]}</p><{tag}>{c["h"]}</{tag}><p class="fg-p">{c["p"]}</p>'
            f'<form class="fg-form" data-guide-form novalidate><div class="fg-row"><input name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="{e(c["field"])}" aria-label="{e(c["field"])}" required><button type="submit">{c["send"]}</button></div>'
            f'<div class="fg-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><p class="fg-note" role="status">{c["leave"]} <a href="/privacy">{c["privacy"]}</a></p></form></div>'
            f'<div class="fg-pic">{pics}</div></div>')
def section(lg): return f'<!-- free-guide --><section class="section fg-section" id="free-guide"><div class="wrap">{block(lg)}</div></section><!-- /free-guide -->'
def add(page, lg):
    """Last section of the page, after the articles."""
    page = re.sub(r'<!-- free-guide -->[\s\S]*?<!-- /free-guide -->\n?', '', page)
    page = re.sub(r'<link rel="stylesheet" href="/free-guide\.css[^>]*><script src="/free-guide\.js[^>]*></script>', '', page)
    assert page.count('</main>') == 1
    return page.replace('</main>', section(lg) + '\n</main>').replace('</head>', ASSETS + '</head>', 1)

def landing(lg):
    c = T[lg]; url = HOST + P(lg, '/free-guide'); home = '/' if lg == 'en' else f'/{lg}'
    alts = ''.join(f'<link rel="alternate" hreflang="{x}" href="{HOST}{P(x, "/free-guide")}">' for x in LANGS) + f'<link rel="alternate" hreflang="x-default" href="{HOST}/free-guide">'
    names = dict(en='English', fr='Français', es='Español', zh='中文')
    others = ''.join(f'<a href="{P(x, "/free-guide")}" hreflang="{x}" lang="{x}">{names[x]}</a>' for x in LANGS if x != lg)
    items = ''.join(f'<li><h3>{nb(a) if lg == "fr" else a}</h3><p>{b}</p></li>' for a, b in c['list'])
    share = f'{HOST}/photos/share/{"" if lg == "en" else lg + "-"}hong-kong.jpg'
    (R / (P(lg, '/free-guide')[1:] + '.html')).write_text(f'''<!DOCTYPE html>
<html lang="{'zh-Hans' if lg == 'zh' else lg}"><head><script async src="/google-ads.js"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{c['title']} | Luminos</title><meta name="description" content="{c['desc']}"><link rel="canonical" href="{url}">{alts}
<meta name="twitter:card" content="summary_large_image"><meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:title" content="{c['title']} | Luminos"><meta property="og:description" content="{c['desc']}">
<meta property="og:image" content="{share}"><meta name="twitter:image" content="{share}">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg">{ASSETS}</head>
<body class="fg-page"><header><a href="{home}"><img src="/favicon.svg" alt="" width="36" height="36">Luminos</a><a href="{home}">{c['home']}</a></header>
<main><div class="fg-top">{block(lg, 'h1')}</div><section class="fg-in"><h2>{c['inside']}</h2><ul>{items}</ul></section></main>
<footer><span>© 2026 Luminos</span><a href="/privacy">{c['privacy']}</a>{others}</footer><script defer src="/visit.js"></script></body></html>
''', encoding='utf-8')

def main():
    for lg in LANGS:
        landing(lg)
        for name in ('index' if lg == 'en' else lg, P(lg, '/hong-kong')[1:]):
            f = R / f'{name}.html'; f.write_text(add(f.read_text(encoding='utf-8'), lg), encoding='utf-8')
    keys = ('kicker', 'h', 'p', 'field', 'send', 'wait', 'leave', 'privacy', 'wrong', 'fail', 'done', 'sent', 'ready', 'here', 'open', 'alt')
    words = {lg: {**{k: nb(T[lg][k]) if lg == 'fr' else T[lg][k] for k in keys}, 'pdf': PDF[lg]} for lg in LANGS}
    js = R / 'free-guide.js'
    text, n = re.subn(r'(?m)^  const T = .*$', lambda m: '  const T = ' + json.dumps(words, ensure_ascii=False) + ';', js.read_text(encoding='utf-8'))
    assert n == 1; js.write_text(text, encoding='utf-8')
    f = R / 'sitemap.xml'; s = f.read_text(encoding='utf-8')
    for lg in LANGS:
        loc = HOST + P(lg, '/free-guide')
        if f'<loc>{loc}</loc>' not in s: s = s.replace('</urlset>', f'  <url><loc>{loc}</loc><lastmod>2026-12-30</lastmod></url>\n</urlset>')
    f.write_text(s, encoding='utf-8')
if __name__ == '__main__': main()
