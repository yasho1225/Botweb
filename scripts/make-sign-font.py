"""Turns the sign's typeface into the small outline file the 3D scene reads.
Usage: python3 scripts/make-sign-font.py BowlbyOne-Regular.ttf public/fonts/sign.json
Source: Bowlby One, SIL Open Font License: https://github.com/google/fonts/tree/main/ofl/bowlbyone
The license reserves that name for the original, so the outline file is called BotWeb Sign.
"""
import json, sys
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()


class Outline(BasePen):
    def __init__(self, g):
        super().__init__(g)
        self.out = []

    def _moveTo(self, p): self.out += ["m", *p]
    def _lineTo(self, p): self.out += ["l", *p]
    def _qCurveToOne(self, c, p): self.out += ["q", *p, *c]
    def _curveToOne(self, a, b, p): self.out += ["b", *p, *a, *b]


out = {}
for code in list(range(0x21, 0x7F)) + list(range(0xA1, 0x180)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D]:
    ch = chr(code)
    # The sign is all capitals.
    if code in cmap and ch.upper() == ch:
        pen = Outline(glyphs)
        glyphs[cmap[code]].draw(pen)
        out[ch] = {"ha": glyphs[cmap[code]].width, "o": " ".join(str(round(v)) if not isinstance(v, str) else v for v in pen.out)}
caps = font["OS/2"].sCapHeight or font["glyf"]["H"].yMax
json.dump({"resolution": font["head"].unitsPerEm, "capHeight": caps, "familyName": "BotWeb Sign", "boundingBox": {"xMin": 0, "xMax": 0, "yMin": 0, "yMax": 0}, "underlineThickness": 0, "space": glyphs["space"].width, "glyphs": out}, open(sys.argv[2], "w"), separators=(",", ":"), ensure_ascii=False)
print(len(out), "glyphs, cap height", caps)
