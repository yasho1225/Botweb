/** The outline file made by scripts/make-sign-font.py. */
export type SignFont = { resolution: number; capHeight: number; space: number; glyphs: Record<string, { ha: number; o: string }> };
export type Placed = { ch: string; x: number; row: number };
export type Fit = { cap: number; rows: number; width: number; letters: Placed[]; ok: boolean; /** Whether the top row carries accents that stand above it. */ accent: boolean };

const GAP = 0.2;
/** Height of a sign of `rows` rows, in cap heights. */
export const signHeight = (rows: number) => rows + (rows - 1) * GAP;
export const rowBase = (row: number, rows: number) => (rows - 1 - row) * (1 + GAP);

/** Capitals the typeface can draw. Accents it lacks are dropped, and anything else is reported as null. */
function toGlyph(ch: string, font: SignFont) {
  if (font.glyphs[ch]) return ch;
  const bare = ch.normalize("NFD")[0];
  return font.glyphs[bare] ? bare : null;
}

/** Finds the row breaks that let the name stand tallest inside a box. */
export function fit(name: string, font: SignFont, maxW: number, maxH: number, maxCap: number): Fit {
  const raw = [...name.toLocaleUpperCase("en").replace(/ß/g, "SS")].map((c) => (/\s/.test(c) ? " " : toGlyph(c, font)));
  const ok = raw.every((c) => c !== null);
  const words = raw.map((c) => c ?? "").join("").split(" ").filter(Boolean);
  if (!words.length) return { cap: maxCap, rows: 1, width: 0, letters: [], ok: false, accent: false };
  const adv = (c: string) => font.glyphs[c].ha / font.capHeight + 0.03, space = font.space / font.capHeight + 0.12;
  const w = words.map((x) => [...x].reduce((s, c) => s + adv(c), 0));
  const span = (a: number, b: number) => w.slice(a, b).reduce((s, x) => s + x, 0) + (b - a - 1) * space;

  let best: { cap: number; breaks: number[]; width: number } | null = null;
  const search = (from: number, left: number, breaks: number[], widest: number) => {
    if (left === 1) {
      const width = Math.max(widest, span(from, words.length)), rows = breaks.length + 1;
      const cap = Math.min(maxW / width, maxH / signHeight(rows), maxCap);
      if (!best || cap > best.cap * 1.02 || (cap > best.cap * 0.98 && rows === best.breaks.length + 1 && width < best.width)) best = { cap, breaks, width };
      return;
    }
    for (let i = from + 1; i <= words.length - left + 1; i++) search(i, left - 1, [...breaks, i], Math.max(widest, span(from, i)));
  };
  for (let rows = 1; rows <= Math.min(5, words.length); rows++) search(0, rows, [], 0);

  const { cap, breaks, width } = best!, letters: Placed[] = [];
  let row = 0, x = 0;
  words.forEach((word, i) => {
    if (breaks.includes(i)) { row++; x = 0; }
    for (const ch of word) { letters.push({ ch, x, row }); x += adv(ch); }
    x += space;
  });
  return { cap, rows: breaks.length + 1, width, letters, ok, accent: letters.some((l) => l.row === 0 && l.ch.normalize("NFD").length > 1) };
}
