"""TR30 teaser with the music of the "taxes" reel (104 BPM, Eb minor): bars re-cut so that the break lands just before the logo (30.9 s).
usage: python3 scripts/v34_music.py <music.wav 44.1k stereo> <vo dir with vo_XX.wav> <out.wav> [fr|es|zh]"""
import sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve

SRC, VO_DIR, OUT = sys.argv[1:4]
LANG = sys.argv[4] if len(sys.argv) > 4 else "en"
SR, DUR, LOGO, BAR = 48000, 36.5, 30.9, 2.308
N = int(DUR * SR)
src, sr = sf.read(SRC); assert sr == 44100
src = resample_poly(src, 160, 147, axis=0)
S = lambda t: int(round(t * SR))
filt = lambda x, f, kind: sosfiltfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=0)
# downbeats measured in the source: a = first phrase, b = bigger second phrase, brk = break + riser into the next bar
A = dict(a1=0.015, a2=2.322, a3=4.630, a4=6.938, b1=9.245, b2=11.553, b3=13.862, brk=16.165)
ORDER = "a1 a1 a2 a3 a4 b1 b2 b3 a4 b1 b2 b3 brk b1 b2 a3".split()
XF = 0.012
mus = np.zeros((N + S(4), 2))
start = LOGO - 13 * BAR
def lay(at, t0, d):
    i0, i1 = max(0, S(t0) - S(XF)), S(t0 + d)
    seg = src[i0:i1].copy(); k = S(XF); r = np.linspace(0, 1, k)[:, None]
    seg[:k] *= r; seg[-k:] *= 1 - r
    j = S(at) - (S(t0) - i0); cut = max(0, -j); mus[j + cut:j + len(seg)] += seg[cut:]
lay(0, A["a4"] + BAR - start, start)
for n, k in enumerate(ORDER):
    if start + n * BAR < DUR: lay(start + n * BAR, A[k], BAR)
mus = mus[:N]; t = np.arange(N) / SR
# opens muffled in the cabin, clears up on the man (3.2 -> 5.5 s), closes again under the logo
dark, w = filt(mus, 420, "low"), np.interp(t, [0, 3.0, 5.52, 33.2, 35.2], [0, 0.12, 1, 1, 0.1])[:, None]
mus = dark * (1 - w) * 1.15 + mus * w
mus *= np.interp(t, [0, 0.7, 3.2, 12.4, 12.5, 28.6, LOGO, 33.0, 36.3], [0, 0.8, 0.85, 0.9, 1, 1, 1.12, 0.95, 0])[:, None]

VO = {"h1": 0.8, "h2": 4.7, "c1": 7.6, "c2": 13.6, "c3": 16, "c4": 18.4, "c5": 21.6, "c6": 25.7, "c7": 31.8}
if LANG != "en": VO.update(c1=7.5, c5=21.2, c7=31.7)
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
# duck under the voice, mostly where speech lives
on = np.zeros(N)
for k, at in VO.items():
    i = sf.info(f"{VO_DIR}/vo_{k}.wav"); on[S(at - 0.08):S(at + i.duration)] = 1
on = np.clip(filt(on, 2.2, "low"), 0, 1)[:, None]
mid = filt(mus, [700, 5000], "band")
mus = (mus - mid * 0.5 * on) * (1 - 0.58 * on)
g = 0.115 / np.sqrt((mus[S(12.5):S(28)] ** 2).mean()) * 0.62
print("voice/music dB under voice", round(20 * np.log10(0.13 / (g * np.sqrt((mus[S(21.8):S(25)] ** 2).mean()))), 1))
mix = mus * g + vo[:, None] + room
sf.write(OUT, (mix / max(1, np.abs(mix).max() / 0.98)).astype(np.float32), SR, subtype="FLOAT")
sf.write(OUT.replace(".wav", "_music.wav"), (mus * g).astype(np.float32), SR)
