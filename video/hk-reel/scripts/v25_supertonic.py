# Free offline voice for v25 (Supertonic 3 via sherpa-onnx, 10 preset voices: 0-4 female, 5-9 male).
# Usage: python3 v25_supertonic.py <lines.json> <sid> <speed> <out.wav>; also writes <out>.lines.json with [start, end, text].
import json, sys, numpy as np, soundfile as sf, sherpa_onnx as S
D = "/tmp/tts/dl/x_sherpa-onnx-supertonic-3-tts-int8-2026-05-11/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/"
SAY = [("FATCA", "Fat-ka"), ("Marwan", "Marwahn"), ("VAT", "V.A.T."), ("luminoscorp.com", "Luminos corp dot com")]
src, sid, speed, out = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
m = S.OfflineTtsSupertonicModelConfig(duration_predictor=D + "duration_predictor.int8.onnx", text_encoder=D + "text_encoder.int8.onnx", vector_estimator=D + "vector_estimator.int8.onnx", vocoder=D + "vocoder.int8.onnx", tts_json=D + "tts.json", unicode_indexer=D + "unicode_indexer.bin", voice_style=D + "voice.bin")
tts = S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=m, num_threads=2)))
parts, lines, t = [], [], 0.0
for text in json.load(open(src)):
    say = text
    for a, b in SAY:
        say = say.replace(a, b)
    g = S.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.extra = sid, speed, 16, {"lang": "en"}
    r = tts.generate(say, g)
    x, sr = np.array(r.samples, dtype=np.float32), r.sample_rate
    ix = np.where(np.abs(x) > 0.01)[0]
    x = x[max(0, ix[0] - int(0.03 * sr)): ix[-1] + int(0.08 * sr)]
    gap = 0.22 if text[-1] in ".?!" else 0.1
    lines.append([round(t, 3), round(t + len(x) / sr, 3), text])
    parts += [x, np.zeros(int(gap * sr), np.float32)]
    t += len(x) / sr + gap
sf.write(out, np.concatenate(parts), sr)
json.dump(lines, open(out.replace(".wav", ".lines.json"), "w"))
print(sid, round(t, 2))
