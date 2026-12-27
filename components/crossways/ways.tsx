"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { animals, ways } from "./data";
import { Land, Paint } from "./land";
import { Foot, type Trail } from "./trails";
import { walk, type Metres, type Species } from "./world";

const C = 1025;
const slice = { up: [0, 590], over: [590, 1390], under: [1390, 2050] } as const;
const routes: Record<Species, Metres[]> = {
  deer: [[-60, -6], [-42, 1], [-26, 2], [0, 1], [26, 3], [42, -1], [62, 4]],
  elk: [[62, -8], [42, -4], [24, -2], [0, -4], [-24, -2], [-42, -5], [-62, -9]],
  wolf: [[-62, 8], [-44, 6], [-24, 7], [0, 6], [24, 7], [44, 8], [62, 12]],
  cougar: [[-44, -58], [-34, -62], [-22, -62], [0, -62], [22, -62], [34, -60], [50, -50], [60, -52]],
  squirrel: [[-46, 57], [-34, 60], [-24, 61], [-18, 62], [0, 62], [18, 62], [26, 60], [38, 63], [54, 60]],
  hare: [],
};
const grounds = { over: "over", under: "under", up: "up" } as const;

export function Ways() {
  const [who, setWho] = useState<Species | null>(null);
  const [walked, setWalked] = useState<Species[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const picked = animals.find((a) => a.species === who);

  const pick = (s: Species) => {
    setWho(s);
    setWalked((w) => [...w.filter((x) => x !== s), s]); // earlier prints stay in the snow
    const way = animals.find((a) => a.species === s)!.way;
    const el = list.current!.querySelector(`#${way}`)!, box = el.getBoundingClientRect();
    if (box.top < 0 || box.top + Math.min(box.height, innerHeight) * 0.8 > innerHeight) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  };

  return (
    <div ref={list} className="ways">
      {ways.map((w) => {
        const [from, to] = slice[w.slug];
        const trails: Trail[] = walked.filter((s) => animals.find((a) => a.species === s)!.way === w.slug).map((s) => ({ species: s, wait: 700, pace: 70, prints: walk(routes[s], s, C, grounds[w.slug]) }));
        return (
          <Land key={w.slug} id={w.slug} className={`way way-${w.slug}`} picture={{ src: "/crossways/three.webp", tall: 2050, from, to, alt: w.alt }} trails={trails}
            covers={w.slug === "over" ? [{ src: "/crossways/mask-over.webp", y: C, from: -260, to: 180 }] : w.slug === "up" ? [{ src: "/crossways/mask-up.webp", y: C, from: -780, to: -700 }] : []}>
            {w.slug === "up" && (
              <div className="l pick">
                <h2>Three ways past a highway. The animal decides which.</h2>
                <fieldset><legend>Choose who is crossing</legend>{animals.map((a) => <button type="button" key={a.species} aria-pressed={who === a.species} onClick={() => pick(a.species)}><Foot species={a.species} />{a.name}</button>)}</fieldset>
                <p role="status">{picked?.why}</p>
              </div>
            )}
            {w.slug !== "over" && <Paint at={w.slug === "up" ? "72%" : "66%"}>{w.name.toUpperCase()}</Paint>}
            <div className={`${w.slug === "over" ? "l" : "r"} way-say`}><h3>{w.short}</h3><p className="who">{w.users}</p><p>{w.line}</p><Link className="text" href={`/crossways/crossings/${w.slug}`}>How it works</Link></div>
          </Land>
        );
      })}
    </div>
  );
}
