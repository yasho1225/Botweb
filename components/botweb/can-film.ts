import { createPress } from "./press";

/** How many pictures the camera move has. The first and last are the large stills. */
const COUNT = 60;

/** Which part of the picture stays in view when the window crops it, at the start and at the end: 0 is the left or top, 1 the right or bottom. Keep in step with object-position in botweb.css. */
const FOCUS = { wide: { x: [0.4, 0.12], y: [0.8, 0.4] }, tall: { x: [0.5, 0.5], y: [0.7, 0.7] } } as const;

/**
 * Plays the camera move on a canvas, one picture per step of the scroll, printed as it plays.
 * Pictures load coarse to fine, so a fast scroll always has something close to show.
 */
export function canFilm(canvas: HTMLCanvasElement, shape: "wide" | "tall", still = false) {
  const press = createPress(canvas);
  const frames: (HTMLImageElement | undefined)[] = new Array(COUNT);
  let p = still ? 1 : 0, drawn: HTMLImageElement | undefined, stopped = false;

  const draw = (force = false) => {
    const want = Math.round(p * (COUNT - 1));
    let img: HTMLImageElement | undefined;
    for (let d = 0; d < COUNT && !img; d++) img = frames[want - d] ?? frames[want + d];
    if (!img || (img === drawn && !force)) return;
    drawn = img;
    const at = ([from, to]: readonly [number, number]) => from + (to - from) * p;
    press?.print(img, at(FOCUS[shape].x), at(FOCUS[shape].y));
  };

  const size = new ResizeObserver(() => draw(true));
  size.observe(canvas);

  const add = async (i: number) => {
    const img = new Image();
    img.src = `/botweb/scene/${shape}-${i === 0 ? "first" : i === COUNT - 1 ? "last" : String(i).padStart(2, "0")}.webp`;
    try { await img.decode(); } catch { return; }
    if (stopped) return;
    frames[i] = img;
    draw();
  };
  const load = async () => {
    if (!press) return; // No WebGL, no film: the still print stays.
    await add(still ? COUNT - 1 : 0);
    if (still || stopped) return;
    const order = [COUNT - 1];
    for (const step of [12, 6, 3, 1]) for (let i = step; i < COUNT - 1; i += step) if (!order.includes(i)) order.push(i);
    const next = async () => { for (let i = order.shift(); i !== undefined && !stopped; i = order.shift()) await add(i); };
    await Promise.all([next(), next(), next(), next(), next(), next()]);
  };
  void load();

  return {
    show(to: number) { p = to; draw(); },
    stop() { stopped = true; size.disconnect(); },
  };
}
