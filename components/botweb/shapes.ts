/** Openings cut in the wall, one per concept site. Every outline has the same number of points, so one can turn into the next. */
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
const curve = (f: (t: number) => Pt): Pt[] => Array.from({ length: 200 }, (_, i) => f((i / 200) * Math.PI * 2));

/** Coordinates run from about -0.5 to 0.5 of the opening's height. */
export const shapes: Record<string, Pt[]> = {
  bean: trace(curve((t) => { const x = Math.cos(t), y = Math.sin(t); const X = x * 0.56, Y = y * 0.35 * (1 + 0.2 * x * x) + 0.12 * x * x - 0.05; return [X * 0.92 - Y * 0.38, X * 0.38 + Y * 0.92]; })),
  carafe: trace(mirror(round([[0.15, -0.5], [0.115, -0.4], [0.1, -0.3], [0.115, -0.2], [0.17, -0.1], [0.25, 0.01], [0.3, 0.12], [0.315, 0.24], [0.29, 0.36], [0.24, 0.45], [0.18, 0.5]]))),
  sheet: trace([[-0.27, -0.49], [0.37, -0.42], [0.27, 0.49], [-0.37, 0.42]]),
  core: trace([...Array.from({ length: 30 }, (_, i): Pt => { const a = Math.PI + (i / 29) * Math.PI; return [Math.cos(a) * 0.15, -0.46 + Math.sin(a) * 0.045]; }), ...Array.from({ length: 30 }, (_, i): Pt => { const a = (i / 29) * Math.PI; return [Math.cos(a) * 0.15, 0.46 + Math.sin(a) * 0.045]; })]),
};

/** A rectangle of w by h in pixels, met by the same rays. The nearest rays are pulled onto the four corners. */
export function frame(w: number, h: number): Pt[] {
  const p = trace([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]);
  for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const X = (cx * w) / 2, Y = (cy * h) / 2; let k = 0, d = Infinity;
    p.forEach(([x, y], i) => { const e = Math.hypot(x - X, y - Y); if (e < d) { d = e; k = i; } });
    p[k] = [X, Y];
  }
  return p;
}
