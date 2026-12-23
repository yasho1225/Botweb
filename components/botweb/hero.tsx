"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { lake } from "./lake";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const images = { lake: "/botweb/sunrise.webp", mask: "/botweb/sunrise-mask.webp", people: "/botweb/neighbors.webp", sites: ["/botweb/site-wild-signal.webp", "/botweb/site-elm-street.webp", "/botweb/site-outpace.webp"] };

/** On a tall window only the middle of a website fits, so the last one is laid out narrow there. */
const sites = () => ({ ...images, sites: matchMedia("(max-aspect-ratio: 1/1)").matches ? [...images.sites.slice(0, 2), "/botweb/site-outpace-tall.webp"] : images.sites });

/** People sit by a dark lake and a website lights up between the pines. Scroll, and you fly over the water into the screen until the website fills the window. The websites scroll by on it as you go. */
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
      const water = lake(canvas, sites(), true, gap, show);
      if (!water) el.dataset.flat = "";
      return () => water?.stop();
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const screen = { light: 0, site: 0 }, flight = { near: 0 };
      const water = lake(canvas, sites(), false, gap, () => {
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
        .to(".lake h1", { yPercent: -60, opacity: 0, duration: 0.28, ease: "power1.in" }, 0)
        .to(".lake-card", { y: 60, opacity: 0, duration: 0.22, ease: "power1.in" }, 0)
        .set(".lake-card", { pointerEvents: "none" }, 0.22)
        .to(flight, { near: 1, duration: 0.9, ease: "sine.out", onUpdate: () => water.dive(flight.near) }, 0)
        .to(pin, { "--shore": 0, duration: 0.4 }, 0)
        .to(screen, { site: 1, duration: 0.18, ease: "sine.inOut", onUpdate: () => water.show(screen.site) }, 0.14)
        .to(screen, { site: 2, duration: 0.18, ease: "sine.inOut", onUpdate: () => water.show(screen.site) }, 0.46)
        .to({}, { duration: 0.1 }, 0.9);

      // The button fades as you leave the shore, so tabbing back to it brings the shore back.
      const back = () => { if (window.scrollY > innerHeight * 0.05) window.scrollTo({ top: 0, behavior: "instant" }); };
      const card = el.querySelector(".lake-card")!;
      card.addEventListener("focusin", back);

      return () => {
        water.stop();
        gsap.killTweensOf(screen);
        card.removeEventListener("focusin", back);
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
        <canvas role="img" aria-label="Five people sit by a dark lake, watching a website on a sheet hung between two pines. As you scroll you fly over the water into the screen, and the websites on it fill the window." />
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
