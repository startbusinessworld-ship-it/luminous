"""Cut real footage for the v22 pinned reels into public/x22/ (1080x1920, 30 fps, silent).
Each clip = [start - PAD, start + dur + PAD]; optional speed factor (<1 = slow motion) and blur boxes.
Usage: python3 scripts/v22_prep.py <Mac LUMINOS dir> <site media dir> [names...]"""
import subprocess, sys, os
PAD = 0.4
MAC, SITE = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "x22")
GR = "Salle de réunion moderne et lumineuse - GROO9755.MP4"
CLIPS = {
    # name: (dir, file, start, dur, speed, blur boxes)
    "office_pan": (MAC, "IMG_0467.MOV", 0.4, 4.0, 1.0, []),
    "wall_present": (MAC, "IMG_0486.MOV", 5.1, 4.2, 1.0, []),
    "box_lift": (MAC, "IMG_0478.MOV", 0.4, 5.4, 1.0, []),
    "box_thumb": (MAC, "IMG_0478.MOV", 5.6, 3.6, 1.0, []),
    "wall_hi": (MAC, "IMG_0485.MOV", 0.4, 3.2, 1.0, []),
    "desk_read": (MAC, "IMG_0471.MOV", 0.4, 3.4, 1.0, [(0, 1150, 1080, 770)]),
    "sign": (MAC, GR, 0.4, 3.0, 1.0, []),
    "wall_wave": (MAC, "IMG_0481.MOV", 0.4, 2.4, 0.85, []),
    "tax_street": (SITE, "tax-office-street.mp4", 0.4, 4.6, 1.0, []),
    "tax_hall": (SITE, "tax-office-hall.mp4", 0.4, 4.6, 1.0, []),
    "visa_client": (SITE, "visa-client-support.mp4", 0.4, 2.1, 0.62, []),
}
names = sys.argv[3:] or list(CLIPS)
os.makedirs(OUT, exist_ok=True)
for n in names:
    d, f, s, dur, sp, boxes = CLIPS[n]
    a = max(0.0, s - PAD)
    src_len = (s + dur + PAD - a)
    vf = f"setpts=PTS/{sp},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=30,setsar=1"
    chain = f"[0:v]{vf}[v0]"; last = "v0"
    for i, (x, y, w, h) in enumerate(boxes):
        chain += f";[{last}]split[m{i}][c{i}];[c{i}]crop={w}:{h}:{x}:{y},gblur=sigma=28[b{i}];[m{i}][b{i}]overlay={x}:{y}[v{i+1}]"
        last = f"v{i+1}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{src_len:.3f}", "-i", os.path.join(d, f),
                    "-filter_complex", chain, "-map", f"[{last}]", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
                    "-pix_fmt", "yuv420p", "-g", "15", os.path.join(OUT, n + ".mp4")], check=True)
    print("ok", n, round(src_len / sp, 2), "s")
