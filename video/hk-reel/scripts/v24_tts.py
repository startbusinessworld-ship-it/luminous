# Free Kokoro TTS (kokoro-onnx, voice af_heart for v24; was am_michael for v22); model + voices from github thewh1teagle/kokoro-onnx model-files-v1.0 into /tmp/tts.
# Usage: python3 scripts/v22_tts.py am_michael p1 p2 p3  (reads /tmp/w/lines.json = scripts/v22_lines.json, writes /tmp/w/<id>.wav + .json timings)
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/tts/kokoro-v1.0.onnx", "/tmp/tts/voices-v1.0.bin")
voice = sys.argv[1]; ids = sys.argv[2:]
L = json.load(open("/tmp/w/lines.json"))
for rid in ids:
    out = []; t = 0.0; lines = []; words = []
    for i, txt in enumerate(L[rid]):
        say = txt.replace("WhatsApp", "WhatsApp")
        a, sr = k.create(say, voice=voice, speed=1.08, lang="en-us")
        thr = 0.012; idx = np.where(np.abs(a) > thr)[0]
        a = a[max(0, idx[0]-int(0.03*sr)): idx[-1]+int(0.06*sr)]
        d = len(a)/sr
        lines.append([round(t,3), round(t+d,3)])
        ws = txt.split(); wt = [len(w)+2+(4 if w[-1] in ',.:?' else 0) for w in ws]; tot = sum(wt); c = t
        for w, x in zip(ws, wt):
            dd = d*x/tot; words.append([round(c,2), round(c+dd*0.85,2), w]); c += dd
        out.append(a)
        gap = 0.32 if txt[-1] in '.?' else 0.14
        if i == len(L[rid])-1: gap = 0.2
        out.append(np.zeros(int(gap*sr), dtype=a.dtype)); t += d + gap
    sf.write(f"/tmp/w/{rid}.wav", np.concatenate(out), sr)
    json.dump({"lines": lines, "words": words, "end": round(lines[-1][1],2)}, open(f"/tmp/w/{rid}.json","w"))
    print(rid, round(t,2))
