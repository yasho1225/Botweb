"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReduced } from "@/components/shared/use-media";

/** Three made-up groups. Each has a paper flyer and the website it could become, drawn in the same box. */
const groups: { id: string; name: string; when: string; web: string; act: string; art: ReactNode }[] = [
  {
    id: "robot", name: "Pine Hill Robotics Club", when: "Tuesdays, room 204. Beginners welcome.", web: "Build your first robot by Friday.", act: "Join us Tuesday",
    art: <><path d="M60 8v14" /><circle cx="60" cy="7" r="5" className="c2" /><rect x="24" y="22" width="72" height="50" rx="7" className="c1" /><circle cx="45" cy="45" r="9" className="c0" /><circle cx="75" cy="45" r="9" className="c0" /><path d="M46 62h28M14 38v18M106 38v18" /><rect x="38" y="78" width="44" height="14" className="c2" /></>,
  },
  {
    id: "pantry", name: "Elm Street Pantry", when: "Groceries every Saturday, 9 to noon.", web: "Groceries for every neighbor, every Saturday.", act: "Plan a visit",
    art: <><rect x="10" y="32" width="28" height="52" className="c1" /><rect x="10" y="44" width="28" height="24" className="c0" /><path d="M59 84c-10-11-15-27-8-38 4-6 13-6 17 0 6 11 1 27-9 38z" className="c2" /><path d="M59 42c-2-11-9-15-15-16m15 16c0-12 3-18 8-22m-6 22c3-9 9-13 15-13" className="line" /><path d="M80 54h34l-5 30H85z" className="c3" /><path d="M84 54c0-15 26-15 26 0" className="line" /></>,
  },
  {
    id: "dog", name: "Riverside Dog Rescue", when: "Meet the dogs. Sundays at the park.", web: "Biscuit is looking for a couch.", act: "Meet the dogs",
    art: <><path d="M30 26C14 22 8 40 12 58c4 8 14 6 18-2z" className="c2" /><path d="M90 26c16-4 22 14 18 32-4 8-14 6-18-2z" className="c2" /><path d="M28 34c0-26 64-26 64 0 4 34-10 56-32 56S24 68 28 34z" className="c1" /><path d="M44 62c0-14 32-14 32 0 2 16-6 24-16 24s-18-8-16-24z" className="c0" /><circle cx="45" cy="44" r="4" className="ink" /><circle cx="75" cy="44" r="4" className="ink" /><path d="M52 60h16l-8 9z" className="ink" /><path d="M60 69v7" /></>,
  },
];

function Sheet({ web }: { web?: boolean }) {
  return (
    <>
      {groups.map((g) => (
        <div key={g.id} className={`bd bd-${g.id} ${web ? "bd-web" : "bd-paper"}`}>
          {web && <i className="bd-bar"><b /><b /><b /></i>}
          <strong>{web ? g.web : g.name}</strong>
          <svg viewBox="0 0 120 94">{g.art}</svg>
          <span>{web ? g.act : g.when}</span>
        </div>
      ))}
    </>
  );
}

/** The mission as a picture: move the lens over a paper flyer and see the website it becomes. */
export function Board() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    let x = 0.46, y = 0.45, tx = x, ty = y, r = 0.1, tr = 0.27, held = 0, raf = 0, visible = true;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      if (px < -0.05 || px > 1.05 || py < -0.05 || py > 1.05) return;
      tx = px; ty = py; tr = 0.31;
      held = performance.now();
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (t - held > 2600) {
        // On its own, the lens visits each flyer in turn.
        tx = 0.5 + 0.27 * Math.sin(t / 2600);
        ty = 0.5 + 0.2 * Math.cos(t / 1900);
        tr = 0.27;
      }
      x += (tx - x) * 0.08; y += (ty - y) * 0.08; r += (tr - r) * 0.06;
      el.style.setProperty("--x", `${(x * 100).toFixed(2)}%`);
      el.style.setProperty("--y", `${(y * 100).toFixed(2)}%`);
      el.style.setProperty("--r", `${(r * el.offsetWidth).toFixed(1)}px`);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", move); };
  }, [reduced]);

  return (
    <div className="board-wrap">
      <div className="board" ref={root} data-still={reduced || undefined} role="img" aria-label="Paper flyers for a robotics club, a food pantry and a dog rescue. A lens moves over them and shows each one as a website.">
        <div className="board-layer"><Sheet /></div>
        <div className="board-layer board-color"><Sheet web /></div>
        <span className="lens" />
      </div>
      <p className="board-note">Example groups we made up.</p>
    </div>
  );
}
