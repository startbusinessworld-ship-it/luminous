"""Trailer v23: cut, crop to a 2.39:1 band, grade (thriller look) and slow down the Luminos staff footage.
usage: python3 scripts/v23_prep.py <Mac LUMINOS staged dir> <repo root>  -> public/tr/*.mp4"""
import subprocess, sys, os
SRC, REPO = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "tr")
os.makedirs(OUT, exist_ok=True)
# v4 (Dec 21): clean grade (the v3 desaturated look made the footage dull), light sharpening.
G = ("eq=contrast=1.06:brightness=-0.01:saturation=1.02:gamma=0.98,"
     "colorbalance=rs=-0.02:bs=0.03:rh=0.03:bh=-0.02,unsharp=5:5:0.5")
# name, file, ss, src_dur, y_center (or (y0,y1) pan), slow factor
CLIPS = [
    ("c01_office", "IMG_0467.MOV", 0.3, 3.0, (0.27, 0.50), 2),
    ("c02_face", "IMG_0472.MOV", 0.8, 1.8, 0.36, 2),
    ("c03_box", "IMG_0472.MOV", 2.6, 1.6, 0.68, 2),
    ("c04_hall", "@media/china/tax-office-hall.mp4", 1.0, 3.0, 0.42, 1),
    ("c06_look", "IMG_0478.MOV", 0.6, 1.9, 0.30, 2),
    ("v1_visa", "@media/china/visa-client-support.mp4", 0.0, 2.9, 0.40, 1),
    ("m1_wall", "IMG_0484.MOV", 1.5, 1.2, 0.38, 1),
    ("m3_lift", "IMG_0473.MOV", 1.0, 1.2, 0.35, 1),
    ("m4_street", "@media/china/tax-office-street.mp4", 2.0, 1.2, 0.35, 1),
    ("m5_papers", "IMG_0476.MOV", 2.0, 1.2, 0.32, 1),
    ("m6_book", "IMG_0477.MOV", 1.5, 1.2, 0.68, 1),
    ("m8_desk", "IMG_0469.MOV", 2.0, 1.2, 0.30, 1),
    ("sn_shelf", "Organisation des documents et gestion de la documentation - 2026-05-09 - SNHX8424.MP4", 3.5, 2.5, 0.5, 1),
    ("sn_cert", "Organisation des documents et gestion de la documentation - 2026-05-09 - SNHX8424.MP4", 19.0, 3.0, 0.62, 1),
    ("sn_nnc1", "Organisation des documents et gestion de la documentation - 2026-05-09 - SNHX8424.MP4", 39.0, 3.0, 0.6, 1),
    ("sn_book", "Organisation des documents et gestion de la documentation - 2026-05-09 - SNHX8424.MP4", 66.5, 3.0, 0.5, 1),
    ("sn_seals", "Organisation des documents et gestion de la documentation - 2026-05-09 - SNHX8424.MP4", 74.0, 2.5, 0.62, 1),
    ("s1_offer", "IMG_0478.MOV", 3.2, 2.2, (0.60, 0.33), 2),
    ("s2_thumb", "IMG_0478.MOV", 9.0, 1.1, 0.37, 2),
]
ONLY = sys.argv[3:]
for name, f, ss, d, yc, slow in CLIPS:
    if ONLY and name not in ONLY: continue
    path = os.path.join(REPO, f[1:]) if f.startswith("@") else os.path.join(SRC, f)
    bh = "iw/2.39"
    if isinstance(yc, tuple):
        y = f"max(0,min(ih-{bh}, ih*({yc[0]}+({yc[1]}-{yc[0]})*t/{d})-{bh}/2))"
    else:
        y = f"max(0,min(ih-{bh}, ih*{yc}-{bh}/2))"
    vf = f"crop=iw:{bh}:0:'{y}',scale=1920:804:flags=lanczos,{G},setpts={slow}*PTS,fps=30"
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(d), "-i", path, "-an", "-vf", vf,
           "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", os.path.join(OUT, name + ".mp4")]
    subprocess.run(cmd, check=True)
    print(name)

# blur the client company name that shows on some kit documents (x, y, w, h in the 1920x804 output)
BLUR = {"sn_nnc1": (520, 300, 1100, 200), "sn_book": (0, 60, 660, 560)}
for name, (x, y, w, h) in BLUR.items():
    if ONLY and name not in ONLY: continue
    f = os.path.join(OUT, name + ".mp4"); tmp = f + ".tmp.mp4"
    fc = f"[0]split[a][b];[b]crop={w}:{h}:{x}:{y},boxblur=28:3[c];[a][c]overlay={x}:{y}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-filter_complex", fc, "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", tmp], check=True)
    os.replace(tmp, f)
