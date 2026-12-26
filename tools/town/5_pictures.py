import numpy as np
from PIL import Image

OUT = '../../public/botweb/'


def fill(a):
    """Gives every empty pixel the light of its nearest neighbours, so thin edges never pick up black."""
    levels = [(a, (a > 0).astype('f4'))]
    while levels[-1][0].shape[0] > 1:
        v, w = levels[-1]
        n = v.shape[0] // 2
        s = lambda q: q.reshape(n, 2, n, 2).sum((1, 3))
        k = s(w)
        levels.append((s(v * w) / np.maximum(k, 1e-6), (k > 0).astype('f4')))
    v = levels[-1][0]
    for a, w in reversed(levels[:-1]):
        v = np.where(w > 0, a, np.repeat(np.repeat(v, 2, 0), 2, 1))
    return v


def calm(v, rounds=3, edge=.07):
    """Takes the grain out of a soft light. Neighbours count only where the light is about the same, so edges stay."""
    for step in range(rounds):
        total, weight = v.copy(), np.ones_like(v)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy or dx:
                    q = np.roll(v, (dy * (step + 1), dx * (step + 1)), (0, 1))
                    w = np.exp(-((q - v) / edge) ** 2)
                    total += q * w
                    weight += w
        v = total / weight
    return v


def save(source, name, top, half=False, quality=84, soft=False):
    """Stores the square root of the light, so dark parts keep their detail in 8 bits."""
    a = np.load(f'work/{source}.npy').astype('f4')
    if half:
        # Empty pixels between surfaces are left out, or they show up as dark seams.
        four = np.stack([a[::2, ::2], a[1::2, ::2], a[::2, 1::2], a[1::2, 1::2]])
        a = four.sum(0) / np.maximum((four > 0).sum(0), 1)
    a = fill(a)
    v = np.clip(a / top, 0, 1) ** 0.5
    if soft:
        v = calm(v)
    Image.fromarray((v * 255 + 0.5).astype('u1')).save(f'{OUT}{name}.webp', quality=quality, method=6)


if __name__ == '__main__':
    big = np.load('work/sun.npy', mmap_mode='r').shape[0] > 2048
    save('sun', 'light-sun', 1.4, quality=70)
    save('sun', 'light-sun-s', 1.4, half=big, quality=76)
    save('sky', 'light-sky', 1, quality=78)
    save('spill', 'light-lamp', 3, soft=True)
    # phones get every map at half the size
    save('sky', 'light-sky-s', 1, half=True)
    save('spill', 'light-lamp-s', 3, half=True, soft=True)
