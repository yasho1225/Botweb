"use client";

import { useEffect, useRef, useState } from "react";
import { ArtImage } from "@/components/shared/art-image";
import { useReduced } from "@/components/shared/use-media";

export function DarkRoom() {
  const root = useRef<HTMLElement>(null);
  const [lights, setLights] = useState(false);
  const reduced = useReduced();
  const on = lights || reduced;

  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    let x = innerWidth * 0.2, y = innerHeight * 0.7, tx = innerWidth * 0.5, ty = innerHeight * 0.45, held = performance.now() + 900, raf = 0, seen = true;
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; held = performance.now(); };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!seen) return;
      if (t - held > 3200) {
        // Nobody is holding the lamp, so it swings on its own.
        tx = innerWidth * (0.48 + 0.24 * Math.sin(t / 3100));
        ty = innerHeight * (0.48 + 0.16 * Math.sin(t / 1900 + 1));
      }
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      const flicker = 1 + 0.02 * Math.sin(t / 90) * Math.sin(t / 37);
      el.style.setProperty("--x", `${x.toFixed(1)}px`);
      el.style.setProperty("--y", `${y.toFixed(1)}px`);
      el.style.setProperty("--f", flicker.toFixed(3));
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", move); };
  }, [reduced]);

  return (
    <section ref={root} className="dark" data-on={on || undefined} aria-labelledby="al-title">
      <ArtImage src="/afterlight/threads.webp" tall="/afterlight/threads-tall.webp" priority alt="A visitor in a long coat stands before a glowing sphere drawn in thousands of hanging threads." className="dark-img" />
      <h1 id="al-title"><span aria-hidden className="gh">Afterlight</span><span className="lit">Afterlight</span></h1>
      <div className="dark-foot">
        <p>The museum opens at sunset.<br />Bring your own eyes.</p>
        {!reduced && <button type="button" onClick={() => setLights((v) => !v)} aria-pressed={lights}>{lights ? "Turn the lights off" : "Turn the lights on"}</button>}
      </div>
    </section>
  );
}
