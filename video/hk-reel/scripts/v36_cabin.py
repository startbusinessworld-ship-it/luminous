"""TR34: the push into the cabin as ONE take, no second shot of the passenger (user, Dec 22). The camera eases to a stop on him while the shade covers the picture.
In-between frames come from the optical flow of neighbouring frames (no new AI generation). usage: python3 scripts/v36_cabin.py <k_in.mp4> <out.mp4>"""
import subprocess, sys
import cv2, numpy as np
IN, OUT = sys.argv[1:3]
START, N = 62.0, 84  # first source frame, output frames (24 fps)
c = cv2.VideoCapture(IN); F = []
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
H, W = F[0].shape[:2]; LAST = len(F) - 1
X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
g = lambda f: cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
flow = lambda a, b: cv2.GaussianBlur(dis.calc(g(a), g(b), None), (0, 0), 4)
at = lambda f, x, y: cv2.remap(f, x, y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
E = N - 1; m = 2 * (LAST - START) - E  # full speed for m frames, then an even slow-down to a stop on the last frame
pos = lambda n: START + n if n <= m else LAST - (E - n) ** 2 / (2 * (E - m))
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-vf", "scale=out_color_matrix=bt709,format=yuv420p",
                      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-crf", "10", "-preset", "fast", OUT], stdin=subprocess.PIPE)
k = -1
for n in range(N):
    s = pos(n); i = min(int(s), LAST - 1); t = s - i
    if t < 0.02 or t > 0.98: im = F[i + round(t)]
    else:
        if i != k: k = i; ab, ba = flow(F[i], F[i + 1]), flow(F[i + 1], F[i])
        im = cv2.addWeighted(at(F[i], X + t * ba[..., 0], Y + t * ba[..., 1]), 1 - t, at(F[i + 1], X + (1 - t) * ab[..., 0], Y + (1 - t) * ab[..., 1]), t, 0)
    p.stdin.write(im.tobytes())
p.stdin.close(); assert p.wait() == 0
