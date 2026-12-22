"""TR30 teaser voice-over in French, Spanish and Chinese, with free voices (sherpa-onnx models from its GitHub releases).
usage: python3 scripts/v31_vo.py <models dir> <out dir> <fr|es|zh> <speaker id> [speed] [pitch]  (ONLY=c8 does just that line)
FR/ES = Supertonic 3 (sid 5-9 or 0-4), ZH = Kokoro multi-lang v1.0 (sid 52 = zm_yunyang)."""
import subprocess, sys, os, numpy as np, soundfile as sf, sherpa_onnx as so
D, OUT, LG, SID = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
SPEED = float(sys.argv[5]) if len(sys.argv) > 5 else 0.9
PITCH = float(sys.argv[6]) if len(sys.argv) > 6 else 1.0
LINES = {
    "fr": dict(h1="Le monde fait des affaires à Hong Kong et en Chine.", h2="Et maintenant, c'est votre tour.",
               c1="Derrière chaque belle entreprise, il y a un cabinet sérieux, qui s'occupe des papiers.",
               c23="Votre société à Hong Kong... ou en Chine.", c4="Tout au même endroit. Chez Luminosse.",
               c5="Création, documents, déclarations annuelles. Tout est géré.", c6="Et derrière tout ça, une vraie équipe.",
               c7="Luminosse. Votre société à Hong Kong et en Chine."),
    "es": dict(h1="El mundo hace negocios en Hong Kong y en China.", h2="Y ahora, es su turno.",
               c1="Detrás de cada gran empresa, hay una firma seria, que se ocupa del papeleo.",
               c23="Su empresa en Hong Kong... o en China.", c4="Todo en un solo lugar. En Luminos.",
               c5="Registro. Documentos. Trámites anuales. Todo resuelto.", c6="Y detrás de todo, un equipo de verdad.",
               c7="Luminos. Su empresa en Hong Kong y China.", c8="El próximo paso es suyo."),
    "zh": dict(h1="全世界，都在香港和中国内地做生意。", h2="现在，轮到您了。",
               c1="每一家成功的企业背后，都有一家可靠的事务所，为它打理文书。",
               c23="您的公司可以在香港，也可以在内地。", c4="一站式服务，就在徕米诺。",
               c5="公司注册，文件办理，年度申报，全部办妥。", c6="这一切的背后，是一支真正的团队。",
               c7="徕米诺，您在香港和中国内地的公司。", c8="下一步，由您决定。"),
}[LG]
if LG == "zh":
    M = f"{D}/kokoro-multi-lang-v1_0"
    cfg = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(
        model=f"{M}/model.onnx", voices=f"{M}/voices.bin", tokens=f"{M}/tokens.txt", data_dir=f"{M}/espeak-ng-data",
        dict_dir=f"{M}/dict", lexicon=f"{M}/lexicon-us-en.txt,{M}/lexicon-zh.txt"), num_threads=4),
        rule_fsts=f"{M}/phone-zh.fst,{M}/date-zh.fst,{M}/number-zh.fst")
else:
    import glob
    M = glob.glob(f"{D}/sherpa-onnx-supertonic-3*")[0]
    cfg = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(
        duration_predictor=f"{M}/duration_predictor.int8.onnx", text_encoder=f"{M}/text_encoder.int8.onnx",
        vector_estimator=f"{M}/vector_estimator.int8.onnx", vocoder=f"{M}/vocoder.int8.onnx", tts_json=f"{M}/tts.json",
        unicode_indexer=f"{M}/unicode_indexer.bin", voice_style=f"{M}/voice.bin"), num_threads=4))
tts = so.OfflineTts(cfg)
FAST = {("fr", "c1"): 1.07, ("es", "c5"): 1.1, ("fr", "c5"): 1.05}  # lines that have to fit a shorter shot
os.makedirs(OUT, exist_ok=True)
for n, x in LINES.items():
    if os.environ.get("ONLY", n) != n: continue
    g = so.GenerationConfig(); g.sid = SID; g.speed = SPEED * FAST.get((LG, n), 1)
    if LG != "zh": g.num_steps = 16; g.extra = {"lang": LG}
    a = tts.generate(x, g)
    sf.write(f"{OUT}/raw.wav", a.samples, a.sample_rate); o = f"{OUT}/vo_{n}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/raw.wav", "-af",
                    f"silenceremove=start_periods=1:start_threshold=-45dB,rubberband=pitch={PITCH},highpass=f=70,bass=g=2:f=120,deesser,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140,aecho=0.9:0.5:38:0.07,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,aresample=48000", "-ac", "1", o], check=True)
    if n == "c23":  # one natural sentence, cut at its pause: the two halves sit on two shots
        y, sr = sf.read(o); w = int(0.02 * sr)
        e = np.array([np.abs(y[i:i + w]).mean() for i in range(0, len(y) - w, w)]); lo, hi = int(len(e) * 0.3), int(len(e) * 0.8)
        q = np.convolve(e, np.ones(4) / 4, "same"); k = (lo + int(np.argmin(q[lo:hi]))) * w
        sf.write(f"{OUT}/vo_c2.wav", y[:k] * np.minimum(1, np.arange(k, 0, -1) / (0.01 * sr)), sr); sf.write(f"{OUT}/vo_c3.wav", y[k:] * np.minimum(1, np.arange(len(y) - k) / (0.01 * sr)), sr)
    print(n, round(sf.info(o).duration, 2), end=" ")
print()
