#!/usr/bin/env python3
"""Cut the real-footage stories: python3 make_videos.py <uploads_dir> <out_dir> [name-prefix...]"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
U, O = sys.argv[1], sys.argv[2]; only = sys.argv[3:]; os.makedirs(O, exist_ok=True)
m = json.load(open(os.path.join(ROOT, "manifest.json")))
for name, v in m["videos"].items():
    if only and not any(name.startswith(p) for p in only): continue
    (a, b), = v["cuts"]
    if v["fit"]:
        vf = ("[0:v]split[s1][s2];[s1]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:2,eq=brightness=-0.12[bg];"
              "[s2]scale=-2:1150,crop=1080:1150[fg];[bg][fg]overlay=0:(H-h)/2[v0]")
    else:
        vf = "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[v0]"
    vf += ";[v0][1:v]overlay=0:0,fps=30,format=yuv420p[v]"
    af = f"[0:a]highpass=f=80,volume={v['vol']},loudnorm=I=-16:TP=-1.5,aresample=48000[a]"
    out = os.path.join(O, name + ".mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", os.path.join(U, v["src"]),
           "-i", os.path.join(ROOT, "png", name + ".png"), "-filter_complex", vf + ";" + af, "-map", "[v]", "-map", "[a]",
           "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high", "-color_primaries", "bt709",
           "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "160k",
           "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True); print(name, flush=True)
