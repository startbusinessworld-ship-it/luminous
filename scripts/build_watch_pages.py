#!/usr/bin/env python3
"""Build one watch page per Luminos video, the /videos index and video-sitemap.xml.

Google only indexes a video when it is the main content of its page ("watch page").
Data: scripts/watch-videos.json (title, description, transcript, file, poster, related guides).
Run from the repository root:  python3 scripts/build_watch_pages.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.luminoscorp.com"
V = json.loads((ROOT / "scripts/watch-videos.json").read_text())

T = {
    "en": dict(home="/", hk="/hong-kong", cn="/china", blog="/blog", videos="Videos", hkn="Hong Kong", cnn="China",
               guides="Guides", skip="Skip to the video", transcript="Transcript", related="Read the full guide",
               cta_t="Set up your company in Hong Kong", cta_p="Luminos prepares your documents, files with the Companies Registry and stays your local contact every year.",
               cta="Set up my company", more="More videos", all="All Luminos videos", min="min", s="s",
               idx_title="Luminos videos: Hong Kong and China company guides",
               idx_desc="Short videos and full guides from Luminos on setting up and running a company in Hong Kong or mainland China, business accounts, tax and payments.",
               idx_lead="Short answers and full guides on Hong Kong and mainland China companies, business accounts, tax and payments.",
               footer="Company formation · Banking assistance · Annual support", lang_name="English"),
    "fr": dict(home="/fr", hk="/fr/hong-kong", cn="/fr/china", blog="/fr/blog", videos="Vidéos", hkn="Hong Kong", cnn="Chine",
               guides="Guides", skip="Aller à la vidéo", transcript="Transcription", related="Lire le guide complet",
               cta_t="Créez votre société à Hong Kong", cta_p="Luminos prépare vos documents, dépose le dossier au Companies Registry et reste votre contact sur place chaque année.",
               cta="Créer ma société", more="Autres vidéos", all="Toutes les vidéos Luminos", min="min", s="s",
               footer="Création de société · Aide bancaire · Suivi annuel", lang_name="Français"),
    "es": dict(home="/es", hk="/es/hong-kong", cn="/es/china", blog="/blog", videos="Vídeos", hkn="Hong Kong", cnn="China",
               guides="Guías", skip="Ir al vídeo", transcript="Transcripción", related="Leer la guía completa",
               cta_t="Crea tu empresa en Hong Kong", cta_p="Luminos prepara tus documentos, presenta el expediente en el Companies Registry y sigue siendo tu contacto local cada año.",
               cta="Crear mi empresa", more="Más vídeos", all="Todos los vídeos de Luminos", min="min", s="s",
               footer="Creación de empresas · Ayuda bancaria · Seguimiento anual", lang_name="Español"),
    "zh": dict(home="/zh", hk="/zh/hong-kong", cn="/zh/china", blog="/blog", videos="视频", hkn="香港公司", cnn="中国内地",
               guides="指南", skip="跳到视频", transcript="文字稿", related="阅读完整指南",
               cta_t="在香港成立您的公司", cta_p="Luminos 为您准备文件、向公司注册处递交申请，并每年作为您在当地的联系人。",
               cta="成立我的公司", more="更多视频", all="全部 Luminos 视频", min="分钟", s="秒",
               footer="公司注册 · 银行开户协助 · 年度服务", lang_name="中文"),
}
LOGO = ('<svg viewBox="0 0 60 50" aria-hidden="true"><ellipse cx="30" cy="28" rx="27" ry="9" transform="rotate(-25 30 28)" '
        'fill="none" stroke="currentColor" stroke-width="2"/><path d="M31 24V4a20 20 0 0 1 20 20ZM27 28v20A20 20 0 0 1 7 28Z" '
        'fill="currentColor"/></svg><span>Luminos<small>徕米诺</small></span>')
e = lambda s: html.escape(s, quote=True)


def path(v):
    return ("" if v["lang"] == "en" else "/" + v["lang"]) + "/videos/" + v["slug"]


def iso_dur(sec):
    sec = round(sec)
    return f"PT{sec // 60}M{sec % 60}S" if sec >= 60 else f"PT{sec}S"


def human_dur(sec, t):
    sec = round(sec)
    return f"{sec // 60} {t['min']} {sec % 60:02d}" if sec >= 60 else f"{sec} {t['s']}"


def vertical(v):
    return v.get("kind") != "long"


def header(t, lang):
    return (f'<header class="unified-header"><a class="brand" href="{t["home"]}" aria-label="Luminos">{LOGO}</a>'
            f'<nav aria-label="Main navigation"><a href="{t["hk"]}" hreflang="{lang}">{t["hkn"]}</a>'
            f'<a href="{t["cn"]}" hreflang="{lang}">{t["cnn"]}</a><a href="{t["blog"]}">{t["guides"]}</a>'
            f'<a href="/videos">{t["videos"]}</a></nav></header>')


def footer(t):
    return (f'<footer class="unified-footer"><a class="brand" href="{t["home"]}" aria-label="Luminos">{LOGO}</a>'
            f'<p>{t["footer"]}</p><div><a href="{t["blog"]}">{t["guides"]}</a><a href="/videos">{t["videos"]}</a>'
            f'<a href="{t["home"]}#contact">Contact</a></div><small>© 2026 Luminos</small></footer>'
            '<script defer src="/visit.js"></script>')


# Word added to the <title> of each watch page, so that it never repeats the title of the article on the same subject.
VIDEO_WORD = {"en": "video", "fr": "vidéo", "es": "vídeo", "zh": "视频"}


def head(lang, title, desc, url, image, extra="", tag=""):
    return (f'<!doctype html>\n<html lang="{lang}"><head><script async src="/google-ads.js"></script><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}{tag} | Luminos</title>'
            f'<meta name="description" content="{e(desc)}"><link rel="canonical" href="{url}"><link rel="icon" href="/favicon.svg">'
            f'<meta property="og:type" content="video.other"><meta property="og:site_name" content="Luminos">'
            f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">'
            f'<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}{image}">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}">'
            f'<meta name="twitter:image" content="{SITE}{image}">'
            f'<link rel="stylesheet" href="/site-design.css?v=1"><link rel="stylesheet" href="/watch.css?v=1">{extra}</head>')


def card(v):
    t = T[v["lang"]]
    return (f'<a class="watch-card{" is-wide" if not vertical(v) else ""}" href="{path(v)}" hreflang="{v["lang"]}">'
            f'<img src="{v["poster"]}" alt="" loading="lazy" decoding="async" width="{360 if vertical(v) else 640}" '
            f'height="{640 if vertical(v) else 360}"><span class="watch-card__dur">{human_dur(v["duration"], t)}</span>'
            f'<b>{e(v["title"])}</b></a>')


def page(v, others):
    t, lang, url = T[v["lang"]], v["lang"], SITE + path(v)
    vo = {"@type": "VideoObject", "@id": url + "#video", "name": v["title"], "description": v["description"],
          "thumbnailUrl": [SITE + v["poster"]], "contentUrl": SITE + v["src"], "uploadDate": v["upload"],
          "duration": iso_dur(v["duration"]), "inLanguage": lang, "isFamilyFriendly": True,
          "publisher": {"@type": "Organization", "name": "Luminos", "url": SITE + "/",
                        "logo": {"@type": "ImageObject", "url": SITE + "/favicon-96.png"}}}
    if v["transcript"]:
        vo["transcript"] = v["transcript"]
    ld = {"@context": "https://schema.org", "@graph": [
        vo,
        {"@type": "WebPage", "@id": url, "url": url, "name": v["title"], "inLanguage": lang,
         "primaryImageOfPage": SITE + v["poster"], "mainEntity": {"@id": url + "#video"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Luminos", "item": SITE + (t["home"] if t["home"] != "/" else "/")},
            {"@type": "ListItem", "position": 2, "name": t["videos"], "item": SITE + "/videos"},
            {"@type": "ListItem", "position": 3, "name": v["title"], "item": url}]}]}
    extra = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
    w, h = (720, 1280) if vertical(v) else (1280, 720)
    rel = "".join(f'<li><a href="{r["href"]}" hreflang="{r["lang"]}">{e(r["title"])}</a></li>' for r in v["related"])
    tr = (f'<section class="watch-transcript"><h2>{t["transcript"]}</h2><p>{e(v["transcript"])}</p></section>'
          if v["transcript"] else "")
    more = "".join(card(o) for o in others)
    return (head(lang, v["title"], v["description"], url, v["poster"], extra, f" ({VIDEO_WORD[lang]})")
            + f'<body class="watch-page">{header(t, lang)}<main class="watch">'
            f'<nav class="watch-crumbs" aria-label="Breadcrumb"><a href="{t["home"]}">Luminos</a> › <a href="/videos">{t["videos"]}</a></nav>'
            f'<h1>{e(v["title"])}</h1>'
            f'<div class="watch-top{" is-vertical" if vertical(v) else ""}"><div class="watch-player{" is-vertical" if vertical(v) else ""}" id="video"><video controls playsinline preload="metadata" '
            f'poster="{v["poster"]}" width="{w}" height="{h}"><source src="{v["src"]}" type="video/mp4"></video></div>'
            f'<div class="watch-side"><p class="watch-meta">Luminos · {human_dur(v["duration"], t)} · {v["upload"][:10]}</p>'
            f'<p class="watch-desc">{e(v["description"])}</p>{tr}</div></div>'
            f'<section class="watch-related"><h2>{t["related"]}</h2><ul>{rel}</ul></section>'
            f'<aside class="watch-cta"><strong>{t["cta_t"]}</strong><p>{t["cta_p"]}</p>'
            f'<a href="{t["hk"]}" hreflang="{lang}">{t["cta"]}</a></aside>'
            f'<section class="watch-more"><h2>{t["more"]}</h2><div class="watch-grid">{more}</div>'
            f'<a class="watch-all" href="/videos">{t["all"]}</a></section></main>{footer(t)}</body></html>\n')


def index():
    t = T["en"]
    groups = [("Full video guides", [v for v in V if not vertical(v)]),
              ("Short answers", [v for v in V if vertical(v)])]
    items = [{"@type": "ListItem", "position": i + 1, "url": SITE + path(v)} for i, v in enumerate(V)]
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": t["idx_title"], "url": SITE + "/videos",
          "mainEntity": {"@type": "ItemList", "itemListElement": items}}
    body = "".join(f'<section class="watch-more"><h2>{g}</h2><div class="watch-grid">{"".join(card(v) for v in vs)}</div></section>'
                   for g, vs in groups)
    return (head("en", t["idx_title"], t["idx_desc"], SITE + "/videos", V[0]["poster"],
                 f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>')
            + f'<body class="watch-page">{header(t, "en")}<main class="watch watch-index"><h1>Luminos videos</h1>'
            f'<p class="watch-desc">{t["idx_lead"]}</p>{body}</main>{footer(t)}</body></html>\n')


def sitemap():
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">']
    for v in V:
        x = lambda s: html.escape(s, quote=False)
        out.append(f'<url><loc>{SITE}{path(v)}</loc><video:video><video:thumbnail_loc>{SITE}{v["poster"]}</video:thumbnail_loc>'
                   f'<video:title>{x(v["title"])}</video:title><video:description>{x(v["description"])}</video:description>'
                   f'<video:content_loc>{SITE}{v["src"]}</video:content_loc><video:duration>{round(v["duration"])}</video:duration>'
                   f'<video:publication_date>{v["upload"]}</video:publication_date><video:family_friendly>yes</video:family_friendly>'
                   f'</video:video></url>')
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def main():
    for i, v in enumerate(V):
        same = [o for o in V if o is not v and o["lang"] == v["lang"]] or [o for o in V if o is not v]
        others = (same[i % len(same):] + same[:i % len(same)])[:4]
        f = ROOT / (path(v).lstrip("/") + ".html")
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(page(v, others))
    (ROOT / "videos.html").write_text(index())
    (ROOT / "video-sitemap.xml").write_text(sitemap())
    print(f"{len(V)} watch pages, /videos index, video-sitemap.xml")


if __name__ == "__main__":
    main()
    import runpy
    for s in ("fill_image_alts.py", "build_image_sitemap.py"):
        runpy.run_path(str(Path(__file__).resolve().parent / s), run_name="__main__")
