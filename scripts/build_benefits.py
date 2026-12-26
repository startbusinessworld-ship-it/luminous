"""The benefits of a Hong Kong company, 4 languages (texts here, styles in benefits.css, behaviour in benefits.js).
- section "The benefits" of the hong-kong.html pages: video, four tiles, photo with the sentence on it
- animated diagram on the why-hong-kong.html pages
Run from anywhere: python3 scripts/build_benefits.py. It can be run again; the video and the guide links are read from the Hong Kong pages."""
import math, pathlib, re
SITE = pathlib.Path(__file__).resolve().parent.parent
V = 3
L = {
'fr': dict(diagram='Comment votre société travaille pour vous', eyebrow='LES AVANTAGES', h2='Que <span>pouvez-vous</span> faire avec une société à Hong Kong ?',
  lead='Signer des contrats, facturer vos clients et demander un compte à son nom. Le tout, dirigé depuis l’étranger.',
  photo=('Une base en Asie.', 'Votre entreprise partout.'), more='Découvrir pourquoi Hong Kong', group='Les quatre avantages',
  tabs=['À distance', 'Acheter, vendre', 'Devises', '0 % offshore'],
  items=[('Dirigez-la depuis l’étranger', 'Pas besoin d’habiter à Hong Kong. Luminos prépare l’immatriculation et fournit le siège social et le secrétaire de société la première année.'),
   ('Achetez en Asie, vendez partout', 'Votre société commande à une usine en Chine et facture un client en Europe. La marchandise peut partir directement de l’usine.'),
   ('Encaissez et payez en plusieurs devises', 'Avec un compte compatible, recevez des euros, des dollars ou des livres, puis payez votre fournisseur en dollars.'),
   ('0 % d’impôt sur vos bénéfices offshore', 'Vos clients et votre activité sont hors de Hong Kong ? Vous pouvez demander 0 % d’impôt sur ces bénéfices à Hong Kong. Ce n’est pas automatique : l’administration fiscale doit l’accepter.')],
  nodes=[('Vous, à l’étranger', 'Votre société', 'Luminos, sur place'), ('Usine en Chine', 'Votre société', 'Client en Europe'), ('Votre fournisseur', 'Votre société', 'Vos clients'), ('Vos clients, à l’étranger', 'Votre société', 'Impôts de Hong Kong')]),
'en': dict(diagram='How your company works for you', eyebrow='THE BENEFITS', h2='What can you do with a Hong Kong company?',
  lead='Sign contracts, invoice customers and apply for an account in its name. All run from abroad.',
  photo=('A base in Asia.', 'Your business everywhere.'), more='Discover why Hong Kong', group='The four benefits',
  tabs=['From abroad', 'Buy and sell', 'Currencies', '0% offshore'],
  items=[('Run it from abroad', 'You don’t need to live in Hong Kong. Luminos prepares the incorporation and provides the registered address and company secretary for the first year.'),
   ('Buy in Asia, sell everywhere', 'Your company orders from a factory in China and invoices a customer in Europe. The goods can ship straight from the factory.'),
   ('Get paid and pay in several currencies', 'With a compatible account, receive euros, dollars or pounds, then pay your supplier in dollars.'),
   ('0% tax on your offshore profits', 'Are your customers and your business outside Hong Kong? You can claim 0% tax on those profits in Hong Kong. It is not automatic: the tax office has to accept it.')],
  nodes=[('You, abroad', 'Your company', 'Luminos, on site'), ('Factory in China', 'Your company', 'Customer in Europe'), ('Your supplier', 'Your company', 'Your customers'), ('Your customers, abroad', 'Your company', 'Hong Kong tax office')]),
'es': dict(diagram='Cómo trabaja su empresa para usted', eyebrow='VENTAJAS', h2='¿Qué puede hacer con una empresa en Hong Kong?',
  lead='Firmar contratos, facturar a sus clientes y solicitar una cuenta a su nombre. Todo, dirigido desde el extranjero.',
  photo=('Una base en Asia.', 'Su empresa en todas partes.'), more='Descubrir por qué Hong Kong', group='Las cuatro ventajas',
  tabs=['A distancia', 'Comprar, vender', 'Divisas', '0 % offshore'],
  items=[('Diríjala desde el extranjero', 'No necesita vivir en Hong Kong. Luminos prepara la constitución y proporciona el domicilio social y el secretario societario durante el primer año.'),
   ('Compre en Asia, venda en todas partes', 'Su empresa compra a una fábrica en China y factura a un cliente en Europa. La mercancía puede salir directamente de la fábrica.'),
   ('Cobre y pague en varias divisas', 'Con una cuenta compatible, reciba euros, dólares o libras y pague a su proveedor en dólares.'),
   ('0 % de impuestos sobre sus beneficios offshore', '¿Sus clientes y su actividad están fuera de Hong Kong? Puede solicitar el 0 % de impuestos sobre esos beneficios en Hong Kong. No es automático: la administración fiscal debe aceptarlo.')],
  nodes=[('Usted, en el extranjero', 'Su empresa', 'Luminos, en Hong Kong'), ('Fábrica en China', 'Su empresa', 'Cliente en Europa'), ('Su proveedor', 'Su empresa', 'Sus clientes'), ('Sus clientes, en el extranjero', 'Su empresa', 'Hacienda de Hong Kong')]),
'zh': dict(diagram='您的公司如何为您运作', eyebrow='香港公司的优势', h2='香港公司能为您做什么？',
  lead='以公司名义签合同、向客户开票、申请账户，全部可在境外管理。',
  photo=('立足亚洲，', '业务遍及全球。'), more='了解为什么选择香港', group='四大优势',
  tabs=['远程管理', '采购与销售', '多币种', '离岸 0%'],
  items=[('在境外管理公司', '您无须居住在香港。Luminos 准备注册文件，并提供首年的注册地址和公司秘书服务。'),
   ('亚洲采购，全球销售', '公司向中国内地工厂下单，再向欧洲客户开票。货物可以从工厂直接发出。'),
   ('多币种收款和付款', '使用符合条件的账户，可接收欧元、美元或英镑，再用美元支付供应商。'),
   ('离岸利润 0% 利得税', '客户和业务都在香港境外？您可以就这部分利润向香港申请 0% 利得税。这并非自动适用，须经香港税务局接受。')],
  nodes=[('您，在境外', '您的公司', 'Luminos，在香港'), ('中国工厂', '您的公司', '欧洲客户'), ('您的供应商', '您的公司', '您的客户'), ('您的境外客户', '您的公司', '香港税务局')]),
}
# Icons: 48 x 48, navy outline, red accent, soft fill
def ico(b): return f'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{b}</svg>'
R = 'stroke="#d91e43"'
ICON = [
 ico(f'<rect x="8" y="10" width="32" height="22" rx="3" fill="#fff"/><path d="M4 38h40"/><circle cx="24" cy="21" r="7" {R}/><path d="M17 21h14M24 14c3.4 4.4 3.4 9.600 0 14-3.400-4.400-3.400-9.600 0-14" {R}/>'),
 ico(f'<path d="M6 17 21 10l15 7v16l-15 7-15-7z" fill="#fff"/><path d="m6 17 15 7 15-7M21 24v16M13.500 13.500l15 7v6"/><path d="M34 9h9v9M43 9l-9 9" {R}/>'),
 ico(f'<circle cx="18" cy="19" r="12" fill="#fff"/><path d="M22.500 14.500a6 6 0 1 0 0 9M10.500 17.500h8M10.500 20.500h8"/><circle cx="32" cy="31" r="11" fill="#fff" {R}/><path d="M35.500 27.500c-1-1.300-6.600-1.700-6.600 1.100 0 3 6.800 1.700 6.800 4.700 0 2.900-5.800 2.600-7.200 1M32 24.500v13" {R}/>'),
 ico(f'<path d="M11 5h19l8 8v30H11z" fill="#fff"/><path d="M30 5v8h8"/><circle cx="19" cy="22" r="3.300" {R}/><circle cx="29" cy="32" r="3.300" {R}/><path d="m30 20-12 14" {R}/>'),
]
def g(x, y, b, s=1): return f'<g transform="translate({x} {y}) scale({s})">{b}</g>'
HK, CN = '<image href="/flags/hk-4x3.svg" x="-13" y="-9.750" width="26" height="19.500"/>', '<image href="/flags/cn-4x3.svg" x="-10" y="-7.500" width="20" height="15"/>'
EU = '<rect x="-10" y="-7.500" width="20" height="15" rx="1" fill="#039"/>' + ''.join(f'<circle cx="{4.6*math.sin(k*math.pi/6):.2f}" cy="{-4.6*math.cos(k*math.pi/6):.2f}" r=".8" fill="#fc0"/>' for k in range(12))
S = 'fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
LAPTOP = f'<g {S}><rect x="-14" y="-11" width="28" height="18" rx="2"/><path d="M-19 12h38"/></g><circle cy="-4.500" r="3" fill="#ff8aa3"/><path d="M-5.500 4.500a5.500 5 0 0 1 11 0z" fill="#ff8aa3"/>'
FACTORY = f'<path {S} d="M-17 14V-3l10 6v-6l10 6v-6l10 6V-14h5v28z"/><path d="M-11 9h4M-2 9h4M7 9h4" stroke="#ff8aa3" stroke-width="3"/>'
SHOP = f'<g {S}><path d="M-15-4v18h30V-4M-18-4l4-10h28l4 10zM-4 14V4h8v10"/></g><path d="M-18-4a6 5 0 0 0 12 0 6 5 0 0 0 12 0 6 5 0 0 0 12 0z" fill="#ff8aa3"/>'
OFFICE = f'<g {S}><path d="M-12 15v-29H12v29M-17 15h34M-4 15V7h8v8"/></g><path d="M-6-8h3M3-8h3M-6-1h3M3-1h3" stroke="#ff8aa3" stroke-width="3"/>'
TAX = f'<g {S}><path d="M-17-5 0-15 17-5zM-17 14h34M-12-5v19M-4-5v19M4-5v19M12-5v19"/></g>'
GLOBE = f'<g {S}><circle r="15"/><path d="M-15 0h30M0-15c8 9 8 21 0 30-8-9-8-21 0-30"/></g><circle cx="8" cy="-5" r="3.500" fill="#ff8aa3"/><circle cx="-7" cy="6" r="3.500" fill="#ff8aa3"/>'
def coin(t, c='#fff', f='#101827'): return f'<circle r="11" fill="{c}"/><text y="4.500" text-anchor="middle" font-size="13" font-weight="650" fill="{f}">{t}</text>'
DOC = '<path d="M-8-10h11l5 5v15H-8z" fill="#fff"/><path d="M-4-3h8M-4 1h8M-4 5h5" stroke="#d91e43" stroke-width="1.600"/>'
BOX = '<path d="M-11-6 0-11l11 5V7L0 12l-11-5z" fill="#e2b27a"/><path d="M-11-6 0-1l11-5M0-1v13" stroke="#8a5a26" stroke-width="1.400" fill="none"/>'
ZERO = '<rect x="-17" y="-11" width="34" height="22" rx="11" fill="#d91e43"/><text y="4.500" text-anchor="middle" font-size="13" font-weight="650" fill="#fff">0 %</text>'
LC, CL, CR, RC, ARC = 'M88 92H146', 'M146 92H88', 'M214 92H272', 'M272 92H214', 'M62 54C110 24 250 24 298 54'
def mv(shape, path, at=0, dur=3.2):  # a thing that travels; still, half way, with reduced motion
    return f'<g class="mv" style="offset-path:path(\'{path}\');animation-duration:{dur}s;animation-delay:{at}s">{shape}</g>'
def node(x, b, r=32, cls=''): return f'<g transform="translate({x} 92)"><circle r="{r}" class="nd {cls}"/>{b}</g>'
def flag(x, f): return g(x, 66, '<rect x="-11.500" y="-9" width="23" height="18" rx="2.500" fill="#fff"/>' + f)
def scene(left, right, moves, arc=False, extra=''):
    a = f'<path d="{ARC}" class="ln"/>' if arc else ''
    return ('<svg viewBox="0 18 360 114" aria-hidden="true">' + a + '<path d="M88 92H146M214 92H272" class="ln"/>' + node(56, left) + node(304, right)
      + node(180, g(0, 0, HK, 1.35), 36, 'hk') + extra + moves + '</svg>')
def SC(lang):
    z = ZERO.replace('0 %', '0%') if lang in ('en', 'zh') else ZERO
    return [scene(LAPTOP, OFFICE, mv(DOC, LC) + mv(DOC, RC, 1.6)),
     scene(FACTORY, SHOP, mv(BOX, ARC, 0, 4.2) + mv(coin('€'), RC, .3) + mv(coin('$'), CL, 1.9), True, flag(80, CN) + flag(328, EU)),
     scene(FACTORY, SHOP, mv(coin('€'), RC, 0, 3.6) + mv(coin('£'), RC, 1.2, 3.6) + mv(coin('$'), RC, 2.4, 3.6) + mv(coin('$', '#ff8aa3'), CL, .6, 3.6)),
     scene(GLOBE, TAX, mv(coin('€'), LC, 0, 4) + mv(DOC, CR, 0, 4) + mv(z, RC, 2, 4))]

def parts(lang):
    t = L[lang]; src = (SITE / (('' if lang == 'en' else lang + '/') + 'hong-kong.html')).read_text()
    sec = re.search(r'<section class="section why[^"]*" id="hong-kong">.*?</section>', src, re.S)[0]
    return t, src, sec, re.findall(r'<a class="benefit-guide".*?</a>', sec), re.search(r'<div class="hk-film">.*?</button></div>', sec, re.S)[0], re.search(r'<a class="text-link"[^>]*>', sec)[0]
def tabs(lang, v, links):
    t, p = L[lang], 'av' + v
    buttons = ''.join(f'<button type="button" role="tab" id="{p}-t{i}" aria-controls="{p}-p{i}" aria-selected="{"true" if not i else "false"}"{"" if not i else ' tabindex="-1"'}>{ICON[i]}<span>{t["items"][i][0] if v == "a" else t["tabs"][i]}</span></button>' for i in range(4))
    def panel(i):
        top = SC(lang)[i] + '<div class="av-names">' + ''.join(f'<span>{n}</span>' for n in t['nodes'][i]) + '</div>' if v == 'b' else ''
        return f'<div role="tabpanel" id="{p}-p{i}" aria-labelledby="{p}-t{i}"{"" if not i else " hidden"}>{top}<h3>{t["items"][i][0]}</h3><p>{t["items"][i][1]}</p>{links[i]}</div>'
    return f'<div class="av-tabs" data-av{" data-auto" if v == "b" else ""}><div class="av-list" role="tablist" aria-label="{t["group"]}">{buttons}</div><div class="av-panels">{"".join(panel(i) for i in range(4))}</div></div>'

def tiles(lang, sec, links, film, more):
    t = L[lang]; alt = re.search(r'<img [^>]*alt="([^"]*)"', sec)[1]
    photo = (f'<figure class="av-photo"><img src="/photos/coffret-retouche.jpeg" alt="{alt}" width="946" height="1663" loading="lazy" decoding="async">'
             f'<figcaption>{t["photo"][0]}<br>{t["photo"][1]}</figcaption></figure>')
    return (f'<section class="section why av av-a" id="hong-kong"><div class="wrap"><div class="av-top"><div><p class="eyebrow">{t["eyebrow"]}</p><h2>{t["h2"]}</h2><p class="av-lead">{t["lead"]}</p></div>{film}</div>'
            f'<div class="av-low"><div>{tabs(lang, "a", links)}<p class="av-more">{more}{t["more"]}</a></p></div>{photo}</div></div></section>')

def diagram(lang, links):
    return f'<section class="section av av-b" id="diagram"><div class="wrap"><div class="av-head"><h2>{L[lang]["diagram"]}</h2></div>{tabs(lang, "b", links)}</div></section>'

HEAD = f'<!-- benefits --><link rel="stylesheet" href="/benefits.css?v={V}"><script defer src="/benefits.js?v={V}"></script><!-- /benefits -->'
def head(page): return re.sub(r'<!-- benefits -->.*?<!-- /benefits -->', '', page, flags=re.S).replace('</head>', HEAD + '</head>', 1)

if __name__ == '__main__':
    for lang in L:
        d = '' if lang == 'en' else lang + '/'
        t, page, sec, links, film, more = parts(lang)
        assert len(links) == 4, lang
        (SITE / f'{d}hong-kong.html').write_text(head(page.replace(sec, tiles(lang, sec, links, film, more), 1)))
        why = SITE / f'{d}why-hong-kong.html'; page = re.sub(r'<!-- diagram -->.*?<!-- /diagram -->', '', why.read_text(), flags=re.S)
        page, n = re.subn(r'(<section class="[^"]*" id="hong-kong")', lambda m: f'<!-- diagram -->{diagram(lang, links)}<!-- /diagram -->{m[1]}', page, count=1)
        assert n == 1, lang
        why.write_text(head(page))
