"""TR34 teaser with the music of the "taxes" reel (104 BPM, Eb minor), at ONE steady level behind the voice (user rule: no ducking).
Bars are re-cut so that the "hey hey hey" break (played twice, 8 beats) drives the quick call-to-action shots at 30.9 s and lands on the logo.
usage: python3 scripts/v34_music.py <music.wav 44.1k stereo> <vo dir with vo_XX.wav> <out.wav> [fr|es|zh]"""
import sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve

SRC, VO_DIR, OUT = sys.argv[1:4]
LANG = sys.argv[4] if len(sys.argv) > 4 else "en"
SR, DUR, HEY, BAR = 48000, 41.1, 30.9, 2.308
LOGO = HEY + 2 * BAR; BEAT = BAR / 4
N = int(DUR * SR)
src, sr = sf.read(SRC); assert sr == 44100
src = resample_poly(src, 160, 147, axis=0)
S = lambda t: int(round(t * SR))
filt = lambda x, f, kind: sosfiltfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=0)
# downbeats measured in the source: a = first phrase, b = bigger second phrase, brk = break + riser into the next bar
A = dict(a1=0.015, a2=2.322, a3=4.630, a4=6.938, b1=9.245, b2=11.553, b3=13.862, brk=16.165)
ORDER = "a1 a1 a2 a3 a4 b1 b2 b3 a4 b1 b2 b3 a4".split()
XF = 0.012
mus = np.zeros((N + S(4), 2))
start = HEY - 13 * BAR
def lay(at, t0, d):
    i0, i1 = max(0, S(t0) - S(XF)), S(t0 + d)
    seg = src[i0:i1].copy(); k = S(XF); r = np.linspace(0, 1, k)[:, None]
    seg[:k] *= r; seg[-k:] *= 1 - r
    j = S(at) - (S(t0) - i0); cut = max(0, -j); mus[j + cut:j + len(seg)] += seg[cut:]
lay(0, A["a4"] + BAR - start, start)
for n, k in enumerate(ORDER): lay(start + n * BAR, A[k], BAR)
lay(HEY, A["brk"], 3 * BEAT); lay(HEY + 3 * BEAT, A["brk"] + 2 * BEAT, BEAT)  # first pass without the riser
lay(HEY + BAR, A["brk"], BAR)
for n, k in enumerate(("b1", "b2", "a3")): lay(LOGO + n * BAR, A[k], min(BAR, DUR + 1 - LOGO - n * BAR))
mus = mus[:N]; t = np.arange(N) / SR
mus *= np.interp(t, [0, 0.9, HEY, HEY + 0.02, LOGO, LOGO + 0.02, DUR - 2.6, DUR - 0.2], [0, 1, 1, 1.2, 1.2, 1, 1, 0])[:, None]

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
g = 0.13 * 10 ** (-10 / 20) / np.sqrt((mus[S(1):S(HEY)] ** 2).mean())  # 10 dB under the voice, everywhere
mix = mus * g + vo[:, None] + room
sf.write(OUT, (mix / max(1, np.abs(mix).max() / 0.98)).astype(np.float32), SR, subtype="FLOAT")
sf.write(OUT.replace(".wav", "_music.wav"), (mus * g).astype(np.float32), SR)
