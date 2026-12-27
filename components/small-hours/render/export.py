"""Turns the renders into the files the site uses."""
import sys, os
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
def slide(base, down, box):
    """The pressed slide is rendered as a small window. Put it back into the whole picture."""
    try: a, b = Image.open(f"{src}/{base}.png").convert("RGB"), Image.open(f"{src}/{down}.png").convert("RGB")
    except FileNotFoundError: return
    if a.size == b.size: return
    a.paste(b, (round(box[0] * a.width), round((1 - box[3]) * a.height))); a.save(f"{src}/{down}-full.png")
slide("hero", "hero-down", (.28, .30, .42, .70)); slide("hero-tall", "hero-tall-down", (.12, .56, .78, .78))
def go(a, b, w=None, q=80, box=None):
    if not os.path.exists(f"{src}/{a}.png"): print("missing", a); return
    i = Image.open(f"{src}/{a}.png").convert("RGB")
    if box: i = i.crop([int(v * s) for v, s in zip(box, (i.width, i.height) * 2)])
    if b in ("lamp", "lamp-down"):      # a little more light where the dark text stands on shaded linen
        y, x = np.mgrid[0:i.height, 0:i.width]; x = x / i.width; y = y / i.height
        g = 1 + .34 * np.exp(-((x - .1) / .17) ** 2 - ((y - .95) / .14) ** 2) + .22 * np.exp(-((x - .08) / .13) ** 2 - ((y - .52) / .13) ** 2)
        i = Image.fromarray(np.clip(np.asarray(i) * g[..., None], 0, 246).astype("uint8"))
    if w: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    i.save(f"{dst}/{b}.webp", quality=q, method=6)
for a, b in (("hero", "lamp"), ("hero-down-full", "lamp-down"), ("hero-dark", "dark"), ("hero-tall", "lamp-tall"), ("hero-tall-down-full", "lamp-tall-down"), ("hero-tall-dark", "dark-tall"), ("trio", "three"), ("back", "back"), ("back-tall", "back-tall")): go(a, b, q=78)
for n in range(1, 13): go(f"move-{n}", f"rack-{n}", q=72)
for f, a in (("first", "hero"), ("waking", "hero-waking"), ("second", "hero-second")):
    go("macro-" + f, "side-" + f, q=78)
    go(a, "face-" + f, 1100, 78, (.27, .02, .73, .98)); go(a, "dot-" + f, 176, 80, (.372, .262, .628, .718))
