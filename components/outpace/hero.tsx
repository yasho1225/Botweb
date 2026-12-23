"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** One word, one shoe. It lands once, then leans forward as you scroll away. */
export function OutHero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".oh-in", { xPercent: -16, rotate: -8, autoAlpha: 0, duration: 0.9, ease: "power3.out" });
      gsap.to(".oh-shoe", { yPercent: 9, rotate: 7, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <section ref={root} className="oh">
      <h1>Outpace</h1>
      <div className="oh-shoe"><div className="oh-in"><Image src="/outpace/racer-hero.webp" alt="An orange running shoe with a sculpted white and lilac sole, tilted as if mid-stride." width={1400} height={1027} priority sizes="(max-width: 900px) 110vw, 62vw" /></div></div>
      <div className="oh-say"><a target="_top" href="/work/outpace" className="oh-by">Concept by BotWeb</a><p>Go before you’re ready.</p><a href="#shoes" className="kick">See the shoes</a></div>
    </section>
  );
}
