"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { crowdLights } from "./crowd-lights";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCREEN = "The example website for Elm Street Pantry on a big screen, in front of a full room. A bag of groceries stands under a lamp, and it says: One bag. A whole table.";

/** A microphone in front of a waiting room. Scroll, and the lights in the crowd gather into a website on the big screen. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const get = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const pin = get<HTMLElement>(".show-pin"), pictures = [...el.querySelectorAll<HTMLImageElement>(".show-screen img")];
    const mm = gsap.matchMedia();

    mm.add({ motion: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" }, (context) => {
      // Browsers that can't tell CSS that scripts run keep the still version too.
      if (!context.conditions!.motion || getComputedStyle(pin).position !== "sticky") {
        const room = crowdLights(get("canvas"), get(".show-screen"), pictures, true);
        return () => room.stop();
      }

      const mic = get<HTMLElement>(".show-mic img"), card = get<HTMLElement>(".show-card"), button = get<HTMLElement>(".show-card .btn");
      const room = crowdLights(get("canvas"), get(".show-screen"), pictures, false);
      const tilt = gsap.quickTo(mic, "rotation", { duration: 0.7, ease: "power3.out" });
      const speak = () => { const b = mic.getBoundingClientRect(), p = pin.getBoundingClientRect(); room.ripple(b.left - p.left + b.width * 0.25, b.top - p.top + b.height * 0.2); };

      const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = pin.getBoundingClientRect(); room.point(e.clientX - b.left, e.clientY - b.top); tilt(gsap.utils.clamp(-3, 3, ((e.clientX - b.left) / b.width - 0.5) * 6)); };
      const press = (e: PointerEvent) => { const b = pin.getBoundingClientRect(); room.ripple(e.clientX - b.left, e.clientY - b.top); };
      const leave = () => { room.leave(); tilt(0); };
      // The button leaves as the lights start to move, so tabbing back to it brings the first screen back.
      const back = () => { if (window.scrollY > innerHeight * 0.05) window.scrollTo({ top: 0, behavior: "instant" }); };
      pin.addEventListener("pointermove", move, { passive: true });
      pin.addEventListener("pointerdown", press, { passive: true });
      pin.addEventListener("pointerleave", leave);
      button.addEventListener("pointerenter", speak);
      button.addEventListener("focus", speak);
      card.addEventListener("focusin", back);

      const gather = { p: 0 };
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } })
        .to(".show-copy", { yPercent: -14, opacity: 0, duration: 0.17, ease: "power1.in" }, 0.02)
        .set(card, { pointerEvents: "none" }, 0.17)
        .to(".show-mic", { xPercent: 45, yPercent: 160, duration: 0.42, ease: "power2.in" }, 0.02)
        .to(gather, { p: 1, duration: 0.68, onUpdate: () => room.gather(gather.p) }, 0.06)
        .fromTo(".show-crowd", { yPercent: 100, visibility: "visible" }, { yPercent: 0, duration: 0.34, ease: "power2.out" }, 0.3)
        .fromTo(".show-screen", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.66)
        // The finished screen lights the faces in front of it.
        .fromTo(".show-crowd img", { opacity: 0.45 }, { opacity: 1, duration: 0.18, ease: "power1.out" }, 0.66)
        .to({}, { duration: 0.14 }, 0.86);

      return () => {
        room.stop();
        pin.removeEventListener("pointermove", move);
        pin.removeEventListener("pointerdown", press);
        pin.removeEventListener("pointerleave", leave);
        button.removeEventListener("pointerenter", speak);
        button.removeEventListener("focus", speak);
        card.removeEventListener("focusin", back);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="show" aria-labelledby="hero-title">
      <div className="show-pin">
        <canvas aria-hidden />
        <div className="show-screen"><Image src="/botweb/on-screen-4.webp" alt={SCREEN} width={2048} height={1280} sizes="75vw" className="wide" /><Image src="/botweb/on-screen-tall-4.webp" alt={SCREEN} width={1080} height={1684} sizes="88vw" className="tall" /></div>
        <div className="show-crowd" aria-hidden><Image src="/botweb/audience.webp" alt="" width={2400} height={303} sizes="(max-width: 800px) 330vw, 100vw" /></div>
        <div className="show-mic" aria-hidden><Image src="/botweb/microphone.webp" alt="" width={1279} height={1841} sizes="(max-width: 800px) 80vw, 46vw" priority /></div>
        <div className="show-copy">
          <h1 id="hero-title">Good causes. <span>Loud websites.</span></h1>
          <div className="show-card">
            <p>We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
            <Magnet><a href="#contact" className="btn">Start a project</a></Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
