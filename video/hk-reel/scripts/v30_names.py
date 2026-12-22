"""Client names on the real company kits: only the letters are softened, just enough not to be read. The card, edges, snaps and light stay as photographed."""
import cv2, numpy as np

def soften_names(im, boxes, sigma, thr=5, ink="light", card=None, gold=False):
    """im: RGB uint8 array, edited in place. boxes: (x0, y0, x1, y1) around the lettering.
    ink: "light" for foil on green card, "dark" for print on paper. card="green": leave alone whatever is not on green card.
    gold: only yellow foil counts (keeps the metal snaps sharp)."""
    for x0, y0, x1, y1 in boxes:
        c = im[y0:y1, x0:x1]
        base = cv2.medianBlur(c, int(min(255, max(31, sigma * 7))) | 1).astype(int)
        diff = (c - base).mean(2)
        letters = ((diff if ink == "light" else -diff) > thr).astype(np.uint8)
        if card == "green":
            green = ((base[..., 1] > base[..., 0] + 4) & (base.mean(2) <= 125)).astype(np.uint8)
            if gold: green = cv2.dilate(green, np.ones((25, 25)))  # reach the names printed next to an edge
            letters[green == 0] = 0
        if gold:
            yellow = c.astype(int) - base
            letters[(yellow[..., 0] - yellow[..., 2] < 6) | (c.mean(2) > 165)] = 0
        # without the card test, a long line that runs along the border of the zone is the edge of a box, not a name
        n, lab, stats, _ = cv2.connectedComponentsWithStats(letters)
        for i in range(1, n if card is None else 1):
            x, y, w, h = stats[i, :4]
            if (y == 0 or x == 0 or y + h == y1 - y0 or x + w == x1 - x0) and max(w / (x1 - x0), h / (y1 - y0)) > 0.6:
                letters[lab == i] = 0
        r = int(sigma * 2.2) | 1
        m = cv2.GaussianBlur(cv2.dilate(letters, np.ones((r, r))).astype(np.float32), (0, 0), sigma * 0.6)[..., None]
        soft = cv2.GaussianBlur(c, (0, 0), sigma).astype(np.float32)
        c[:] = (c * (1 - m) + soft * m + 0.5).clip(0, 255).astype(np.uint8)
