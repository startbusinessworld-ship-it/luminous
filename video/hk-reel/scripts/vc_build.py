"""Build VO + word timings for the vertical reels cut from the long YouTube videos (v14 engine)."""
import json, subprocess, os
CUTS = {
 "vc01": ("yt", "WORDS_YT1", "words_yt1", ["c04"]), "vc02": ("yt", "WORDS_YT1", "words_yt1", ["c05"]),
 "vc03": ("yt", "WORDS_YT1", "words_yt1", ["c08"]), "vc04": ("yt2", "WORDS_YT2", "words_yt2", ["d01", "d02"]),
 "vc05": ("yt2", "WORDS_YT2", "words_yt2", ["d04"]), "vc06": ("yt3", "WORDS_YT3", "words_yt3", ["e02", "e03"]),
 "vc07": ("yt3", "WORDS_YT3", "words_yt3", ["e04"]), "vc08": ("yt4", "WORDS_YT4", "words_yt4", ["f04", "f05"]),
 "vc09": ("yt5", "WORDS_YT5", "words_yt5", ["g01", "g02", "g03"]), "vc10": ("yt6", "WORDS_YT6", "words_yt6", ["h00", "h01"]),
 "vc11": ("yt6", "WORDS_YT6", "words_yt6", ["h05"]), "vc12": ("yt7", "WORDS_YT7", "words_yt7", ["k00", "k01"]),
 "vc13": ("yt7", "WORDS_YT7", "words_yt7", ["k05", "k06"]), "vc14": ("yt8", "WORDS_YT8", "words_yt8", ["m02"]),
 "vc15": ("yt8", "WORDS_YT8", "words_yt8", ["m03", "m04", "m05"]),
}
GAP = 0.25
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())
def load(mod):
    s = open(f"src/v15/{mod}.ts").read(); return json.loads(s[s.index("=") + 1:].strip().rstrip(";"))
out = {}
for cid, (folder, _, mod, chs) in CUTS.items():
    W = load(mod); words = []; off = 0.0; files = []
    for i, ch in enumerate(chs):
        p = f"public/{folder}/{ch}.mp3"; d = dur(p)
        words += [[round(s + off, 3), round(e + off, 3), w] for s, e, w in W[ch]]
        files.append((p, off)); off += d + GAP
    last = words[-1][1]
    words += [[round(last + 0.5, 3), round(last + 0.9, 3), "Comment"], [round(last + 0.95, 3), round(last + 1.3, 3), "HK."]]
    out[cid] = words
    inputs = sum([["-i", p] for p, _ in files], [])
    fl = ";".join(f"[{i}:a]adelay={int(o*1000)}|{int(o*1000)}[a{i}]" for i, (_, o) in enumerate(files))
    fl += ";" + "".join(f"[a{i}]" for i in range(len(files))) + f"amix=inputs={len(files)}:normalize=0[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fl, "-map", "[o]", "-ar", "44100", "-b:a", "192k", f"public/r6/{cid}.mp3"], check=True)
    print(cid, round(off - GAP, 2), len(words))
open("src/v14/words_vc.ts", "w").write("export const WORDS_VC: Record<string, [number, number, string][]> = " + json.dumps(out) + ";\n")
