"""TR30-v (9:16) real office shots cut from the vertical originals at native sharpness, no AI; client names lightly softened (v30_names.py).
usage: python3 scripts/v33_vertical.py <IMG_0472.MOV> <IMG_0463.HEIC> <IMG_0473.MOV> <225_raw.mov> <20260713_152149.jpeg> public/tr"""
import subprocess, sys
import numpy as np, pillow_heif
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
from v30_names import soften_names
pillow_heif.register_heif_opener()
KIT, SHELF, LINA, GIRL, AILOUN, OUT = sys.argv[1:7]
photo = lambda p: np.array(ImageOps.exif_transpose(Image.open(p)).convert("RGB"))
ff = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
GRADE = "eq=contrast=1.07:saturation=0.88:gamma={g},colorbalance=rm=0.02:bm=-0.02:rh=0.02:bh=-0.03,vignette=angle=PI/7"

ff("-ss", "3.3", "-i", KIT, "-vf", "crop=832:1480:880:1770,setpts=(PTS-STARTPTS)*2,fps=24,tpad=stop_mode=clone:stop_duration=1,hqdn3d=0.6:0.5:4:3,nlmeans=s=1.4:p=5:r=11,scale=1080:1920:flags=lanczos,cas=0.5,"
   "eq=contrast=1.07:saturation=0.92:gamma=0.97,colorbalance=rm=0.015:bm=-0.015:rh=0.01:bh=-0.02,vignette=angle=PI/8,format=yuv420p", "-t", "4", "-an", "-c:v", "libx264", "-crf", "12", "-preset", "fast", f"{OUT}/tv_files.mp4")

im = photo(SHELF)
soften_names(im, [(1922, 1515, 2335, 1735), (2376, 1510, 3380, 1745), (3440, 1765, 3990, 1830), (2920, 2100, 3470, 2290)], 3.6)
Image.fromarray(im).crop((1890, 240, 3390, 2906)).resize((1440, 2560), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2)).save("/tmp/tv_shelf.png")
ff("-i", "/tmp/tv_shelf.png", "-vf", "eq=contrast=1.08:saturation=0.86:gamma=0.84,colorbalance=rm=0.03:bm=-0.03:rh=0.03:bh=-0.04,vignette=angle=PI/6", "-q:v", "1", f"{OUT}/tv_office.jpg")

W, H, DUR = 1080, 1920, 2.5
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", "0.75", "-t", "2.2", "-i", LINA, "-vf", f"crop=1215:2160:560:600,scale={W}:{H}:flags=lanczos,setpts=(PTS-STARTPTS)/0.8,fps=24", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-t", str(DUR), "-vf", f"{GRADE.format(g=0.92)},unsharp=5:5:0.45,format=yuv420p", "-c:v", "libx264", "-crf", "13", "-preset", "fast", f"{OUT}/tv_lina.mp4"], stdin=subprocess.PIPE)
for _ in range(round(DUR * 24)):
    raw = dec.stdout.read(W * H * 3)
    if len(raw) < W * H * 3: break
    im = np.frombuffer(raw, np.uint8).reshape(H, W, 3).copy()
    soften_names(im, [(0, 0, 302, 330), (602, 0, 952, 300), (887, 250, 1080, 370), (592, 520, 1080, 710)], 3.4, 5, card="green")
    soften_names(im, [(0, 700, 640, 1300), (0, 0, 290, 330), (592, 520, 760, 710)], 3.4, 5, card="green", gold=True)
    enc.stdin.write(im.tobytes())
dec.kill(); enc.stdin.close(); enc.wait()

m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rectangle((0, 0, 150, 1000), fill=255); m.filter(ImageFilter.GaussianBlur(8)).save("/tmp/tv_m.png")
ff("-ss", "0.6", "-t", "2.7", "-i", GIRL, "-loop", "1", "-i", "/tmp/tv_m.png", "-filter_complex",
   f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},setpts=PTS-STARTPTS,fps=24,format=gbrp,split[a][b];[b]gblur=sigma=12[c];[1:v]format=gbrp[m];[a][c][m]maskedmerge,{GRADE.format(g=0.95)},unsharp=5:5:0.3,format=yuv420p[v]",
   "-map", "[v]", "-t", str(DUR), "-an", "-c:v", "libx264", "-crf", "13", "-preset", "fast", f"{OUT}/tv_girl.mp4")

# portrait photo, already 9:16; softened in the same places as v30_team.py (its 2400 px frame starts at y = 1775 of 4592)
im = photo(AILOUN); k = im.shape[1] / 2400; y0 = 1775 * im.shape[1] / 4592
box = lambda b: tuple(round(v) for v in (b[0] * k, b[1] * k + y0, b[2] * k, b[3] * k + y0))
soften_names(im, [box((1602, 380, 2390, 654))], 2.4, 4, card="green")
soften_names(im, [box((1086, 1090, 1308, 1132)), box((980, 880, 1065, 904))], 3.0, 8, "dark")
im = Image.fromarray(im); im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(0.88)).enhance(1.05).filter(ImageFilter.UnsharpMask(1.5, 60, 2))
im.point([int(255 * (v / 255) ** g) for g in (1.08, 1.1, 1.15) for v in range(256)]).save(f"{OUT}/tv_ailoun.jpg", quality=95)
