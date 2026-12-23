"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { lake } from "./lake";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The websites the screen shows, in order. They are the same ones the examples section opens. */
const sites = ["wild-signal", "elm-street-grain", "outpace", "form-field-pins", "afterlight-lamp"].map((n) => `/botweb/show-${n}.webp`);
const images = { lake: "/botweb/sunrise.webp", mask: "/botweb/sunrise-mask.webp", people: "/botweb/neighbors.webp", sites };

/** People sit by a dark lake while example websites light up between the pines. One short scroll brings the morning. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const pin = el.querySelector<HTMLElement>(".lake-pin")!, canvas = el.querySelector("canvas")!;
    const reveal = () => { canvas.dataset.ready = ""; };
    const gap = (): [number, number] => {
      const top = pin.getBoundingClientRect().top;
      return [el.querySelector("h1")!.getBoundingClientRect().bottom - top, el.querySelector(".lake-card")!.getBoundingClientRect().top - top];
    };
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      const scene = lake(canvas, images, true, gap, reveal);
      return () => scene?.stop();
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const screen = { light: 0 }, morning = { p: 0 }, reel = gsap.timeline({ paused: true });
      const scene = lake(canvas, images, false, gap, () => {
        reveal();
        // The screen comes on the way a projector does: a faint warm-up, then the picture.
        gsap.timeline({ onUpdate: () => scene?.light(screen.light) }).to(screen, { light: 0.16, duration: 0.3, ease: "power2.out" }, 0.1).to(screen, { light: 1, duration: 0.7, ease: "power3.inOut" }, 0.45);
        // Then every example goes by once, and it comes to rest on the first. All of it is over within five seconds.
        sites.forEach((_, i) => reel.call(() => scene?.show((i + 1) % sites.length), [], 1.75 + i * 0.7));
        reel.play();
      });
      if (!scene) return;

      const place = (e: PointerEvent) => { const b = pin.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const; };
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") scene.point(...place(e)); };
      const press = (e: PointerEvent) => scene.splash(...place(e), 1.3);
      const leave = () => scene.leave();
      pin.addEventListener("pointermove", move, { passive: true });
      pin.addEventListener("pointerdown", press, { passive: true });
      pin.addEventListener("pointerleave", leave);

      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } })
        .to(morning, { p: 1, duration: 0.86, onUpdate: () => scene.spread(morning.p) }, 0.02)
        .to(el, { "--ink": "#000", duration: 0.03 }, 0.33)
        .to({}, { duration: 0.12 }, 0.88);

      return () => {
        scene.stop(); reel.kill();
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
      <div className="lake-pin">
        <canvas role="img" aria-label="Five people sit by a dark lake, watching a website on a sheet hung between two pines. As you scroll, the sun comes up over the lake." />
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
