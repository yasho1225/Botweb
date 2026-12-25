"""Makes the still version of a three-ink print, with the same numbers as components/botweb/press.ts.

python scripts/print.py picture.png out.webp WIDTH CELL [k]   ("k" prints in black only, on white)
"""
import sys

import numpy as np
from PIL import Image

src, out, width, cell = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
black_only = len(sys.argv) > 5
im = Image.open(src).convert("RGB")
im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
r, g, b = (np.asarray(im).astype("f4") / 255).transpose(2, 0, 1)
high = np.maximum(np.maximum(r, g), b)
gold = np.clip((np.minimum(r, g * 1.25) - b) / np.maximum(high, 0.05) * 1.35, 0, 1)
blue = np.clip((b - r) / np.maximum(high, 0.05) * 1.9, 0, 1)
light = high + (np.minimum(high, g / 0.74) - high) * gold
if black_only:
    light = r * 0.35 + g * 0.55 + b * 0.1
black = np.clip((0.8 - light) / 0.62, 0, 1)
black[black > 0.78] = 1
y, x = np.mgrid[0 : r.shape[0], 0 : r.shape[1]].astype("f4") + 0.5


def dots(cover, turn, shift=0.0):
    c, s = np.cos(turn), np.sin(turn)
    u, v = x - shift, y - shift
    grid = (np.cos((u * c + v * s) / cell * 2 * np.pi) + np.cos((v * c - u * s) / cell * 2 * np.pi)) / 4 + 0.5
    edge = np.clip((cover - (1 - grid) * 0.96 - 0.02) * cell * 1.1 + 0.5, 0, 1)
    return np.where(cover > 0.97, 1, np.where(cover < 0.03, 0, edge))[..., None]


paper = np.array([1, 1, 1] if black_only else [0.953, 0.957, 0.965], "f4")
sheet = np.ones((*r.shape, 3), "f4") * paper
if not black_only:
    sheet *= 1 - dots(gold, 0) * (1 - np.array([1, 0.776, 0.161], "f4") / paper)
    sheet *= 1 - dots(blue, 1.309, cell * 0.2) * (1 - np.array([0.384, 0.714, 1], "f4") / paper)
sheet *= 1 - dots(black, 0.7854) * 0.93
Image.fromarray((np.clip(sheet, 0, 1) * 255).astype("uint8")).quantize(48).convert("RGB").save(out, lossless=True, method=6)
