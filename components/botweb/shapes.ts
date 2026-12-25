/** Openings cut in the wall, one per concept site. Each is a closed outline around its own middle. */
export type Pt = [number, number];
const N = 180;

/** Casts N rays from the middle of a closed outline and keeps where each one leaves it. */
function trace(poly: Pt[]): Pt[] {
  return Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a);
    let best = 0;
    for (let j = 0; j < poly.length; j++) {
      const [x1, y1] = poly[j], [x2, y2] = poly[(j + 1) % poly.length], ex = x2 - x1, ey = y2 - y1, det = dx * -ey + dy * ex;
      if (Math.abs(det) < 1e-9) continue;
      const t = (x1 * -ey + y1 * ex) / det, u = (dx * y1 - dy * x1) / det;
      if (t > best && u >= -1e-6 && u <= 1 + 1e-6) best = t;
    }
    return [dx * best, dy * best];
  });
}
/** Rounds a handful of points into a smooth line that still passes through each of them. */
const round = (p: Pt[]): Pt[] => p.slice(1).flatMap((c, i) => { const b = p[i], a = p[i - 1] ?? b, d = p[i + 2] ?? c; return Array.from({ length: 10 }, (_, k): Pt => { const t = k / 10, at = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); return [at(0), at(1)]; }); }).concat([p[p.length - 1]]);
const mirror = (half: Pt[]): Pt[] => [...half, ...half.map(([x, y]): Pt => [-x, y]).reverse()];
const rad = Math.PI / 180;
const bend = (r: number, from: number, to: number): Pt[] => Array.from({ length: 24 }, (_, i) => { const a = (from + ((to - from) * i) / 23) * rad; return [Math.sin(a) * r, 0.5 - Math.cos(a) * r]; });
const cap = (deg: number, side: 1 | -1): Pt[] => Array.from({ length: 14 }, (_, i) => { const a = deg * rad, t = (i / 13) * Math.PI, u = 0.23 * Math.cos(t) * side, v = 0.23 * Math.sin(t) * side; return [Math.sin(a) * (0.5 + u) + Math.cos(a) * v, 0.5 - Math.cos(a) * (0.5 + u) + Math.sin(a) * v]; });

/** Coordinates run from about -0.5 to 0.5 of the opening's height. */
export const shapes: Record<string, Pt[]> = {
  // A kidney: one thick line bent along an arc, with round ends, tipped over a little.
  bean: trace([...bend(0.73, -40, 40), ...cap(40, 1), ...bend(0.27, 40, -40), ...cap(-40, -1)].map(([x, y]): Pt => [x * 0.92 - y * 0.39, x * 0.39 + y * 0.92])),
  carafe: trace(mirror(round([[0.15, -0.5], [0.115, -0.4], [0.1, -0.3], [0.115, -0.2], [0.17, -0.1], [0.25, 0.01], [0.3, 0.12], [0.315, 0.24], [0.29, 0.36], [0.24, 0.45], [0.18, 0.5]]))),
  // Exactly the outline of the staircase poster on the captured wall, so the first thing you see is one whole poster.
  sheet: trace([[-0.363, -0.494], [0.345, -0.506], [0.36, 0.494], [-0.345, 0.506]]),
  core: trace([...Array.from({ length: 30 }, (_, i): Pt => { const a = Math.PI + (i / 29) * Math.PI; return [Math.cos(a) * 0.15, -0.46 + Math.sin(a) * 0.045]; }), ...Array.from({ length: 30 }, (_, i): Pt => { const a = (i / 29) * Math.PI; return [Math.cos(a) * 0.15, 0.46 + Math.sin(a) * 0.045]; })]),
};
