"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import { shoes } from "./data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Three lanes, three speeds. Scroll runs the race. */
export function Lanes() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".lane").forEach((lane, i) => {
        const st = { trigger: lane, start: "top bottom", end: "bottom top", scrub: 0.3 };
        gsap.fromTo(lane.querySelector(".lane-shoe"), { x: () => -innerWidth * [0.75, 0.42, 0.24][i] }, { x: () => innerWidth * [0.16, 0.08, 0.04][i], ease: "none", scrollTrigger: st });
        gsap.fromTo(lane.querySelector(".lane-name"), { fontVariationSettings: '"wdth" 50' }, { fontVariationSettings: '"wdth" 125', ease: "none", scrollTrigger: { ...st, end: "center 40%" } });
      });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <section ref={root} id="shoes" className="lanes" aria-labelledby="lanes-t">
      <h2 id="lanes-t" className="sr">The shoes</h2>
      {shoes.map((s) => (
        <Link key={s.slug} href={`/outpace/shoes/${s.slug}`} className="lane" style={{ background: s.bg, color: s.ink }}>
          <h3 className="lane-name">{s.name}</h3>
          <span className="lane-shoe"><ViewTransition name={`shoe-${s.slug}`} share="sprint" default="none"><Image src={`/outpace/${s.img}-side.webp`} alt="" width={1400} height={803} sizes="(max-width: 800px) 92vw, 58vw" /></ViewTransition></span>
          <span className="lane-say"><b>{s.job}</b>{s.line}</span>
        </Link>
      ))}
    </section>
  );
}
