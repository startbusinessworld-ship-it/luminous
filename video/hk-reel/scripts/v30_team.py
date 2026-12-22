"""TR30 team scene: Lina opens a file, Ailoun shows one, the colleague talks. True 16:9 crops of the vertical originals,
client names on the binders lightly softened (v30_names.py), client photos on the wall blurred.
usage: python3 scripts/v30_team.py <IMG_0473.MOV> <225_raw.mov> <20260713_152149.JPEG upright> public/tr"""
import subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from v30_names import soften_names
LINA, GIRL, AILOUN, OUT = sys.argv[1:5]
GRADE = "eq=contrast=1.07:saturation=0.88:gamma={g},colorbalance=rm=0.02:bm=-0.02:rh=0.02:bh=-0.03,vignette=angle=PI/6"

def mask(path, boxes, soft):
    m = Image.new("L", (1920, 1080), 0)
    for b in boxes: ImageDraw.Draw(m).rectangle(b, fill=255)
    m.filter(ImageFilter.GaussianBlur(soft)).save(path)

def clip(src, name, start, dur, crop, speed, boxes, blur, gamma, soft=5):
    mask(f"/tmp/m_{name}.png", boxes, soft)
    # crop, retime from the high frame rate, then swap in the blurred picture where the mask is white
    f = (f"[0:v]{crop},scale=1920:1080:flags=lanczos,setpts=(PTS-STARTPTS)/{speed},fps=24,format=gbrp,split[a][b];[b]{blur}[c];"
         f"[1:v]format=gbrp[m];[a][c][m]maskedmerge,{GRADE.format(g=gamma)},unsharp=5:5:0.45,format=yuv420p[v]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(dur * speed + 0.2), "-i", src, "-loop", "1", "-i", f"/tmp/m_{name}.png",
                    "-filter_complex", f, "-map", "[v]", "-t", str(dur), "-an", "-c:v", "libx264", "-crf", "13", "-preset", "fast", f"{OUT}/t_{name}.mp4"], check=True)

def lina(start=0.75, dur=2.5, speed=0.8):
    """The camera drifts and Lina moves the kit, so the lettering is found again on every frame; the real binders stay sharp."""
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", str(start), "-t", str(dur * speed + 0.2), "-i", LINA, "-vf",
                            f"crop=2160:1215:0:820,scale=1920:1080:flags=lanczos,setpts=(PTS-STARTPTS)/{speed},fps=24", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080", "-r", "24", "-i", "-", "-t", str(dur), "-vf",
                            f"{GRADE.format(g=0.92)},unsharp=5:5:0.45,format=yuv420p", "-c:v", "libx264", "-crf", "13", "-preset", "fast", f"{OUT}/t_lina.mp4"], stdin=subprocess.PIPE)
    for _ in range(round(dur * 24)):
        raw = dec.stdout.read(1920 * 1080 * 3)
        if len(raw) < 1920 * 1080 * 3: break
        im = np.frombuffer(raw, np.uint8).reshape(1080, 1920, 3).copy()
        soften_names(im, [(150, 0, 800, 125), (1100, 0, 1450, 95), (1385, 88, 1760, 160), (1090, 335, 1620, 505), (0, 400, 230, 650)], 3.4, 5, card="green")
        soften_names(im, [(330, 560, 1000, 1080), (620, 0, 770, 110), (1090, 335, 1240, 505)], 3.4, 5, card="green", gold=True)
        enc.stdin.write(im.tobytes())
    dec.kill(); enc.stdin.close(); enc.wait()

lina()
clip(GIRL, "girl", 0.6, 2.5, "crop=1080:608:0:500", 1, [(0, 0, 262, 880)], "gblur=sigma=16", 0.95, 12)

im = np.array(Image.open(AILOUN).convert("RGB").crop((0, 1775, 4592, 4358)).resize((2400, 1350), Image.LANCZOS))
soften_names(im, [(1602, 462, 2244, 654)], 3.6, 4, card="green")
soften_names(im, [(1086, 1094, 1308, 1130), (986, 883, 1061, 902)], 4.4, 8, "dark")  # company name and number on the certificate
im = Image.fromarray(im)
im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(0.88)).enhance(1.05).filter(ImageFilter.UnsharpMask(1.5, 60, 2))
im.point([int(255 * (v / 255) ** g) for g in (1.08, 1.1, 1.15) for v in range(256)]).save(f"{OUT}/t_ailoun.jpg", quality=95)
