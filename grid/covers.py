#!/usr/bin/env python3
"""Reel covers (1080x1920) + real photo posts (1080x1350) for the Luminos feed grid.
spec covers.json: list of {key, kind: m|r, eyebrow, title, frame?:"/tmp/v/x.jpg"|photo?:"name", pos?, logo?:bool, size?:px, fmt?: "reel"|"post"}
Title stays inside the 3:4 grid crop (y 240..1680 on reels)."""
import os, json, re, sys
G = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(G)
src = open(os.path.join(REPO, "highlights/build.py")).read()
CSS = re.search(r'CSS = """(.*?)"""', src, re.S).group(1).replace("REPO", REPO)
LOGO = open(os.path.join(REPO, "logo.svg")).read().replace("#0A0A0A", "#0C1425")
OUT = os.path.join(G, "html"); os.makedirs(OUT, exist_ok=True)
STD = '<div class="bg"></div><div class="grid"></div><div class="beam"></div><div class="beam b2"></div>'
EXTRA = """
html,body{width:1080px;height:@HEIGHT@px}
.rc{position:absolute;left:84px;right:84px;top:@TOP@px;bottom:@BOT@px;display:flex;flex-direction:column}
.rc .logo svg{height:96px;width:auto}.rc h1{margin-top:26px;font-size:@SIZE@px;text-wrap:balance}.rc .eyebrow{font-size:30px}
.rc .lead{font-size:36px;color:#B7C1D1;margin-top:26px;line-height:1.35}
.fr{position:absolute;left:0;right:0;top:0;height:@FRH@px;background-size:cover;background-position:center top}
.fade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,20,37,.35) 0%,rgba(12,20,37,0) 18%,rgba(12,20,37,0) @FA@%,rgba(12,20,37,.85) @FB@%,#0C1425 @FC@%,#0C1425 100%)}
.ph{position:absolute;inset:0;background-size:cover}
.shade2{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,20,37,.65) 0%,rgba(12,20,37,.08) 22%,rgba(12,20,37,.12) 44%,rgba(12,20,37,.9) 70%,#0C1425 100%)}
"""
def page(c):
    post = c.get("fmt") == "post"
    H, top, bot = (1350, 70, 80) if post else (1920, 240, 250)
    size = c.get("size", 96 if post else 104)
    if "frame" in c and "crop" in c:   # zoom into the clean band of the frame (no stickers/subtitles)
        from PIL import Image
        im = Image.open(c["frame"]).convert("RGB"); y0, y1 = c["crop"]; frh = c.get("frh", 1250)
        w = round((y1 - y0) * 1080 / frh); cx = c.get("cx", im.width // 2); x0 = max(0, min(im.width - w, cx - w // 2))
        p = os.path.join(G, "frames"); os.makedirs(p, exist_ok=True); p = os.path.join(p, c["key"] + ".jpg")
        im.crop((x0, y0, x0 + w, y1)).resize((1080, frh), Image.LANCZOS).save(p, quality=92); c = dict(c, frame=p)
    if "frame" in c and "blur" in c:   # soften a sticker band that falls inside the fade
        from PIL import Image, ImageFilter
        im = Image.open(c["frame"]).convert("RGB")
        bands = c["blur"] if isinstance(c["blur"][0], list) else [c["blur"]]
        for y0, y1 in bands:
            band = im.crop((0, y0, im.width, y1)).filter(ImageFilter.GaussianBlur(40)); im.paste(band, (0, y0))
        p = os.path.join(G, "frames"); os.makedirs(p, exist_ok=True); p = os.path.join(p, c["key"] + ".jpg"); im.save(p, quality=92); c = dict(c, frame=p)
    if "frame" in c:   # video frame: real footage on top, fade to navy under the title
        frh = c.get("frh", 1250)
        layers = f'<div class="fr" style="background-image:url(file://{c["frame"]});height:{frh}px;background-position:{c.get("pos","center top")}"></div><div class="fade"></div>'
        fa, fb, fc = c.get("fade", (40, 54, 62))
        css_f = (fa, fb, fc)
    elif "photo" in c:
        p = c["photo"]; p = p if p.startswith("/") else f"{REPO}/photos/{p}"
        layers = f'<div class="ph" style="background-image:url(file://{p});background-position:{c.get("pos","center")}"></div><div class="shade2"></div>'
        css_f = (38, 56, 66)
    else:
        layers = STD; css_f = (38, 56, 66)
    css = CSS + EXTRA.replace("@HEIGHT@", str(H)).replace("@TOP@", str(top)).replace("@BOT@", str(bot)).replace("@SIZE@", str(size)).replace("@FRH@", str(c.get("frh", 1250))) \
        .replace("@FA@", str(css_f[0])).replace("@FB@", str(css_f[1])).replace("@FC@", str(css_f[2]))
    logo = f'<div class="logo">{LOGO}</div>' if c.get("logo", True) else '<div style="height:96px"></div>'
    mid = '<div class="spacer"></div>'
    if c["kind"] == "m" and not post:  # motion: title a bit higher, like the statics
        mid = '<div style="flex:.8"></div>'
    lead = f'<p class="lead">{c["lead"]}</p>' if c.get("lead") else ""
    body = f'<div class="rc">{logo}{mid}<div class="eyebrow">{c["eyebrow"]}</div><h1>{c["title"]}</h1>{lead}{"<div class=spacer></div>" if c["kind"]=="m" and not post else ""}</div>'
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{layers}{body}</body></html>'
spec = json.load(open(os.path.join(G, sys.argv[1] if len(sys.argv) > 1 else "covers.json")))
for c in spec:
    open(os.path.join(OUT, c["key"] + ".html"), "w").write(page(c))
json.dump([[c["key"], 1350 if c.get("fmt") == "post" else 1920] for c in spec], open(os.path.join(G, "manifest.json"), "w"))
print(len(spec))
