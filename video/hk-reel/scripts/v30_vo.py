"""TR30 teaser voice-over: Kokoro am_michael (free), calm and close, almost no echo. usage: python3 scripts/v30_vo.py <kokoro dir> <out dir>"""
import subprocess, sys, soundfile as sf
from kokoro_onnx import Kokoro
D, OUT = sys.argv[1:3]
k = Kokoro(f"{D}/kokoro-v1.0.onnx", f"{D}/voices-v1.0.bin")
LINES = dict(h1="The world does business in Hong Kong and China.", h2="And now, it's your turn.",
             c1="Behind every great business, there is a serious firm, taking care of the paperwork.",
             c2="Your company in Hong Kong,", c3="or in China.", c4="All in one place. At Luminos.",
             c5="Registration. Documents. Yearly filings. All handled.", c6="And behind it all, a real team.",
             c7="Luminos. Your company in Hong Kong and China.")
for n, x in LINES.items():
    a, sr = k.create(x, voice="am_michael", speed=0.9, lang="en-us")
    sf.write(f"{OUT}/raw.wav", a, sr); o = f"{OUT}/vo_{n}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/raw.wav", "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,rubberband=pitch=0.92,highpass=f=70,bass=g=2:f=120,deesser,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140,aecho=0.9:0.5:38:0.07,aresample=48000", "-ac", "1", o], check=True)
    print(n, round(sf.info(o).duration, 2))
