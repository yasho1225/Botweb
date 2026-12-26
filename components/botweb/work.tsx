"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMedia, useReduced } from "@/components/shared/use-media";
import { demos, earlier } from "@/lib/demos";
import { EnterLink } from "./enter-link";
import type { RipScene } from "./rip-scene";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const last = demos.length - 1;
/** Each poster holds still for the first part of its scroll, so there is time to look and read. */
const pace = (p: number) => { const x = Math.min(last, p * (last + 0.45)), i = Math.floor(x), f = Math.min(1, Math.max(0, (x - i - 0.32) / 0.68)); return i >= last ? last : i + f * f * (3 - 2 * f); };

export function Work() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<RipScene | null>(null);
  const at = useRef(0);
  const [shown, setShown] = useState(0);
  const [live, setLive] = useState(false);
  const reduced = useReduced();
  const tall = useMedia("(max-aspect-ratio: 1/1)");

  useEffect(() => {
    if (reduced) return;
    let dead = false, stop = () => {};
    const go = async () => {
      const { RipScene } = await import("./rip-scene");
      if (dead) return;
      let s: RipScene;
      try { s = new RipScene(canvas.current!); } catch { return; }
      scene.current = s;
      const fit = () => s.resize(canvas.current!.clientWidth, canvas.current!.clientHeight);
      const ro = new ResizeObserver(fit); ro.observe(canvas.current!);
      stop = () => { ro.disconnect(); s.dispose(); scene.current = null; };
      await s.load(demos.map((d) => Object.assign(new Image(), { src: tall ? d.phone : d.cover })));
      if (dead) return;
      fit(); s.set(at.current); setLive(true);
    };
    // The pictures are only fetched when somebody is on the way to them.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: "150% 0px" });
    io.observe(root.current!);
    return () => { dead = true; io.disconnect(); stop(); setLive(false); };
  }, [reduced, tall]);

  useGSAP(() => {
    if (reduced) return;
    const st = ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: (s) => { at.current = pace(s.progress); scene.current?.set(at.current); setShown(Math.round(at.current)); },
    });
    return () => st.kill();
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true });

  const room = () => root.current!.offsetHeight - innerHeight;
  const show = (i: number) => {
    const top = root.current!.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (room() * (i + (i ? 0.12 : 0))) / (last + 0.45), behavior: "smooth" });
  };
  // Pulling the poster is the same as scrolling: both move the one number the tear follows.
  const grab = useRef<{ x: number; y: number; from: number } | null>(null);
  const [holding, setHolding] = useState(false);

  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className="work-head">
        <h2 id="work-title">Four posters deep.</h2>
        <p>We made up four organizations and built each of them a complete website, to show how different yours could be. Pull a poster off the wall to see the next one.</p>
      </div>
      <div className="posters" ref={root} data-live={live || undefined} data-still={reduced || undefined}>
        <div className="posters-pin">
          <canvas
            ref={canvas} aria-hidden data-holding={holding || undefined}
            onPointerDown={(e) => { if (e.pointerType !== "mouse" || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); grab.current = { x: e.clientX, y: e.clientY, from: scrollY }; setHolding(true); }}
            onPointerMove={(e) => { const g = grab.current; if (!g) return; const d = Math.hypot(e.clientX - g.x, e.clientY - g.y) * (e.clientY < g.y - 40 ? -1 : 1); scrollTo({ top: g.from + (d / innerWidth) * (room() / last) * 1.5, behavior: "instant" }); }}
            onPointerUp={() => { if (grab.current && Math.abs(scrollY - grab.current.from) > 40) show(Math.min(last, Math.ceil(at.current - 0.2))); grab.current = null; setHolding(false); }}
          />
          <ol>
            {demos.map((d, i) => (
              <li key={d.slug} data-on={shown === i || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the same file the canvas uses, so it is fetched once */}
                <img src={d.cover} alt={`The first screen of ${d.name}.`} loading="lazy" width={1600} height={1000} />
                <div className="label">
                  <h3>{d.name}</h3>
                  <p>{d.line}</p>
                  <div><EnterLink href={d.href} color={d.color} from=".posters-pin, li" className="btn btn-ink">Open the website</EnterLink><Link href={`/work/${d.slug}`}>How we made it</Link></div>
                  <p className="fine">Concept project. This {d.kind.toLowerCase()} doesn’t exist.</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="pick" role="group" aria-label="Choose a poster">
            {demos.map((d, i) => <button key={d.slug} type="button" aria-pressed={shown === i} onClick={() => show(i)}>{d.name}</button>)}
          </div>
        </div>
      </div>
      <div className="earlier">
        <h3>Still up from before</h3>
        <ul>{earlier.map((p) => <li key={p.name}><a href={p.href}>{p.name}</a><span>{p.line}</span></li>)}</ul>
      </div>
    </section>
  );
}
