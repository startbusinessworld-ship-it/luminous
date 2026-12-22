"""TR30 real office stills, true 16:9 crops: the pile of company kits ("taking care of the paperwork") and the shelf of binders.
Boxes stay exactly as photographed; client names are lightly softened (v30_names.py).
The pile only exists in 1320 px wide, so it is enlarged with Real-ESRGAN, mixed with the plain enlargement to keep the real card grain.
usage: python3 scripts/v30_files.py <IMG_0556.heic> <IMG_0463.HEIC> <realesr-general-x4v3.onnx> public/tr"""
import subprocess, sys
import cv2, numpy as np, onnxruntime, pillow_heif
from PIL import Image, ImageEnhance, ImageFilter, ImageOps
from v30_names import soften_names
pillow_heif.register_heif_opener()
PILE, SHELF, MODEL, OUT = sys.argv[1:5]
SIZE = (2400, 1350)
photo = lambda p: np.array(ImageOps.exif_transpose(Image.open(p)).convert("RGB"))

im = photo(PILE)
soften_names(im, [(566, 1694, 702, 1738), (552, 1782, 640, 1815), (612, 1788, 696, 1829)], 2.3)
c = im[1500:2008, 64:968]
big = onnxruntime.InferenceSession(MODEL).run(None, {"x": (c / 255).astype(np.float32).transpose(2, 0, 1)[None]})[0][0]
big = cv2.resize((big.transpose(1, 2, 0).clip(0, 1) * 255).astype(np.uint8), SIZE, interpolation=cv2.INTER_AREA)
c = Image.fromarray(cv2.addWeighted(big, 0.7, cv2.resize(c, SIZE, interpolation=cv2.INTER_LANCZOS4), 0.3, 0))
c = c.filter(ImageFilter.UnsharpMask(2, 45, 2))
c = ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(0.95)).enhance(1.08)
c.point([int(255 * (v / 255) ** g) for g in (1.1, 1.12, 1.18) for v in range(256)]).save(f"{OUT}/t_files.jpg", quality=95)

im = photo(SHELF)
soften_names(im, [(1922, 1515, 2335, 1735), (2376, 1510, 3380, 1745), (3440, 1765, 3990, 1830), (2920, 2100, 3470, 2290), (740, 2090, 1395, 2305)], 3.6)
c = Image.fromarray(im).crop((460, 488, 3940, 2446)).resize(SIZE, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
c.save("/tmp/t_shelf.png")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/t_shelf.png", "-vf", "eq=contrast=1.08:saturation=0.86:gamma=0.84,colorbalance=rm=0.03:bm=-0.03:rh=0.03:bh=-0.04,vignette=angle=PI/5",
                "-q:v", "1", f"{OUT}/t_office.jpg"], check=True)
