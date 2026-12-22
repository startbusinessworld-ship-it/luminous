"""TR34: the generated Mercedes clip moves in slow motion by itself; replay it about twice as fast, with a push at the end and the motion blur of a real camera.
In-between frames come from the optical flow of neighbouring frames (no new AI generation). usage: python3 scripts/v37_car.py <k_car.mp4> <out.mp4>"""
import subprocess, sys
import cv2, numpy as np
IN, OUT = sys.argv[1:3]
A, B, N, SUB, SHUTTER = 20.0, 97.0, 43, 5, 0.5  # source frames A to B in N output frames (24 fps); after B a garbled shop sign appears
c = cv2.VideoCapture(IN); F = []
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
H, W = F[0].shape[:2]
X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
g = lambda f: cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
flow = lambda a, b: cv2.GaussianBlur(dis.calc(g(a), g(b), None), (0, 0), 3)
at = lambda f, x, y: cv2.remap(f, x, y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
memo = {}
def frame(s):
    i = min(int(s), len(F) - 2); t = s - i
    if i not in memo: memo[i] = (flow(F[i], F[i + 1]), flow(F[i + 1], F[i]))
    ab, ba = memo[i]
    return cv2.addWeighted(at(F[i], X + t * ba[..., 0], Y + t * ba[..., 1]), 1 - t, at(F[i + 1], X + (1 - t) * ab[..., 0], Y + (1 - t) * ab[..., 1]), t, 0)
pos = lambda n: A + (B - A) * (0.78 * (u := n / (N - 1)) + 0.22 * u ** 3)  # steady, then it accelerates
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-vf", "scale=out_color_matrix=bt709,format=yuv420p",
                      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-crf", "10", "-preset", "fast", OUT], stdin=subprocess.PIPE)
for n in range(N):
    acc = np.zeros((H, W, 3), np.uint16)
    for k in range(SUB): acc += frame(min(pos(n + SHUTTER * k / SUB), len(F) - 1.001))
    p.stdin.write((acc // SUB).astype(np.uint8).tobytes())
p.stdin.close(); assert p.wait() == 0
