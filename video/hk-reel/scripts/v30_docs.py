"""TR30 documents shot: Hong Kong kit (left) and China licence (right), client names and numbers softened.
usage: python3 scripts/v30_docs.py <kit 1200x760> <licence 1200x1600> public/tr"""
import sys
from PIL import Image, ImageDraw, ImageFilter
kit, lic, out = sys.argv[1:4]
im = Image.open(kit).convert("RGB")
m = Image.new("L", im.size, 0)
d = ImageDraw.Draw(m)
for b in ((288, 374, 398, 430), (252, 535, 306, 566), (362, 582, 396, 612), (72, 634, 128, 688), (186, 638, 216, 672),
          (962, 546, 1044, 594), (958, 412, 1002, 446), (934, 388, 968, 414), (810, 626, 858, 658), (896, 668, 944, 706)):
    d.rectangle(b, fill=255)
im.paste(im.filter(ImageFilter.GaussianBlur(7)), mask=m.filter(ImageFilter.GaussianBlur(3)))
im.crop((150, 0, 1069, 760)).save(f"{out}/t_doc_hk.jpg", quality=95)
Image.open(lic).convert("RGB").crop((0, 390, 1200, 1382)).save(f"{out}/t_doc_cn.jpg", quality=95)
