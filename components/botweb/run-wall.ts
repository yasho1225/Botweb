import type { Wall } from "./wall";

/** Runs a wall only while it can be seen. Leaves sway at 30 frames a second, and the pointer nudges the sun. */
export function runWall(host: HTMLElement, wall: Wall, paint: () => void, still: boolean) {
  let raf = 0, seen = false, ready = false, last = 0, hot = 0, tx = 0, ty = 0;
  const s = wall.state;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < (now < hot ? 12 : 32)) return;
    last = now;
    s.sunX += (tx - s.sunX) * 0.07; s.sunY += (ty - s.sunY) * 0.07;
    wall.render(now / 1000);
  };
  const go = () => { if (ready && seen && !still && !raf && !document.hidden) raf = requestAnimationFrame(frame); };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };
  const once = () => { if (ready) wall.render(1.7); };
  const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; hot = performance.now() + 900; };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); else halt(); }, { rootMargin: "10% 0px" });
  const ro = new ResizeObserver(() => { if (ready) { paint(); once(); } });
  const vis = () => (document.hidden ? halt() : go());
  return {
    start() {
      ready = true; hot = performance.now() + 2600; paint(); once(); io.observe(host); ro.observe(host);
      if (!still) { host.addEventListener("pointermove", move, { passive: true }); document.addEventListener("visibilitychange", vis); }
    },
    wake() { hot = performance.now() + 400; },
    repaint() { if (ready) { paint(); if (still) once(); } },
    stop() { halt(); io.disconnect(); ro.disconnect(); host.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", vis); },
  };
}
