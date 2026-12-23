"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { lake } from "./lake";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const images = { lake: "/botweb/sunrise.webp", mask: "/botweb/sunrise-mask.webp", people: "/botweb/neighbors.webp", sites: ["/botweb/screen-wild-signal.webp", "/botweb/screen-elm-street.webp", "/botweb/show-outpace.webp"] };

/** People sit by a dark lake and a website lights up between the pines. Scroll, and the screen changes, then the morning comes. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const pin = el.querySelector<HTMLElement>(".lake-pin")!, canvas = el.querySelector("canvas")!;
    const show = () => { canvas.dataset.ready = ""; };
    const gap = (): [number, number] => {
      const top = pin.getBoundingClientRect().top;
      return [el.querySelector("h1")!.getBoundingClientRect().bottom - top, el.querySelector(".lake-card")!.getBoundingClientRect().top - top];
    };
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      const water = lake(canvas, images, true, gap, show);
      if (!water) el.dataset.flat = "";
      return () => water?.stop();
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const screen = { light: 0, site: 0 }, morning = { p: 0 };
      const water = lake(canvas, images, false, gap, () => {
        show();
        // The screen comes on the way a projector does: a faint warm-up, then the picture.
        gsap.timeline({ onUpdate: () => water?.light(screen.light) }).to(screen, { light: 0.16, duration: 0.35, ease: "power2.out" }, 0.25).to(screen, { light: 1, duration: 0.9, ease: "power3.inOut" }, 0.75);
      });
      if (!water) { el.dataset.flat = ""; ScrollTrigger.refresh(); return; }

      const place = (e: PointerEvent) => { const b = pin.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const; };
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") water.point(...place(e)); };
      const press = (e: PointerEvent) => water.splash(...place(e), 1.3);
      const leave = () => water.leave();
      pin.addEventListener("pointermove", move, { passive: true });
      pin.addEventListener("pointerdown", press, { passive: true });
      pin.addEventListener("pointerleave", leave);

      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } })
        .to(screen, { site: 1, duration: 0.09, onUpdate: () => water.show(screen.site) }, 0.07)
        .to(screen, { site: 2, duration: 0.09, onUpdate: () => water.show(screen.site) }, 0.26)
        .to(morning, { p: 1, duration: 0.46, onUpdate: () => water.spread(morning.p) }, 0.42)
        .to(el, { "--ink": "#000", duration: 0.018 }, 0.585)
        .to({}, { duration: 0.12 }, 0.88);

      return () => {
        water.stop();
        gsap.killTweensOf(screen);
        pin.removeEventListener("pointermove", move);
        pin.removeEventListener("pointerdown", press);
        pin.removeEventListener("pointerleave", leave);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="lake" aria-labelledby="hero-title">
      {/* Without scripts or WebGL there is nothing to scroll through, so a still of the same scene stands in. */}
      <noscript><style>{`.lake{height:auto!important}.lake-pin{position:relative!important;background:var(--still) 50% / cover!important}`}</style></noscript>
      <div className="lake-pin">
        <canvas role="img" aria-label="Five people sit by a dark lake, watching a website on a sheet hung between two pines. As you scroll the website changes, and then the sun comes up over the lake." />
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
