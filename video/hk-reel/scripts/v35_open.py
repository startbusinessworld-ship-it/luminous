"""TR34 "taking care of the paperwork": the kit being opened in slow motion, the certificate appears (IMG_0472.MOV, 4K 60 fps portrait).
True pixels (2160 wide), no AI. Every source frame is kept: 60 fps played at 24 = 2.5x slower. The crop tilts down as the lid falls.
usage: python3 scripts/v35_open.py <IMG_0472.MOV> public/tr"""
import subprocess, sys
KIT, OUT = sys.argv[1:3]
FROM, N, PARTS = 1.0, 126, 3
def part(i):
    n0, n = i * N // PARTS, (i + 1) * N // PARTS - i * N // PARTS
    y = f"1880+230*(1-cos(PI*min(1\\,max(0\\,(n+{n0}-30)/60))))/2"
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-ss", str(FROM + n0 / 60), "-i", KIT, "-vf",
        f"crop=2160:1214:0:'{y}',setpts=N/24/TB,hqdn3d=0.6:0.5:4:3,nlmeans=s=1.4:p=5:r=9,cas=0.5,"
        "eq=contrast=1.07:saturation=0.92:gamma=0.97,colorbalance=rm=0.015:bm=-0.015:rh=0.01:bh=-0.02,vignette=angle=PI/7,format=yuv420p",
        "-r", "24", "-frames:v", str(n), "-an", "-c:v", "libx264", "-crf", "10", "-preset", "fast", f"/tmp/t_open{i}.mp4"])
assert not any([p.wait() for p in [part(i) for i in range(PARTS)]])
open("/tmp/t_open.txt", "w").write("".join(f"file t_open{i}.mp4\n" for i in range(PARTS)))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-i", "/tmp/t_open.txt", "-c", "copy", f"{OUT}/t_open.mp4"], check=True)
# 9:16 version for the reels (tv_open.mp4), framed under the shelf so that no client name shows
subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "2", "-ss", str(FROM), "-i", KIT, "-vf",
    "crop=892:1586:900:1644,scale=1080:1920:flags=lanczos,setpts=N/24/TB,hqdn3d=0.6:0.5:4:3,nlmeans=s=1.4:p=5:r=7,cas=0.5,"
    "eq=contrast=1.07:saturation=0.92:gamma=0.97,colorbalance=rm=0.015:bm=-0.015:rh=0.01:bh=-0.02,vignette=angle=PI/8,format=yuv420p",
    "-r", "24", "-frames:v", "112", "-an", "-c:v", "libx264", "-crf", "12", "-preset", "fast", f"{OUT}/tv_open.mp4"], check=True)
