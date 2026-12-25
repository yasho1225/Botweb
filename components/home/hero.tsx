"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useId, useRef, useState } from "react";
import { causes } from "@/lib/causes";
import { useReduced } from "@/components/shared/use-media";
import type { PieceField, Rect } from "./pieces";
import { Sketch } from "./sketch";
import { setGroup } from "./group";

gsap.registerPlugin(ScrollTrigger);

const START = "Good causes.";
const rel = (el: Element, base: DOMRect): Rect => { const b = el.getBoundingClientRect(); return { x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height }; };

export function Hero() {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLSpanElement>(null), frame = useRef<HTMLDivElement>(null), field = useRef<PieceField | null>(null);
  const [pick, setPick] = useState(0);
  const [name, setName] = useState("");
  const [ready, setReady] = useState(false);
  const reduced = useReduced();
  const id = useId();
  const cause = causes[pick];
  const now = useRef({ text: START, pick: 0 });

  useEffect(() => {
    let dead = false, off = () => {};
    const boot = async () => {
      const { PieceField } = await import("./pieces");
      const family = getComputedStyle(document.documentElement).getPropertyValue("--gothic").split(",")[0];
      await Promise.all(["900 condensed", "900 normal", "900 expanded"].map((f) => document.fonts.load(`${f} 100px ${family}`)));
      if (dead) return;
      let f: PieceField;
      try { f = new PieceField(canvas.current!, { family, onReady: () => setReady(true) }); } catch { return; }
      field.current = f;
      f.still = reduced;
      const measure = () => {
        const s = stage.current!, b = s.getBoundingClientRect();
        const w = frame.current!, had = w.style.transform;
        w.style.transform = "none";
        f.measure(b.width, b.height, rel(slot.current!, b), rel(w, b));
        w.style.transform = had;
      };
      measure();
      f.shade(causes[now.current.pick].shadow);
      f.say(now.current.text, causes[now.current.pick].sheet);
      let w = innerWidth, h = innerHeight, t = 0;
      const resize = () => {
        // Phone browsers change the height when their bars hide. Only a real change is worth a new layout.
        if (innerWidth === w && Math.abs(innerHeight - h) < 130) return;
        w = innerWidth; h = innerHeight;
        clearTimeout(t); t = window.setTimeout(measure, 120);
      };
      addEventListener("resize", resize);
      off = () => { removeEventListener("resize", resize); clearTimeout(t); };
    };
    boot();
    return () => { dead = true; off(); field.current?.destroy(); field.current = null; };
  }, [reduced]);

  // The word follows the typing, a moment behind.
  useEffect(() => {
    const text = name.trim() || START;
    if (text === now.current.text && pick === now.current.pick) return;
    const swap = pick !== now.current.pick;
    const t = setTimeout(() => {
      now.current = { text, pick };
      field.current?.shade(causes[pick].shadow);
      field.current?.say(text, causes[pick].sheet);
      setGroup(name.trim());
    }, swap ? 0 : 160);
    return () => clearTimeout(t);
  }, [name, pick]);

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => field.current?.progress(s.progress) } });
      tl.to(".loud, .hero-foot", { yPercent: 40, autoAlpha: 0, duration: 0.22, ease: "power1.in" }, 0)
        .fromTo(".hero-frame", { yPercent: 24, scale: 0.55, autoAlpha: 0 }, { yPercent: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 0.28)
        .fromTo(".hero-then", { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.25, ease: "power2.out" }, 0.55)
        .to({}, { duration: 0.12 });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} className="hero" data-cause={cause.id} data-ready={ready || undefined}>
      <div
        ref={stage}
        className="stage"
        onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const b = stage.current!.getBoundingClientRect(); field.current?.pointer(e.clientX - b.left, e.clientY - b.top); }}
        onPointerLeave={() => field.current?.leave()}
      >
        <h1>
          <span ref={slot} className="slot"><span>{START}</span></span>{" "}
          <span className="loud"><span>Loud websites.</span></span>
        </h1>
        <div className="hero-foot">
          <p className="pitch">BotWeb is a group of student volunteers. We design and build complete websites for nonprofits, school clubs and community groups, and we don’t charge for the work.</p>
          <form className="try" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}>
            <label htmlFor={id}>Put your group’s name up there</label>
            <input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="Type a name" autoComplete="off" spellCheck={false} enterKeyHint="done" />
            <fieldset>
              <legend>and build it from what you do</legend>
              {causes.map((c, i) => (
                <label key={c.id} className="chip">
                  <input type="radio" name="cause" checked={i === pick} onChange={() => setPick(i)} />
                  <span style={{ backgroundImage: `url(/pieces/${c.id}-one.webp)` }} />
                  <em>{c.label}</em>
                </label>
              ))}
            </fieldset>
          </form>
          <p className="go"><a className="btn big" href="#start">Start your website</a><a className="link" href="#work">See four example sites</a></p>
        </div>
        <div className="hero-then">
          <h2>We turn what you do into a website.</h2>
        </div>
        <div ref={frame} className="hero-frame" role="img" aria-label={`A quick sketch of a website for ${name.trim() || cause.sketch.name}, with made-up details.`}>
          <Sketch cause={cause} name={name.trim()} />
        </div>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
    </section>
  );
}
