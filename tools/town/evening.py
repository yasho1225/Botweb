"""One picture of the whole town for the first three stops, from the pictures film.py renders.

Reads public/botweb/film (wide.webp and its lights), writes the files the page adds up in town.tsx:
lit (everybody home, five o'clock), base (only the hall is lit, no clock hands), hall (the hall alone, cut out,
so it keeps its light while the evening falls) and one light per building. Run from the root of the repository.
"""
import json
import cv2
import numpy as np

SRC, OUT, UP = "tools/town/film", "public/botweb/film", 460  # UP: extra sky above, for tall windows
spots = json.load(open(f"{SRC}/film.json"))["wide"]
a = cv2.imread(f"{SRC}/wide.webp").astype(np.float32)
H, W = a.shape[:2]


def sky(img):
    """The sky goes on upward, a little deeper with every row, without the edge showing."""
    top = cv2.GaussianBlur(cv2.resize(img[:1], (64, 1), interpolation=cv2.INTER_AREA), (0, 0), 14)
    top = cv2.resize(top, (W, 1), interpolation=cv2.INTER_CUBIC)[None, 0] if top.ndim == 3 else top
    t = np.linspace(1, 0, UP)[:, None, None]
    more = top * (1 - 0.34 * t) + np.array([12, 0, -6], np.float32) * t
    more += np.random.default_rng(3).normal(0, 0.8, more.shape)
    out = np.vstack([more, img])
    f = np.clip((np.arange(200) / 200), 0, 1)[:, None, None]
    flat = np.repeat(top, 200, 0)
    out[UP:UP + 200] = flat * (1 - f) + img[:200] * f
    return out


lit = a.copy()
lights = {}
for light in spots["lights"]:
    x, y, w, h = light["box"]
    q = cv2.imread(f"{SRC}/wide-{light['id']}.webp").astype(np.float32)
    x0, y0 = round(x * W), round(y * H)
    w, h = min(W - x0, round(w * W)), min(H - y0, round(h * H))
    lit[y0:y0 + h, x0:x0 + w] += cv2.resize(q, (w, h))
    lights[str(light["id"])] = [round(v, 5) for v in (x0 / W, (y0 + UP) / (H + UP), w / W, h / (H + UP))]

# The clock without its hands. The page draws them, because the hour changes.
base = a.copy()
cx, cy, r = 1616.7, 762.7, 28
face = np.median(a[int(cy) + 6:int(cy) + 14, int(cx) - 14:int(cx) - 6].reshape(-1, 3), 0)
S = 8
m = np.zeros((80 * S, 80 * S), np.float32)
c = (40 + cx - int(cx)) * S, (40 + cy - int(cy)) * S
cv2.circle(m, (int(c[0]), int(c[1])), int((r - 2.2) * S), 1, -1)
ticks = np.zeros_like(m)
for k in range(12):
    s, co = np.sin(k * np.pi / 6), np.cos(k * np.pi / 6)
    p = lambda q: (int(c[0] + s * q * S), int(c[1] - co * q * S))
    cv2.line(ticks, p(20), p(23.5), 0.8, 6)
m, ticks = (cv2.resize(v, (80, 80), interpolation=cv2.INTER_AREA)[..., None] for v in (m, ticks))
box = np.s_[int(cy) - 40:int(cy) + 40, int(cx) - 40:int(cx) + 40]
base[box] = base[box] * (1 - m) + (face * (1 - ticks) + np.array([40, 74, 96], np.float32) * ticks) * m
side = np.zeros((H, W), np.float32)
cv2.ellipse(side, (1562, 765), (3, 26), 0, 0, 360, 1, -1)
side = cv2.GaussianBlur(side, (0, 0), 0.6)[..., None]
base = base * (1 - side) + face * side

mask = np.zeros((H, W), np.float32)
walls = [(98, 480), (115, 350), (275, 350), (275, 172), (383, 172), (384, 350), (525, 350), (547, 487), (541, 625), (98, 625)]
cv2.fillPoly(mask, [np.array([(x + 1280, y + 475) for x, y in walls], np.int32)], 1.0)
mask = cv2.GaussianBlur(mask, (0, 0), 1.6)
glow = np.zeros((H, W), np.float32)
cv2.fillPoly(glow, [np.array([(1330, 1085), (1880, 1085), (1850, 1440), (1375, 1440)], np.int32)], 1.0)
cv2.fillPoly(glow, [np.array([(1320, 985), (1895, 985), (1895, 1110), (1320, 1110)], np.int32)], 1.0)
mask = np.maximum(mask, cv2.GaussianBlur(glow, (0, 0), 24))
X0, X1, Y0 = 1240, 1960, 480
hall = np.dstack([base[Y0:, X0:X1], mask[Y0:, X0:X1] * 255])
lights["hall"] = [round(v, 5) for v in (X0 / W, (Y0 + UP) / (H + UP), (X1 - X0) / W, (H - Y0) / (H + UP))]


def save(name, img, q):
    cv2.imwrite(f"{OUT}/{name}.webp", np.clip(img + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])


big, dark = sky(np.clip(lit, 0, 255)), sky(base)
small = lambda v: cv2.resize(v, (1600, round(1600 * v.shape[0] / W)), interpolation=cv2.INTER_AREA)
save("lit", big, 84), save("lit-s", small(big), 80), save("base", dark, 84), save("base-s", small(dark), 80), save("hall", hall, 88)
at = lambda x, y: [round(x, 5), round((y * H + UP) / (H + UP), 5)]
json.dump({"ratio": W / (H + UP), "clock": [round(cx / W, 5), round((cy + UP) / (H + UP), 5), round(r / W, 5)], "lights": lights}, open("lib/town.json", "w"), indent=1)
print(at(0.766, 0.5907), at(0.257, 0.5652), at(0.4855, 0.593), at(0.4597, 0.5086))
