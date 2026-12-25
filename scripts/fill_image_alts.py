#!/usr/bin/env python3
"""Give content images a descriptive alt text for Google Images.

Images with alt="" that show real content (photos, video posters, cards) get
the text of the card or figure they belong to. Flags and brand logos stay
decorative (alt=""). Idempotent: only empty alts are filled. Edits the raw
HTML in place, so the rest of each file is left byte-for-byte unchanged.
"""
import html as htmllib
import re
import sys
from pathlib import Path

from lxml import html

from locked_pages import is_locked

ROOT = Path(__file__).resolve().parents[1]
DECORATIVE = ('/flags/', '/photos/brands/', 'visa-stamp-bubble')
SKIP_DIRS = {'node_modules', '.git', 'admin', 'dashboard', 'api', 'scripts', 'tests'}
IMG_RE = re.compile(r'<img\b[^>]*>', re.I)
HEAD = './/*[self::h1 or self::h2 or self::h3 or self::h4 or self::figcaption or self::strong or self::b]'


def clean(text):
    text = re.sub(r'\s+', ' ', text or '').strip()
    return text[:125].rsplit(' ', 1)[0] if len(text) > 125 else text


def context_alt(img):
    if img.get('title'):
        return clean(img.get('title'))
    node = img
    for _ in range(5):
        node = node.getparent()
        if node is None:
            break
        if node.get('aria-label'):
            return clean(node.get('aria-label'))
        for h in node.xpath(HEAD):
            t = clean(h.text_content())
            if len(t) >= 8:
                return t
    return ''


def wants_alt(src, alt):
    return alt is not None and not alt.strip() and src and not src.startswith('data:') \
        and not any(d in src for d in DECORATIVE)


def process(path):
    raw = path.read_text(encoding='utf-8')
    if 'alt=""' not in raw:
        return 0
    doc = html.fromstring(raw)
    targets = [i for i in doc.iter('img') if wants_alt(i.get('src'), i.get('alt'))]
    matches = []
    for m in IMG_RE.finditer(raw):
        tag = m.group(0)
        src = re.search(r'\bsrc="([^"]*)"', tag)
        alt = re.search(r'\balt="([^"]*)"', tag)
        if wants_alt(src and src.group(1), alt and alt.group(1)):
            matches.append(m)
    if len(matches) != len(targets):
        print(f'skip {path.relative_to(ROOT)}: {len(matches)} tags vs {len(targets)} parsed', file=sys.stderr)
        return 0
    out, last, n = [], 0, 0
    for m, img in zip(matches, targets):
        alt = context_alt(img)
        if not alt:
            continue
        tag = m.group(0).replace('alt=""', f'alt="{htmllib.escape(alt, quote=False).replace('"', "&quot;")}"', 1)
        out.append(raw[last:m.start()]); out.append(tag); last = m.end(); n += 1
    if is_locked(path):
        return 0
    if n:
        out.append(raw[last:])
        path.write_text(''.join(out), encoding='utf-8')
    return n


def main():
    total = 0
    for p in sorted(ROOT.rglob('*.html')):
        if SKIP_DIRS & set(p.relative_to(ROOT).parts):
            continue
        total += process(p)
    print(f'fill_image_alts: {total} alt texts added')


if __name__ == '__main__':
    main()
