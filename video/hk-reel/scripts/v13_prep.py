"""Cut real Luminos footage into 1080x1920 30fps silent clips (public/x/) for the v13 mix reels.
Each clip = [start - PAD, start + dur + PAD]. Optional blur boxes (x,y,w,h in output px) hide client data.
Usage: python3 scripts/v13_prep.py <source dir> <clip names...|all>"""
import subprocess, sys, os
PAD = 0.4
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "x")
QI = "Visite de bureaux - 2026-05-17 - QIWD6098.MP4"
GR = "Salle de réunion moderne et lumineuse - GROO9755.MP4"
SN = "Organisation des documents et gestion de la documentation - 2026-05-09 - SNHX8424.MP4"
RE = "Ambiance de bureau virtuel et de travail à distance - 2026-04-27 - REDT8578.MOV"
CLIPS = {
    # name: (file, start, dur, [blur boxes])
    "box_lift": ("IMG_0478.MOV", 0.4, 4.2, []),
    "box_thumb": ("IMG_0478.MOV", 5.6, 4.0, []),
    "statutory": ("IMG_0477.MOV", 1.1, 2.6, [(760, 1180, 320, 420)]),
    "papers": ("IMG_0476.MOV", 0.5, 2.6, [(0, 1250, 760, 670)]),
    "green_book": (SN, 59.5, 3.2, [(0, 0, 1080, 1920)]),
    "office_wall": (QI, 5.6, 4.6, []),
    "office_desk": (QI, 12.6, 3.6, []),
    "office_view": (QI, 22.6, 3.2, []),
    "wall_pan": (GR, 9.0, 5.0, []),
    "sign": (GR, 0.4, 3.2, []),
    "wall_close": (GR, 17.0, 4.5, []),
    "office_wide": (GR, 24.5, 3.5, []),
    "desk_read": ("IMG_0471.MOV", 0.4, 4.2, [(0, 1150, 1080, 770)]),
    "wall_talk": ("IMG_0482.MOV", 0.85, 3.75, []),
    "wall_present": ("IMG_0486.MOV", 5.1, 5.25, []),
    "wall_talk2b": ("IMG_0483.MOV", 10.45, 4.75, []),
    "wall_talk3": ("IMG_0484.MOV", 1.5, 3.75, []),
    "bank_wall2": ("IMG_0480.MOV", 4.25, 4.1, []),
    "box_talk": ("IMG_0478.MOV", 3.85, 3.0, []),
    "wall_talk2": ("IMG_0483.MOV", 0.4, 5.2, []),
    "wall_wave": ("IMG_0481.MOV", 0.4, 2.4, []),
    "bank_wall": ("IMG_0480.MOV", 0.4, 4.4, []),
    "wall_thumb": ("IMG_0485.MOV", 1.5, 3.5, []),
    "wall_hi": ("IMG_0485.MOV", 0.4, 2.6, []),
    "office_pan": ("IMG_0467.MOV", 0.4, 4.0, []),
    "desk_laugh": ("IMG_0469.MOV", 1.2, 2.2, [(0, 700, 560, 500)]),
}
names = list(CLIPS) if sys.argv[2:] == ["all"] else sys.argv[2:]
os.makedirs(OUT, exist_ok=True)
for n in names:
    f, s, d, boxes = CLIPS[n]
    a = max(0.0, s - PAD)
    vf = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"
    chain = f"[0:v]{vf}[v0]"
    last = "v0"
    for i, (x, y, w, h) in enumerate(boxes):
        chain += f";[{last}]split[m{i}][c{i}];[c{i}]crop={w}:{h}:{x}:{y},gblur=sigma={28 if w*h < 1500000 else 7}[b{i}];[m{i}][b{i}]overlay={x}:{y}[v{i+1}]"
        last = f"v{i+1}"
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{s + d + PAD - a:.3f}", "-i", os.path.join(SRC, f),
           "-filter_complex", chain, "-map", f"[{last}]", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
           "-g", "15", os.path.join(OUT, n + ".mp4")]
    subprocess.run(cmd, check=True)
    print("ok", n)
