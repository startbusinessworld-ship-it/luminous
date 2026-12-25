"""E-mail field over the opening film of the home and Hong Kong pages (newsletter.js, newsletter.css).
build_home.py writes it in the home pages. Run this file after changing a word: it updates the eight pages."""
from html import escape as e
from pathlib import Path
import re
WORDS = {  # sentence, field, button, under the field, privacy, sent, wrong address, not sent
'en': ('Hong Kong news, by email.', 'Your email address', 'Sign up', 'Unsubscribe at any time.', 'Privacy', 'You’re on the list. We’ll send you our next updates.', 'This address doesn’t look right. Please check it.', 'It did not go through. Please try again.'),
'fr': ('Les actualités de Hong Kong, par e-mail.', 'Votre adresse e-mail', 'Recevoir', 'Désinscription à tout moment.', 'Confidentialité', 'C’est noté. Vous recevrez nos prochaines actualités.', 'Cette adresse ne semble pas correcte. Vérifiez-la.', 'L’envoi n’a pas marché. Réessayez.'),
'es': ('Noticias de Hong Kong, por correo.', 'Correo electrónico', 'Suscribirse', 'Baja en cualquier momento.', 'Privacidad', 'Listo. Las próximas noticias llegarán a este correo.', 'Este correo no parece correcto. Conviene revisarlo.', 'No se pudo enviar. Conviene intentarlo de nuevo.'),
'zh': ('香港资讯，邮件送达。', '您的邮箱地址', '订阅', '可随时退订。', '隐私政策', '订阅成功。您将收到我们的最新资讯。', '邮箱地址似乎有误，请检查。', '发送失败，请重试。'),
}
ASSETS = '<link rel="stylesheet" href="/newsletter.css?v=1"><script src="/newsletter.js?v=1" defer></script>'
def form(lg):
    title, field, send, leave, privacy, done, wrong, failed = map(e, WORDS[lg])
    return (f'<form class="hero-news" data-newsletter novalidate data-done="{done}" data-wrong="{wrong}" data-failed="{failed}">'
            f'<label for="news-email">{title}</label><div class="hero-news-row"><input id="news-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="{field}" required><button type="submit">{send}</button></div>'
            f'<div class="hero-news-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>'
            f'<p role="status">{leave} <a href="/privacy">{privacy}</a></p></form>')
TITLES = {'en': 'Hong Kong and China news', 'fr': 'Actualités de Hong Kong et de Chine', 'es': 'Noticias de Hong Kong y China', 'zh': '香港和中国内地资讯'}
def news_page():
    """/news?lang=fr: where the links of the emails lead. The four forms are in the page, one is shown."""
    blocks = ''.join(f'<section lang="{lg}" data-lang="{lg}" hidden><h1>{TITLES[lg]}</h1>' + form(lg).replace('news-email', 'news-email-' + lg) + '</section>' for lg in WORDS)
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Luminos</title><link rel="icon" type="image/svg+xml" href="/favicon.svg">'
            + '<script async src="/google-ads.js"></script>' + ASSETS + '<style>body{margin:0;min-height:100svh;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;background:#0c1425;color:#fff;font-family:"DM Sans",system-ui,-apple-system,sans-serif}main{width:100%;max-width:560px;padding:32px 20px;box-sizing:border-box;text-align:center}main *{box-sizing:border-box}h1{margin:28px 0 8px;font-size:clamp(28px,7vw,40px);line-height:1.15;font-weight:600}.home{color:#fff;font-size:24px;font-weight:600;text-decoration:none}.hero-news.hero-news{margin-inline:auto}</style></head>'
            f'<body><main><a class="home" href="/">Luminos</a>{blocks}</main><script>(()=>{{const all=[...document.querySelectorAll("[data-lang]")],want=(new URLSearchParams(location.search).get("lang")||navigator.language||"en").slice(0,2).toLowerCase(),on=all.find(s=>s.dataset.lang===want)||all[0];on.hidden=false;document.documentElement.lang=on.dataset.lang}})()</script></body></html>\n')
def add(page, lg):
    page = re.sub(r'<form class="hero-news"[\s\S]*?</form>', '', page)
    page = page.replace(ASSETS, '')
    start = page.index('<section class="hero hub-hero')
    # Home: under the title. Hong Kong: under the button that opens the purchase
    at = page.index('<div class="hero-assurance">' if 'hk-hero' in page[start:start + 80] else '<div class="actions">', start)
    return (page[:at] + form(lg) + page[at:]).replace('</head>', ASSETS + '</head>', 1)
if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    for lg in WORDS:
        for name in (('index' if lg == 'en' else lg) + '.html', ('' if lg == 'en' else lg + '/') + 'hong-kong.html'):
            path = root / name
            path.write_text(add(path.read_text(encoding='utf-8'), lg), encoding='utf-8')
    (root / 'news.html').write_text(news_page(), encoding='utf-8')
