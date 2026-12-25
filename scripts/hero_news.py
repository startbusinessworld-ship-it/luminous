"""E-mail field over the opening film of the home and Hong Kong pages (newsletter.js, newsletter.css).
build_home.py writes it in the home pages. Run this file after changing a word: it updates the eight pages."""
from html import escape as e
from pathlib import Path
import re
WORDS = {  # sentence, field, button, under the field, privacy, sent, wrong address, not sent, not open yet
'en': ('Hong Kong news, by email.', 'Your email address', 'Sign up', 'By clicking, you agree to receive our emails: news and offers from Luminos. Unsubscribe at any time.', 'Privacy', 'You’re on the list. We’ll send you our next updates.', 'This address doesn’t look right. Please check it.', 'It did not go through. Please try again.', 'Sign-up opens very soon. Your address has not been kept.'),
'fr': ('Les actualités de Hong Kong, par e-mail.', 'Votre adresse e-mail', 'Recevoir', 'En cliquant, vous acceptez de recevoir nos e-mails : actualités et offres de Luminos. Désinscription à tout moment.', 'Confidentialité', 'C’est noté. Vous recevrez nos prochaines actualités.', 'Cette adresse ne semble pas correcte. Vérifiez-la.', 'L’envoi n’a pas marché. Réessayez.', 'Les inscriptions ouvrent très bientôt. Votre adresse n’a pas été gardée.'),
'es': ('Noticias de Hong Kong, por correo.', 'Correo electrónico', 'Suscribirse', 'Al hacer clic, acepta recibir nuestros correos: noticias y ofertas de Luminos. Baja en cualquier momento.', 'Privacidad', 'Listo. Las próximas noticias llegarán a este correo.', 'Este correo no parece correcto. Conviene revisarlo.', 'No se pudo enviar. Conviene intentarlo de nuevo.', 'Las inscripciones abren muy pronto. Este correo no se ha guardado.'),
'zh': ('香港资讯，邮件送达。', '您的邮箱地址', '订阅', '点击即表示您同意接收 Luminos 的资讯和优惠邮件。可随时退订。', '隐私政策', '订阅成功。您将收到我们的最新资讯。', '邮箱地址似乎有误，请检查。', '发送失败，请重试。', '订阅即将开放，您的邮箱地址尚未保存。'),
}
ASSETS = '<link rel="stylesheet" href="/newsletter.css?v=5"><script src="/newsletter.js?v=3" defer></script>'
def form(lg):
    title, field, send, leave, privacy, done, wrong, failed, soon = map(e, WORDS[lg])
    return (f'<form class="hero-news" data-newsletter novalidate data-done="{done}" data-wrong="{wrong}" data-failed="{failed}" data-soon="{soon}">'
            f'<label for="news-email">{title}<sup aria-hidden="true">*</sup></label><div class="hero-news-row"><input id="news-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="{field}" required><button type="submit">{send}</button></div>'
            f'<div class="hero-news-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>'
            f'<p role="status"><span aria-hidden="true">*</span> {leave} <a href="/privacy">{privacy}</a></p></form>')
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
