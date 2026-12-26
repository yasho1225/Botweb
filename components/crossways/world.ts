/**
 * The site is one aerial picture. Everything drawn on top of it (prints, cars, signs) is placed in metres
 * and projected the way the renders were: an orthographic camera tilted 40 degrees, 14 px to the metre.
 * x is metres east of the road's centre line, y metres north, z metres up.
 */
export const PX = 14;
export const WIDTH = 2400;
const NORTH = PX * Math.cos((40 * Math.PI) / 180);
const UP = PX * Math.sin((40 * Math.PI) / 180);

export type Metres = [x: number, y: number];
export type Species = "deer" | "elk" | "wolf" | "cougar" | "squirrel" | "hare";
/** `under` and `up` say how a trail meets the road; `over` climbs the bridge at y = 0. */
export type Ground = "flat" | "over" | "under" | "up";
export type Print = { x: number; y: number; a: number };

export const toScreen = (x: number, y: number, z: number, centre: number): Metres => [WIDTH / 2 + x * PX, centre - y * NORTH - z * UP];

const ease = (a: number) => { const t = Math.min(1, Math.max(0, a)); return t * t * (3 - 2 * t); };
const flare = (x: number) => 12 + (Math.max(0, Math.abs(x) - 12) / 24) ** 1.6 * 9;
const bridge = (x: number, y: number) => 7.6 * (1 - ease((Math.abs(x) - 13) / 29)) * (1 - ease((Math.abs(y) - flare(x)) / 10));
const dip = (x: number) => -4.1 * (1 - ease((Math.abs(x) - 15) / 24));
const rope = (x: number) => 8.6 - 1.1 * (1 - (x / 15) ** 2);

const stride: Record<Species, number> = { deer: 1.75, elk: 2.1, wolf: 1.7, cougar: 1.75, squirrel: 2.1, hare: 2.5 };
const side: Record<Species, number> = { deer: 0.26, elk: 0.34, wolf: 0.12, cougar: 0.24, squirrel: 0, hare: 0 };

/** Walks a smooth line through the points and sets a foot down every stride. */
export function walk(points: Metres[], species: Species, centre: number, ground: Ground = "flat", scale = 1): Print[] {
  const line: Metres[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let s = 0; s < 24; s++) {
      const t = s / 24, q = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
      line.push([q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  line.push(points[points.length - 1]);

  const height = (x: number, y: number) => ground === "over" ? bridge(x, y) : ground === "under" ? dip(x) : ground === "up" && Math.abs(x) < 15.2 ? rope(x) : 0;
  const prints: Print[] = [];
  let gone = 0, n = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], d = Math.hypot(bx - ax, by - ay);
    gone += d;
    if (gone < stride[species] * scale) continue;
    gone = 0; n++;
    if (ground === "under" && Math.abs(bx) < 10.6) continue; // out of sight, beneath the road
    const off = side[species] * (n % 2 ? 1 : -1) * scale, x = bx - ((by - ay) / d) * off, y = by + ((bx - ax) / d) * off;
    const [sx, sy] = toScreen(x, y, height(x, y), centre), [fx, fy] = toScreen(ax, ay, height(ax, ay), centre), [tx, ty] = toScreen(bx, by, height(bx, by), centre);
    prints.push({ x: +sx.toFixed(1), y: +sy.toFixed(1), a: Math.round((Math.atan2(tx - fx, fy - ty) * 180) / Math.PI) });
  }
  return prints;
}
