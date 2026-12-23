"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A slit of light widens into the whole picture as you walk towards it. */
export function Approach({ src, alt }: { src: string; alt: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true } })
        .fromTo(".ap-frame", { clipPath: "inset(6% 49% 6% 49%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 0.7 })
        .fromTo(".ap-frame img", { scale: 1.35 }, { scale: 1, ease: "none", duration: 1 }, 0);
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <div className="ap" ref={root}>
      <div className="ap-frame"><Image src={src} alt={alt} fill sizes="(max-aspect-ratio: 4/5) 250vw, 100vw" /></div>
    </div>
  );
}
