"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getImageProps } from "next/image";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { canFilm } from "./can-film";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCENE = "A blue soup can labeled “Good causes.” lies on a food drive box, in front of a stack of cans. A string runs from it to a wall of speakers and screens that show our example websites.";
const TALL = "(max-aspect-ratio: 1/1)";
// The same test as in botweb.css. Everyone else gets the last picture of the scene, as a still.
const MOVES = "(prefers-reduced-motion: no-preference) and (scripting: enabled)";

const wide = (src: string) => getImageProps({ src, alt: SCENE, width: 2400, height: 1350, sizes: "100vw", loading: "eager", fetchPriority: "high" }).props;
const tall = (src: string) => getImageProps({ src, alt: SCENE, width: 1080, height: 1920, sizes: "100vw" }).props.srcSet;

/** A soup can on a string. Scroll, and the camera follows the string to the loud end: a wall of speakers and websites. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const get = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const pin = get<HTMLElement>(".show-pin"), view = get<HTMLElement>(".show-view");
    const mm = gsap.matchMedia();

    mm.add({ motion: "(prefers-reduced-motion: no-preference)", tall: TALL }, (context) => {
      const { motion, tall: upright } = context.conditions!;
      if (!motion || getComputedStyle(pin).position !== "sticky") return;

      const film = canFilm(get("canvas"), get(".show-view img"), upright ? "tall" : "wide");
      const loud = (on: boolean) => {
        if (on === (el.dataset.loud === "true")) return;
        el.dataset.loud = String(on);
        // The wall gives one thump as the words land.
        if (on) gsap.fromTo(view, { scale: 1.045 }, { scale: 1.02, duration: 0.55, ease: "power3.out", overwrite: "auto" });
      };
      const reel = { p: 0 };
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } })
        .to(reel, { p: 1, duration: 0.92, onUpdate: () => { film.show(reel.p); loud(reel.p > 0.7); } })
        .to({}, { duration: 0.08 });

      gsap.set(view, { scale: 1.02 });
      const x = gsap.quickTo(view, "x", { duration: 0.8, ease: "power3.out" }), y = gsap.quickTo(view, "y", { duration: 0.8, ease: "power3.out" });
      const lean = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const b = pin.getBoundingClientRect();
        x(((e.clientX - b.left) / b.width - 0.5) * -0.016 * b.width);
        y(((e.clientY - b.top) / b.height - 0.5) * -0.014 * b.height);
      };
      const rest = () => { x(0); y(0); };
      pin.addEventListener("pointermove", lean, { passive: true });
      pin.addEventListener("pointerleave", rest);

      return () => {
        film.stop();
        delete el.dataset.loud;
        pin.removeEventListener("pointermove", lean);
        pin.removeEventListener("pointerleave", rest);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="show" aria-labelledby="hero-title">
      <div className="show-pin">
        <div className="show-scene">
          <div className="show-view">
            <picture>
              <source media={`${MOVES} and ${TALL}`} srcSet={tall("/botweb/can/tall-first.webp")} sizes="100vw" />
              <source media={MOVES} srcSet={wide("/botweb/can/wide-first.webp").srcSet} sizes="100vw" />
              <source media={TALL} srcSet={tall("/botweb/can/tall-last.webp")} sizes="100vw" />
              <img {...wide("/botweb/can/wide-last.webp")} alt={SCENE} />
            </picture>
            <canvas aria-hidden />
          </div>
          {/* The first half of the slogan is printed on the can. */}
          <h1 id="hero-title"><span className="sr-only">Good causes. </span><span className="show-word">Loud </span><span className="show-word">websites.</span></h1>
          <p className="show-note">Sites on screen are examples we made up.</p>
        </div>
        <div className="show-bar">
          <p>We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
          <Magnet padding={40}><a href="#contact" className="btn">Start a project</a></Magnet>
        </div>
      </div>
    </section>
  );
}
