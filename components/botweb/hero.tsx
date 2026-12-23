"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { lake } from "./lake";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const images = { night: "/botweb/lake-night.webp", day: "/botweb/lake-morning.webp", site: "/botweb/on-screen.webp" };

/** A website touches down on a still lake at night. The ring that leaves it brings the morning, and the people. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const pin = el.querySelector<HTMLElement>(".lake-pin")!, canvas = el.querySelector("canvas")!, button = el.querySelector<HTMLElement>(".lake-copy .btn")!;
    const show = () => { canvas.dataset.ready = ""; };
    const gap = (): [number, number] => {
      const top = pin.getBoundingClientRect().top;
      return [el.querySelector("h1")!.getBoundingClientRect().bottom - top, el.querySelector(".lake-card")!.getBoundingClientRect().top - top];
    };
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      const water = lake(canvas, images, true, gap, show);
      return () => water?.stop();
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const fall = { height: 1 };
      const water = lake(canvas, images, false, gap, () => {
        show();
        gsap.to(fall, { height: 0, duration: 1.1, delay: 0.35, ease: "power2.in", onUpdate: () => water?.hang(fall.height), onComplete: () => water?.touchDown() });
      });
      if (!water) return;

      const place = (e: PointerEvent) => { const b = pin.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const; };
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") water.point(...place(e)); };
      const press = (e: PointerEvent) => water.splash(...place(e), 1.3);
      const leave = () => water.leave();
      const nudge = () => water.touchDown();
      pin.addEventListener("pointermove", move, { passive: true });
      pin.addEventListener("pointerdown", press, { passive: true });
      pin.addEventListener("pointerleave", leave);
      button.addEventListener("pointerenter", nudge);
      button.addEventListener("focus", nudge);

      const morning = { p: 0 };
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } })
        .to(morning, { p: 1, duration: 0.82, onUpdate: () => water.spread(morning.p) }, 0)
        .to(el, { "--ink": "#000", duration: 0.12 }, 0.52)
        .to({}, { duration: 0.18 }, 0.82);

      return () => {
        water.stop();
        gsap.killTweensOf(fall);
        pin.removeEventListener("pointermove", move);
        pin.removeEventListener("pointerdown", press);
        pin.removeEventListener("pointerleave", leave);
        button.removeEventListener("pointerenter", nudge);
        button.removeEventListener("focus", nudge);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="lake" aria-labelledby="hero-title">
      <div className="lake-pin">
        <canvas role="img" aria-label="A website for a food pantry touches a still lake at night. A ring spreads out from it and turns the night into morning, where neighbors gather around tables of groceries on the shore." />
        <div className="lake-copy">
          <h1 id="hero-title">We build websites. <span>You build impact.</span></h1>
          <div className="lake-card">
            <p>We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
            <Magnet><a href="#contact" className="btn">Start a project</a></Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
