"""TR30 "taking care of the paperwork": the real pile of Luminos company kits on the desk, true 16:9 crop, client names removed from the spines.
usage: python3 scripts/v30_files.py <IMG_0556.heic> <out.jpg>"""
import sys
import cv2, numpy as np, pillow_heif
from PIL import Image, ImageEnhance, ImageFilter, ImageOps
pillow_heif.register_heif_opener()
im = np.array(ImageOps.exif_transpose(Image.open(sys.argv[1])).convert("RGB"))
NAMES = [(566, 1694, 702, 1738), (552, 1784, 620, 1815), (620, 1788, 696, 1830)]  # gold lettering, on flat green card
for x0, y0, x1, y1 in NAMES:
    c = im[y0:y1, x0:x1]
    base = cv2.medianBlur(c, 41)
    m = (np.abs(c.astype(int) - base).max(2) > 7).astype(np.uint8)
    c[:] = cv2.inpaint(c, cv2.dilate(m, np.ones((5, 5))), 4, cv2.INPAINT_TELEA)
W = 904; x, y = 64, 1500
c = Image.fromarray(im[y:y + W * 9 // 16, x:x + W]).resize((2400, 1350), Image.LANCZOS)
c = c.filter(ImageFilter.UnsharpMask(3, 70, 2))
c = ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(0.95)).enhance(1.08)
c.point([int(255 * (v / 255) ** g) for g in (1.22, 1.26, 1.34) for v in range(256)]).save(sys.argv[2], quality=95)
