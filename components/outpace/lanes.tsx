"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import { shoes } from "./data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Three rows. Each shoe drifts forward a little as you pass, the race shoe furthest. */
export function Lanes() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".lane").forEach((lane, i) => {
        const st = { trigger: lane, start: "top bottom", end: "bottom top", scrub: 0.3 };
        gsap.fromTo(lane.querySelector(".lane-shoe"), { x: () => -innerWidth * [0.22, 0.16, 0.1][i] }, { x: () => innerWidth * [0.05, 0.04, 0.03][i], ease: "none", scrollTrigger: st });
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
          <span className="lane-say"><b>{s.job}</b>{s.line}<span className="lane-go">See {s.name}</span></span>
        </Link>
      ))}
    </section>
  );
}
