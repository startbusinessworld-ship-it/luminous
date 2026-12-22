"""TR30 team scene: Lina opens a file, Ailoun shows one, the colleague talks. True 16:9 crops of the vertical originals,
client names on the binders smeared lengthways, client photos on the wall blurred.
usage: python3 scripts/v30_team.py <IMG_0473.MOV> <225_raw.mov> <20260713_152149.JPEG upright> public/tr"""
import subprocess, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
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

clip(LINA, "lina", 0.75, 2.5, "crop=2160:1215:0:820", 0.8,
     [(0, 0, 370, 104), (370, 0, 790, 58), (1090, 0, 1330, 150), (1350, 84, 1730, 156), (1130, 225, 1600, 520), (1100, 350, 1180, 510), (0, 280, 180, 640)], "avgblur=sizeX=1:sizeY=38", 0.92)
clip(GIRL, "girl", 0.6, 2.5, "crop=1080:608:0:500", 1, [(0, 0, 262, 880)], "gblur=sigma=16", 0.95, 12)

im = Image.open(AILOUN).convert("RGB").crop((0, 1775, 4592, 4358)).resize((2400, 1350), Image.LANCZOS)
k = 2400 / 1125; oy = 435 * k
def soften(boxes, tall):
    global im
    for x0, y0, x1, y1 in boxes:
        b = tuple(round(v) for v in (x0 * k, y0 * k - oy, x1 * k, y1 * k - oy)); c = im.crop(b)
        im.paste(c.resize((c.width, 2), Image.BOX).resize(c.size, Image.BICUBIC) if tall else c.filter(ImageFilter.GaussianBlur(14)), b)
soften([(768, 632, 1046, 768)], True)
soften([(500, 944, 625, 970), (436, 844, 502, 868)], False)
im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(0.88)).enhance(1.05).filter(ImageFilter.UnsharpMask(1.5, 60, 2))
im.point([int(255 * (v / 255) ** g) for g in (1.08, 1.1, 1.15) for v in range(256)]).save(f"{OUT}/t_ailoun.jpg", quality=95)
