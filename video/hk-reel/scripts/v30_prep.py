"""TR30 teaser pictures: one warm, slightly deep grade on every still so AI and office photos belong together.
usage: python3 scripts/v30_prep.py <dir with the 2720 px sources> public/tr"""
import subprocess, sys
S, O = sys.argv[1:3]
WARM = "eq=contrast=1.05:saturation=0.96:gamma=0.97,colorbalance=rs=-0.01:bs=0.02:rh=0.02:bh=-0.02"
OFFICE = "eq=contrast=1.08:saturation=0.86:gamma=0.78,colorbalance=rm=0.03:bm=-0.03:rh=0.03:bh=-0.04,vignette=angle=PI/5"
for out, src, g in (("t_seal", f"{S}/seal.png", WARM), ("t_box", f"{S}/box.png", WARM + ",eq=gamma=1.12"), ("t_hk", f"{S}/hk1.png", WARM),
                    ("t_gz", f"{S}/gz1.png", WARM), ("t_shake", f"{S}/shake.png", WARM), ("t_office", f"{O}/o_sign.jpg", "crop=1752:986:330:0,scale=2200:-2:flags=lanczos," + OFFICE), ("t_team", f"{O}/w_team.jpg", "crop=1920:1080:280:40," + OFFICE)):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", g, "-q:v", "2", f"{O}/{out}.jpg"], check=True)
# AI camera moves (Kling 3 pro): native 24 fps like the film, a touch of sharpening
from concurrent.futures import ThreadPoolExecutor
def clip(n):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{S}/{n}.mp4", "-vf", "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,unsharp=5:5:0.4", "-an", "-c:v", "libx264", "-crf", "13", "-preset", "fast", "-pix_fmt", "yuv420p", f"{O}/t_{n}.mp4"], check=True)
with ThreadPoolExecutor(3) as ex: list(ex.map(clip, ("man", "hk", "gz")))
