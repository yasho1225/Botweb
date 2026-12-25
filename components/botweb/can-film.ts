/** How many pictures the camera move has. The first and last are the large stills. */
const COUNT = 60;

/** Which part of the picture stays in view when the window crops its height, at the start and at the end: 0 is the top, 1 the bottom. Keep in step with object-position in botweb.css. */
const FOCUS = { wide: [0.8, 0.4], tall: [0.7, 0.7] } as const;

/**
 * Plays the camera move on a canvas, one picture per step of the scroll.
 * Pictures load coarse to fine, so a fast scroll always has something close to show.
 */
export function canFilm(canvas: HTMLCanvasElement, first: HTMLImageElement, shape: "wide" | "tall") {
  const ctx = canvas.getContext("2d")!;
  const frames: (HTMLImageElement | undefined)[] = new Array(COUNT);
  let p = 0, drawn: HTMLImageElement | undefined, stopped = false;

  const draw = (force = false) => {
    const want = Math.round(p * (COUNT - 1));
    let img: HTMLImageElement | undefined;
    for (let d = 0; d < COUNT && !img; d++) img = frames[want - d] ?? frames[want + d];
    if (!img || (img === drawn && !force)) return;
    drawn = img;
    const W = canvas.width, H = canvas.height, w = img.naturalWidth, h = img.naturalHeight;
    const s = Math.max(W / w, H / h), [from, to] = FOCUS[shape];
    ctx.drawImage(img, (W - w * s) / 2, (H - h * s) * (from + (to - from) * p), w * s, h * s);
  };

  const fit = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    draw(true);
  };
  const size = new ResizeObserver(fit);
  size.observe(canvas);

  const add = async (i: number) => {
    const img = new Image();
    img.src = `/botweb/can/${shape}-${i === COUNT - 1 ? "last" : String(i).padStart(2, "0")}.webp`;
    try { await img.decode(); } catch { return; }
    if (stopped) return;
    frames[i] = img;
    draw();
  };
  const load = async () => {
    try { await first.decode(); } catch { return; } // No first picture, no film: the page still works.
    if (stopped) return;
    frames[0] = first;
    draw();
    const order = [COUNT - 1];
    for (const step of [12, 6, 3, 1]) for (let i = step; i < COUNT - 1; i += step) if (!order.includes(i)) order.push(i);
    const next = async () => { for (let i = order.shift(); i !== undefined && !stopped; i = order.shift()) await add(i); };
    await Promise.all([next(), next(), next(), next(), next(), next()]);
  };
  void load();

  return {
    show(to: number) { p = to; draw(); },
    stop() { stopped = true; size.disconnect(); ctx.clearRect(0, 0, canvas.width, canvas.height); },
  };
}
