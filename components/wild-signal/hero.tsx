"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { ArtImage } from "@/components/shared/art-image";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function WildHero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // The sea closes in until it is one drop.
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } })
        .fromTo(".wh-sea", { clipPath: "inset(0% 0% 0% 0% round 0% 0% 0% 0% / 0% 0% 0% 0%)" }, { clipPath: () => { const x = Math.max(7, 50 - (innerHeight * 49) / innerWidth); return `inset(11% ${x}% 11% ${x}% round 62% 38% 46% 54% / 48% 56% 44% 52%)`; }, ease: "power1.inOut", duration: 0.6 }, 0)
        .fromTo(".wh-sea img", { scale: 1.06 }, { scale: 1.4, ease: "none", duration: 1 }, 0)
        .to(".wh-title", { yPercent: -70, autoAlpha: 0, ease: "power1.in", duration: 0.2 }, 0)
        .fromTo(".wh-after", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.4);
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <section ref={root} className="wh">
      <div className="wh-pin">
        <div className="wh-sea"><ArtImage src="/wild-signal/whale.webp" tall="/wild-signal/whale-tall.webp" alt="A humpback whale calf hangs just below the surface in deep blue water." priority /></div>
        <a target="_top" href="/work/wild-signal" className="wh-by">Concept by BotWeb</a>
        <h1 className="wh-title">The wild is still talking.</h1>
        <p className="wh-after">Wild Signal protects the quiet that animals need to find each other, feed, and raise their young.</p>
      </div>
    </section>
  );
}
