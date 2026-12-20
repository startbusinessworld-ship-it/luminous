"""Real Luminos media for the v16 mix reels -> public/x16/ (gitignored: user footage stays off GitHub).
Videos: 1080x1920 30fps silent, cut from start-PAD, held on the last frame up to HOLD s.
Photos: 1080x1920 cover crops (+ blur boxes for client data).
Usage: python3 scripts/v16_prep.py <mac LUMINOS dir> <china media dir> <repo root>"""
import subprocess, sys, os
from PIL import Image, ImageFilter, ImageOps
PAD, HOLD = 0.4, 9.0
MAC, CN, REPO = sys.argv[1:4]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "x16")
os.makedirs(OUT, exist_ok=True)
QI = "Visite de bureaux - 2026-05-17 - QIWD6098.MP4"
GR = "Salle de réunion moderne et lumineuse - GROO9755.MP4"
VIDS = {  # name: (dir, file, start, dur, blur boxes x,y,w,h in output px)
    "box_lift": (MAC, "IMG_0478.MOV", 0.4, 5.0, []),
    "box_talk": (MAC, "IMG_0478.MOV", 3.85, 5.5, []),
    "papers": (MAC, "IMG_0476.MOV", 0.5, 4.0, [(0, 1250, 760, 670)]),
    "office_wall": (MAC, QI, 5.6, 6.0, []),
    "office_desk": (MAC, QI, 12.6, 6.0, []),
    "office_view": (MAC, QI, 22.6, 3.2, []),
    "wall_pan": (MAC, GR, 9.0, 7.0, []),
    "sign": (MAC, GR, 0.4, 5.0, []),
    "wall_close": (MAC, GR, 17.0, 6.0, []),
    "office_wide": (MAC, GR, 24.5, 6.0, []),
    "wall_present": (MAC, "IMG_0486.MOV", 5.1, 7.0, []),
    "wall_present2": (MAC, "IMG_0486.MOV", 12.5, 7.0, []),
    "wall_talk2b": (MAC, "IMG_0483.MOV", 10.45, 5.2, []),
    "wall_talk3": (MAC, "IMG_0484.MOV", 1.5, 4.2, []),
    "bank_wall": (MAC, "IMG_0480.MOV", 0.4, 7.5, []),
    "wall_thumb": (MAC, "IMG_0485.MOV", 1.5, 3.5, []),
    "office_pan": (MAC, "IMG_0467.MOV", 0.4, 6.8, []),
    "cn_tax_hall": (CN, "tax-office-hall.mp4", 0.4, 6.6, []),
    "cn_tax_street": (CN, "tax-office-street.mp4", 0.4, 7.0, []),
    "cn_visa": (CN, "visa-client-support.mp4", 0.4, 2.5, []),
}
PHOTOS = {  # name: (path, blur boxes in output px)
    "team_desks": (f"{CN}/HISW4975.jpg", []),
    "desk_staff": (f"{CN}/IMG_0436.jpg", []),
    "office_room": (f"{CN}/IMG_0439.jpg", []),
    "boss_desk": (f"{CN}/IMG_0463.jpg", []),
    "staff_kit": (f"{CN}/IMG_E0553.jpg", [(360, 1000, 560, 560)]),
    "staff_cert": (f"{CN}/IMG_E0554.jpg", [(560, 780, 420, 620), (0, 1500, 760, 420)]),
    "staff_young": (f"{CN}/IMG_E0557.jpg", []),
    "hsbc": (f"{CN}/IMG_E8196.jpg", []),
    "cn_licence": (f"{CN}/business-licence-v2.webp", []),
    "cn_seals": (f"{CN}/company-seals.webp", []),
    "cn_foreigner": (f"{CN}/foreigner-application-v2.webp", []),
    "cn_taxbureau": (f"{CN}/tax-bureau-yuexiu.webp", []),
    "cn_taxcenter": (f"{CN}/tax-service-center.webp", []),
    "kit": (f"{REPO}/photos/coffret-retouche.jpeg", []),
    "cert": (f"{REPO}/photos/certificat.jpeg", []),
    "advisor": (f"{REPO}/photos/accompagnement.jpeg", []),
    "young_desk": (f"{REPO}/photos/au-bureau-retouche.jpeg", []),
    "office_board": (f"{REPO}/photos/luminos-bureaux-retouche.jpeg", []),
    "hk_night": (f"{REPO}/photos/hong-kong.jpg", []),
    "gz_night": (f"{REPO}/photos/guangzhou.jpg", []),
    "hk_port": (f"{REPO}/photos/luminos-hong-kong-port-skyline.webp", []),
    "hk_street": (f"{REPO}/photos/luminos-guide-hong-kong-street-flag.webp", []),
    "docs_hand": (f"{REPO}/photos/luminos-guide-company-documents.webp", []),
    "reviews": (f"{REPO}/photos/luminos-client-reviews-company-documents.webp", []),
    "yiwu": (f"{REPO}/photos/yiwu-night.jpg", []),
    "airport": (f"{REPO}/photos/china-arrivals.jpg", []),
}
for n, (d, f, s, dur, boxes) in VIDS.items():
    a = max(0.0, s - PAD)
    vf = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"
    chain, last = f"[0:v]{vf}[v0]", "v0"
    for i, (x, y, w, h) in enumerate(boxes):
        chain += f";[{last}]split[m{i}][c{i}];[c{i}]crop={w}:{h}:{x}:{y},gblur=sigma=28[b{i}];[m{i}][b{i}]overlay={x}:{y}[v{i+1}]"
        last = f"v{i+1}"
    chain += f";[{last}]tpad=stop_mode=clone:stop_duration={HOLD}[vo]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-i", os.path.join(d, f), "-t", str(dur + 2 * PAD) if False else str(HOLD),
                    "-filter_complex", chain, "-map", "[vo]", "-an", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                    "-t", str(HOLD), os.path.join(OUT, n + ".mp4")], check=True)
    print("clip", n)
for n, (p, boxes) in PHOTOS.items():
    im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
    im = ImageOps.fit(im, (1080, 1920), centering=(0.5, 0.45)) if im.width < im.height * 0.75 else ImageOps.fit(im, (1080, int(1080 * im.height / im.width)))
    for (x, y, w, h) in boxes:
        reg = im.crop((x, y, x + w, y + h)).filter(ImageFilter.GaussianBlur(26)); im.paste(reg, (x, y))
    im.save(os.path.join(OUT, n + ".jpg"), quality=88)
    print("photo", n, im.size)
