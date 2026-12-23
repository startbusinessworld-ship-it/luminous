"""Company box that opens with the scroll, on the four Hong Kong pages, right after the opening section.
Edit the texts here, then run: python3 scripts/build_kit_box.py   (safe to run again)"""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
V = '1'
# file: (skip button, box description, certificate description, six titles and texts)
COPY = {
'hong-kong.html': ('Skip', 'The green Luminos box opens on the certificate of incorporation', 'Certificate of incorporation of Luminoscorp Limited', [
  ('Your company fits in a box.', 'A real box, prepared by our team.'), ('Open it.', ''),
  ('It all starts with this document.', 'The certificate of incorporation: your Hong Kong company’s birth certificate.'),
  ('A name.', 'The one you chose. This one is ours.'), ('A number.', 'Your company is on the Hong Kong register. Any client can look it up.'),
  ('An official signature.', 'From the Hong Kong Companies Registry.')]),
'fr/hong-kong.html': ('Passer', 'Le coffret vert Luminos s’ouvre sur le certificat d’immatriculation', 'Certificat d’immatriculation de Luminoscorp Limited', [
  ('Votre société tient dans une boîte.', 'Un vrai coffret, préparé par notre équipe.'), ('Ouvrez-la.', ''),
  ('Tout commence par ce document.', 'Le certificat d’immatriculation\u00a0: l’acte de naissance de votre société à Hong Kong.'),
  ('Un nom.', 'Celui que vous avez choisi. Ici, le nôtre.'), ('Un numéro.', 'Votre société est inscrite au registre de Hong Kong. N’importe quel client peut le vérifier.'),
  ('Une signature officielle.', 'Celle du registre des sociétés de Hong Kong.')]),
'es/hong-kong.html': ('Saltar', 'La caja verde de Luminos se abre y muestra el certificado de constitución', 'Certificado de constitución de Luminoscorp Limited', [
  ('Su empresa cabe en una caja.', 'Una caja de verdad, preparada por nuestro equipo.'), ('Ábrala.', ''),
  ('Todo empieza con este documento.', 'El certificado de constitución: la partida de nacimiento de su empresa en Hong Kong.'),
  ('Un nombre.', 'El que usted eligió. Aquí, el nuestro.'), ('Un número.', 'Su empresa figura en el registro de Hong Kong. Cualquier cliente puede comprobarlo.'),
  ('Una firma oficial.', 'La del registro de sociedades de Hong Kong.')]),
'zh/hong-kong.html': ('跳过', 'Luminos 绿色公司套装打开，露出公司注册证明书', 'Luminoscorp Limited 的公司注册证明书', [
  ('一个盒子，装下您的公司。', '由我们团队亲手准备的公司套装。'), ('打开它。', ''),
  ('一切从这份文件开始。', '公司注册证明书：您的香港公司的“出生证明”。'),
  ('一个名称。', '由您选定。图中是我们自己的公司。'), ('一个编号。', '您的公司已登记在香港公司注册处，任何客户都可以查询。'),
  ('一个官方签名。', '来自香港公司注册处。')]),
}
RINGS = ('left:36%;top:33.4%;width:29%;height:5.6%', 'left:9.4%;top:8%;width:20.6%;height:5%', 'left:42.5%;top:66.4%;width:46%;height:15.6%')

for file, (skip, box, cert, caps) in COPY.items():
    path = ROOT / file
    page = path.read_text(encoding='utf-8')
    page = re.sub(r'<!-- kit-box -->.*?<!-- /kit-box -->\n?', '', page, flags=re.S)
    page = re.sub(r'<link rel="stylesheet" href="/kit-box\.css[^>]*>|<script defer src="/kit-box\.js[^>]*></script>', '', page)
    texts = ''.join(f'<div class="kb-cap" id="kb-c{i}"><h2>{t}</h2>{f"<p>{p}</p>" if p else ""}</div>' for i, (t, p) in enumerate(caps))
    section = ('<!-- kit-box --><section class="kb" id="kit-box"><div id="kb-stage">'
      f'<canvas id="kb-canvas" role="img" aria-label="{box}"></canvas><div id="kb-veil"></div>'
      f'<div class="kb-docwrap"><div id="kb-doc"><img src="/media/kit-box/certificat.webp" alt="{cert}" width="1316" height="1858" loading="lazy">'
      + ''.join(f'<b style="{r}"></b>' for r in RINGS) + f'</div></div>{texts}<a class="kb-skip" href="#hong-kong">{skip}</a></div></section><!-- /kit-box -->\n')
    at = page.index('<section class="section why" id="hong-kong">')
    page = page[:at] + section + page[at:]
    page = page.replace('</head>', f'<link rel="stylesheet" href="/kit-box.css?v={V}"><script defer src="/kit-box.js?v={V}"></script></head>', 1)
    path.write_text(page, encoding='utf-8')
    print('ok', file)
