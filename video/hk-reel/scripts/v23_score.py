"""Trailer v23 soundtrack: synthesised thriller sound design (drones, ticks, impacts, braams, risers,
ostinato, taiko) + trailer voice lines, mixed to one stereo wav.
usage: python3 scripts/v23_score.py <vo dir with vo_lXX.wav> <out.wav>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
DUR = 90.6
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

# ---------- arrangement (times match src/v23/trailer.tsx) ----------
put(dry, 0.0, drone(4.6, 41.2), 0.12)
put(dry, 4.0, drone(16.0, 55.0), 0.6)
for k in range(8):  put(dry, 4.0 + k, tick(k % 2 == 0), 0.9)
for k in range(15): put(dry, 12.0 + k * 0.5, tick(k % 2 == 0), 0.9)
put(wet, 4.0, impact(0.6), 0.35)
for at in (12.2, 14.4, 16.4):
    put(dry, at, impact(1.0), 0.95); put(wet, at, impact(1.0), 0.5); put(dry, at, glitch(), 0.8)
put(dry, 17.6, riser(2.0), 0.9)
put(dry, 19.6, impact(1.4), 1.1); put(wet, 19.6, impact(1.4), 0.7)
# act 2: heartbeat + braam
for k in range(10): put(dry, 20.2 + k * 0.85, heart(), 0.75)
put(dry, 20.0, drone(9.0, 46.25), 0.55)
put(dry, 26.6, riser(2.0, 120, 1800), 0.8)
put(dry, 28.6, braam(43.65, 5.0), 1.0); put(wet, 28.6, braam(43.65, 5.0), 0.6); put(dry, 28.6, impact(1.2), 0.8)
t = t_(3.0); put(dry, 29.8, np.sin(2 * np.pi * 5800 * t) * np.minimum(1, t / 0.5) * np.minimum(1, (3 - t) / 0.5) * 0.025)
# act 3: the team (ostinato in D minor, 120 bpm)
put(wet, 32.4, impact(0.7), 0.6); put(dry, 32.4, impact(0.7), 0.5)
seq = [62, 65, 69, 65, 62, 65, 70, 65]
prog = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]  # Dm Bb F C
bar = 2.0
for i in range(int((60.0 - 32.4) / 0.25)):
    at = 32.4 + i * 0.25
    g = 0.55 if at < 44 else 0.8
    put(dry, at, pluck(note(seq[i % 8] - 12)), g, pan=0.25 if i % 2 else -0.25)
for b in range(int((60.0 - 32.4) / bar) + 1):
    at = 32.4 + b * bar
    d = min(bar + 0.6, 60.2 - at)
    if d > 0.3: put(wet, at, pad([note(n) for n in prog[b % 4]], d), 0.5 if at < 44 else 0.7)
put(dry, 39.7, impact(1.0), 0.9); put(dry, 39.7, snap(), 0.8)
# act 4: montage drums
for i in range(32):
    at = 44.0 + i * 0.5
    put(dry, at, taiko(1.0 if i % 2 == 0 else 0.6), 0.85)
    if i % 4 == 3: put(dry, at + 0.25, taiko(0.55), 0.8)
for i in range(16): put(dry, 56.0 + i * 0.25, taiko(0.6 + 0.4 * i / 16), 0.8)
for at in (53.5, 54.5, 55.5, 56.25, 57.0, 57.5, 58.0, 58.5, 59.0, 59.25, 59.5, 59.75):
    put(dry, at, whoosh(0.35), 0.6)
put(dry, 56.0, riser(4.0, 150, 3200), 1.0)
# act 5: three braams
put(wet, 60.0, impact(1.0), 0.5)
for at, f in ((61.6, 43.65), (63.8, 41.2), (66.0, 36.7)):
    put(dry, at, braam(f, 4.0 if at < 66 else 5.0), 1.0); put(wet, at, braam(f, 4.0), 0.5); put(dry, at, impact(1.2), 0.9)
# act 6: resolve + logo
put(wet, 68.5, pad([note(n) for n in (50, 57, 62, 65)], 6.0), 0.9)
for i in range(8): put(dry, 68.5 + i * 0.75, pluck(note([74, 77, 81, 77][i % 4]), 0.6), 0.35)
put(dry, 72.5, riser(2.0, 200, 3000), 0.9)
put(dry, 74.5, impact(1.6), 1.15); put(wet, 74.5, impact(1.6), 0.8); put(dry, 74.5, braam(36.7, 6.0, 700), 0.8)
put(wet, 74.5, shimmer(6.0), 1.0)
put(wet, 74.5, pad([note(n) for n in (38, 50, 57, 62, 65, 69)], 7.0), 0.7)
# end: billing block pulse + stinger
put(dry, 81.0, drone(6.0, 36.7), 0.5)
for k in range(6): put(dry, 81.0 + k, tick(k % 2 == 0), 0.7)
put(dry, 86.8, impact(1.2), 1.0); put(dry, 86.8, glitch(), 0.6)
put(dry, 89.2, impact(1.5), 1.1); put(wet, 89.2, impact(1.5), 0.7)

# reverb bus
ir_t = t_(2.8)
ir = np.stack([rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.7) for _ in range(2)], 1)
ir = lp(ir.T, 5000).T * 0.04
wet_r = np.stack([fftconvolve(wet[:, c] + dry[:, c] * 0.25, ir[:, c])[:N] for c in range(2)], 1)
score = dry + wet * 0.6 + wet_r

# voice
VO = {"l01": 7.2, "l02": 12.35, "l03": 20.3, "l04": 23.0, "l05": 25.7, "l06": 30.9, "l07": 33.0, "l08": 36.2,
      "l09": 44.2, "l10": 47.2, "l11": 50.2, "l12": 68.9, "l13": 75.8}
for k, at in VO.items():
    x, sr = sf.read(f"{sys.argv[1]}/vo_{k}.wav")
    put(vo, at, x, 1.0)
venv = lp(np.abs(vo[:, 0]), 6, 1) * 6
duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
mix = score * 0.55 * duck[:, None] + vo * 1.15
mix /= max(1e-9, np.abs(mix).max()) / 0.95
sf.write(sys.argv[2], mix.astype(np.float32), SR)
print("ok", len(mix) / SR)
