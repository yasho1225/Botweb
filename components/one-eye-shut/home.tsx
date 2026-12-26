"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { PaintTool } from "./paint-tool";
import { spots, type CourtId } from "./places";
import { COURT_LINK, works } from "./work";
import { StepAside, useGrab, useYard, useYardState } from "./yard-view";

gsap.registerPlugin(ScrollTrigger);
const STOPS = ["A", "B", "C", "D", "top", "E"] as const;

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  const yard = useYard();
  const { ready } = useYardState();
  const reduced = useReduced();
  const grab = useGrab();

  // Scrolling is walking. Each section holds one spot; the way to the next lies between them.
  useEffect(() => {
    if (!yard) return;
    const stops = [...root.current!.querySelectorAll<HTMLElement>("[data-stop]")];
    const made = stops.map((el, i) => reduced
      ? ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (s) => { if (s.isActive) { yard.step({ x: 0, y: 0, z: 0 }); yard.stand(spots[STOPS[i]]); } } })
      : i < stops.length - 1 && ScrollTrigger.create({
        trigger: el, start: () => `top+=${window.innerHeight * 0.3} top`, endTrigger: stops[i + 1], end: "top top",
        onUpdate: (s) => { if (s.progress > 0.02 && s.progress < 0.98 && yard.state.aside) yard.step({ x: 0, y: 0, z: 0 }, { soft: true }); yard.walk(i + s.progress); },
      }));
    const at = [...stops].reverse().find((el) => el.getBoundingClientRect().top < window.innerHeight * 0.45);
    if (!at || at === stops[0]) yard.stand(spots.A); else if (reduced) yard.stand(spots[STOPS[stops.indexOf(at)]]);
    ScrollTrigger.refresh();
    return () => made.forEach((t) => t && t.kill());
  }, [yard, reduced]);

  // The opening: the sign looks flat, then you take one step to the side and see that it is not.
  useEffect(() => {
    if (!yard || !ready || reduced || window.scrollY > 40) return;
    const o = { x: 0, y: 0, z: 0 };
    const stop = () => { tl.kill(); off(); if (!yard.state.aside) yard.step({ x: 0, y: 0, z: 0 }, { soft: true }); };
    const events = ["pointerdown", "wheel", "keydown", "touchstart"] as const;
    const off = () => events.forEach((e) => window.removeEventListener(e, stop));
    const put = () => yard.step({ ...o }, { quick: true });
    const tl = gsap.timeline({ delay: 0.5, onComplete: off })
      .to(o, { x: 3.1, y: 1, z: 0.3, duration: 1.3, ease: "power2.inOut", onUpdate: put })
      .to(o, { x: 0, y: 0, z: 0, duration: 1.7, ease: "power3.inOut", onUpdate: put });
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return stop;
  }, [yard, ready, reduced]);

  const [sun, swallow, triangle] = works;
  return (
    <div ref={root} className="home" data-still={reduced || undefined}>
      <section className="stop first" data-stop="A" {...grab}>
        <div className="say">
          <h1>We make pictures that only work from one spot.</h1>
          <p>You’re standing on it. One step to the side and the sign is just paint on some stairs.</p>
          <div className="row"><StepAside court="A" /><Link className="btn plain" href="/one-eye-shut/studio">See how it’s done</Link></div>
        </div>
      </section>
      {[sun, swallow, triangle].map((w) => (
        <section key={w.slug} className={`stop at-${w.court}`} data-stop={w.court} aria-labelledby={`t-${w.slug}`} {...grab}>
          <Still court={w.court} alt={w.alt} />
          <div className="say">
            <h2 id={`t-${w.slug}`}>{w.name}</h2>
            <p>{w.line}</p>
            <div className="row"><StepAside court={w.court} /><Link className="btn plain" href={COURT_LINK[w.court]}>How we made it</Link></div>
          </div>
        </section>
      ))}
      <section className="stop at-top" data-stop="top" aria-labelledby="t-top">
        <div className="say">
          <h2 id="t-top">It’s all one yard</h2>
          <p>Five courts behind our workshop, and five places to stand. From up here not one of the pictures works.</p>
        </div>
        <Labels />
      </section>
      <section className="stop last at-E" data-stop="E" aria-labelledby="t-word">
        <PaintTool />
      </section>
    </div>
  );
}

/** Stands in for the live yard where the browser cannot draw it. */
function Still({ court, alt }: { court: CourtId; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- only shown, and only loaded, without WebGL
  return <img className="still" src={`/one-eye-shut/spot-${court}.webp`} alt={alt} loading="lazy" width={1200} height={750} />;
}

const MIDDLE: Record<CourtId, [number, number]> = { A: [0, 2.2], B: [16, 2.2], C: [32, 2.2], D: [33, 26.5], E: [16, 26.5] };
const SHORT: Record<CourtId, string> = { A: "Sign", B: "Sun", C: "Swallow", D: "Triangle", E: "Your word" };
/** Names lying on the courts, seen from above. */
function Labels() {
  const yard = useYard();
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!yard) return;
    const place = () => {
      const el = list.current;
      if (!el) return;
      const near = yard.state.near === "top";
      el.toggleAttribute("data-on", near);
      if (near) (Object.keys(MIDDLE) as CourtId[]).forEach((id, i) => { const p = yard.project(...MIDDLE[id], 0); (el.children[i] as HTMLElement).style.translate = `${p.x}px ${p.y}px`; });
    };
    place();
    return yard.onFrame(place);
  }, [yard]);
  return <ul className="labels" ref={list}>{(Object.keys(MIDDLE) as CourtId[]).map((id) => <li key={id}><Link href={COURT_LINK[id]} className={`l-${id}`}>{SHORT[id]}</Link></li>)}</ul>;
}
