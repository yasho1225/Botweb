import { sloganShapes } from "./slogan-shapes";

type Point = [number, number];
/** Top left, top right, bottom right and bottom left corners, in a box that is 1000 by 1000. */
type Quad = [Point, Point, Point, Point];
type Command = { op: string; at: number[] };
type Layout = { quad: Quad; rows: [number, number][] };

/** Where a wave is along the slogan (0 left, 1 right) and how much it swells the letters. */
export type Wave = { at: number; swell: number };

const lines: Command[][] = sloganShapes.map((s) =>
  [...s.matchAll(/([MLCZ])([^MLCZ]*)/g)].map((m) => ({ op: m[1], at: m[2] ? m[2].split(" ").map(Number) : [] })),
);

/** Perspective map from the unit square onto four corners, so letters shrink toward the megaphone as if printed on its sound. */
function project([a, b, c, d]: Quad) {
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1];
  const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], k = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / k, h = (dx1 * sy - sx * dy1) / k;
  return (u: number, v: number): Point => {
    const w = g * u + h * v + 1;
    return [((b[0] - a[0] + g * b[0]) * u + (d[0] - a[0] + h * d[0]) * v + a[0]) / w, ((b[1] - a[1] + g * b[1]) * u + (d[1] - a[1] + h * d[1]) * v + a[1]) / w];
  };
}

export const layouts = {
  wide: { quad: [[0, 0], [1000, 600], [985, 1000], [0, 935]], rows: [[0, 0.455], [0.53, 1]] },
  phone: { quad: [[0, 0], [1000, 110], [1000, 930], [0, 1000]], rows: [[0, 0.455], [0.54, 1]] },
} satisfies Record<string, Layout>;

/** The slogan as one SVG path, optionally swollen by waves passing through it. */
export function drawSlogan({ quad, rows }: Layout, waves: Wave[] = []) {
  const map = project(quad);
  let d = "";
  lines.forEach((line, i) => {
    const [top, bottom] = rows[i];
    for (const { op, at } of line) {
      d += op;
      for (let k = 0; k < at.length; k += 2) {
        const u = at[k] / 4000;
        let v = top + ((bottom - top) * at[k + 1]) / 1000;
        for (const w of waves) v = 0.5 + (v - 0.5) * (1 + w.swell * Math.exp(-(((u - w.at) / 0.11) ** 2)));
        const [x, y] = map(u, v);
        d += `${k ? " " : ""}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
    }
  });
  return d;
}
