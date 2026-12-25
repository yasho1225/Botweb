"use client";

import { useEffect, useRef, useState } from "react";
import { species } from "@/components/wild-signal/data";
import { useReduced } from "@/components/shared/use-media";
import type { ProjectSlug } from "@/lib/projects";
import { useGroup } from "./group";
import s from "./moment.module.css";

/* One thing from each example site, taken out so it can be tried on its own. */
/* eslint-disable @next/next/no-img-element */

/** How far a tall section has been scrolled through, 0 to 1, as --t. */
function useTravel() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const read = () => { const r = ref.current!.getBoundingClientRect(); ref.current!.style.setProperty("--t", String(Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight))))); };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);
  return ref;
}

function Lamp() {
  const [lit, setLit] = useState(false);
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <section className={s.lamp} data-tone="light" data-lit={lit || undefined} onPointerMove={move} onPointerDown={move} aria-label="Carry the lamp">
      <img src="/afterlight/moon.webp" alt="A gallery at night with a great pale moon hanging in it." loading="lazy" />
      <div className={s.say}><p>The room is there. Move your light around to find it.</p><button type="button" className="solid" aria-pressed={lit} onClick={() => setLit(!lit)}>{lit ? "Turn the lights off" : "Turn the lights on"}</button></div>
    </section>
  );
}

function Road() {
  const ref = useTravel(), name = useGroup().trim();
  return (
    <section ref={ref} className={s.road} data-tone="light" aria-label="Paint on the road">
      <div>
        <img src="/outpace/dawn-road.webp" alt="" loading="lazy" />
        <p className={s.paint}><span>{name || "Keep going"}</span></p>
      </div>
    </section>
  );
}

function Dial() {
  const [v, setV] = useState(0), at = Math.round(v), one = species[at];
  return (
    <section className={s.dial} data-tone="light" aria-label="Turn the dial">
      {species.map((a, i) => <img key={a.slug} src={a.image} alt={i === at ? a.alt : ""} loading="lazy" style={{ opacity: Math.max(0, 1 - Math.abs(v - i)), objectPosition: a.pos }} />)}
      <div className={s.say}>
        <p className={s.beast}>{one.name}</p>
        <input type="range" min={0} max={species.length - 1} step={0.01} value={v} aria-label="Tune between the animals" aria-valuetext={one.name} onChange={(e) => setV(Number(e.target.value))} onPointerUp={() => setV(at)} onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); setV(Math.min(species.length - 1, Math.max(0, at + d))); } }} />
      </div>
    </section>
  );
}

function Walk() {
  const ref = useTravel(), reduced = useReduced();
  return (
    <section ref={ref} className={s.walk} data-still={reduced || undefined} data-tone="light" aria-label="Walk along the land">
      <div tabIndex={reduced ? 0 : undefined} role={reduced ? "group" : undefined} aria-label={reduced ? "Four buildings, side by side" : undefined}>
        <div>
          <img src="/form-field/long.webp" alt="A long, low earth house in tall grass." loading="lazy" />
          <img src="/form-field/orchard.webp" alt="A building among orchard trees." loading="lazy" />
          <img src="/form-field/cistern.webp" alt="A round room of earth walls." loading="lazy" />
          <img src="/form-field/marsh.webp" alt="A boardwalk crossing a salt marsh to a lookout tower." loading="lazy" />
        </div>
      </div>
    </section>
  );
}

function Compare() {
  const [v, setV] = useState(42);
  return (
    <section className={s.compare} data-tone="dark" aria-label="From sketch to site">
      <div style={{ "--v": `${v}%` } as React.CSSProperties}>
        <img src="/sites/pantry-sketch-2000.webp" alt="The pen sketch of the page." loading="lazy" />
        <img src="/sites/pantry-2000.webp" alt="The finished page." loading="lazy" className={s.over} />
        <i />
        <input type="range" min={0} max={100} value={v} aria-label="How much of the sketch is finished" aria-valuetext={`${v}% finished`} onChange={(e) => setV(Number(e.target.value))} />
      </div>
      <p>Drag across it to go from the pen sketch to the finished page.</p>
    </section>
  );
}

const moments: Record<ProjectSlug, () => React.ReactNode> = { afterlight: Lamp, outpace: Road, "wild-signal": Dial, "form-field": Walk, pantry: Compare };
export function Moment({ slug }: { slug: ProjectSlug }) {
  const M = moments[slug];
  return <M />;
}
