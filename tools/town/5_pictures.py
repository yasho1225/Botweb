import numpy as np
from PIL import Image

OUT = '../../public/botweb/'


def save(source, name, top, half=False):
    """Stores the square root of the light, so dark parts keep their detail in 8 bits."""
    a = np.load(f'work/{source}.npy').astype('f4')
    if half:
        # Empty pixels between surfaces are left out, or they show up as dark seams.
        four = np.stack([a[::2, ::2], a[1::2, ::2], a[::2, 1::2], a[1::2, 1::2]])
        a = four.sum(0) / np.maximum((four > 0).sum(0), 1)
    v = np.clip(a / top, 0, 1) ** 0.5
    Image.fromarray((v * 255 + 0.5).astype('u1')).save(f'{OUT}{name}.webp', quality=82, method=6)


save('day', 'light-day', 1.4)
save('day', 'light-day-s', 1.4, half=True)
save('night', 'light-night', 0.76)
save('spill', 'light-lamp', 3)
