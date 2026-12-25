/**
 * What moves inside each window. Every concept shows the one thing it does that the others can't: the sun crosses a table of
 * glass, a wall of posters slides by and changes its inks. The ice core simply keeps going down, and the beans are real.
 */
const FRAMES = 12;
const inks = [["#ff4f9a", "#1f3fd1"], ["#ffb511", "#7a49c9"], ["#ff4a34", "#008d92"], ["#ff4f9a", "#1f3fd1"]];

export function glass(el: HTMLElement, tall: boolean) {
  const canvas = el.querySelector("canvas")!, x = canvas.getContext("2d")!, frames: HTMLImageElement[] = [];
  let asked = false, last = -1;
  const load = () => {
    if (asked) return; asked = true;
    // The ends and the middle first, so the light can already travel while the rest arrives.
    [0, 11, 6, 3, 9, 1, 2, 4, 5, 7, 8, 10].forEach((i) => { const m = new Image(); m.src = `/morrow-fen/sun/${tall ? "t" : "w"}${String(i * 2).padStart(2, "0")}.webp`; m.decode().then(() => { frames[i] = m; const at = last; last = -1; if (at >= 0) draw(at); }).catch(() => {}); });
  };
  const near = (i: number) => { for (let d = 0; d < FRAMES; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } };
  const draw = (at: number) => {
    if (Math.abs(at - last) < 0.001) return; last = at;
    const W = Math.round(canvas.clientWidth * Math.min(1.5, devicePixelRatio)), H = Math.round(canvas.clientHeight * Math.min(1.5, devicePixelRatio)); if (!W) return;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const f = at * (FRAMES - 1), i = Math.min(FRAMES - 2, Math.floor(f));
    const put = (m?: HTMLImageElement) => { if (!m) return; const s = Math.max(W / m.width, H / m.height), w = m.width * s, h = m.height * s; x.drawImage(m, (W - w) / 2, tall ? H - h : (H - h) * 0.4, w, h); };
    x.globalAlpha = 1; put(near(i)); x.globalAlpha = f - i; put(near(i + 1)); x.globalAlpha = 1;
    canvas.style.setProperty("--noon", `${Math.round(Math.sin(Math.PI * at) * 100)}%`);
  };
  return { load, draw, reset: () => { last = -1; } };
}

export function posters(el: HTMLElement) {
  let shown = -1;
  return (at: number, px: number, py: number) => {
    const k = Math.min(3, Math.floor(at * 4));
    if (k !== shown) { shown = k; el.style.setProperty("--a", inks[k][0]); el.style.setProperty("--b", inks[k][1]); }
    // The captured wall is larger than the frame, and scrolling slides the rest of it past.
    el.style.setProperty("--x", at.toFixed(4)); el.style.setProperty("--y", (0.5 + 0.5 * Math.sin(at * Math.PI * 1.5 - 1.57)).toFixed(4));
    el.style.setProperty("--sx", `${(px * 10).toFixed(1)}px`); el.style.setProperty("--sy", `${(py * 10).toFixed(1)}px`);
  };
}
