"""The guarantee "company set up, or 100% refunded" (owner's rule, 25 December 2026).

Everything is refunded, official fees included, when the company is not created. Hong Kong and
mainland China companies only: never visas, bank accounts or a delay. The client has to send
accurate and complete documents.

All the texts are here. Run `python3 scripts/build_guarantee.py`: it writes /guarantee (4 languages) and
puts the blocks between <!-- guarantee --> marks in the Hong Kong, China, pricing and /formation pages.
The homepage takes its block from build_home.py, which imports this file. Safe to run again.
"""
import math, re
from offer_prices import PRICES
from pathlib import Path
R = Path(__file__).resolve().parents[1]; HOST = 'https://www.luminoscorp.com'
V = 1
LANGS = ('en', 'fr', 'es', 'zh')
ASSETS = f'<!-- guarantee --><link rel="stylesheet" href="/guarantee.css?v={V}"><script defer src="/guarantee.js?v={V}"></script><!-- /guarantee -->'
SHIELD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4.5 5.3v6c0 4.7 3.1 8.3 7.5 10.2 4.4-1.9 7.5-5.5 7.5-10.2v-6z"/><path d="m8.5 11.9 2.5 2.5 4.6-4.9"/></svg>'

C = {
'en': dict(
    h='Your company is set up, or we refund <em>100%.</em>',
    hk='If your Hong Kong company is not created, we give you back everything you paid, official fees included.',
    cn='If your company in mainland China is not created, we give you back everything you paid, official fees included.',
    both='In Hong Kong and in mainland China: if your company is not created, we give you back everything you paid, official fees included.',
    need='All we need from you: accurate and complete documents.',
    title='Company set up, or 100% refunded', short='If your company is not created, we give you back everything, official fees included.',
    card='Set up or 100% refunded', terms='See the conditions',
    sum='No company created? <b>USD {}</b> refunded.', prices='See the prices', quote='Get a quote', go=('Hong Kong company', 'China company'),
    ring='LUMINOS GUARANTEE', back='refunded', alt=('Hong Kong company incorporation certificate', 'Chinese business licence'),
    desc='If your company in Hong Kong or mainland China is not created, Luminos refunds everything you paid, official fees included. Read the conditions.',
    rules=[('What we guarantee', 'The creation of your company in Hong Kong or mainland China. The proof is its official document: the Certificate of Incorporation in Hong Kong, the business licence in China.'),
           ('What we refund', 'Everything you paid Luminos for this company creation: our fees and the official fees.'),
           ('What we ask of you', 'Send us all the documents requested, accurate and complete.'),
           ('What is not covered', 'China visas, the opening of a bank account and the time the process takes.')],
    ask='To ask for a refund, message the person handling your file on WhatsApp: <a href="https://wa.me/85266455426">+852 6645 5426</a>.',
    foot='Our guarantee', home='Back to site', close='Close'),
'fr': dict(
    h='Votre société est créée, ou vous êtes remboursé à <em>100\u00a0%.</em>',
    hk='Si votre société à Hong Kong n’est pas créée, nous vous rendons tout ce que vous avez payé, frais officiels compris.',
    cn='Si votre société en Chine n’est pas créée, nous vous rendons tout ce que vous avez payé, frais officiels compris.',
    both='À Hong Kong comme en Chine\u00a0: si votre société n’est pas créée, nous vous rendons tout ce que vous avez payé, frais officiels compris.',
    need='Tout ce qu’il nous faut\u00a0: des documents exacts et complets.',
    title='Société créée ou 100\u00a0% remboursé', short='Si votre société n’est pas créée, nous vous rendons tout, frais officiels compris.',
    card='Créée ou 100\u00a0% remboursé', terms='Voir les conditions',
    sum='Société non créée\u00a0? <b>{} USD</b> remboursés.', prices='Voir les prix', quote='Demander un devis', go=('Société à Hong Kong', 'Société en Chine'),
    ring='GARANTIE LUMINOS', back='remboursé', alt=('Certificat d’immatriculation d’une société à Hong Kong', 'Licence commerciale d’une société en Chine'),
    desc='Si votre société à Hong Kong ou en Chine n’est pas créée, Luminos vous rembourse tout, frais officiels compris. Lisez les conditions.',
    rules=[('Ce que nous garantissons', 'La création de votre société à Hong Kong ou en Chine continentale. La preuve, c’est son document officiel\u00a0: le certificat d’immatriculation à Hong Kong, la licence commerciale en Chine.'),
           ('Ce que nous remboursons', 'Tout ce que vous avez payé à Luminos pour cette création\u00a0: nos honoraires et les frais officiels.'),
           ('Ce que nous vous demandons', 'Envoyer tous les documents demandés, exacts et complets.'),
           ('Ce qui n’est pas compris', 'Les visas pour la Chine, l’ouverture d’un compte bancaire et les délais.')],
    ask='Pour demander un remboursement, écrivez sur WhatsApp à la personne qui suit votre dossier\u00a0: <a href="https://wa.me/85266455426">+852 6645 5426</a>.',
    foot='Notre garantie', home='Retour au site', close='Fermer'),
'es': dict(
    h='Creamos su empresa o le devolvemos el <em>100\u00a0%.</em>',
    hk='Si su empresa en Hong Kong no se crea, le devolvemos todo lo que ha pagado, tasas oficiales incluidas.',
    cn='Si su empresa en China no se crea, le devolvemos todo lo que ha pagado, tasas oficiales incluidas.',
    both='Tanto en Hong Kong como en China: si su empresa no se crea, le devolvemos todo lo que ha pagado, tasas oficiales incluidas.',
    need='Solo necesitamos documentos exactos y completos.',
    title='Empresa creada o 100\u00a0% reembolsado', short='Si su empresa no se crea, le devolvemos todo, tasas oficiales incluidas.',
    card='Creada o 100\u00a0% devuelto', terms='Ver las condiciones',
    sum='¿Empresa no creada? Le devolvemos <b>{} USD</b>.', prices='Ver los precios', quote='Pedir presupuesto', go=('Empresa en Hong Kong', 'Empresa en China'),
    ring='GARANTÍA LUMINOS', back='devuelto', alt=('Certificado de constitución de una empresa en Hong Kong', 'Licencia comercial de una empresa en China'),
    desc='Si su empresa en Hong Kong o en China no se crea, Luminos le devuelve todo, tasas oficiales incluidas. Consulte las condiciones.',
    rules=[('Qué garantizamos', 'La creación de su empresa en Hong Kong o en China continental. La prueba es su documento oficial: el certificado de constitución en Hong Kong, la licencia comercial en China.'),
           ('Qué devolvemos', 'Todo lo que ha pagado a Luminos por esta creación: nuestros honorarios y las tasas oficiales.'),
           ('Qué le pedimos', 'Enviar todos los documentos solicitados, exactos y completos.'),
           ('Qué no está incluido', 'Los visados para China, la apertura de una cuenta bancaria y los plazos.')],
    ask='Para pedir un reembolso, escriba por WhatsApp a la persona que lleva su expediente: <a href="https://wa.me/85266455426">+852 6645 5426</a>.',
    foot='Nuestra garantía', home='Volver al sitio', close='Cerrar'),
'zh': dict(
    h='<i>公司未能成立，</i><i>全额退款</i><em>100%</em>',
    hk='如果您的香港公司未能成立，我们将退还您支付的全部费用，包括政府费用。',
    cn='如果您的中国内地公司未能成立，我们将退还您支付的全部费用，包括政府费用。',
    both='香港和中国内地均适用：如果您的公司未能成立，我们将退还您支付的全部费用，包括政府费用。',
    need='您只需提供准确、完整的文件。',
    title='公司未能成立，100% 退款', short='如果公司未能成立，我们将全额退款，包括政府费用。',
    card='未能成立，全额退款', terms='查看条件',
    sum='公司未能成立？退还 <b>{} 美元</b>。', prices='查看价格', quote='获取报价', go=('香港公司', '中国内地公司'),
    ring='LUMINOS 退款保证', back='退款', alt=('香港公司注册证明书', '中国营业执照'),
    desc='如果您的香港或中国内地公司未能成立，Luminos 将退还全部费用，包括政府费用。请查看具体条件。',
    rules=[('保证内容', '在香港或中国内地成立您的公司。以官方文件为准：香港为公司注册证明书，中国内地为营业执照。'),
           ('退款范围', '您为本次公司注册向 Luminos 支付的全部费用：我们的服务费和政府费用。'),
           ('您需要做的', '提交所要求的全部文件，内容准确、完整。'),
           ('不包括的项目', '中国签证、银行开户以及办理时间。')],
    ask='如需申请退款，请通过 WhatsApp 联系负责您档案的同事：<a href="https://wa.me/85266455426">+852 6645 5426</a>。',
    foot='我们的保证', home='返回网站', close='关闭'),
}

def P(lg, path): return path if lg == 'en' else f'/{lg}{path}'
def terms(lg, cls=''): return f'<a class="gar-open{cls}" href="{P(lg, "/guarantee")}">{C[lg]["terms"]}</a>'

def seal(lg):
    c = C[lg]
    pts = ' '.join(f'{100 + r * math.cos(i * math.pi / 28):.1f},{100 + r * math.sin(i * math.pi / 28):.1f}' for i in range(56) for r in [96 if i % 2 else 88])
    return (f'<svg class="gb-seal" viewBox="0 0 200 200" aria-hidden="true"><polygon points="{pts}" fill="#cd1238"/><circle cx="100" cy="100" r="80" fill="none" stroke="#fff" stroke-width="2"/>'
            f'<path id="gb-arc" d="M36 100a64 64 0 1 1 128 0a64 64 0 1 1-128 0" fill="none"/><text class="gb-ring"><textPath href="#gb-arc" textLength="396">{c["ring"]} • {c["ring"]} • </textPath></text>'
            f'<text class="gb-num" x="100" y="110" text-anchor="middle">{"100%" if lg in ("en", "zh") else "100\u00a0%"}</text><text class="gb-back" x="100" y="131" text-anchor="middle">{c["back"]}</text></svg>')

def big(lg, kind):
    """The large block. kind: hk (above the prices), cn (China page), both (homepage)."""
    c = C[lg]
    go = {'hk': f'<a class="gb-go" href="#pricing">{c["prices"]}</a>', 'cn': f'<a class="gb-go" href="#contact">{c["quote"]}</a>',
          'both': f'<a class="gb-go" href="{P(lg, "/hong-kong")}">{c["go"][0]}</a><a class="gb-go gb-line" href="{P(lg, "/china")}">{c["go"][1]}</a>'}[kind]
    pic = (f'<img src="/photos/china/business-licence-v2.webp" alt="{c["alt"][1]}" width="1200" height="1600" loading="lazy" decoding="async">' if kind == 'cn'
           else f'<img src="/photos/guarantee-certificate.webp" alt="{c["alt"][0]}" width="760" height="1073" loading="lazy" decoding="async">')
    return (f'<section class="gb-wrap" id="guarantee"><div class="gb gb-{kind}"><div class="gb-txt"><h2>{c["h"]}</h2><p>{c[kind]} <span>{c["need"]}</span></p>'
            f'<div class="gb-act">{go}{terms(lg)}</div></div><div class="gb-pic">{pic}{seal(lg)}</div></div></section>')

def small(lg):
    """Above the choice of plan, on the pricing page and in the purchase."""
    c = C[lg]
    return f'<div class="gar"><span class="gar-i">{SHIELD}</span><div><strong>{c["title"]}</strong><p>{c["short"]}</p>{terms(lg)}</div></div>'

def amount(lg, n): return {'en': f'{n:,}', 'zh': f'{n:,}', 'fr': f'{n:,}'.replace(',', '\u202f'), 'es': f'{n:,}'.replace(',', '\u00a0')}[lg]
def under(lg, n): return f'<p class="gar-sum">{SHIELD}<span>{C[lg]["sum"].format(amount(lg, n))}</span></p>'
def card(lg): return f'<b class="gar-line">{SHIELD}{C[lg]["card"]}</b>'

def mark(html): return f'<!-- guarantee -->{html}<!-- /guarantee -->'
def clean(s): return re.sub(r'<!-- guarantee -->.*?<!-- /guarantee -->', '', s, flags=re.S)
def once(s, old, new):
    assert s.count(old) == 1, (s.count(old), old[:70]); return s.replace(old, new)

def footer(s, lg):
    return re.sub(r'(<a href="/privacy">[^<]*</a>)', lambda m: m.group(1) + mark(f' · <a href="{P(lg, "/guarantee")}">{C[lg]["foot"]}</a>'), s, count=1)

def unders(s, lg):
    s, n = re.subn(r'(<a class="bundle-cta"[^>]*plan=(formation-\w+)[^>]*>.*?</a>)', lambda m: m.group(1) + mark(under(lg, PRICES[m.group(2)])), s, flags=re.S)
    assert n == len(PRICES), n; return s

def file(lg, name): return R / (P(lg, '/' + name).lstrip('/') + '.html')

def conditions(lg):
    c = C[lg]; url = HOST + P(lg, '/guarantee')
    alts = ''.join(f'<link rel="alternate" hreflang="{x}" href="{HOST}{P(x, "/guarantee")}">' for x in LANGS) + f'<link rel="alternate" hreflang="x-default" href="{HOST}/guarantee">'
    names = dict(en='English', fr='Français', es='Español', zh='中文')
    others = ''.join(f'<a href="{P(x, "/guarantee")}" hreflang="{x}" lang="{x}">{names[x]}</a>' for x in LANGS if x != lg)
    rules = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in c['rules'])
    home = '/' if lg == 'en' else f'/{lg}'
    file(lg, 'guarantee').write_text(f'''<!DOCTYPE html>
<html lang="{'zh-Hans' if lg == 'zh' else lg}"><head><script async src="/google-ads.js"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{c['title']} | Luminos</title><meta name="description" content="{c['desc']}"><link rel="canonical" href="{url}">{alts}
<meta name="twitter:card" content="summary_large_image"><meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:title" content="{c['title']} | Luminos"><meta property="og:description" content="{c['desc']}">
<meta property="og:image" content="{HOST}/photos/share/{'' if lg == 'en' else lg + '-'}pricing.jpg">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"><link rel="stylesheet" href="/guarantee.css?v={V}"></head>
<body class="gar-body"><header class="gar-head"><a href="{home}"><img src="/favicon.svg" alt="" width="36" height="36">Luminos</a><a href="{home}">{c['home']}</a></header>
<main class="gar-page"><span class="gar-i">{SHIELD}</span><h1>{c['title']}</h1><p class="gar-lead">{c['short']}</p><dl>{rules}</dl><p class="gar-ask">{c['ask']}</p></main>
<footer class="gar-foot"><span>© 2026 Luminos</span>{others}</footer><script defer src="/visit.js"></script></body></html>
''')

def main():
    for lg in LANGS:
        conditions(lg)
        # Hong Kong page: the large block just above the prices, the amount under each button
        f = file(lg, 'hong-kong'); s = clean(f.read_text())
        s = once(s, '</head>', ASSETS + '</head>')
        s = once(s, '<section class="section pricing" id="pricing">', mark(big(lg, 'hk')) + '<section class="section pricing" id="pricing">')
        f.write_text(footer(unders(s, lg), lg))
        # China page (visas have none)
        f = file(lg, 'china'); s = clean(f.read_text())
        s = once(s, '</head>', ASSETS + '</head>')
        s = once(s, '<section class="section faq" id="faq">', mark(big(lg, 'cn')) + '<section class="section faq" id="faq">')
        f.write_text(footer(s, lg))
        # Pricing page
        f = file(lg, 'pricing'); s = clean(f.read_text())
        s = once(s, '</head>', ASSETS + '</head>')
        s = once(s, '<fieldset class="plan-bundle">', mark(small(lg)) + '<fieldset class="plan-bundle">')
        f.write_text(footer(unders(s, lg), lg))
    # The purchase: one page in English, translated by flow-language.js
    f = R / 'formation.html'; s = clean(f.read_text())
    s = once(s, '</head>', ASSETS + '</head>')
    s = once(s, '<fieldset class="plan-bundle">', mark(small('en')) + '<fieldset class="plan-bundle">')
    button = '<button class="btn next-plan" type="button" data-plan="formation-1">Continue to checkout →</button>'
    s = once(s, button, button + mark(f'<p class="gar-sum" id="guarantee-sum">{SHIELD}<span>No company created? USD {PRICES["formation-1"]:,} refunded.</span></p>'))
    f.write_text(s)

if __name__ == '__main__': main()
