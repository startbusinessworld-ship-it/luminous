"""Cut real footage and crop photos for the v26 reels into public/f26/ (1080x1920, 30 fps, silent).
Each clip = [start - PAD, start + dur + PAD] of OUTPUT time; speed < 1 = slow motion. Blur boxes hide client documents and faces.
Usage: python3 scripts/v26_prep.py <Mac LUMINOS dir> <site photos dir> [names...]"""
import subprocess, sys, os
from PIL import Image
PAD = 0.4
MAC, SITE = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "f26")
GR = "Salle de réunion moderne et lumineuse - GROO9755.MP4"
QI = "Visite de bureaux - 2026-05-17 - QIWD6098.MP4"
CLIPS = {
    # name: (file, source start, output dur, speed, blur boxes x,y,w,h)
    "shelf_a": ("IMG_0467.MOV", 0.4, 6.55, 1.0, [(0, 540, 150, 150)]),
    "shelf_b": ("IMG_0467.MOV", 2.6, 4.1, 1.0, [(0, 540, 150, 150)]),
    "docs_side": ("IMG_0469.MOV", 0.3, 3.6, 0.75, [(640, 60, 440, 420), (0, 0, 330, 260), (0, 760, 460, 380)]),
    "check": ("IMG_0471.MOV", 1.6, 1.95, 1.0, [(0, 690, 640, 580)]),
    "registered": ("IMG_0470.MOV", 4.6, 2.45, 1.0, [(200, 1040, 640, 430), (0, 120, 170, 230)]),
    "kit_open": ("IMG_0472.MOV", 0.45, 3.7, 1.0, [(360, 1120, 600, 460)]),
    "box_lift": ("IMG_0478.MOV", 0.5, 1.5, 1.0, [(0, 250, 270, 280)]),
    "visitors": (QI, 6.4, 3.7, 0.8, [(30, 800, 530, 300, 0, 1.68), (30, 800, 370, 300, 1.68, 2.37), (0, 800, 300, 300, 2.37, 3.75), (0, 680, 410, 340, 3.75, 9)]),
    "sign": (GR, 7.5, 3.25, 0.6, []),
    "file_work": ("IMG_0471.MOV", 1.2, 4.45, 1.0, [(0, 690, 640, 580)]),
}
PHOTOS = {
    # name: (file, focus x in 0..1)
    "port": ("luminos-hong-kong-port-skyline.webp", 0.42),
    "port2": ("luminos-hong-kong-port-skyline.webp", 0.72),
    "cartons": ("editorial/carton-manifest.webp", 0.55),
    "payment": ("editorial/supplier-payment.webp", 0.5),
    "currency": ("editorial/currency-settlement.webp", 0.6),
    "shipment": ("editorial/partial-shipment.webp", 0.6),
    "warehouse": ("editorial/warehouse-stock.webp", 0.5),
    "hkstreet": ("luminos-guide-hong-kong-street-flag.webp", 0.52),
}
names = sys.argv[3:] or list(CLIPS) + list(PHOTOS)
os.makedirs(os.path.join(OUT, "img"), exist_ok=True)
for n in names:
    if n in PHOTOS:
        f, fx = PHOTOS[n]
        im = Image.open(os.path.join(SITE, f)).convert("RGB")
        im.save(os.path.join(OUT, "img", n + "_wide.jpg"), quality=92)
        w = im.height * 1080 // 1920
        x = int(min(max(0, fx * im.width - w / 2), im.width - w))
        im.crop((x, 0, x + w, im.height)).resize((1080, 1920), Image.LANCZOS).save(os.path.join(OUT, "img", n + ".jpg"), quality=92)
        print("ok", n); continue
    f, s, dur, sp, boxes = CLIPS[n]
    a = max(0.0, s - PAD * sp)
    src_len = (dur + 2 * PAD) * sp
    vf = f"setpts=PTS/{sp},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=30,setsar=1"
    chain = f"[0:v]{vf}[v0]"; last = "v0"
    for i, bx in enumerate(boxes):
        x, y, w, h = bx[:4]
        en = f":enable='between(t,{bx[4]},{bx[5]})'" if len(bx) == 6 else ""  # optional time window, output seconds
        chain += f";[{last}]split[m{i}][c{i}];[c{i}]crop={w}:{h}:{x}:{y},gblur=sigma=22[b{i}];[m{i}][b{i}]overlay={x}:{y}{en}[v{i+1}]"
        last = f"v{i+1}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{src_len:.3f}", "-i", os.path.join(MAC, f),
                    "-filter_complex", chain, "-map", f"[{last}]", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                    "-pix_fmt", "yuv420p", "-g", "15", os.path.join(OUT, n + ".mp4")], check=True)
    print("ok", n, round(src_len / sp, 2), "s")
