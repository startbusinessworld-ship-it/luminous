"""TR34 teaser with the music of the "taxes" reel (104 BPM, Eb minor), at ONE steady level behind the voice (user rule: no ducking).
A fade to black at 30 s, then at 30.9 s: boom and "The next move is yours." on the black, then the song starts again: three bars for the Mercedes scene,
the "hey hey hey" bar for the quick shots, one bar for the walk, then the logo.
usage: python3 scripts/v34_music.py <music.wav 44.1k stereo> <vo dir with vo_XX.wav> <out.wav> [fr|es|zh]"""
import sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve

SRC, VO_DIR, OUT = sys.argv[1:4]
LANG = sys.argv[4] if len(sys.argv) > 4 else "en"
SR, DUR, HEY, BAR = 48000, 50.4, 30.9, 2.308
GO = HEY + BAR  # the line is said on the black, then the song starts again
LOGO = GO + 5 * BAR
N = int(DUR * SR)
src, sr = sf.read(SRC); assert sr == 44100
src = resample_poly(src, 160, 147, axis=0)
S = lambda t: int(round(t * SR))
filt = lambda x, f, kind: sosfiltfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=0)
# downbeats measured in the source: a = first phrase, b = bigger second phrase, brk = break + riser into the next bar
A = dict(a1=0.015, a2=2.322, a3=4.630, a4=6.938, b1=9.245, b2=11.553, b3=13.862, brk=16.165)
XF = 0.012
mus = np.zeros((N + S(4), 2))
def lay(at, t0, d):
    i0, i1 = max(0, S(t0) - S(XF)), S(t0 + d)
    seg = src[i0:i1].copy(); k = S(XF); r = np.linspace(0, 1, k)[:, None]
    seg[:k] *= r; seg[-k:] *= 1 - r
    j = S(at) - (S(t0) - i0); cut = max(0, -j); mus[j + cut:j + len(seg)] += seg[cut:]
# User: after "a real team" the picture fades to black, then boom, the song picks up again and builds up to its "hey hey hey".
# The first 9.3 s of the source carry crowd noise (the riot shots of that reel), so only the clean bars b1 b2 b3 brk are used (user: music only).
PH = 3 * BAR; at = HEY - PH
while at > 0: lay(at, A["b1"], PH); at -= PH
lay(0, A["b1"] - at, PH + at)
lay(GO, A["b1"], 4 * BAR)  # b1 b2 b3 under the arrival, then "hey hey hey" under the quick shots
lay(GO + 4 * BAR, A["b1"], 4 * BAR)  # the walk to the entrance, then the logo
print("first join at", round(at + PH, 2))
mus = mus[:N]; t = np.arange(N) / SR
mus *= np.interp(t, [0, 0.9, 29.75, HEY - 0.1, GO - 0.03, GO - 0.012, DUR - 2.9, DUR - 0.3], [0, 1, 1, 0, 0, 1, 1, 0])[:, None]

VO = {"h1": 0.8, "h2": 4.7, "c1": 7.6, "c2": 13.6, "c3": 16, "c4": 18.4, "c5": 21.6, "c6": 25.7, "c8": HEY + 0.25, "c7": LOGO + 0.9}
if LANG != "en": VO.update(c1=7.5, c5=21.2, c7=LOGO + 0.8)
if LANG == "fr": VO.update(h2=4.8, c1=7.8, c2=13.5, c3=15.95, c5=21.4)
vo = np.zeros(N)
for k, at in VO.items():
    x, r = sf.read(f"{VO_DIR}/vo_{k}.wav")
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, r) if r != SR else x
    x = x / np.sqrt((x[np.abs(x) > 0.05 * np.abs(x).max()] ** 2).mean()) * 0.13
    vo[S(at):S(at) + len(x)] += x[:N - S(at)]
ir_t = np.arange(S(1.6)) / SR; rng = np.random.default_rng(3)
ir = filt(rng.standard_normal((len(ir_t), 2)) * np.exp(-ir_t / 0.4)[:, None], 3800, "low") * 0.006
room = np.stack([fftconvolve(vo, ir[:, c])[:N] for c in range(2)], 1)
g = 0.13 * 10 ** (-8.5 / 20) / np.sqrt((mus[S(1):S(HEY)] ** 2).mean())  # 8.5 dB under the voice, everywhere
def boom(d, f0=88, f1=36):  # soft cinema hit: falling sub + a dull thud
    u = np.arange(S(d)) / SR; f = f1 + (f0 - f1) * np.exp(-u / 0.09)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / (d * 0.28)) + 0.5 * filt(rng.standard_normal(len(u)), 260, "low") * np.exp(-u / 0.12)
    return x * np.minimum(1, u / 0.004) * np.minimum(1, (d - u) / 0.1)
hits = np.zeros(N)
for at, d, v in ((HEY, 2.2, 0.42), (GO, 1.6, 0.26), (LOGO, 2.6, 0.22)): hits[S(at):S(at) + S(d)] += boom(d) * v
mix = mus * g + hits[:, None] + vo[:, None] + room
sf.write(OUT, (mix / max(1, np.abs(mix).max() / 0.98)).astype(np.float32), SR, subtype="FLOAT")
sf.write(OUT.replace(".wav", "_music.wav"), (mus * g).astype(np.float32), SR)
