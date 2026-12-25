"""E-mail field over the opening film of the home and Hong Kong pages (newsletter.js, newsletter.css).
build_home.py writes it in the home pages. Run this file after changing a word: it updates the eight pages."""
from html import escape as e
from pathlib import Path
import re
WORDS = {  # field, button, under the field, privacy, wrong address
'en': ('Your email address', 'Start', 'By clicking, you agree to receive our emails: news and offers from Luminos. Unsubscribe at any time.', 'Privacy', 'This address doesn’t look right. Please check it.'),
'fr': ('Votre adresse e-mail', 'Commencer', 'En cliquant, vous acceptez de recevoir nos e-mails : actualités et offres de Luminos. Désinscription à tout moment.', 'Confidentialité', 'Cette adresse ne semble pas correcte. Vérifiez-la.'),
'es': ('Correo electrónico', 'Empezar', 'Al hacer clic, acepta recibir nuestros correos: noticias y ofertas de Luminos. Baja en cualquier momento.', 'Privacidad', 'Este correo no parece correcto. Conviene revisarlo.'),
'zh': ('您的邮箱地址', '开始', '点击即表示您同意接收 Luminos 的资讯和优惠邮件。可随时退订。', '隐私政策', '邮箱地址似乎有误，请检查。'),
}
ASSETS = '<link rel="stylesheet" href="/newsletter.css?v=6"><script src="/newsletter.js?v=4" defer></script>'
def form(lg, service=''):
    field, send, leave, privacy, wrong = map(e, WORDS[lg])
    return (f'<form class="hero-news" data-newsletter novalidate data-wrong="{wrong}" data-next="/start?{service}lang={lg}">'
            f'<div class="hero-news-row"><input id="news-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="{field}" aria-label="{field}" required><button type="submit">{send}</button></div>'
            f'<div class="hero-news-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>'
            f'<p role="status">{leave} <a href="/privacy">{privacy}</a></p></form>')
def add(page, lg):
    page = re.sub(r'<form class="hero-news"[\s\S]*?</form>', '', page)
    page = page.replace(ASSETS, '')
    start = page.index('<section class="hero hub-hero')
    # Home: under the title. Hong Kong: under the button that opens the purchase
    hk = 'hk-hero' in page[start:start + 80]
    at = page.index('<div class="hero-assurance">' if hk else '<div class="actions">', start)
    # The button opens the form: for a Hong Kong company there; from the home the form asks Hong Kong, China or visa
    return (page[:at] + form(lg, 'service=formation&amp;' if hk else '') + page[at:]).replace('</head>', ASSETS + '</head>', 1)
if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    for lg in WORDS:
        for name in (('index' if lg == 'en' else lg) + '.html', ('' if lg == 'en' else lg + '/') + 'hong-kong.html'):
            path = root / name
            path.write_text(add(path.read_text(encoding='utf-8'), lg), encoding='utf-8')
