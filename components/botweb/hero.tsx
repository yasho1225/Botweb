"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { crowdLights } from "./crowd-lights";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A microphone in front of a waiting room. Scroll, and the lights in the crowd gather into a website on the big screen. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const get = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      const room = crowdLights(get("canvas"), get(".show-screen"), [...el.querySelectorAll<HTMLImageElement>(".show-screen img")], true);
      return () => room.stop();
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const pin = get<HTMLElement>(".show-pin"), mic = get<HTMLElement>(".show-mic img"), button = get<HTMLElement>(".show-copy .btn");
      const room = crowdLights(get("canvas"), get(".show-screen"), [...el.querySelectorAll<HTMLImageElement>(".show-screen img")], false);
      const tilt = gsap.quickTo(mic, "rotation", { duration: 0.7, ease: "power3.out" });
      const speak = () => { const b = mic.getBoundingClientRect(); room.ripple(b.left + b.width * 0.25, b.top + b.height * 0.2); };

      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = pin.getBoundingClientRect(); room.point(e.clientX - b.left, e.clientY - b.top); tilt(gsap.utils.clamp(-3, 3, ((e.clientX - b.left) / b.width - 0.5) * 6)); };
      const press = (e: PointerEvent) => { const b = pin.getBoundingClientRect(); room.ripple(e.clientX - b.left, e.clientY - b.top); };
      const leave = () => { room.leave(); tilt(0); };
      pin.addEventListener("pointermove", move, { passive: true });
      pin.addEventListener("pointerdown", press, { passive: true });
      pin.addEventListener("pointerleave", leave);
      button.addEventListener("pointerenter", speak);
      button.addEventListener("focus", speak);

      const gather = { p: 0 };
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } })
        .to(".show-copy", { yPercent: -18, autoAlpha: 0, duration: 0.2, ease: "power1.in" }, 0.02)
        .to(".show-mic", { xPercent: 45, yPercent: 160, duration: 0.42, ease: "power2.in" }, 0.03)
        .to(gather, { p: 1, duration: 0.58, onUpdate: () => room.gather(gather.p) }, 0.08)
        .fromTo(".show-crowd", { yPercent: 100, visibility: "visible" }, { yPercent: 0, duration: 0.34, ease: "power2.out" }, 0.3)
        .fromTo(".show-screen", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.55)
        .to({}, { duration: 0.24 }, 0.76);

      return () => {
        room.stop();
        pin.removeEventListener("pointermove", move);
        pin.removeEventListener("pointerdown", press);
        pin.removeEventListener("pointerleave", leave);
        button.removeEventListener("pointerenter", speak);
        button.removeEventListener("focus", speak);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="show" aria-labelledby="hero-title">
      <div className="show-pin">
        <canvas aria-hidden />
        <div className="show-screen"><Image src="/botweb/on-screen.webp" alt="The example website for Elm Street Pantry on a big screen, in front of a full room. It says free groceries, every Saturday." width={2048} height={1280} sizes="75vw" className="wide" /><Image src="/botweb/on-screen-tall.webp" alt="The example website for Elm Street Pantry on a big screen, in front of a full room. It says free groceries, every Saturday." width={1080} height={1684} sizes="88vw" className="tall" /></div>
        <div className="show-crowd" aria-hidden><Image src="/botweb/audience.webp" alt="" width={2400} height={303} sizes="(max-width: 800px) 200vw, 100vw" /></div>
        <div className="show-mic" aria-hidden><Image src="/botweb/microphone.webp" alt="" width={1279} height={1841} sizes="(max-width: 800px) 80vw, 46vw" priority /></div>
        <div className="show-copy">
          <h1 id="hero-title">We build websites. <span>You build impact.</span></h1>
          <div>
            <p>We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
            <Magnet><a href="#contact" className="btn">Start a project</a></Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
