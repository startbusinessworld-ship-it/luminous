"""TR30 real office shots, true 16:9: the open company kit ("taking care of the paperwork", user's choice) and the shelf of binders.
Nothing is redrawn or AI-enlarged; client names on the binders are lightly softened (v30_names.py).
usage: python3 scripts/v30_files.py <IMG_0472.MOV> <IMG_0463.HEIC> public/tr"""
import subprocess, sys
import numpy as np, pillow_heif
from PIL import Image, ImageFilter, ImageOps
from v30_names import soften_names
pillow_heif.register_heif_opener()
KIT, SHELF, OUT = sys.argv[1:4]
SIZE = (2400, 1350)
photo = lambda p: np.array(ImageOps.exif_transpose(Image.open(p)).convert("RGB"))

# Cut from the 4K original and kept at its native pixels (2160 wide): noise removed, a little light and sharpness, no AI.
# Slowed 2x from 60 fps. The certificate is Luminos' own: nothing to hide.
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "3.3", "-i", KIT, "-vf",
                "crop=2160:1214:0:2150,setpts=(PTS-STARTPTS)*2,fps=24,tpad=stop_mode=clone:stop_duration=1,hqdn3d=0.6:0.5:4:3,nlmeans=s=1.4:p=5:r=11,cas=0.5,"
                "eq=contrast=1.07:saturation=0.92:gamma=0.97,colorbalance=rm=0.015:bm=-0.015:rh=0.01:bh=-0.02,vignette=angle=PI/7,format=yuv420p",
                "-t", "4", "-an", "-c:v", "libx264", "-crf", "10", "-preset", "fast", f"{OUT}/t_files.mp4"], check=True)

im = photo(SHELF)
soften_names(im, [(1922, 1515, 2335, 1735), (2376, 1510, 3380, 1745), (3440, 1765, 3990, 1830), (2920, 2100, 3470, 2290), (740, 2090, 1395, 2305)], 3.6)
c = Image.fromarray(im).crop((460, 488, 3940, 2446)).resize(SIZE, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
c.save("/tmp/t_shelf.png")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/t_shelf.png", "-vf", "eq=contrast=1.08:saturation=0.86:gamma=0.84,colorbalance=rm=0.03:bm=-0.03:rh=0.03:bh=-0.04,vignette=angle=PI/5",
                "-q:v", "1", f"{OUT}/t_office.jpg"], check=True)
