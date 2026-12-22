"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import { layers } from "./data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const spread = [-31, -13, 3, 17, 30];

/** Scroll pulls the shoe apart, names each layer in turn, then slams it shut. */
export function Apart() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const imgs = gsap.utils.toArray<HTMLElement>(".ap-layer"), notes = gsap.utils.toArray<HTMLElement>(".ap-notes li");
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.4 } });
      tl.to(".ap-title", { xPercent: -115, ease: "power2.in", duration: 0.9 }, 0.2);
      imgs.forEach((el, i) => tl.to(el, { yPercent: spread[i], xPercent: (i - 2) * 1.6, ease: "power3.out", duration: 1.2 }, 0.5));
      notes.forEach((n, i) => {
        const at = 1.6 + i;
        tl.fromTo(n, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.18, ease: "power3.out" }, at).to(n, { autoAlpha: 0, x: 40, duration: 0.14 }, at + 0.86);
        tl.to(imgs[i], { xPercent: (i - 2) * 1.6 + 9, duration: 0.25, ease: "power3.out" }, at).to(imgs[i], { xPercent: (i - 2) * 1.6, duration: 0.25 }, at + 0.8);
        imgs.forEach((o, k) => { if (k !== i) tl.to(o, { opacity: 0.32, duration: 0.18 }, at); else tl.to(o, { opacity: 1, duration: 0.18 }, at); });
      });
      tl.to(imgs, { opacity: 1, duration: 0.15 }, 6.7).to(imgs, { yPercent: 0, xPercent: 0, ease: "power4.in", duration: 0.55 }, 6.7).fromTo(".ap-end", { autoAlpha: 0, xPercent: 60 }, { autoAlpha: 1, xPercent: 0, ease: "power4.out", duration: 0.4 }, 7.25).to({}, { duration: 0.7 });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <section ref={root} className="ap" aria-labelledby="ap-t">
      <div className="ap-pin">
        <h2 id="ap-t" className="ap-title">Now take it apart.</h2>
        <div className="ap-stage">{layers.map((l, i) => <div key={l.id} className="ap-layer" style={{ zIndex: 5 - i }}><Image src={`/outpace/layer-${l.id}.webp`} alt="" width={1300} height={953} sizes="(max-width: 800px) 110vw, 72vw" /></div>)}</div>
        <ol className="ap-notes">{layers.map((l) => <li key={l.id}><h3>{l.name}</h3><p>{l.text}</p></li>)}</ol>
        <p className="ap-end">Back on your feet.</p>
      </div>
    </section>
  );
}
