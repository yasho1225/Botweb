"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { Land } from "./land";
import { walk } from "./world";

const C = 700;
const turnedBack = [{ species: "deer" as const, pace: 85, wait: 300, prints: walk([[-64, 9], [-50, 3], [-37, 4], [-25, -1], [-15.5, 0], [-12.9, -2.5], [-14.5, -8], [-22, -13], [-34, -14], [-47, -21]], "deer", C) }];
const across = [
  { species: "deer" as const, pace: 62, wait: 200, prints: walk([[-60, -3], [-44, 1], [-30, 1.5], [0, 2], [28, -1], [44, 3], [66, 9]], "deer", C, "over") },
  { species: "wolf" as const, pace: 55, wait: 1900, prints: walk([[-62, -13], [-42, -6], [-20, -5], [0, -6], [22, -4.5], [40, -9], [64, -17]], "wolf", C, "over") },
  { species: "hare" as const, pace: 85, wait: 3000, prints: walk([[64, 15], [44, 8], [25, 7], [0, 7.5], [-24, 6], [-41, 10], [-60, 18]], "hare", C, "over") },
];
const steps = ["", "Pouring the footings", "Setting the arch over the road", "Covering it with earth", "Planted, fenced and open. Watch the snow."];

export function Hero() {
  const [stage, setStage] = useState(0);
  const reduced = useReduced();
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const build = () => {
    timers.current.forEach(clearTimeout);
    if (stage) return setStage(0);
    if (reduced) return setStage(4);
    // The later pictures may still be on their way, so nothing starts until all four can be shown.
    const waiting = [...document.querySelectorAll<HTMLImageElement>(".cw-hero .pic img")].map((i) => { i.loading = "eager"; return i.decode().catch(() => {}); });
    Promise.all(waiting).then(() => { timers.current = [0, 850, 1750, 2700].map((ms, i) => window.setTimeout(() => setStage(i + 1), ms)); });
  };

  return (
    <Land
      className="cw-hero"
      picture={{ src: "/crossways/hero.webp", tall: 1400, first: true, alt: "A snowy spruce forest from above, cut in two by a four lane highway." }}
      covers={stage >= 2 ? [{ src: "/crossways/mask-over.webp", y: C, from: -260, to: 180 }] : []}
      over={<>
        {[1, 2, 3].map((n) => <Image key={n} className="stage" data-on={stage === n || undefined} src={`/crossways/hero-${n}.webp`} alt="" width={1280} height={580} unoptimized loading="lazy" />)}
        <Image className="stage-all" data-on={stage === 4 || undefined} src="/crossways/hero-4.webp" alt="" width={2400} height={1400} unoptimized loading="lazy" />
      </>}
      trails={stage === 4 ? across : stage === 3 ? [] : turnedBack}
    >
      <h1><span>Why did</span> <span>the deer</span> <span>cross</span> <span>the road?</span></h1>
      <div className="l hero-l"><p>Because the forest is on both sides.</p><p className="says" role="status">{steps[stage]}</p></div>
      <div className="r hero-r">
        <p>Crossways is a nonprofit that builds bridges, tunnels and rope walks, so wild animals can get past a highway alive.</p>
        <p className="acts"><button type="button" className="plate" onClick={build}>{stage === 4 ? "Take it away again" : stage ? "Building" : "Build the bridge"}</button><Link className="text" href="/crossways/report">Report an animal</Link></p>
      </div>
    </Land>
  );
}
