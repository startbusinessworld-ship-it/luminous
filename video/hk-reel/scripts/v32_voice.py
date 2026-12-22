"""Cuts one continuous narration (middle-aged French voice "Sterling", ElevenLabs engine via Higgsfield) into the teaser lines.
usage: python3 scripts/v32_voice.py <narration.mp3> <out dir> [c8]; then scripts/v30_score.py <out dir> <out.wav> fr"""
import os, subprocess, sys, soundfile as sf
SRC, OUT = sys.argv[1:3]
TEMPO = 1.06
CUTS = dict(h1=[(0, 2.6)], h2=[(3.14, 5.05)], c1=[(6.02, 10.8)], c2=[(11.68, 13.39)], c3=[(13.39, 14.3)], c4=[(14.52, 17.0)], c5=[(17.62, 21.75)],
            c6=[(22.36, 24.4)], c7=[(16.15, 17.05), (25.98, 28.4)])  # c7: "Luminos." said more clearly in c4
if len(sys.argv) > 3: CUTS = dict(c8=[(1.7, 2.48)])  # a third argument: SRC is the second take, "Et maintenant... à vous de jouer.", end only
os.makedirs(OUT, exist_ok=True)
for n, parts in CUTS.items():
    f = "".join(f"[0]atrim={a}:{b},asetpts=N/SR/TB,afade=t=in:d=0.012,afade=t=out:st={b - a - 0.02}:d=0.02[p{i}];" for i, (a, b) in enumerate(parts))
    f += "".join(f"[p{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1,rubberband=tempo={TEMPO}:formant=preserved,highpass=f=65,bass=g=2:f=120,deesser,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140,aecho=0.9:0.5:38:0.05,aresample=48000[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-filter_complex", f, "-map", "[o]", "-ac", "1", f"{OUT}/vo_{n}.wav"], check=True)
    print(n, round(sf.info(f"{OUT}/vo_{n}.wav").duration, 2), end=" ")
print()
