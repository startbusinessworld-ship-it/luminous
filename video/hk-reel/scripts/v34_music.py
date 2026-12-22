"""TR34 teaser with "SLAVA FUNK!" (full track from the user, 104 BPM), at ONE steady level behind the voice (user rule: no ducking).
Slow part, "hey hey hey" break on the fade to black, then the drop at 30 s with the boom, the Mercedes scene, "The next move is yours." on the end card, then the logo.
usage: python3 scripts/v34_music.py <music.wav 44.1k stereo> <vo dir with vo_XX.wav> <out.wav> [fr|es|zh]"""
import sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve

SRC, VO_DIR, OUT = sys.argv[1:4]
LANG = sys.argv[4] if len(sys.argv) > 4 else "en"
SR, DUR, HEY, BAR = 48000, 40.5, 30.056, 2.308
BEAT = BAR / 4
LOGO = HEY + 9 * BEAT
N = int(DUR * SR)
src, sr = sf.read(SRC); assert sr == 44100
src = resample_poly(src, 160, 147, axis=0)
S = lambda t: int(round(t * SR))
filt = lambda x, f, kind: sosfiltfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=0)
# full track supplied by the user ("SLAVA FUNK!"), downbeats: slow intro (7 bars), "hey hey hey" break, then the drop at 18.5 s
A1, BRK, DROP = 0.052, 0.052 + 7 * BAR, 18.510
XF = 0.012
mus = np.zeros((N + S(4), 2))
def lay(at, t0, d):
    i0, i1 = max(0, S(t0) - S(XF)), S(t0 + d)
    seg = src[i0:i1].copy(); k = S(XF); r = np.linspace(0, 1, k)[:, None]
    seg[:k] *= r; seg[-k:] *= 1 - r
    j = S(at) - (S(t0) - i0); cut = max(0, -j); mus[j + cut:j + len(seg)] += seg[cut:]
# User: the rhythm must change at about 30 s in the film, not 19: the start of the slow part is played twice, then the song runs in its own order.
# The break falls on the fade to black and the drop on the boom, with the car.
JOIN = HEY - (DROP - BRK) - 7 * BAR  # five bars from the very start of the song (it plays from the first frame), then the whole intro again
lay(0, A1 - (JOIN - 5 * BAR), JOIN)
lay(JOIN, A1, DROP - A1)
intro = mus.copy(); mus[:] = 0
lay(HEY, DROP, DUR + 1 - HEY); mus = intro + mus * 10 ** (-2.5 / 20)  # the drop is mastered 5 dB louder: keep it close to the rest
mus = mus[:N]; t = np.arange(N) / SR
mus *= np.interp(t, [0, DUR - 2.9, DUR - 0.3], [1, 1, 0])[:, None]
print("intro join", round(JOIN, 3), "break", round(HEY - DROP + BRK, 2))

VO = {"h1": 0.35, "h2": 4.3, "c1": 7.6, "c2": 13.6, "c3": 16, "c4": 18.4, "c5": 21.4, "c6": 26.15, "c8": HEY + 5.1 * BEAT, "c7": LOGO + 0.3}
if LANG != "en": VO.update(c5=21.2, c1=7.5)
if LANG == "fr": VO.update(h2=4.4, c1=7.6, c2=13.5, c3=15.95, c5=21.4)
if LANG in ("es", "zh"): VO.update(c6=26.0)
# pauses asked by the user: the second half of the line waits for its picture. key: (cut inside the recording, where the second half starts in the film)
PAUSE = {"en": {"c1": (1.95, 9.62), "c6": (1.02, 27.45)}, "fr": {"c1": (1.9, 9.58), "c6": (0.95, 27.5)},
         "es": {"c1": (2.1, 9.62), "c6": (1.3, 27.5)}, "zh": {"c1": (2.02, 9.64), "c6": (1.46, 27.4)}}[LANG]
vo = np.zeros(N)
for k, at in VO.items():
    x, r = sf.read(f"{VO_DIR}/vo_{k}.wav")
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, r) if r != SR else x
    x = x / np.sqrt((x[np.abs(x) > 0.05 * np.abs(x).max()] ** 2).mean()) * 0.13
    if k in ("c7", "c8"): x = x * 1.3  # these two must stay clear over the drop
    cut, at2 = PAUSE.get(k, (len(x) / SR, 0))
    for y, at in ((x[:S(cut)], at), (x[S(cut):], at2)): vo[S(at):S(at) + len(y)] += y[:N - S(at)]
ir_t = np.arange(S(1.6)) / SR; rng = np.random.default_rng(3)
ir = filt(rng.standard_normal((len(ir_t), 2)) * np.exp(-ir_t / 0.4)[:, None], 3800, "low") * 0.006
room = np.stack([fftconvolve(vo, ir[:, c])[:N] for c in range(2)], 1)
g = 0.13 * 10 ** (-14 / 20) / np.sqrt((mus[S(1):S(HEY)] ** 2).mean())  # 14 dB under the voice (user: the voice must be clearly louder), everywhere
def boom(d, f0=88, f1=36):  # soft cinema hit: falling sub + a dull thud
    u = np.arange(S(d)) / SR; f = f1 + (f0 - f1) * np.exp(-u / 0.09)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / (d * 0.28)) + 0.5 * filt(rng.standard_normal(len(u)), 260, "low") * np.exp(-u / 0.12)
    return x * np.minimum(1, u / 0.004) * np.minimum(1, (d - u) / 0.1)
hits = np.zeros(N)
for at, d, v in ((HEY, 2.2, 0.42), (LOGO, 2.6, 0.18)): hits[S(at):S(at) + S(d)] += boom(d) * v
mix = mus * g + hits[:, None] + vo[:, None] + room
sf.write(OUT, (mix / max(1, np.abs(mix).max() / 0.98)).astype(np.float32), SR, subtype="FLOAT")
sf.write(OUT.replace(".wav", "_music.wav"), (mus * g).astype(np.float32), SR)
