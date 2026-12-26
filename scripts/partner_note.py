"""Small line at the bottom of the footer: the licensed partner that creates the companies and acts as company secretary
(owner's text, 26 December 2026; name and number: official TCSP register, 30 November 2026).
Rules: the two sentences always stay together, and nothing on the site may suggest that Luminos itself is licensed.
Home, Hong Kong and pricing pages, 4 languages. It can be run again; run it after build_home.py."""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[1]
NAME = 'HK Gangxin International Accountancy Secretary Limited'
N = '\u00a0'
TEXT = {
'en': f'In Hong Kong, company formation and company secretary services are provided by our partner {NAME}, holder of TCSP licence no.{N}TC004091. Luminos does not hold this licence.',
'fr': f'À Hong Kong, la création de la société et le secrétariat sont assurés par notre partenaire {NAME}, titulaire de la licence TCSP n°{N}TC004091. Luminos n’est pas titulaire de cette licence.',
'es': f'En Hong Kong, la constitución de la empresa y la secretaría societaria están a cargo de nuestro socio {NAME}, titular de la licencia TCSP n.º{N}TC004091. Luminos no es titular de esta licencia.',
'zh': f'在香港，公司注册和公司秘书服务由我们的合作伙伴 {NAME} 提供，该公司持有 TCSP 牌照（编号 TC004091）。Luminos 并不持有该牌照。',
}
STYLE = 'margin-top:18px;font-size:12px;line-height:1.6;opacity:.85'
for lg, text in TEXT.items():
    d = '' if lg == 'en' else lg + '/'
    for name in (('index' if lg == 'en' else lg) + '.html', d + 'hong-kong.html', d + 'pricing.html'):
        path = ROOT / name
        page = re.sub(r'<!-- partner -->.*?<!-- /partner -->', '', path.read_text(encoding='utf-8'), flags=re.S)
        assert page.count('</footer>') == 1, name
        path.write_text(page.replace('</footer>', f'<!-- partner --><div class="wrap" style="{STYLE};padding-bottom:{8 if 'pricing' not in name else 68}px">{text}</div><!-- /partner --></footer>'), encoding='utf-8')
