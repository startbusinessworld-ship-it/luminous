"""Re-insert the "complete guide" (pillar) links into blog articles.

Each topic has one reference (pillar) article. Other articles on the same topic,
in the same language only, carry a <p class="pillar-link"> line under their lead
that points to it. Some of those articles are rebuilt by generators
(build-reel-guides.py, reel-articles/build.py), which would drop the line, so
the lines live in scripts/pillar-links.json and this script puts them back.
Idempotent: a line already present is not added twice.
"""
import json, re
from pathlib import Path

from locked_pages import is_locked

ROOT = Path(__file__).resolve().parent.parent
LINKS = json.loads((ROOT / 'scripts/pillar-links.json').read_text(encoding='utf-8'))


def apply(slug, lines):
    p = ROOT / 'articles' / f'{slug}.html'
    if not p.exists() or is_locked(p):
        return False
    t = p.read_text(encoding='utf-8')
    changed = False
    for line in lines:
        if line in t:
            continue
        found = list(re.finditer(r'<p class="pillar-link">.*?</p>', t))
        if found:
            end = found[-1].end()
        else:
            m = re.search(r'</h1>.*?</p>', t, re.S)
            if not m:
                continue
            end = m.end()
        t = t[:end] + line + t[end:]
        changed = True
    if changed:
        p.write_text(t, encoding='utf-8')
    return changed


if __name__ == '__main__':
    n = sum(apply(s, l) for s, l in LINKS.items())
    print(f'pillar links: {n} article(s) updated')
