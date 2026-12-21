"""Trailer v6 (src/v23/trailer3.tsx, 72 s): same synthesised instruments as v25, new arrangement.
usage: python3 scripts/v26_score.py <vo dir with vo_XX.wav> <out.wav>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 72.0
N = int(DUR * SR)
rng = np.random.default_rng(7)
dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); vo = np.zeros((N, 2))

def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
def saw(f, t, ph=0.0): return 2 * ((f * t + ph) % 1) - 1
def put(buf, at, x, g=1.0, pan=0.0):
    i = int(at * SR)
    if x.ndim == 1:
        x = np.stack([x * (1 - max(pan, 0)), x * (1 + min(pan, 0))], 1)
    j = min(N, i + len(x))
    if j > i: buf[i:j] += x[: j - i] * g
def env(t, a, d):  # attack then exponential decay
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d)

# ---------- instruments ----------
def impact(big=1.0):
    t = t_(3.5)
    f = 30 + 70 * np.exp(-t / 0.12)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.003, 0.9 * big)
    nz = lp(rng.standard_normal(len(t)), 2500) * env(t, 0.001, 0.12)
    body = lp(rng.standard_normal(len(t)), 400) * env(t, 0.002, 0.35) * 1.5
    x = np.tanh(1.8 * (sub * 1.1 + nz * 0.6 + body * 0.5))
    return x * 0.9
def braam(f0=43.65, dur=4.5, bright=900):
    t = t_(dur)
    x = np.zeros(len(t))
    for m, g in [(1, 1.0), (2, 0.8), (3, 0.45), (1.5, 0.5), (4, 0.25)]:
        for d in (-0.35, 0.0, 0.4):
            x += g * saw(f0 * m + d, t, rng.random())
    x = lp(x, bright, 4) * env(t, 0.06, 1.6)
    x = np.tanh(2.2 * x / 6)
    sub = np.sin(2 * np.pi * f0 * t) * env(t, 0.02, 2.0)
    return (x * 0.9 + sub * 0.6) * np.minimum(1, (dur - t) / 0.4)
def tick(hi=True):
    t = t_(0.06)
    c = np.sin(2 * np.pi * (3200 if hi else 2400) * t) * np.exp(-t / 0.006)
    return c * 0.35 + hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.002) * 0.25
def riser(d=2.0, f0=200, f1=2400):
    t = t_(d)
    p = t / d
    f = f0 * (f1 / f0) ** p
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + saw(f * 0.5, t) * 0.08
    nz = hp(rng.standard_normal(len(t)), 1500) * 0.5
    return (tone + nz * p) * p ** 2.2
def drone(d, f0=55.0):
    t = t_(d)
    x = sum(saw(f0 * m + dt, t, rng.random()) * g for m, g in [(1, 1), (2, .5), (1.5, .3)] for dt in (-.2, .25))
    x = lp(x, 260, 4) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.18 * t))
    return x / 4 * np.minimum(1, t / 2.5) * np.minimum(1, (d - t) / 1.5)
def heart():
    t = t_(0.5)
    th = lambda: np.sin(2 * np.pi * (48 + 30 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.09)
    a = th(); b = np.concatenate([np.zeros(int(0.22 * SR)), th()[: len(t) - int(0.22 * SR)] * 0.7])
    return np.tanh(1.5 * (a + b))
def pluck(f, d=0.24):
    t = t_(d)
    x = saw(f, t) + saw(f * 1.005, t) * 0.6
    return lp(x, 1800, 2) * np.exp(-t / 0.09) * 0.35
def pad(freqs, d):
    t = t_(d)
    x = sum(saw(f + dt, t, rng.random()) for f in freqs for dt in (-.6, .0, .7))
    x = lp(x, 1100, 4) / (len(freqs) * 3)
    return x * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.6)
def taiko(g=1.0):
    t = t_(0.7)
    f = 45 + 50 * np.exp(-t / 0.04)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    x += lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.03) * 0.6
    return np.tanh(1.6 * x) * g
def snap():
    t = t_(0.25)
    return bp(rng.standard_normal(len(t)), 800, 5000) * np.exp(-t / 0.05) * 0.7
def glitch():
    t = t_(0.22)
    x = np.sign(np.sin(2 * np.pi * 180 * t)) * 0.3 + rng.standard_normal(len(t)) * 0.5
    x = np.round(x * 4) / 4
    return hp(x, 300) * np.exp(-t / 0.08) * 0.6
def whoosh(d=0.6):
    t = t_(d)
    x = bp(rng.standard_normal(len(t)), 300, 4000)
    return x * np.sin(np.pi * t / d) ** 2 * 0.35
def shimmer(d=5.0):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * f * t) for f in (1174.7, 1396.9, 1760, 2349.3)) / 4
    return x * np.minimum(1, t / 0.4) * np.exp(-t / 2.2) * 0.18

def note(n):  # midi -> Hz
    return 440 * 2 ** ((n - 69) / 12)


# ---------- arrangement (times match src/v23/trailer3.tsx) ----------
SEQ = [62, 65, 69, 65, 62, 65, 70, 65]
PROG = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]
def hit(at, g=0.9, w=0.45):
    put(dry, at, impact(g), g); put(wet, at, impact(g), w)
# act 1: the world, Hong Kong, China
put(dry, 0.0, drone(12.6, 55.0), 0.5); put(dry, 0.3, braam(36.7, 6.0, 500), 0.45); put(wet, 0.3, impact(0.7), 0.4)
for at in (5.2, 8.6): put(dry, at - 0.5, whoosh(0.7), 0.6); hit(at)
# the turn: hopeful pads + a pulse that starts to walk
for b, at in enumerate((12.4, 14.4, 16.4, 18.4, 20.4, 22.4)): put(wet, at, pad([note(n) for n in PROG[(b + 2) % 4]], 2.6), 0.75)
for i in range(int((24.4 - 12.4) / 0.25)):
    at = 12.4 + i * 0.25
    put(dry, at, pluck(note(SEQ[i % 8] - 12)), 0.3 + 0.3 * i / 48, pan=0.25 if i % 2 else -0.25)
for k in range(12): put(dry, 12.4 + k, heart(), 0.55)
for at in (12.4, 14.2, 16.2): put(dry, at - 0.3, whoosh(0.5), 0.5); hit(at, 0.8, 0.4)
put(dry, 18.7, impact(1.0), 0.9); put(wet, 18.7, shimmer(4.0), 0.7)
hit(20.4, 0.7, 0.3); hit(22.6, 0.8, 0.4); put(dry, 23.0, riser(1.8, 150, 3000), 0.9)
# team: full beat, 120 bpm
for i in range(int((38.0 - 24.8) / 0.25)):
    at = 24.8 + i * 0.25
    put(dry, at, pluck(note(SEQ[i % 8])), 0.42, pan=0.3 if i % 2 else -0.3)
    if i % 2 == 0: put(dry, at, taiko(0.95 if i % 4 == 0 else 0.6), 0.7)
for b in range(7): put(wet, 24.8 + b * 2, pad([note(n) for n in PROG[b % 4]], min(2.6, 38.0 - 24.8 - b * 2)), 0.6)
for at in (24.8, 28.8, 32.4, 36.2):
    put(dry, at, braam(43.65, 2.2), 0.6); hit(at, 1.1, 0.5); put(dry, at + 0.15, snap(), 0.5)
for at in (27.0, 31.2, 34.4): put(dry, at - 0.1, whoosh(0.35), 0.6); put(dry, at, impact(0.7), 0.6)
# first a name... four hits, breath between each
for at, f in ((38.0, 36.7), (39.8, 41.2), (41.8, 43.65), (43.6, 49.0)):
    put(dry, at, braam(f, 2.4), 0.8); hit(at, 1.1, 0.5)
for i in range(int((46.4 - 38.0) / 0.25)): put(dry, 38.0 + i * 0.25, tick(i % 2 == 0), 0.6 + 0.4 * i / 34)
for k in range(9): put(dry, 38.0 + k * 0.93, heart(), 0.7)
put(dry, 44.6, riser(1.8, 150, 3400), 0.9)
# montage
for i in range(int((51.4 - 46.4) / 0.25)): put(dry, 46.4 + i * 0.25, taiko(1.0 if i % 2 == 0 else 0.65), 0.85)
for i in range(int((55.0 - 51.4) / 0.125)): put(dry, 51.4 + i * 0.125, taiko(0.5 + 0.5 * i / 29), 0.8)
for i in range(int((55.0 - 46.4) / 0.125)): put(dry, 46.4 + i * 0.125, pluck(note(SEQ[i % 8] + (12 if i > 40 else 0))), 0.45, pan=0.35 if i % 2 else -0.35)
for b in range(4): put(wet, 46.4 + b * 2, pad([note(n) for n in PROG[b % 4]], 2.6), 0.8)
CUTS = [46.4, 47.6, 48.8, 50.0, 51.2, 51.7, 52.2, 52.6, 53.0, 53.3, 53.6, 53.9, 54.1, 54.3, 54.5, 54.7]
for at in CUTS: put(dry, at, whoosh(0.3), 0.5)
for at in CUTS[:5]: hit(at, 1.1, 0.4)
put(dry, 51.2, riser(3.8, 150, 3600), 1.0); hit(55.0, 1.3, 0.6)
# the invitation
put(wet, 55.6, pad([note(n) for n in (50, 57, 62, 65)], 3.0), 0.8); put(dry, 55.6, drone(3.0, 55.0), 0.4)
put(dry, 57.2, riser(1.3, 200, 3000), 0.8)
put(dry, 58.4, braam(43.65, 3.0), 1.0); hit(58.4, 1.4, 0.7)
# drive to the end
beat = 0.46
for i in range(int((70.4 - 60.6) / (beat / 2))):
    at = 60.6 + i * beat / 2
    put(dry, at, taiko(1.0 if i % 4 == 0 else (0.75 if i % 2 == 0 else 0.45)), 0.85)
    put(dry, at, pluck(note([62, 69, 65, 74, 62, 69, 65, 77][i % 8])), 0.5, pan=0.3 if i % 2 else -0.3)
for b in range(6):
    at = 60.6 + b * beat * 4
    if at < 70.0: put(wet, at, pad([note(n) for n in [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]][b % 4]], min(beat * 4 + 0.4, 71.0 - at)), 0.8)
put(dry, 60.6, braam(36.7, 4.0, 700), 0.8); hit(60.6, 1.6, 0.8); put(wet, 60.6, shimmer(5.0), 1.0)
hit(65.0, 1.1, 0.5); hit(66.6, 1.1, 0.5); hit(70.4, 1.6, 0.9)

ir_t = t_(2.8)
ir = np.stack([rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.7) for _ in range(2)], 1)
ir = lp(ir.T, 5000).T * 0.04
wet_r = np.stack([fftconvolve(wet[:, c] + dry[:, c] * 0.25, ir[:, c])[:N] for c in range(2)], 1)
score = dry + wet * 0.6 + wet_r
VO = {"a1": 0.8, "a2": 5.7, "a3": 9.1, "a4": 12.7, "a5": 16.5, "a6": 20.7, "a7": 25.1, "a8": 28.9, "a9": 32.8,
      "b1": 38.2, "b2": 39.95, "b3": 41.95, "b4": 43.75, "b5": 55.3, "b7": 58.5, "b6": 61.0}
for k, at in VO.items():
    x, sr = sf.read(f"{sys.argv[1]}/vo_{k}.wav")
    put(vo, at, x / (np.abs(x).max() + 1e-9) * 0.8, 1.0)
venv = lp(np.abs(vo[:, 0]), 6, 1) * 6
duck = 1 - 0.6 * np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
fade = np.clip((DUR - np.arange(N) / SR) / 1.0, 0, 1)
mix = (score * 0.5 * duck[:, None] + vo * 1.3) * fade[:, None]
mix /= max(1e-9, np.abs(mix).max()) / 0.95
sf.write(sys.argv[2], mix.astype(np.float32), SR)
print("ok", len(mix) / SR)
