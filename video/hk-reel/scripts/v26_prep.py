"""Trailer v6: every staff/office shot re-cut as a true full-frame 16:9 (1920x1080) crop.
usage: python3 scripts/v26_prep.py <Mac LUMINOS staged dir> <uploads dir>  -> public/tr/w_*.mp4 / w_*.jpg"""
import glob, os, subprocess, sys
SRC, UP = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "tr")
G = "eq=contrast=1.06:brightness=-0.01:saturation=1.03:gamma=0.98,unsharp=5:5:0.5"
DOC = "*SNHX8424.MP4"
# name, file pattern, start, source duration, vertical position 0..1, slow factor, mirror (selfie clips), blur boxes in the output (client names)
CLIPS = [
    ("w_lina_cert", "IMG_0475.MOV", 3.2, 2.4, 0.33, 2, False, None),
    ("w_lina_hand", "HRYD7514.MOV", 2.2, 1.6, 0.35, 1, False, None),
    ("w_lina_ok", "HRYD7514.MOV", 7.3, 1.3, 0.33, 1, False, None),
    ("w_lina_thumb", "IMG_0478.MOV", 9.0, 1.4, 0.33, 2, False, None),
    ("w_sup_kit", "@192d4448*", 0.7, 2.6, 0.18, 1, True, None),
    ("w_sup_talk", "@192d4448*", 3.0, 2.4, 0.18, 1, True, None),
    ("w_office", "IMG_0467.MOV", 0.3, 2.0, 0.30, 2, False, None),
    ("w_shelf", DOC, 4.5, 0.8, 0.5, 1, False, [(500, 560, 1200, 520)]),
    ("w_cert", DOC, 19.0, 1.05, 0.62, 2, False, None),
    ("w_nnc1", DOC, 39.0, 3.0, 0.6, 1, False, [(520, 438, 1100, 200), (470, 625, 760, 125)]),
    ("w_book", DOC, 66.5, 3.0, 0.5, 1, False, [(0, 198, 660, 560)]),
    ("w_seals", DOC, 74.0, 2.5, 0.62, 1, False, None),
]
ONLY = sys.argv[3:]
for name, pat, ss, d, y, slow, flip, boxes in CLIPS:
    if ONLY and name not in ONLY: continue
    path = glob.glob(os.path.join(UP, pat[1:]) if pat[0] == "@" else os.path.join(SRC, pat))[0]
    vf = f"{'hflip,' if flip else ''}crop=iw:iw*9/16:0:(ih-iw*9/16)*{y},scale=1920:1080:flags=lanczos,{G},setpts={slow}*PTS,fps=30"
    fc = f"[0:v]{vf}[s0]"
    for i, (x, by, w, h) in enumerate(boxes or []):
        r = "8:2" if name == "w_shelf" else "28:3"
        fc += f";[s{i}]split[a{i}][b{i}];[b{i}]crop={w}:{h}:{x}:{by},boxblur={r}[c{i}];[a{i}][c{i}]overlay={x}:{by}[s{i + 1}]"
    fc += f";[s{len(boxes or [])}]null[v]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", str(d), "-i", path, "-an", "-filter_complex", fc, "-map", "[v]",
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", os.path.join(OUT, name + ".mp4")], check=True)
    print(name)
# stills: 16:9 crop of the vertical photos (client names on the binder spines softened)
STILLS = [
    ("w_ailoun", "o_ailoun.jpg", 0.45, False, [(165, 130, 320, 400)]),
    ("w_ailoun_kit", "o_ailoun_kit2.jpg", 0.36, False, [(835, 618, 610, 352), (235, 970, 450, 266)]),
    ("w_duo", "o_duo.jpg", 0.4, True, [(40, 740, 285, 440)]),
    ("w_team", "o_team.jpg", 0.3, False, []),
]
for name, src, y, flip, boxes in STILLS:
    if ONLY and name not in ONLY: continue
    fc = f"[0:v]crop='min(iw,ih*16/9)':'min(ih,iw*9/16)':(iw-ow)/2:(ih-oh)*{y},scale=2200:1238:flags=lanczos,unsharp=5:5:0.6[s0]"
    for i, (x, by, w, h) in enumerate(boxes):
        fc += f";[s{i}]split[a{i}][b{i}];[b{i}]crop={w}:{h}:{x}:{by},boxblur=9:2[c{i}];[a{i}][c{i}]overlay={x}:{by}[s{i + 1}]"
    fc += f";[s{len(boxes)}]{'hflip' if flip else 'null'}[v]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(OUT, src), "-filter_complex", fc, "-map", "[v]", "-q:v", "2", os.path.join(OUT, name + ".jpg")], check=True)
