/** One clock for every stretch of road on the page, so a car leaving one section enters the next where it should. */
type Draw = (metres: number) => void;
const draws = new Set<Draw>();
const watchers = new Set<() => void>();
let travelled = 40, speed = 1, moving = true, chosen = false, last = 0, frame = 0;

const tick = (now: number) => {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
  last = now;
  speed += ((moving ? 1 : 0) - speed) * Math.min(1, dt * 2.4); // brakes and pulls away, rather than freezing
  if (!moving && speed < 0.004) speed = 0;
  travelled += dt * speed;
  draws.forEach((d) => d(travelled));
  frame = draws.size && (moving || speed) ? requestAnimationFrame(tick) : 0;
};
const start = () => { if (!frame && draws.size) { last = 0; frame = requestAnimationFrame(tick); } };

export const traffic = {
  join(d: Draw) { draws.add(d); d(travelled); start(); return () => { draws.delete(d); if (!draws.size) { cancelAnimationFrame(frame); frame = 0; } }; },
  watch(f: () => void) { watchers.add(f); return () => { watchers.delete(f); }; },
  moving: () => moving,
  now: () => travelled,
  set(on: boolean) { moving = on; chosen = true; start(); watchers.forEach((f) => f()); },
  /** Visitors who ask for less motion arrive to a road that stands still, unless they have already pressed the button. */
  calm() { if (chosen) return; moving = false; speed = 0; watchers.forEach((f) => f()); },
};
