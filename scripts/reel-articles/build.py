#!/usr/bin/env python3
"""Build the Luminos video-guide articles for the 15 site reels.

Each article embeds its reel from YouTube (click-to-load, youtube-nocookie).
An article is only built once its YouTube id is known in yt.json, so it goes
live the day its reel is published.

Usage: python3 scripts/reel-articles/build.py [--only r01-remote,...]
Writes articles/<slug>.html, photos/article-covers/<slug>.svg and updates
blog.html, sitemap.xml and video-sitemap.xml (idempotent).
"""
import base64, html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
SITE = "https://www.luminoscorp.com"
ARTS = json.loads((HERE / "articles.json").read_text())
CAPS = json.loads((HERE / "captions.json").read_text())
YT = json.loads((HERE / "yt.json").read_text()) if (HERE / "yt.json").exists() else {}
DUR = {l.split()[0]: float(l.split()[1]) for l in (HERE / "durations.txt").read_text().split("\n") if l.strip()}
TOPICS = ["Payments and currencies", "Business accounts", "E-commerce", "Tax and accounting",
          "China and trade", "Management and renewal", "Company formation"]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
          "September", "October", "November", "December"]
SECOND_PHOTO = {"default": ("plan-business-fournisseurs.webp", "Two people reviewing commercial paperwork")}

e = lambda s: html.escape(s, quote=True)


def pub_date(a):
    i = [x["id"] for x in ARTS].index(a["id"])
    return f"2026-12-{17 + i:02d}"


def anchor(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")


def photo_size(name):
    from PIL import Image
    return Image.open(ROOT / "photos/editorial" / name).size


def title_of(slug):
    for x in ARTS:
        if x["slug"] == slug:
            return x["title"]
    p = ROOT / "articles" / f"{slug}.html"
    m = re.search(r"<h1[^>]*>(.*?)</h1>", p.read_text(), re.S)
    return html.unescape(re.sub(r"<[^>]+>", "", m.group(1))).strip()


def cover_svg(a):
    img = base64.b64encode((ROOT / "photos/editorial" / a["photo"]).read_bytes()).decode()
    words, lines, cur = a["title"].split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > 38 and cur:
            lines.append(cur); cur = w
        else:
            cur = (cur + " " + w).strip()
    lines.append(cur)
    y0 = 337 - (len(lines) - 1) * 26
    spans = "".join(f'<tspan x="68" y="{y0 + i * 52}">{e(l)}</tspan>' for i, l in enumerate(lines))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" role="img" aria-label="{e(a["title"])}">'
            '<defs><linearGradient id="g"><stop offset="0" stop-color="#161E2B" stop-opacity="0.99"/>'
            '<stop offset=".7" stop-color="#161E2B" stop-opacity=".84"/><stop offset="1" stop-color="#161E2B" stop-opacity=".18"/>'
            f'</linearGradient></defs><image width="1200" height="675" href="data:image/webp;base64,{img}" preserveAspectRatio="xMidYMid slice"/>'
            '<rect width="1200" height="675" fill="url(#g)"/><rect x="68" y="58" width="90" height="8" rx="4" fill="#DE2910"/>'
            '<text x="68" y="117" fill="white" font-family="Arial,sans-serif" font-size="24" letter-spacing="4">LUMINOS CORP</text>'
            f'<text font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="white">{spans}</text>'
            '<text x="68" y="610" fill="white" font-family="Arial,sans-serif" font-size="22">luminoscorp.com</text></svg>')


LOGO = ('<svg viewbox="0 0 60 50" aria-hidden="true"><ellipse cx="30" cy="28" rx="27" ry="9" transform="rotate(-25 30 28)" '
        'fill="none" stroke="currentColor" stroke-width="2"></ellipse><path d="M31 24V4a20 20 0 0 1 20 20ZM27 28v20A20 20 0 0 1 7 28Z" '
        'fill="currentColor"></path></svg><span>Luminos<small>徕米诺</small></span>')
HEADER = ('<header class="unified-header"><a class="brand" href="/" aria-label="Luminos, home">' + LOGO + '</a>'
          '<button class="menu-toggle" aria-expanded="false" aria-controls="unified-navigation" aria-label="Open menu">☰</button>'
          '<nav id="unified-navigation" aria-label="Main navigation"><a href="/why-hong-kong">Why Hong Kong</a><a href="/solutions">Our solutions</a>'
          '<a href="/how-it-works">How it works</a><a href="/pricing">Pricing</a><a href="/our-team">Our team</a><a href="/blog">Guides</a></nav>'
          '<div class="nav-actions"><a href="/login?mode=login" class="unified-cta">Start now</a></div></header>')
FOOTER = ('<footer class="unified-footer"><a class="brand" href="/" aria-label="Luminos, home">' + LOGO + '</a>'
          '<p>Company formation · Banking assistance · Annual support</p><div><a href="/blog">Guides</a><a href="/affiliate">Partners</a>'
          '<a href="/login?mode=login">Client portal</a><a href="/#contact">Contact</a></div><small>© 2026 Luminos</small></footer>'
          '<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"405e7a50c48740ff94e74d1f76deb676"}\'></script>')


def figure(name, alt):
    w, h = photo_size(name)
    return (f'<figure class="luminos-editorial reading-photo"><img src="/photos/editorial/{name}" alt="{e(alt)}" width="{w}" height="{h}" '
            f'loading="lazy" decoding="async"><figcaption>{e(alt)}. AI-generated editorial illustration.</figcaption></figure>')


def build(a):
    rid, slug, yt = a["id"], a["slug"], YT[a["id"]]
    url = f"{SITE}/articles/{slug}"
    date = pub_date(a)
    d = int(date[-2:])
    secs = DUR[rid]
    title, lead, cat = a["title"], a["lead"], TOPICS[a["topic"]]
    poster = f"/media/reels/site/{rid}.webp"
    embed = f"https://www.youtube-nocookie.com/embed/{yt}"
    watch = f"https://www.youtube.com/shorts/{yt}"
    caption_title = CAPS[rid][0]

    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": url + "#article", "headline": title, "description": lead, "datePublished": date,
         "dateModified": date, "inLanguage": "en", "mainEntityOfPage": url,
         "author": {"@type": "Organization", "name": "Luminos", "url": SITE},
         "publisher": {"@type": "Organization", "name": "Luminos", "url": SITE, "logo": {"@type": "ImageObject", "url": SITE + "/logo.svg"}},
         "image": SITE + poster, "video": {"@id": url + "#video"}},
        {"@type": "VideoObject", "@id": url + "#video", "name": caption_title, "description": lead,
         "thumbnailUrl": [SITE + poster], "embedUrl": embed, "url": watch, "uploadDate": f"{date}T12:30:00+00:00",
         "duration": f"PT{secs:.1f}S", "inLanguage": "en", "publisher": {"@type": "Organization", "name": "Luminos"}, "isFamilyFriendly": True},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Guides", "item": SITE + "/blog"},
            {"@type": "ListItem", "position": 3, "name": title, "item": url}]}]}

    toc = [(anchor(s[0]), s[0]) for s in a["sections"]] + [("faq", "Frequently asked questions")]
    body = []
    for i, s in enumerate(a["sections"]):
        body.append(f'<h2 id="{anchor(s[0])}">{e(s[0])}</h2>' + "".join(f"<p>{e(p)}</p>" for p in s[1:]))
        if i == 0:
            body.append(f'<aside class="reel-note"><h3>Put it into practice</h3><p>{e(a["note"])}</p></aside>')
            body.append(figure(a["photo"], a["photoAlt"]))
        if i == 1:
            p2, alt2 = SECOND_PHOTO["default"] if a["photo"] != "plan-business-fournisseurs.webp" else ("hong-kong-drapeau.webp", "Hong Kong skyline and flag")
            body.append(figure(p2, alt2))
    faq = "".join(f"<h3>{e(q)}</h3><p>{e(ans)}</p>" for q, ans in a["faq"])
    body.append(f'<section class="guide-topic" id="faq"><h2>Frequently asked questions</h2>{faq}</section>')
    body.append('<div class="luminos-action" data-position="closing"><a href="/start?service=formation">Set up my Hong Kong company →</a></div>')
    live = {x["slug"] for x in ARTS if x["id"] in YT}
    rel = "".join(f'<li><a href="/articles/{r}">{e(title_of(r))}</a></li>' for r in a["related"]
                  if r in live or (r not in {x["slug"] for x in ARTS} and (ROOT / "articles" / f"{r}.html").exists()))
    body.append(f'<section class="reel-related"><h2>Related video guides</h2><ul>{rel}<li><a href="/blog">Explore all Luminos guides</a></li></ul></section>')

    iframe = (f'<iframe src="{embed}?autoplay=1&amp;rel=0&amp;playsinline=1" title="{e(caption_title)}" '
              'referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>')
    player = (f'<figure class="reel-player"><div class="reel-yt"><button class="reel-yt-cover" type="button" aria-label="Play the video: {e(caption_title)}">'
              f'<img src="{poster}" alt="" width="720" height="1280" decoding="async"><span class="reel-yt-play" aria-hidden="true"></span></button></div>'
              f'<template class="reel-yt-player">{iframe}</template>'
              f'<figcaption>Watch the Luminos reel, then use the guide below to plan your next step. <a href="{watch}" rel="noopener">Watch on YouTube</a></figcaption></figure>')

    meta = (f'<title>{e(title)} | Luminos</title><meta name="description" content="{e(lead)}"><link rel="canonical" href="{url}"><link rel="icon" href="/favicon.svg">\n'
            f'<meta property="og:type" content="article"><meta property="og:site_name" content="Luminos"><meta property="og:title" content="{e(title)}">'
            f'<meta property="og:description" content="{e(lead)}"><meta property="og:url" content="{url}"><meta name="twitter:card" content="summary_large_image">'
            f'<meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(lead)}">'
            f'<meta property="article:published_time" content="{date}"><meta property="article:modified_time" content="{date}">\n'
            f'<meta property="og:video" content="{watch}">')
    out = ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
           + meta + '\n<link rel="stylesheet" href="/site-design.css?v=1"><link rel="stylesheet" href="/reel-guides.css?v=1"><script src="/site-design.js?v=1" defer></script>'
           + '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
           + '<link rel="stylesheet" href="/article-photos.css?v=20261211b">'
           + f'<meta property="og:image" content="{SITE}/photos/article-covers/{slug}.svg">\n<meta name="twitter:image" content="{SITE}/photos/article-covers/{slug}.svg">\n'
           + '<link rel="stylesheet" href="/article-actions.css?v=formation-2"><link rel="stylesheet" href="/article-reading.css?v=1"><link rel="stylesheet" href="/reel-youtube.css?v=1"><script src="/reel-youtube.js?v=1" defer></script></head>\n'
           + '<body data-page="reel-guide"><a class="skip-link" href="#guide">Skip to the guide</a>' + HEADER + '\n'
           + '<main id="guide"><section class="reel-hero"><div class="reel-intro"><nav class="reel-breadcrumb" aria-label="Breadcrumb"><a href="/blog">Guides</a><span aria-hidden="true">/</span>'
           + f'<span>{e(a["cat"])}</span></nav><p class="reel-kicker">LUMINOS · VIDEO GUIDE</p><h1>{e(title)}</h1><p class="reel-lead">{e(lead)}</p>'
           + '<aside class="formation-invite" data-position="intro" aria-labelledby="formation-invite-title"><strong class="formation-invite__title" id="formation-invite-title">Ready to set up your Hong Kong company?</strong>'
           + '<span class="formation-invite__copy">Start your company with Luminos. We prepare the registration and help you present the business when you apply for its account.</span>'
           + '<a class="formation-invite__button" href="/start?service=formation">Set up my company<span class="formation-invite__arrow" aria-hidden="true">→</span></a></aside>'
           + '<details class="reading-contents guide-contents"><summary>In this guide</summary><ol>' + "".join(f'<li><a href="#{i}">{e(t)}</a></li>' for i, t in toc) + '</ol></details>'
           + f'<p class="reel-byline">By Luminos · <time datetime="{date}">{d} {MONTHS[11]} 2026</time> · {round(secs)}-second video</p><a class="reel-text-link" href="#practical-guide">Read the practical guide ↓</a></div>\n'
           + player + '</section>\n<article class="reel-article" id="practical-guide">' + "".join(body) + '</article></main>' + FOOTER + '\n</body></html>\n')
    (ROOT / "articles" / f"{slug}.html").write_text(out)
    (ROOT / "photos/article-covers" / f"{slug}.svg").write_text(cover_svg(a))

    # blog archive (newest first)
    blog = (ROOT / "blog.html").read_text()
    if f'href="/articles/{slug}"' not in blog:
        item = f'    <a class="archive-item" data-topic="{a["topic"]}" href="/articles/{slug}" hreflang="en"><small>{e(TOPICS[a["topic"]])}</small><span>{e(title)}</span></a>\n'
        blog = blog.replace('<div id="archive-items">\n', '<div id="archive-items">\n' + item, 1)
        blog = re.sub(r'(class="archive-status">)(\d+)( articles)', lambda m: f"{m.group(1)}{int(m.group(2)) + 1}{m.group(3)}", blog, count=1)
        (ROOT / "blog.html").write_text(blog)
    sm = (ROOT / "sitemap.xml").read_text()
    if f"/articles/{slug}</loc>" not in sm:
        sm = sm.replace("</urlset>", f"  <url>\n    <loc>{url}</loc>\n    <lastmod>{date}</lastmod>\n  </url>\n</urlset>", 1)
        (ROOT / "sitemap.xml").write_text(sm)
    vs = (ROOT / "video-sitemap.xml").read_text()
    if f"<loc>{url}</loc>" not in vs:
        entry = (f"<url><loc>{url}</loc><video:video><video:thumbnail_loc>{SITE}{poster}</video:thumbnail_loc><video:title>{e(caption_title)}</video:title>"
                 f"<video:description>{e(lead)}</video:description><video:player_loc>{embed}</video:player_loc><video:duration>{round(secs)}</video:duration>"
                 f"<video:publication_date>{date}T12:30:00+00:00</video:publication_date></video:video></url>")
        vs = vs.replace("</urlset>", entry + "</urlset>", 1)
        (ROOT / "video-sitemap.xml").write_text(vs)
    return slug


if __name__ == "__main__":
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
    built = [build(a) for a in ARTS if a["id"] in YT and (not only or a["id"] in only)]
    print("built:", built or "nothing (no YouTube id yet)")
