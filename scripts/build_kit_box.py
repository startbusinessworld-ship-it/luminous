"""Company box that opens with the scroll, on the four Hong Kong pages, right after the opening section.
Edit the texts here, then run: python3 scripts/build_kit_box.py   (safe to run again)"""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
V = '2'
# file: (skip button, box description, certificate description, three titles and texts)
COPY = {
'hong-kong.html': ('Skip', 'The green Luminos box opens on the certificate of incorporation', 'Certificate of incorporation of Luminoscorp Limited', [
  ('Open it.', ''), ('Your company fits in a box.', 'A real box, prepared by our team.'),
  ('It all starts with this document.', 'The certificate of incorporation: your Hong Kong company’s birth certificate. It proves that your company officially exists.')]),
'fr/hong-kong.html': ('Passer', 'Le coffret vert Luminos s’ouvre sur le certificat d’immatriculation', 'Certificat d’immatriculation de Luminoscorp Limited', [
  ('Ouvrez-la.', ''), ('Votre société tient dans une boîte.', 'Un vrai coffret, préparé par notre équipe.'),
  ('Tout commence par ce document.', 'Le certificat d’immatriculation\u00a0: l’acte de naissance de votre société à Hong Kong. Il prouve qu’elle existe officiellement.')]),
'es/hong-kong.html': ('Saltar', 'La caja verde de Luminos se abre y muestra el certificado de constitución', 'Certificado de constitución de Luminoscorp Limited', [
  ('Ábrala.', ''), ('Su empresa cabe en una caja.', 'Una caja de verdad, preparada por nuestro equipo.'),
  ('Todo empieza con este documento.', 'El certificado de constitución: la partida de nacimiento de su empresa en Hong Kong. Demuestra que existe oficialmente.')]),
'zh/hong-kong.html': ('跳过', 'Luminos 绿色公司套装打开，露出公司注册证明书', 'Luminoscorp Limited 的公司注册证明书', [
  ('打开它。', ''), ('一个盒子，装下您的公司。', '由我们团队亲手准备的公司套装。'),
  ('一切从这份文件开始。', '公司注册证明书：您的香港公司的“出生证明”，证明公司已正式成立。')]),
}

for file, (skip, box, cert, caps) in COPY.items():
    path = ROOT / file
    page = path.read_text(encoding='utf-8')
    page = re.sub(r'<!-- kit-box -->.*?<!-- /kit-box -->\n?', '', page, flags=re.S)
    page = re.sub(r'<link rel="stylesheet" href="/kit-box\.css[^>]*>|<script defer src="/kit-box\.js[^>]*></script>', '', page)
    texts = ''.join(f'<div class="kb-cap" id="kb-c{i}"><h2>{t}</h2>{f"<p>{p}</p>" if p else ""}</div>' for i, (t, p) in enumerate(caps))
    section = ('<!-- kit-box --><section class="kb" id="kit-box"><div id="kb-stage">'
      f'<canvas id="kb-canvas" role="img" aria-label="{box}"></canvas><div id="kb-veil"></div>'
      f'<div class="kb-docwrap"><div id="kb-doc"><img src="/media/kit-box/certificat.webp" alt="{cert}" width="1316" height="1858" loading="lazy">'
      f'</div></div>{texts}<a class="kb-skip" href="#hong-kong">{skip}</a></div></section><!-- /kit-box -->\n')
    at = page.index('<section class="section why" id="hong-kong">')
    page = page[:at] + section + page[at:]
    page = page.replace('</head>', f'<link rel="stylesheet" href="/kit-box.css?v={V}"><script defer src="/kit-box.js?v={V}"></script></head>', 1)
    path.write_text(page, encoding='utf-8')
    print('ok', file)
