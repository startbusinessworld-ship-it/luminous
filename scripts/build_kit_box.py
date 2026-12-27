"""Company box that opens with the scroll, on the four Hong Kong pages, right after the opening section.
Edit the texts here, then run: python3 scripts/build_kit_box.py   (safe to run again)"""
import json
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
V = '10'
# file: (skip button, box description, certificate description, three titles and texts)
COPY = {
'hong-kong.html': ('Skip', 'The green Luminos box opens on the certificate of incorporation', 'Certificate of incorporation of a Hong Kong company', [
  ('Open it.', ''), ('Your company fits in a box.', 'A real box, prepared by our team.'),
  ('It all starts with this document.', 'The certificate of incorporation: your Hong Kong company’s birth certificate. It proves that your company officially exists.')]),
'fr/hong-kong.html': ('Passer', 'Le coffret vert Luminos s’ouvre sur le certificat d’immatriculation', 'Certificat d’immatriculation d’une société de Hong Kong', [
  ('Ouvrez-la.', ''), ('Votre société tient dans une boîte.', 'Un vrai coffret, préparé par notre équipe.'),
  ('Tout commence par ce document.', 'Le certificat d’immatriculation\u00a0: l’acte de naissance de votre société à Hong Kong. Il prouve qu’elle existe officiellement.')]),
'es/hong-kong.html': ('Saltar', 'La caja verde de Luminos se abre y muestra el certificado de constitución', 'Certificado de constitución de una empresa de Hong Kong', [
  ('Ábrala.', ''), ('Su empresa cabe en una caja.', 'Una caja de verdad, preparada por nuestro equipo.'),
  ('Todo empieza con este documento.', 'El certificado de constitución: la partida de nacimiento de su empresa en Hong Kong. Demuestra que existe oficialmente.')]),
'zh/hong-kong.html': ('跳过', 'Luminos 绿色公司套装打开，露出公司注册证明书', '香港公司注册证明书', [
  ('打开它。', ''), ('一个盒子，装下您的公司。', '由我们团队亲手准备的公司套装。'),
  ('一切从这份文件开始。', '公司注册证明书：您的香港公司的“出生证明”，证明公司已正式成立。')]),
}

# The questions after the certificate: title, article link, close button, start button and its
# link, then each question with its answer (first line in bold) and the article that answers it, in the same language, or ''.
# Rules: speak to a client who lives abroad with customers abroad; on taxes, the offshore case (0%) always comes first, and one
# line says it must be claimed and accepted; never a renewal price; never promise a bank account.
# <mark> highlights one or two short advantages per answer, only what is exact. PLANS goes under the first line of the first answer.
N = '\u00a0'
ASK = {
'hong-kong.html': ('What else would you like to know?', 'Read the article', 'Close the answer', 'Start', 'en', [
  ('How much does it cost?', ['Company formation, official fees, Hong Kong address and company secretary: <mark>EVERYTHING IS INCLUDED.</mark>', 'Accounting and audit are separate.'], '/articles/hong-kong-company-cost'),
  ('How long does it take?', ['Allow <mark>3 to 5 days.</mark>', '<mark>Everything happens online, from your own country.</mark> One dedicated person checks your documents and files them with the registry. The bank account application follows its own timeline.'], '/articles/hong-kong-company-formation#timing'),
  ('Do I have to travel?', ['No, not to set up the company.', '<mark>You sign remotely</mark> and <mark>run it from abroad.</mark> For the bank account, some institutions may ask for an interview or a visit.'], '/articles/remote-hong-kong-incorporation-no-travel'),
  ('How do I open my bank account?', ['<mark>We prepare the application with you.</mark>', 'Tell us which countries your customers are in and which currencies they pay in. We help you choose a solution. The institution checks the file and decides whether to open the account. Once it is open, <mark>you manage it online, from abroad.</mark>'], '/articles/bank-account-guide'),
  ('What taxes will I pay?', ['You live abroad, and so do your business and your customers? That is offshore: <mark>0% tax on profits in Hong Kong.</mark>', 'If you do your business in Hong Kong: 8.25% up to HKD 2 million of profit, then 16.5%.', 'The 0% is not automatic: you claim it from the Hong Kong tax office, which has to accept it. The rules of your own country apply too.'], '/articles/hong-kong-offshore-tax')]),
'fr/hong-kong.html': (f'Que voulez-vous savoir de plus{N}?', 'Lire l’article', 'Fermer la réponse', 'Commencer', 'fr', [
  (f'Combien ça coûte{N}?', [f'Création, frais officiels, adresse à Hong Kong et secrétaire de société{N}: <mark>TOUT EST INCLUS.</mark>', 'La comptabilité et l’audit sont à part.'], '/articles/prix-societe-hong-kong'),
  (f'Combien de temps ça prend{N}?', ['Comptez <mark>3 à 5 jours.</mark>', '<mark>Tout se fait en ligne, depuis votre pays.</mark> Une personne dédiée vérifie vos documents et les dépose au registre. La demande de compte bancaire suit son propre délai.'], '/articles/creer-societe-hong-kong#les-delais'),
  (f'Est-ce que je dois me déplacer{N}?', ['Non, pas pour créer la société.', '<mark>Vous signez à distance</mark> et <mark>vous la dirigez depuis l’étranger.</mark> Pour le compte bancaire, certains établissements peuvent demander un entretien ou une visite.'], '/fr/guides/creer-societe-a-distance'),
  (f'Comment j’ouvre mon compte bancaire{N}?', ['<mark>Nous préparons la demande avec vous.</mark>', 'Dites-nous dans quels pays sont vos clients et dans quelles devises ils vous paient. Nous vous aidons à choisir une solution. L’établissement vérifie le dossier et décide de l’ouverture. Une fois le compte ouvert, <mark>vous le gérez en ligne, depuis l’étranger.</mark>'], '/articles/compte-bancaire-hong-kong'),
  (f'Quels impôts je vais payer{N}?', [f'Vous vivez à l’étranger, votre activité et vos clients aussi{N}? C’est l’offshore{N}: <mark>0{N}% d’impôt sur les bénéfices à Hong Kong.</mark>',
    f'Si vous faites vos affaires à Hong Kong{N}: 8,25{N}% jusqu’à 2 millions HKD de bénéfices, puis 16,5{N}%.',
    f'Le 0{N}% n’est pas automatique{N}: il se demande au fisc de Hong Kong, qui doit l’accepter. Les règles de votre pays s’appliquent aussi.'], '/fr/guides/impot-hong-kong-benefices-offshore')]),
'es/hong-kong.html': ('¿Qué más quiere saber?', 'Leer el artículo', 'Cerrar la respuesta', 'Empezar', 'es', [
  ('¿Cuánto cuesta?', ['Constitución, tasas oficiales, domicilio en Hong Kong y secretario de la empresa: <mark>TODO ESTÁ INCLUIDO.</mark>', 'La contabilidad y la auditoría van aparte.'], '/es/guides/coste-crear-empresa'),
  ('¿Cuánto tarda?', ['Cuente <mark>de 3 a 5 días.</mark>', '<mark>Todo se hace en línea, desde su país.</mark> Una persona dedicada revisa sus documentos y los presenta en el registro. La solicitud de cuenta bancaria tiene su propio plazo.'], ''),
  ('¿Tengo que viajar?', ['No, para crear la empresa no.', '<mark>Firma a distancia</mark> y <mark>la dirige desde el extranjero.</mark> Para la cuenta bancaria, algunas entidades pueden pedir una entrevista o una visita.'], '/es/guides/crear-empresa-sin-viajar'),
  ('¿Cómo abro mi cuenta bancaria?', ['<mark>Preparamos la solicitud con usted.</mark>', 'Díganos en qué países están sus clientes y en qué divisas le pagan. Le ayudamos a elegir una solución. La entidad revisa el expediente y decide si abre la cuenta. Una vez abierta, <mark>la gestiona en línea, desde el extranjero.</mark>'], '/es/guides/abrir-cuenta-de-empresa'),
  ('¿Qué impuestos voy a pagar?', [f'¿Vive en el extranjero, y su actividad y sus clientes también están fuera? Eso es offshore: <mark>0{N}% de impuesto sobre los beneficios en Hong Kong.</mark>', f'Si hace sus negocios en Hong Kong: 8,25{N}% hasta 2 millones de HKD de beneficios y 16,5{N}% después.', f'El 0{N}% no es automático: se solicita a la administración fiscal de Hong Kong, que debe aceptarlo. También se aplican las normas de su país.'], '/es/guides/impuesto-beneficios-offshore')]),
'zh/hong-kong.html': ('您还想了解什么？', '阅读文章', '关闭回答', '立即开始', 'zh', [
  ('需要多少钱？', ['公司注册、政府费用、香港注册地址和公司秘书：<mark>全部包含。</mark>', '会计和审计另计。'], '/zh/guides/company-setup-cost'),
  ('需要多长时间？', ['预计 <mark>3 至 5 天。</mark>', '<mark>您在自己的国家即可全程在线办理。</mark>专人审核您的文件并提交至公司注册处。银行账户申请另有审核时间。'], ''),
  ('我需要亲自去香港吗？', ['注册公司不需要。', '<mark>您可以远程签署</mark>，并<mark>在海外管理公司。</mark>开立银行账户时，部分机构可能要求面谈或亲自到场。'], '/zh/guides/set-up-a-company-remotely'),
  ('如何开立银行账户？', ['<mark>我们与您一起准备申请。</mark>', '请告诉我们您的客户在哪些国家、用哪些货币付款。我们协助您选择合适的方案。是否开户由机构审核后决定。账户开立后，<mark>您可在海外在线管理。</mark>'], '/zh/guides/open-a-business-account'),
  ('我要缴多少税？', ['您住在海外，业务和客户也在海外？这就是离岸：<mark>香港利得税为 0%。</mark>', '如果您在香港经营业务：首 200 万港元利润税率为 8.25%，其后为 16.5%。', '0% 并非自动适用：须向香港税务局申请并获其接纳。您所在国家的税务规定同样适用。'], '/zh/guides/hong-kong-tax-on-offshore-profits')]),
}

# The two offers in the first answer, same words as the prices section of the page: 1 year, price, 2 years, price, badge, saving
PLANS = {
'hong-kong.html': ('1 year', '1,490', '2 years', '2,490', 'Best choice', 'Save USD 490'),
'fr/hong-kong.html': ('1 an', f'1{N}490', '2 ans', f'2{N}490', 'Meilleur choix', f'490{N}USD économisés'),
'es/hong-kong.html': ('1 año', '1.490', '2 años', '2.490', 'Mejor opción', 'Ahorra 490 USD'),
'zh/hong-kong.html': ('1 年', '1,490', '2 年', '2,490', '最佳选择', '节省 490 美元'),
}

# The page starts with the box: its main title and the label of the arrow. Visitors from a Google ad also get the start button there
# (class "from-ad", set in the page head)
TOP = {
'hong-kong.html': ('Set up your company <b>in Hong Kong</b> <span>without travelling.</span>', 'Scroll to open the box'),
'fr/hong-kong.html': ('Créez votre société <b>à Hong Kong</b> <span>sans vous déplacer.</span>', 'Faire défiler pour ouvrir la boîte'),
'es/hong-kong.html': ('Cree su empresa <b>en Hong Kong</b> <span>sin viajar.</span>', 'Desplazarse para abrir la caja'),
'zh/hong-kong.html': ('注册您的<b>香港公司</b><span>无需亲赴香港。</span>', '向下滚动，打开盒子'),
}
# Under the questions: the start button of ASK, then "more information", which goes down to the page, and the guarantee
NEXT = {
'hong-kong.html': ('More information', 'Company set up or 100% refunded', '/guarantee'),
'fr/hong-kong.html': ('Encore plus d’infos', f'Société créée ou 100{N}% remboursé', '/fr/guarantee'),
'es/hong-kong.html': ('Más información', f'Empresa creada o 100{N}% devuelto', '/es/guarantee'),
'zh/hong-kong.html': ('了解更多', '公司未能成立，100% 退款', '/zh/guarantee'),
}
FROM_AD = "<script>if(/[?&](gclid|gbraid|wbraid|gad_source)=/.test(location.search))document.documentElement.classList.add('from-ad')</script>"

for file, (skip, box, cert, caps) in COPY.items():
    path = ROOT / file
    page = path.read_text(encoding='utf-8')
    page = re.sub(r'<!-- kit-box -->.*?<!-- /kit-box -->\n?', '', page, flags=re.S)
    page = re.sub(r'<link rel="stylesheet" href="/kit-box\.css[^>]*>|<script defer src="/(?:kit-box|hk-film)\.js[^>]*></script>', '', page)
    page = page.replace(FROM_AD, '')
    page = re.sub(r'<link rel="stylesheet" href="/newsletter\.css[^>]*>|<script src="/newsletter\.js[^>]*></script>', '', page)  # the e-mail field is on the home only
    title, read, close, start, lang, questions = ASK[file]
    h1, arrow = TOP[file]
    link = f'/start?service=formation&amp;lang={lang}'
    first = (f'<div class="kb-cap" id="kb-c0"><h1 class="kb-title">{h1}</h1><p class="kb-open">{caps[0][0]}</p><a class="kb-start kb-ad" href="{link}">{start}</a>'
      f'<button class="kb-arrow" type="button" aria-label="{arrow}"></button></div>')
    texts = first + ''.join(f'<div class="kb-cap" id="kb-c{i}"><h2>{t}</h2>{f"<p>{p}</p>" if p else ""}</div>' for i, (t, p) in enumerate(caps) if i)
    down, sure, terms = NEXT[file]
    go = (f'<div class="kb-next"><a class="kb-start" href="{link}">{start}</a><a class="kb-down" href="#hong-kong">{down}</a></div>'
      f'<p class="kb-sure"><a href="{terms}">{sure}</a></p>')
    rows = ''.join(f'<li><button type="button" aria-expanded="false" aria-controls="kb-sheet">{q}</button></li>' for q, _, _ in questions)
    one, price1, two, price2, best, save = PLANS[file]
    usd = '美元' if lang == 'zh' else 'USD'
    plans = (f'<a href="{link}&amp;plan=formation-2" class="is-best"><em>{best}</em><span>{two}</span><strong>{price2} <small>{usd}</small></strong><b>{save}</b></a>'
      f'<a href="{link}&amp;plan=formation-1"><span>{one}</span><strong>{price1} <small>{usd}</small></strong></a>')
    # Each answer: its paragraphs, its article, and the two offers for the price question
    answers = json.dumps([[lines, article] + ([plans] if i == 0 else []) for i, (_, lines, article) in enumerate(questions)], ensure_ascii=False).replace('<', '\\u003c')
    ask = (f'<div class="kb-cap" id="kb-c3"><h2>{title}</h2><ul class="kb-ask">{rows}</ul>{go}</div>'
      f'<div class="kb-sheet" id="kb-sheet" inert><button class="kb-x" type="button" aria-label="{close}"></button><h3 tabindex="-1"></h3><div class="kb-text"></div>'
      f'<div class="kb-go"><a class="kb-start" href="{link}">{start}</a><a class="kb-more" hidden>{read}</a></div></div>'
      f'<script type="application/json" id="kb-answers">{answers}</script>')
    section = ('<!-- kit-box --><section class="kb" id="kit-box"><div id="kb-stage">'
      f'<canvas id="kb-canvas" role="img" aria-label="{box}"></canvas><div id="kb-veil"></div>'
      f'<div class="kb-docwrap"><div id="kb-doc"><img src="/media/kit-box/certificat-exemple.webp" alt="{cert}" width="1316" height="1858" loading="lazy">'
      f'</div></div>{texts}{ask}<a class="kb-skip is-off" href="#questions">{skip}</a></div><i class="kb-stop kb-stop0" aria-hidden="true"></i><i class="kb-stop kb-stop1" aria-hidden="true"></i><i class="kb-stop kb-stop2" aria-hidden="true"></i><i class="kb-stop kb-stop3" aria-hidden="true"></i><i class="kb-spot" id="questions"></i><i class="kb-spot" id="hero"></i></section><!-- /kit-box -->\n')
    at = page.index('<main id="main">\n') + len('<main id="main">\n')
    page = page[:at] + section + page[at:]
    page = page.replace('</head>', f'<link rel="stylesheet" href="/kit-box.css?v={V}"><script defer src="/kit-box.js?v={V}"></script><script defer src="/hk-film.js?v=1"></script>{FROM_AD}</head>', 1)
    path.write_text(page, encoding='utf-8')
    print('ok', file)
