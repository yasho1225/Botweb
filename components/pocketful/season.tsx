"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { useReduced } from "@/components/shared/use-media";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const months = [
  { m: "April", t: "Come and take up to three pockets. Each holds twelve beans. It’s free and nobody checks your garden." },
  { m: "May", t: "Push them in as deep as your first knuckle, once the nights are warm. Water. Wait a week." },
  { m: "July", t: "Eat plenty. Just leave the pods on your best plant alone." },
  { m: "October", t: "When those pods rattle, shell them. Keep what you like and bring us back twelve." },
];
const vine = "M700 0C700 120 380 120 330 300S560 520 760 610S1160 800 1040 1010S560 1130 420 1300S480 1650 760 1700S1090 1900 1000 2080S700 2230 700 2400";
const leaves = [[420, 190, 200, 1], [345, 330, -20, 1.2], [520, 500, 60, 0.9], [830, 640, -40, 1.3], [1060, 800, 30, 1.1], [1010, 1060, 160, 1.2], [700, 1165, -100, 0.9], [430, 1290, 200, 1.3], [470, 1530, 10, 1], [740, 1695, -70, 1.2], [1010, 1850, 20, 1.2], [930, 2140, 130, 1.1]];

/** One season, told by a vine that grows as the page is read. */
export function Season() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReduced();
  useGSAP(() => {
    if (reduced) return;
    const stem = root.current!.querySelector<SVGPathElement>(".vine-stem")!, len = stem.getTotalLength();
    gsap.set(stem, { strokeDasharray: len, strokeDashoffset: len });
    const trigger = { trigger: root.current, start: "top 60%", end: "bottom 85%", scrub: 0.6 };
    gsap.to(stem, { strokeDashoffset: 0, ease: "none", scrollTrigger: trigger });
    const tl = gsap.timeline({ scrollTrigger: { ...trigger } });
    root.current!.querySelectorAll<SVGElement>(".vine-leaf > g").forEach((l, i) => tl.fromTo(l, { scale: 0, rotation: -70 }, { scale: 1, rotation: 0, duration: 0.09, ease: "back.out(2)" }, (leaves[i][1] / 2400) * 0.96));
    root.current!.querySelectorAll(".vine-pod").forEach((l, i) => tl.fromTo(l, { scale: 0, transformOrigin: "50% 0%" }, { scale: 1, duration: 0.1, ease: "back.out(1.6)" }, 0.55 + i * 0.12));
    tl.set({}, {}, 1);
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true });
  return (
    <section ref={root} className="season" id="season" aria-labelledby="season-title">
      <h2 id="season-title" className="sr-only">How it works</h2>
      <svg className="vine" viewBox="0 0 1400 2400" preserveAspectRatio="none" aria-hidden><path className="vine-stem" d={vine} /></svg>
      <svg className="vine" viewBox="0 0 1400 2400" preserveAspectRatio="none" aria-hidden>
        {leaves.map(([x, y, r, s], i) => <g key={i} className="vine-leaf" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><g><path d="M0 0C10-60 70-96 128-78C124-22 72 20 0 0Z" /><path d="M0 0C40-26 76-52 112-68" className="vein" /></g></g>)}
        {[[380, 1330, 14], [800, 1712, -8], [1015, 2050, 10]].map(([x, y, r]) => <g key={y} transform={`translate(${x} ${y}) rotate(${r})`}><g className="vine-pod"><path d="M0 0C-34 40-42 130-20 200C-14 224 2 236 10 226C30 170 34 60 0 0Z" /><path d="M-4 48c8 20 6 40 0 52M-6 118c8 18 6 34 2 48" className="vein" /></g></g>)}
      </svg>
      <ol>{months.map((x) => <li key={x.m}><h3>{x.m}</h3><p>{x.t}</p></li>)}</ol>
    </section>
  );
}
