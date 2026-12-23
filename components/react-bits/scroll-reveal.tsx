"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * ScrollReveal from React Bits (https://reactbits.dev, by David Haz), adapted.
 * Changes: no blur, words start dark enough to read, screen readers get one plain sentence,
 * it cleans up only its own triggers, and it stays still for reduced motion.
 */
export function ScrollReveal({ children, className = "", baseOpacity = 0.45, baseRotation = 2 }: { children: string; className?: string; baseOpacity?: number; baseRotation?: number }) {
  const root = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = root.current!;
      gsap.fromTo(el, { transformOrigin: "0% 50%", rotate: baseRotation }, { rotate: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center 60%", scrub: true } });
      gsap.fromTo(el.querySelectorAll("[data-word]"), { opacity: baseOpacity }, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 60%", scrub: true } });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <p ref={root} className={className}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>{children.split(" ").map((w, i) => <span key={i} data-word>{w} </span>)}</span>
    </p>
  );
}
