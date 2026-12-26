"""One small line at the bottom of the footer: the TCSP licence and the partner that holds it (owner, 26 December 2026: short, no details).
Name and number: official TCSP register, 30 November 2026. The holder always stays beside the number: Luminos itself is not licensed.
Home, Hong Kong and pricing pages, 4 languages. It can be run again; run it after build_home.py."""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[1]
NAME = 'HK Gangxin International Accountancy Secretary Limited'
N = '\u00a0'
TEXT = {
'en': f'TCSP licence no.{N}TC004091 · Partner: {NAME}',
'fr': f'Licence TCSP n°{N}TC004091 · Partenaire{N}: {NAME}',
'es': f'Licencia TCSP n.º{N}TC004091 · Socio: {NAME}',
'zh': f'TCSP 牌照编号 TC004091 · 合作伙伴：{NAME}',
}
STYLE = 'margin-top:18px;font-size:12px;line-height:1.6;opacity:.85'
for lg, text in TEXT.items():
    d = '' if lg == 'en' else lg + '/'
    for name in (('index' if lg == 'en' else lg) + '.html', d + 'hong-kong.html', d + 'pricing.html'):
        path = ROOT / name
        page = re.sub(r'<!-- partner -->.*?<!-- /partner -->', '', path.read_text(encoding='utf-8'), flags=re.S)
        assert page.count('</footer>') == 1, name
        path.write_text(page.replace('</footer>', f'<!-- partner --><div class="wrap" style="{STYLE};padding-bottom:{8 if 'pricing' not in name else 68}px">{text}</div><!-- /partner --></footer>'), encoding='utf-8')
