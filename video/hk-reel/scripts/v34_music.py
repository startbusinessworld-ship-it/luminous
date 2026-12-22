"""TR34 teaser with the music of the "taxes" reel (104 BPM, Eb minor), at ONE steady level behind the voice (user rule: no ducking).
The song is placed so that its own build-up and "hey hey hey" break lead into the quick call-to-action shots at 30.9 s.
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
XF = 0.012
mus = np.zeros((N + S(4), 2))
def lay(at, t0, d):
    i0, i1 = max(0, S(t0) - S(XF)), S(t0 + d)
    seg = src[i0:i1].copy(); k = S(XF); r = np.linspace(0, 1, k)[:, None]
    seg[:k] *= r; seg[-k:] *= 1 - r
    j = S(at) - (S(t0) - i0); cut = max(0, -j); mus[j + cut:j + len(seg)] += seg[cut:]
# User: the build-up comes BEFORE the quick shots. The song's full pass (0 -> 18.46 s, uncut) ends its "hey hey hey" break at HEY,
# so the quick shots start on the drop; before that pass, its first phrase once more; under the logo, the opening bars again.
PASS = A["brk"] + BAR - A["a1"]; T1 = HEY - PASS; PH = A["b1"] - A["a1"]; T0 = T1 - PH
lay(0, A["b1"] - T0, T0)
lay(T0, A["a1"], PH)
lay(T1, A["a1"], PASS)
lay(HEY, A["b1"], 2 * BAR)
lay(LOGO, A["a1"], DUR + 0.5 - LOGO)
print("joins at", round(T0, 2), round(T1, 2), HEY, round(LOGO, 2))
mus = mus[:N]; t = np.arange(N) / SR
mus *= np.interp(t, [0, 0.9, DUR - 2.6, DUR - 0.2], [0, 1, 1, 0])[:, None]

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
mix = mus * g + vo[:, None] + room
sf.write(OUT, (mix / max(1, np.abs(mix).max() / 0.98)).astype(np.float32), SR, subtype="FLOAT")
sf.write(OUT.replace(".wav", "_music.wav"), (mus * g).astype(np.float32), SR)
