"""Office shelf photo for TR30: removes client names from the binder spines, keeps everything else sharp (no blur boxes).
Each name is refilled from the cloth on both sides of it, spine by spine, plus matching grain.
usage: python3 scripts/v30_office.py <IMG_0463 as jpg> <out.jpg>"""
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1])[500:2910].astype(np.float32)
K = im.shape[1] / 1600  # coordinates below: 1600 px wide copy of the crop
b = lambda x: (x * 1.65 + 900) / K      # measured on an enlarged detail
# (x at the upper rivet, x at the lower rivet), rivet heights, text range
TOP = [(637, 637, 281), (700, 700, 285), (767, 766, 300), (830, 825, 302), (909, 901, 302), (969, 962, 302), (1040, 1033, 302), (1103, 1094, 302), (1168, 1156, 302),
       (1230, 1214, 302), (1296, 1280, 302), (1360, 1342, 302), (1422, 1398, 302), (1500, 1473, 302)]
S = [(b(u), b(l), 348, 489, 359, (y1 * 1.65 + 780) / K, 7.2 if u in (909, 969) else 12.5, 12.5, "LR") for u, l, y1 in TOP]
S += [(u, l, 566, 698, 583, 686, 12.5, 12.5, "LR") for u, l in ((281.3, 300.5), (325.6, 341.5), (367, 381), (405.6, 418), (446, 457), (481.7, 493))]
S += [(u, l, 564, 695, 578, 686, 12.5, 12.5, "LR") for u, l in ((1140, 1130.5), (1178.8, 1165), (1215, 1202), (1245, 1231), (1283.3, 1268.8))]
# two spines half hidden by the chair and by the cupboard door: refill from their visible side only
S += [(516.5, 526, 566, 698, 583, 686, 4.5, 7, "L"), (1103.5, 1093.5, 564, 695, 578, 690, 8.5, 7, "R"), (1316, 1300, 564, 695, 578, 690, 8, 2, "L")]
g8 = im.max(axis=2).astype(np.uint8)
el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
hat = np.maximum(cv2.morphologyEx(g8, cv2.MORPH_TOPHAT, el(41)), cv2.morphologyEx(np.clip(im[..., 2] - im[..., 0] + 60, 0, 255).astype(np.uint8), cv2.MORPH_TOPHAT, el(41)))
ink = cv2.dilate((hat > 13).astype(np.uint8), el(13)).astype(np.float32)
fill, mask = im.copy(), np.zeros(g8.shape, np.float32)
for xu, xl, yu, yl, y0, y1, hl, hr, side in S:
    for y in range(int(y0 * K), int(y1 * K)):
        c = int((xu + (xl - xu) * (y / K - yu) / (yl - yu)) * K)
        c0, c1 = c - int(hl * K), c + int(hr * K)
        L, R = np.median(im[y - 6:y + 7, c0 - 4:c0 + 3], axis=(0, 1)), np.median(im[y - 6:y + 7, c1 - 3:c1 + 4], axis=(0, 1))
        L, R = (R, R) if side == "R" else (L, L) if side == "L" else (L, R)
        w = np.linspace(0, 1, c1 - c0)[:, None]
        fill[y, c0:c1] = L * (1 - w) + R * w
        mask[y, c0:c1] = ink[y, c0:c1]
for x0, y0, x1, y1 in ((1292, 477, 1330, 500), (1342, 479, 1434, 495)):
    x0, y0, x1, y1 = (int(v * K) for v in (x0, y0, x1, y1))
    w = np.linspace(0, 1, y1 - y0)[:, None, None]
    fill[y0:y1, x0:x1] = cv2.blur(im[y0 - 5:y0 + 1, x0:x1], (31, 5)).mean(0)[None] * (1 - w) + cv2.blur(im[y1:y1 + 6, x0:x1], (31, 5)).mean(0)[None] * w
    mask[y0:y1, x0:x1] = ink[y0:y1, x0:x1]
fill += cv2.GaussianBlur(np.random.default_rng(1).normal(0, 1, g8.shape).astype(np.float32), (0, 0), 1.2)[..., None] * 9
m = cv2.GaussianBlur(mask, (0, 0), 1.5)[..., None]
out = np.clip(im * (1 - m) + fill * m, 0, 255).astype(np.uint8)
x, y, w = 500, 100, 3400
cv2.imwrite(sys.argv[2], cv2.resize(out[y:y + w * 9 // 16, x:x + w], (2720, 1530), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 95])
