"""v25 (trailer v4): new opening (plane, harbour, Guangzhou, desk alerts, team reveal). Trailer v23/v24 soundtrack instruments: synthesised thriller sound design (drones, ticks, impacts, braams, risers,
ostinato, taiko) + trailer voice lines, mixed to one stereo wav.
usage: python3 scripts/v23_score.py <vo dir with vo_lXX.wav> <out.wav>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 92.0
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
# v24/v3: opening = Hong Kong / China establishing shots with titles, then the problem (alerts), then black.
put(dry, 0.3, braam(36.7, 6.0, 500), 0.45); put(wet, 0.3, impact(0.7), 0.4)
put(dry, 0.0, drone(12.9, 55.0), 0.5)
for at in (5.6, 9.0):
    put(dry, at - 0.5, whoosh(0.7), 0.6); put(dry, at, impact(0.9), 0.7); put(wet, at, impact(0.9), 0.4)
put(dry, 12.6, drone(10.1, 46.25), 0.6)
for k in range(20): put(dry, 12.6 + k * 0.5, tick(k % 2 == 0), 0.6 if k < 9 else 0.9)
for at in (17.1, 18.8, 20.8):
    put(dry, at, impact(1.0), 0.95); put(wet, at, impact(1.0), 0.5); put(dry, at, glitch(), 0.8)
put(dry, 21.2, riser(1.5), 0.9)
put(dry, 22.7, impact(1.4), 1.1); put(wet, 22.7, impact(1.4), 0.7)
t = t_(1.6); put(dry, 22.8, np.sin(2 * np.pi * 5800 * t) * np.minimum(1, t / 0.4) * np.minimum(1, (1.6 - t) / 0.4) * 0.02)
# team reveal: heartbeat
put(wet, 24.4, impact(0.9), 0.7); put(dry, 24.4, whoosh(0.5), 0.5)
for k in range(4): put(dry, 24.4 + k * 0.8, heart(), 0.7)
seq = [62, 65, 69, 65, 62, 65, 70, 65]
prog = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]
for i in range(int((66.0 - 27.6) / 0.25)):
    at = 27.6 + i * 0.25
    g = 0.45 if at < 35.6 else (0.6 if at < 51.6 else 0.8)
    put(dry, at, pluck(note(seq[i % 8] - 12)), g, pan=0.25 if i % 2 else -0.25)
for b in range(int((66.0 - 27.6) / 2.0) + 1):
    at = 27.6 + b * 2.0
    d = min(2.6, 66.2 - at)
    if d > 0.3: put(wet, at, pad([note(n) for n in prog[b % 4]], d), 0.45 if at < 51.6 else 0.7)
for at in (27.6, 29.6, 31.6, 33.6): put(dry, at, impact(0.8), 0.75); put(dry, at, snap(), 0.5)
# services: steady kick on every beat (120 bpm)
for i in range(int((51.6 - 35.6) / 0.5)):
    put(dry, 35.6 + i * 0.5, taiko(0.8 if i % 2 == 0 else 0.5), 0.6)
for at in (37.2, 40.0, 42.0, 45.2, 48.4): put(dry, at, impact(0.9), 0.7)
# montage: accelerate 8ths -> 16ths, riser into silence at 66
for i in range(int((57.0 - 51.6) / 0.5)): put(dry, 51.6 + i * 0.5, taiko(1.0 if i % 2 == 0 else 0.7), 0.85)
for i in range(int((63.0 - 57.0) / 0.25)): put(dry, 57.0 + i * 0.25, taiko(1.0 if i % 2 == 0 else 0.6), 0.85)
for i in range(int((66.0 - 63.0) / 0.125)): put(dry, 63.0 + i * 0.125, taiko(0.5 + 0.5 * i / 24), 0.8)
CUTS = [51.6, 52.8, 54.0, 55.0, 56.0, 57.0, 57.75, 58.5, 59.25, 59.75, 60.25, 60.75, 61.25, 61.75, 62.25, 62.75,
        63.25, 63.5, 63.75, 64.0, 64.25, 64.5, 64.75, 65.0, 65.25]
for at in CUTS: put(dry, at, whoosh(0.3), 0.5)
for at in (57.0, 58.5, 59.75, 60.75): put(dry, at, impact(1.0), 0.9)
put(dry, 62.0, riser(4.0, 150, 3400), 1.0)
put(dry, 66.0, impact(1.3), 0.7); put(wet, 66.0, impact(1.3), 0.6)
# three titles
for at, f in ((66.8, 43.65), (68.4, 41.2), (70.0, 36.7)):
    put(dry, at, braam(f, 3.5), 1.0); put(wet, at, braam(f, 3.5), 0.5); put(dry, at, impact(1.2), 0.9)
# drive to the end: 130 bpm-ish 8ths, ostinato, pads, logo hit, CTA
beat = 0.46
for i in range(int((90.4 - 72.0) / (beat / 2))):
    at = 72.0 + i * beat / 2
    if at >= 76.8 and at < 77.4: continue
    put(dry, at, taiko(1.0 if i % 4 == 0 else (0.75 if i % 2 == 0 else 0.45)), 0.85 if at < 77 else 0.95)
    put(dry, at, pluck(note([62, 69, 65, 74, 62, 69, 65, 77][i % 8])), 0.5, pan=0.3 if i % 2 else -0.3)
for b in range(9):
    at = 72.0 + b * beat * 4
    if at < 90.0: put(wet, at, pad([note(n) for n in [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]][b % 4]], beat * 4 + 0.4), 0.8)
put(dry, 75.4, riser(1.6, 200, 3000), 0.9)
put(dry, 77.0, impact(1.6), 1.15); put(wet, 77.0, impact(1.6), 0.8); put(dry, 77.0, braam(36.7, 4.0, 700), 0.7)
put(wet, 77.0, shimmer(5.0), 1.0)
for at in (83.0, 88.4): put(dry, at, impact(1.1), 0.9)
put(dry, 90.4, impact(1.6), 1.15); put(wet, 90.4, impact(1.6), 0.8)

ir_t = t_(2.8)
ir = np.stack([rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.7) for _ in range(2)], 1)
ir = lp(ir.T, 5000).T * 0.04
wet_r = np.stack([fftconvolve(wet[:, c] + dry[:, c] * 0.25, ir[:, c])[:N] for c in range(2)], 1)
score = dry + wet * 0.6 + wet_r
VO = {"o1": 1.0, "o2": 6.0, "o3": 9.4, "o4": 12.9, "o5": 17.0, "o6": 22.9, "o7": 24.8, "v06": 35.8, "v07": 39.0, "v08": 42.2,
      "v09": 45.4, "v10": 48.6, "v11": 52.0, "v12": 72.4, "v13": 78.0}
for k, at in VO.items():
    x, sr = sf.read(f"{sys.argv[1]}/vo_{k}.wav")
    put(vo, at, x, 1.0)
venv = lp(np.abs(vo[:, 0]), 6, 1) * 6
duck = 1 - 0.6 * np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
mix = score * 0.5 * duck[:, None] + vo * 1.2
mix /= max(1e-9, np.abs(mix).max()) / 0.95
sf.write(sys.argv[2], mix.astype(np.float32), SR)
print("ok", len(mix) / SR)
