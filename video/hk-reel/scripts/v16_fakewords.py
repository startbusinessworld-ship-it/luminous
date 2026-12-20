# Placeholder word timings for v16 specs until the Alex VO exists (~2.7 words/s, pauses on punctuation).
import json, sys
root = sys.argv[1]
d = json.load(open(root + "/src/v16/scripts16.json"))
out = {}
for k, text in d.items():
    t, ws = 0.0, []
    for w in text.split(" "):
        dur = 0.12 + 0.045 * len(w)
        ws.append([round(t, 2), round(t + dur, 2), w])
        t += dur + 0.06 + (0.35 if w[-1] in ".?!:" else 0.15 if w[-1] == "," else 0)
    out[k] = ws
open(root + "/src/v16/words16.ts", "w").write("/* PLACEHOLDER timings: replace with scripts/v16_align.py once VO exists */\nexport const WORDS16: Record<string, [number, number, string][]> = " + json.dumps(out) + ";\n")
print({k: v[-1][1] for k, v in out.items()})
