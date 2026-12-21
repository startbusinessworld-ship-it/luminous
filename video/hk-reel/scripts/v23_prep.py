"""Trailer v23: cut, crop to a 2.39:1 band, grade (thriller look) and slow down the Luminos staff footage.
usage: python3 scripts/v23_prep.py <Mac LUMINOS staged dir> <repo root>  -> public/tr/*.mp4"""
import subprocess, sys, os
SRC, REPO = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "tr")
os.makedirs(OUT, exist_ok=True)
G = ("eq=contrast=1.16:brightness=-0.07:saturation=0.70:gamma=0.94,"
     "colorbalance=rs=-0.07:bs=0.09:rm=-0.03:bm=0.04:rh=0.05:gh=0.02:bh=-0.04")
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
