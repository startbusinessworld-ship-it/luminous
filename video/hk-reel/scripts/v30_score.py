"""TR30 teaser score (src/v23/teaser.tsx, 36.5 s): soft piano, warm pads, a slow heartbeat; the instruments come from v26_score.py.
usage: python3 scripts/v30_score.py <vo dir with vo_XX.wav> <out.wav> [fr|es|zh]"""
import sys, pathlib
VO_DIR, OUT = sys.argv[1], sys.argv[2]
LANG = sys.argv[3:]
sys.argv = [sys.argv[0], VO_DIR, OUT, "36.5"]
exec(pathlib.Path(__file__).with_name("v26_score.py").read_text().split("# ---------- arrangement")[0])

def piano(n, d=4.0, vel=1.0):
    t = t_(d); f = note(n)
    x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * a * np.exp(-t * (0.8 + 0.55 * k)) for k, a in ((1, 1), (2, 0.42), (3, 0.2), (4, 0.09), (5, 0.04)))
    x += lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.012) * 0.05
    return x * np.minimum(1, t / 0.006) * np.minimum(1, (d - t) / 0.3) * 0.34 * vel
def swell(d):  # air rising into a cut
    t = t_(d); p = t / d
    return bp(rng.standard_normal(len(t)), 500, 5200) * p ** 3 * np.minimum(1, (d - t) / 0.12) * 0.22

BAR = 3.2
CH = [(50, 57, 62, 65), (46, 53, 58, 62), (53, 60, 65, 69), (48, 55, 60, 64)]
put(dry, 0.0, drone(30.9, 35.6), 0.32)
for b in range(10):
    at = 0.6 + b * BAR
    ch = CH[b % 4]; lift = 0.55 + 0.045 * b
    d = min(BAR + 1.2, 30.9 - at)
    if d > 1.5: put(wet, at, pad([note(n) for n in ch], d), 0.5 * lift + 0.15)
    pat = (ch[0], ch[2], ch[3], ch[2] + (12 if b > 4 else 0)) if b > 1 else (ch[0], ch[3])
    for i, n in enumerate(pat):
        tt = at + i * BAR / len(pat)
        if tt < 29.5:
            x = piano(n + 12, 4.0, lift); put(dry, tt, x, 0.55, pan=(-0.2, 0.15, 0.25, -0.1)[i]); put(wet, tt, x, 0.7)
    if 1 < b < 10: put(dry, at, piano(ch[0] - 12, 4.5, 1.0), 0.5)
for k in range(16):  # heartbeat, only under the firm
    at = 7.3 + k * BAR / 2.4
    if at < 28.9: put(dry, at, lp(heart(), 120), 0.34)
for at, g in ((3.9, 0.8), (13.2, 1.0), (18.0, 0.8), (30.8, 1.4)): put(wet, at - 1.6, swell(1.6), g)
for at, g in ((3.9, 0.28), (13.2, 0.34)): put(dry, at, lp(impact(0.8), 140), g); put(wet, at, lp(impact(0.6), 300), g * 0.6)
put(dry, 30.9, lp(impact(1.3), 160), 0.75); put(wet, 30.9, lp(impact(1.0), 500), 0.5)
put(wet, 30.9, shimmer(5.4), 0.9); put(wet, 30.9, pad([note(n) for n in (50, 57, 62, 66, 69)], 5.4), 0.7)
for i, n in enumerate((62, 69, 74, 78)): x = piano(n, 4.8 - i * 0.16, 0.9); put(dry, 30.9 + i * 0.16, x, 0.5); put(wet, 30.9 + i * 0.16, x, 0.8)

ir_t = t_(3.6)
ir = np.stack([rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 1.0) for _ in range(2)], 1)
ir = lp(ir.T, 4200).T * 0.035
wet_r = np.stack([fftconvolve(wet[:, c] + dry[:, c] * 0.2, ir[:, c])[:N] for c in range(2)], 1)
score = dry + wet * 0.45 + wet_r
VO = {"h1": 0.8, "h2": 4.7, "c1": 7.6, "c2": 13.6, "c3": 16, "c4": 18.4, "c5": 21.6, "c6": 25.7, "c7": 31.8}
if len(LANG): VO.update(c1=7.5, c5=21.2, c7=31.7)  # dubbed lines run a little longer (scripts/v31_vo.py)
if LANG == ["fr"]: VO.update(h2=4.8, c1=7.8, c2=13.5, c3=15.95, c5=21.4)  # quicker, more mature voice (scripts/v32_voice.py)
for k, at in VO.items():
    x, sr = sf.read(f"{VO_DIR}/vo_{k}.wav")
    put(vo, at, x / (np.abs(x).max() + 1e-9) * 0.8, 1.0)
venv = lp(np.abs(vo[:, 0]), 4, 1) * 6
duck = 1 - 0.45 * np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
fade = np.clip((DUR - np.arange(N) / SR) / 1.4, 0, 1)
score /= np.abs(score).max()
mix = (score * 0.5 * duck[:, None] + vo * 0.95) * fade[:, None]
mix /= max(1e-9, np.abs(mix).max()) / 0.95
sf.write(OUT, mix.astype(np.float32), SR)
print("ok", len(mix) / SR)
