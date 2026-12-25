"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { parts, type PartId } from "./parts";
import type { Toaster } from "./toaster";

gsap.registerPlugin(ScrollTrigger);

/** A toaster on a cutting mat. Drag to turn it; scroll and it comes apart, every piece in its own square. */
export function Bench() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), labels = useRef<HTMLUListElement>(null);
  const toaster = useRef<Toaster>(null), reduced = useReduced();
  const [picked, setPicked] = useState<PartId>("fuse");
  const part = parts.find((p) => p.id === picked)!;

  useEffect(() => {
    let dead = false, off = () => {};
    import("./toaster").then(({ Toaster: Make }) => {
      if (dead || !canvas.current || !root.current) return;
      let t: Toaster;
      try { t = new Make(canvas.current); } catch { root.current.dataset.flat = ""; return; }
      toaster.current = t;
      t.onFrame = (at) => labels.current?.querySelectorAll<HTMLElement>("li").forEach((li) => { const [x, y] = at(li.dataset.part as PartId); li.style.transform = `translate(${x}px, ${y}px)`; });
      const show = () => { root.current?.toggleAttribute("data-laid", t.progress > 0.84); };
      const ro = new ResizeObserver(() => t.resize()); ro.observe(canvas.current);
      root.current.dataset.ready = "";
      const ctx = gsap.context(() => {
        if (reduced) { t.progress = 1; show(); t.wake(); return; }
        ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => { t.progress = Math.min(1, s.progress / 0.8); show(); t.wake(); } });
        gsap.to(".f-title span", { yPercent: -110, stagger: 0.05, ease: "power2.in", scrollTrigger: { trigger: root.current, start: "top top", end: "22% top", scrub: 0.3 } });
        gsap.to(".f-intro", { autoAlpha: 0, scrollTrigger: { trigger: root.current, start: "2% top", end: "12% top", scrub: true } });
      }, root);
      off = () => { ctx.revert(); ro.disconnect(); t.destroy(); toaster.current = null; };
    });
    return () => { dead = true; off(); };
  }, [reduced]);

  const drag = useRef<number | null>(null);
  return (
    <section ref={root} className="f-bench">
      <div className="f-stage">
        <h1 className="f-title" aria-label="It’s probably just the fuse"><i><span>It’s probably</span></i><i><span>just the fuse</span></i></h1>
        <canvas ref={canvas} aria-hidden="true" onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
          onPointerMove={(e) => { const t = toaster.current; if (!t || drag.current === null || t.progress > 0.3) return; t.turn += (e.clientX - drag.current) * 0.008; drag.current = e.clientX; t.wake(); }} />
        <div className="f-intro">
          <p>Second Fuse is a room above the hardware store with six benches and people who like taking things apart. Bring the broken thing. We’ll fix it with you, not for you.</p>
          <a className="f-btn" href="/second-fuse/fix">What’s wrong with yours?</a>
        </div>
        <ul ref={labels} className="f-labels" aria-label="Parts of a toaster">
          {parts.map((p) => <li key={p.id} data-part={p.id}><button type="button" aria-pressed={picked === p.id} onClick={() => setPicked(p.id)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setPicked(p.id); }}>{p.name}</button></li>)}
        </ul>
        <div className="f-note" aria-live="polite"><h2>{part.name}</h2><p>{part.what}</p></div>
      </div>
    </section>
  );
}
