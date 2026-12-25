"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { createWall, paintText, rgb } from "./wall";
import { runWall } from "./run-wall";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A pane of sunlight shaped like a browser window, sheared the way low sun lands on a wall. */
function paintPane(x: CanvasRenderingContext2D, b: DOMRect, box: DOMRect) {
  const l = b.left - box.left, t = b.top - box.top, w = b.width, h = b.height, k = Math.min(0.055, 26 / w);
  x.save(); x.translate(l, t); x.transform(1, k, -0.05, 1, h * 0.025, -w * k * 0.5);
  const bar = Math.min(46, Math.max(34, w * 0.07));
  x.fillRect(0, 0, w, bar - 5); x.fillRect(0, bar, w, h - bar);
  x.fillStyle = "#000";
  for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(22 + i * 19, (bar - 5) / 2, 5, 0, 7); x.fill(); }
  x.fillRect(92, (bar - 5) / 2 - 5, Math.min(w * 0.34, 190), 10);
  x.restore();
}

/** Sunlight comes through a window and spells the message on the wall. Scroll, and the wall fills with sun. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!, pin = el.querySelector<HTMLElement>(".hero-pin")!, canvas = el.querySelector("canvas")!;
    const title = el.querySelector<HTMLElement>("h1")!, pane = el.querySelector<HTMLElement>(".pane")!;
    const wall = createWall(canvas, { shade: rgb("#48562c"), lit: rgb("#ffdf9a"), rim: rgb("#f08a3c") });
    if (!wall) { el.dataset.wall = "off"; return; }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = wall.state;
    const paint = () => {
      const box = pin.getBoundingClientRect(), b = pane.getBoundingClientRect();
      wall.origin.x = (b.left + b.width / 2 - box.left) / box.width; wall.origin.y = (b.top + b.height / 2 - box.top) / box.height;
      wall.paint((x) => { paintText(x, title, box); x.fillStyle = "#fff"; paintPane(x, b, box); });
    };
    const run = runWall(pin, wall, paint, still);
    let gone = false;
    document.fonts.load(`100px ${getComputedStyle(title).fontFamily}`).catch(() => {}).then(() => {
      if (gone) return;
      run.start();
      el.dataset.wall = "on";
      if (still) return;
      // Sunrise: the light arrives low and soft, slides across the wall and comes into focus.
      gsap.fromTo(s, { slant: 1.5, slide: 0.42, focus: 0.05, power: 0, leaf: 0 }, { slant: 0, slide: 0, focus: 0, power: 1, duration: 1.7, ease: "expo.out" });
      gsap.to(s, { leaf: innerWidth < 900 ? 0.5 : 0.75, duration: 2.2, delay: 0.5, ease: "sine.inOut" });
      gsap.fromTo(".pane > *", { opacity: 0 }, { opacity: 1, duration: 0.7, stagger: 0.09, delay: 0.75, ease: "none" });
    });
    if (!still) {
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.4, onUpdate: run.wake } })
        .to(s, { flood: 1, duration: 0.8, ease: "power1.in" }, 0.06)
        .to(pane, { autoAlpha: 0, duration: 0.2 }, 0.42)
        .to({}, { duration: 0.12 }, 0.88);
    }
    return () => { gone = true; run.stop(); wall.destroy(); };
  }, { scope: root });

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title" data-tone="light-on-dark">
      <div className="hero-pin">
        <canvas aria-hidden />
        <h1 id="hero-title"><span><b data-line>Good</b> <b data-line>causes,</b></span> <span><b data-line>in good</b> <b data-line>light.</b></span></h1>
        <div className="pane">
          <p className="pane-lead">Free websites for nonprofits, clubs and community groups.</p>
          <p>We’re student volunteers. We design it with you, build it, launch it, and then it’s yours.</p>
          <p className="pane-do">
            <Magnet><a href="#request" className="btn">Request a website</a></Magnet>
            <a href="#work" className="line">See four concept sites</a>
          </p>
        </div>
      </div>
    </section>
  );
}
