"""TR34: the passenger's small closed-mouth smile without the blink, made only from two existing clips (no new AI generation).
The push into the cabin ends on frame A; the calm smile starts at frame B of the portrait clip, after his blink. An optical-flow move joins A to B,
then the smile is slowed down with the same interpolation. usage: python3 scripts/v36_smile.py <k_in.mp4> <k_face.mp4> <out.mp4>"""
import subprocess, sys
import cv2, numpy as np
IN, FACE, OUT = sys.argv[1:4]
B, JOIN, SLOW, N = 76, 22, 1.9, 104
def frames(p):
    c = cv2.VideoCapture(p); r = []
    while True:
        ok, f = c.read()
        if not ok: return r
        r.append(f)
A, F = frames(IN)[-1], frames(FACE)[B:]
H, W = A.shape[:2]
X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
g = lambda f: cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def flow(a, b): return cv2.GaussianBlur(dis.calc(g(a), g(b), None), (0, 0), 4)
def at(f, x, y): return cv2.remap(f, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def mid(a, b, fab, fba, t):
    p, q = at(a, X + t * fba[..., 0], Y + t * fba[..., 1]), at(b, X + (1 - t) * fab[..., 0], Y + (1 - t) * fab[..., 1])
    return cv2.addWeighted(p, 1 - t, q, t, 0)
# A to B: the camera push (affine) plus the small movement of the head
m = np.zeros((H, W), np.uint8); m[:, :1150] = 255
_, M = cv2.findTransformECC(g(F[0]), g(A), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 300, 1e-6), m, 5)
w = cv2.warpAffine(A, M, (W, H), flags=cv2.INTER_CUBIC + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
r, r2, Mi = flow(F[0], w), flow(w, F[0]), cv2.invertAffineTransform(M)
ap = lambda K, x, y: (K[0, 0] * x + K[0, 1] * y + K[0, 2], K[1, 0] * x + K[1, 1] * y + K[1, 2])
u, v = ap(M, X + r[..., 0], Y + r[..., 1]); fba = np.dstack([u - X, v - Y])
u, v = ap(Mi, X, Y); q = at(r2, u, v); fab = np.dstack([u + q[..., 0] - X, v + q[..., 1] - Y])
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-vf", "scale=out_color_matrix=bt709,format=yuv420p",
                      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-crf", "10", "-preset", "fast", OUT], stdin=subprocess.PIPE)
k, last = -1, None
for n in range(N):
    if n < JOIN: t = n / JOIN; im = mid(A, F[0], fab, fba, t * t * (3 - 2 * t))
    else:
        s = min((n - JOIN) / SLOW, len(F) - 1.001); i = int(s)
        if i != k: k = i; ff, fb = flow(F[i], F[i + 1]), flow(F[i + 1], F[i])
        im = mid(F[i], F[i + 1], ff, fb, s - i)
    p.stdin.write(im.tobytes())
p.stdin.close(); assert p.wait() == 0
