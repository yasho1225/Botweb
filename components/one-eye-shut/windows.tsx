"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { spots, type CourtId } from "./places";
import { useGrab, useYard, useYardState, StepAside } from "./yard-view";

type View = { court: CourtId | "top"; off?: { x: number; y: number; z: number }; chalk?: number; fill?: number };

/** A gap in the page through which the live yard is seen from a chosen place. The camera moves while the gap is out of sight. */
export function Opening({ view, label, className = "", children }: { view: View; label: string; className?: string; children?: React.ReactNode }) {
  const yard = useYard();
  const { ready } = useYardState();
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!yard || !ready) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      yard.stand(spots[view.court]);
      yard.step(view.off ?? { x: 0, y: 0, z: 0 }, { quick: true });
      if (view.court === "A") yard.stage("A", view.chalk ?? 0, view.fill ?? 1);
    }, { threshold: 0, rootMargin: "0px" });
    io.observe(el.current!);
    return () => io.disconnect();
  }, [yard, ready, view]);
  return <section ref={el} className={`opening ${className}`} aria-label={label}>{children}</section>;
}

/** The first screen of a project: the picture, its name, and a way to walk off the spot. */
export function WorkOpening({ court, alt, children }: { court: Exclude<CourtId, "E">; alt: string; children: React.ReactNode }) {
  const grab = useGrab();
  const [view] = useState<View>({ court });
  return (
    <Opening view={view} label={alt} className={`stop at-${court}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- only shown without WebGL */}
      <img className="still" src={`/one-eye-shut/spot-${court}.webp`} alt="" loading="lazy" width={1200} height={750} />
      <div className="field" {...grab} />
      <div className="say">{children}<div className="row"><StepAside court={court} /></div></div>
    </Opening>
  );
}

const STEPS = [
  { t: "Choose the spot", d: "We look for a place where people already stop: a doorway, a crossing, row H. Eye height is 1.65 metres unless the picture is for children.", chalk: 0, fill: 0, off: 0 },
  { t: "Chalk it at night", d: "A projector stands on the spot and throws the drawing across everything. We trace it in chalk, on ladders, until it gets light.", chalk: 1, fill: 0, off: 0 },
  { t: "Paint what the light touched", d: "Two people paint. A third stands on the spot with one eye shut and says left a bit.", chalk: 1, fill: 0.52, off: 0 },
  { t: "Take the projector away", d: "Now anybody can stand there. We leave a mark on the floor, and the rest of the room gets the pieces.", chalk: 0, fill: 1, off: 3.4 },
] as const;

/** How a picture gets into a yard, done in the real yard as you read. */
export function Making() {
  const yard = useYard();
  const { ready } = useYardState();
  const reduced = useReduced();
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (!yard || !ready) return;
    const items = [...root.current!.querySelectorAll("li")];
    const now = { chalk: 0, fill: 0 };
    let raf = 0, last = -1;
    const ease = (to: (typeof STEPS)[number]) => {
      cancelAnimationFrame(raf);
      const from = { ...now }, t0 = performance.now(), run = (t: number) => {
        const k = reduced ? 1 : Math.min(1, (t - t0) / 1100), e = 1 - (1 - k) ** 3;
        now.chalk = from.chalk + (to.chalk - from.chalk) * e; now.fill = from.fill + (to.fill - from.fill) * e;
        yard.stage("A", now.chalk, now.fill);
        if (k < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    };
    const look = () => {
      const r = root.current!.getBoundingClientRect(), mid = window.innerHeight * 0.6;
      if (r.bottom < 0 || r.top > window.innerHeight) { last = -1; return; }
      const i = Math.max(0, items.findLastIndex((el) => el.getBoundingClientRect().top < mid));
      if (i === last) return;
      if (last === -1) yard.stand(spots.A);
      last = i; setOn(i); ease(STEPS[i]);
      yard.step({ x: STEPS[i].off, y: STEPS[i].off * 0.35, z: 0 }, { soft: true });
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => { window.removeEventListener("scroll", look); cancelAnimationFrame(raf); yard.stage("A", 0, 1); yard.step({ x: 0, y: 0, z: 0 }, { quick: true }); };
  }, [yard, ready, reduced]);
  return (
    <section ref={root} className="making" aria-labelledby="making-t">
      <h2 id="making-t">How a picture gets into a yard</h2>
      <ol>{STEPS.map((s, i) => <li key={s.t} data-on={on === i || undefined}><div><h3>{s.t}</h3><p>{s.d}</p></div></li>)}</ol>
    </section>
  );
}
