/** The station's own alphabet. Only the stems stretch: bars, corners and gaps keep their size at any height. */
type P = [number, number, number?];

const n = (v: number) => Math.round(v * 10) / 10;
function outline(pts: P[]) {
  let d = "";
  pts.forEach(([x, y, r = 0], i) => {
    if (!r) { d += `${i ? "L" : "M"}${n(x)} ${n(y)}`; return; }
    const [ax, ay] = pts[(i - 1 + pts.length) % pts.length], [bx, by] = pts[(i + 1) % pts.length], la = Math.hypot(ax - x, ay - y) || 1, lb = Math.hypot(bx - x, by - y) || 1, k = Math.min(r, la * 0.5, lb * 0.5);
    d += `${i ? "L" : "M"}${n(x + ((ax - x) / la) * k)} ${n(y + ((ay - y) / la) * k)}Q${n(x)} ${n(y)} ${n(x + ((bx - x) / lb) * k)} ${n(y + ((by - y) / lb) * k)}`;
  });
  return `${d}Z`;
}
const hole = (a: number, b: number, c: number, e: number) => (e > b && c > a ? outline([[a, b], [a, e], [c, e], [c, b]]) : "");

/** Widths in stems. */
const wide = (c: string) => (c === "I" ? 1 : c === "M" || c === "W" ? 4.4 : c === "’" ? 0.9 : c === " " ? 1.2 : 2.72);
export const measure = (text: string, gap = 0.2) => [...text].reduce((s, c) => s + wide(c) + gap, -gap);

export function glyph(c: string, x: number, y: number, s: number, H: number): string {
  const w = wide(c) * s, h = Math.min(s * 0.86, H * 0.21), R = Math.min(s * 1.05, H * 0.32), i = w - s, m = H / 2, a = Math.min(h + H * 0.17, m - h * 0.75), q = Math.min(s * 0.24, H * 0.06), e = H * 0.56, c0 = w / 2 - s / 2, c1 = w / 2 + s / 2;
  const at = (pts: P[], ...holes: string[]) => outline(pts.map(([px, py, r]) => [px + x, py + y, r])) + holes.join("");
  const cut = (l: number, t: number, r: number, b: number) => hole(l + x, t + y, r + x, b + y);
  switch (c) {
    case "A": return at([[0, 0, R], [w, 0, R], [w, H], [i, H], [i, e + h], [s, e + h], [s, H], [0, H]], cut(s, h, i, e));
    case "B": return at([[0, 0], [w, 0, R], [w, m - q], [w - q, m], [w, m + q], [w, H, R], [0, H]], cut(s, h, i, m - h / 2), cut(s, m + h / 2, i, H - h));
    case "C": return at([[0, 0, R], [w, 0, R], [w, a], [i, a], [i, h], [s, h], [s, H - h], [i, H - h], [i, H - a], [w, H - a], [w, H, R], [0, H, R]]);
    case "D": return at([[0, 0], [w, 0, R], [w, H, R], [0, H]], cut(s, h, i, H - h));
    case "E": return at([[0, 0], [w, 0], [w, h], [s, h], [s, m - h / 2], [w * 0.88, m - h / 2], [w * 0.88, m + h / 2], [s, m + h / 2], [s, H - h], [w, H - h], [w, H], [0, H]]);
    case "F": return at([[0, 0], [w, 0], [w, h], [s, h], [s, m - h / 2], [w * 0.88, m - h / 2], [w * 0.88, m + h / 2], [s, m + h / 2], [s, H], [0, H]]);
    case "G": return at([[0, 0, R], [w, 0, R], [w, a], [i, a], [i, h], [s, h], [s, H - h], [i, H - h], [i, m + h * 0.7], [w * 0.52, m + h * 0.7], [w * 0.52, m - h * 0.2], [w, m - h * 0.2], [w, H, R], [0, H, R]]);
    case "H": return at([[0, 0], [s, 0], [s, m - h / 2], [i, m - h / 2], [i, 0], [w, 0], [w, H], [i, H], [i, m + h / 2], [s, m + h / 2], [s, H], [0, H]]);
    case "I": return at([[0, 0], [w, 0], [w, H], [0, H]]);
    case "J": return at([[i, 0], [w, 0], [w, H, R], [0, H, R], [0, H - a], [s, H - a], [s, H - h], [i, H - h]]);
    case "K": return at([[0, 0], [s, 0], [s, m - h * 0.62], [i - s * 0.12, 0], [w, 0], [w - s * 0.72, m], [w, H], [i - s * 0.12, H], [s, m + h * 0.62], [s, H], [0, H]]);
    case "L": return at([[0, 0], [s, 0], [s, H - h], [w, H - h], [w, H], [0, H]]);
    case "M": return at([[0, 0], [w, 0, R], [w, H], [i, H], [i, h], [c1, h], [c1, H], [c0, H], [c0, h], [s, h], [s, H], [0, H]]);
    case "N": return at([[0, 0], [w, 0, R], [w, H], [i, H], [i, h], [s, h], [s, H], [0, H]]);
    case "O": return at([[0, 0, R], [w, 0, R], [w, H, R], [0, H, R]], cut(s, h, i, H - h));
    case "P": return at([[0, 0], [w, 0, R], [w, e + h, R], [s, e + h], [s, H], [0, H]], cut(s, h, i, e));
    case "R": return at([[0, 0], [w, 0, R], [w, m - q], [w - q, m], [w, m + q], [w, H], [i, H], [i, m + h / 2], [s, m + h / 2], [s, H], [0, H]], cut(s, h, i, m - h / 2));
    case "S": return at([[0, 0, R], [w, 0, R], [w, a], [i, a], [i, h], [s, h], [s, m - h / 2], [w, m - h / 2, R], [w, H, R], [0, H, R], [0, H - a], [s, H - a], [s, H - h], [i, H - h], [i, m + h / 2], [0, m + h / 2, R]]);
    case "T": return at([[0, 0], [w, 0], [w, h], [c1, h], [c1, H], [c0, H], [c0, h], [0, h]]);
    case "U": return at([[0, 0], [s, 0], [s, H - h], [i, H - h], [i, 0], [w, 0], [w, H, R], [0, H, R]]);
    case "V": return at([[0, 0], [s, 0], [w / 2, H - h * 1.7], [i, 0], [w, 0], [c1, H], [c0, H]]);
    case "W": return at([[0, 0], [s, 0], [s, H - h], [c0, H - h], [c0, 0], [c1, 0], [c1, H - h], [i, H - h], [i, 0], [w, 0], [w, H, R], [0, H]]);
    case "Y": return at([[0, 0], [s, 0], [s, m - h / 2], [i, m - h / 2], [i, 0], [w, 0], [w, m + h / 2, R], [c1, m + h / 2], [c1, H], [c0, H], [c0, m + h / 2], [0, m + h / 2, R]]);
    case "Q": return at([[0, 0, R], [w, 0, R], [w, H], [c0, H], [0, H, R]], cut(s, h, i, H - h));
    case "X": return at([[0, 0], [s, 0], [w / 2, m - h], [i, 0], [w, 0], [w / 2 + s * 0.62, m], [w, H], [i, H], [w / 2, m + h], [s, H], [0, H], [w / 2 - s * 0.62, m]]);
    case "Z": return at([[0, 0], [w, 0], [w, h * 1.3], [s * 1.1, H - h], [w, H - h], [w, H], [0, H], [0, H - h * 1.3], [w - s * 1.1, h], [0, h]]);
    case "’": return at([[0, 0], [w, 0], [w, h * 0.9], [w * 0.5, h * 1.7], [0, h * 1.7]]);
    default: return "";
  }
}

/** A whole word, exactly as wide and as tall as it is told to be. */
export function word(text: string, W: number, H: number | ((i: number) => number), bottom: number, gap = 0.2) {
  const t = text.toUpperCase(), s = W / measure(t, gap); let x = 0;
  return [...t].map((c, i) => { const h = typeof H === "number" ? H : H(i), d = glyph(c, x, bottom - h, s, h), at = x; x += (wide(c) + gap) * s; return { d, x: at, w: wide(c) * s }; });
}
