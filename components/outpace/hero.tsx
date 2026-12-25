"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A real wet road at first light, with the line painted on it. Scrolling runs you over the paint, toward the runner. */
export function OutHero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    // The paint only gets its worn texture once that picture is here. Before that, or without it, the line is simply solid.
    const grain = new window.Image();
    grain.onload = () => { if (root.current) root.current.dataset.grain = ""; };
    grain.src = "/outpace/road-grain.webp";
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const at = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.from(".oh-paint", { yPercent: -55, autoAlpha: 0, duration: 1.1, ease: "power3.out" });
      gsap.to(".oh-line", { yPercent: 60, ease: "none", scrollTrigger: at });
      gsap.to(".oh-say", { autoAlpha: 0, ease: "none", scrollTrigger: { ...at, end: "32% top" } });
      gsap.to(".oh-photo", { scale: 1.16, ease: "none", scrollTrigger: at });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <section ref={root} className="oh">
      <div className="oh-photo"><Image src="/outpace/dawn-road.webp" alt="Someone running alone down a wet road at first light, their back to a low orange sky." width={2600} height={1823} priority quality={82} sizes="(max-width: 900px) 170vh, 116vw" /></div>
      <div className="oh-road"><div className="oh-tilt"><div className="oh-line"><h1 className="oh-paint">Go before <span>you’re ready.</span></h1></div></div></div>
      <div className="oh-say"><p>Running shoes for three kinds of run.</p><a href="#pace" className="kick">Find your pace</a><a target="_top" href="/work/outpace" className="by">Concept by BotWeb</a></div>
    </section>
  );
}
