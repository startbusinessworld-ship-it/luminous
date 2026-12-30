#!/usr/bin/env python3
"""Rebuild image-sitemap.xml from every page listed in sitemap.xml.

For each page: its content images (<img>, <picture><source>, video posters
and og:image), skipping flags, brand logos and share images. Run after any page change.
"""
import re
from pathlib import Path
from urllib.parse import urljoin
from xml.sax.saxutils import escape

import build_llms_txt
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://www.luminoscorp.com'
DECORATIVE = ('/flags/', '/photos/brands/', '/photos/share/', 'visa-stamp-bubble', '/favicon', '/icons/')
IMAGE_EXT = ('.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif', '.svg')


def page_file(route):
    p = route.strip('/') or 'index'
    for c in (ROOT / f'{p}.html', ROOT / p / 'index.html'):
        if c.is_file():
            return c


def images(doc, route):
    found = []
    srcs = doc.xpath('//img/@src | //video/@poster | //meta[@property="og:image"]/@content')
    for s in doc.xpath('//picture/source/@srcset | //img/@srcset'):
        srcs += [part.strip().split(' ')[0] for part in s.split(',') if part.strip()]
    for s in srcs:
        s = (s or '').strip()
        if not s or s.startswith('data:') or any(d in s for d in DECORATIVE):
            continue
        url = urljoin(SITE + route, s).split('#')[0]
        if not url.startswith(SITE + '/') or not url.split('?')[0].lower().endswith(IMAGE_EXT):
            continue
        if not (ROOT / url[len(SITE) + 1:].split('?')[0]).is_file():
            continue
        if url not in found:
            found.append(url)
    return found[:1000]


def main():
    routes = re.findall(rf'<loc>{re.escape(SITE)}([^<]*)</loc>', (ROOT / 'sitemap.xml').read_text())
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
           'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
    pages = total = 0
    for route in dict.fromkeys(routes):
        f = page_file(route)
        if not f:
            continue
        imgs = images(html.parse(str(f)).getroot(), route)
        if not imgs:
            continue
        pages += 1; total += len(imgs)
        out.append(f'  <url>\n    <loc>{escape(SITE + route)}</loc>')
        out += [f'    <image:image><image:loc>{escape(u)}</image:loc></image:image>' for u in imgs]
        out.append('  </url>')
    out.append('</urlset>')
    (ROOT / 'image-sitemap.xml').write_text('\n'.join(out) + '\n', encoding='utf-8')
    print(f'image-sitemap.xml: {pages} pages, {total} images')
    build_llms_txt.main()


if __name__ == '__main__':
    main()
