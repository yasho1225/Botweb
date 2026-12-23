"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Magnet } from "@/components/react-bits/magnet";
import { ascent, stem, words } from "./words";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The six people in the photograph, left to right: where their cutout sits, how far they are off the ground, and how high they leap. All in percent of the photograph. */
const people = [
  { left: 22.567, top: 47.955, ground: 0.8, leap: 4.5 },
  { left: 32.467, top: 50.148, ground: 2.3, leap: 5 },
  { left: 42.433, top: 48.488, ground: 5.3, leap: 1.5 },
  { left: 49.733, top: 47.599, ground: 6.7, leap: 3 },
  { left: 56.2, top: 51.274, ground: 3.3, leap: 3.5 },
  { left: 68.6, top: 47.659, ground: 5.3, leap: 2.5 },
];
const TALL = 24; // height of a cutout, in percent of the photograph

/** Big words on blue paper, and a sunrise behind them. Scroll, and you go through the "l" of "build" into the photograph, where six people leap. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const pin = el.querySelector<HTMLElement>(".leap-pin")!, canvas = el.querySelector("canvas")!, card = el.querySelector<HTMLElement>(".leap-card")!;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = canvas.getContext("2d");
      // Browsers that can't tell CSS that scripts run keep the still version.
      if (!ctx || getComputedStyle(pin).position !== "sticky") return;

      const shapes = words.map((d) => new Path2D(d));
      const spans = [...el.querySelectorAll<HTMLElement>("h1 [data-word]")];
      const blue = getComputedStyle(el).getPropertyValue("--blue");
      const zoom = { at: 0 };
      let w = 0, h = 0, dpr = 1, end = 1, fx = 0, fy = 0;
      let places: { x: number; y: number; size: number }[] = [];

      /** Blue paper with the words cut out of it, seen from as close as the scroll has come. */
      const draw = () => {
        const s = end ** zoom.at;
        canvas.style.visibility = zoom.at >= 1 ? "hidden" : "";
        if (zoom.at >= 1) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = blue;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "destination-out";
        places.forEach((p, i) => {
          const k = (p.size / 1000) * s * dpr;
          ctx.setTransform(k, 0, 0, k, (fx + (p.x - fx) * s) * dpr, (fy + (p.y - fy) * s) * dpr);
          ctx.fill(shapes[i]);
        });
      };

      /** Lay the shapes exactly over the real headline, then work out the zoom that ends with the stem of the "l" around the whole window. */
      const measure = () => {
        const box = pin.getBoundingClientRect();
        w = box.width; h = box.height; dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        places = spans.map((span) => {
          const r = span.getBoundingClientRect(), size = parseFloat(getComputedStyle(span).fontSize);
          return { x: r.left - box.left, y: r.top - box.top + ascent * size, size };
        });
        const door = places[stem.word], x = door.x + stem.x * door.size, y = door.y + stem.y * door.size;
        end = 1.12 * Math.max(w / (stem.w * door.size), h / (stem.h * door.size));
        fx = (w / 2 - end * x) / (1 - end); fy = (h / 2 - end * y) / (1 - end);
        draw();
      };

      const dawn = gsap.to(".leap-night", { autoAlpha: 0, duration: 1.6, ease: "power2.inOut", paused: true });
      let live = true;
      document.fonts.ready.then(() => { if (!live) return; measure(); el.dataset.ready = ""; dawn.play(); });
      const watch = new ResizeObserver(() => { if (el.dataset.ready !== undefined) measure(); });
      watch.observe(pin);

      const figures = gsap.utils.toArray<HTMLElement>(".leap-photo i", el);
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } })
        .to(card, { opacity: 0, duration: 0.12 }, 0)
        .set(card, { pointerEvents: "none" }, 0.12)
        .to(zoom, { at: 1, duration: 0.62, ease: "sine.inOut", onUpdate: draw }, 0)
        .to(".leap-ember", { opacity: 0, duration: 0.45, ease: "sine.in" }, 0.15)
        .fromTo(".leap-photo", { scale: 1.16 }, { scale: 1, duration: 0.8, ease: "sine.out" }, 0)
        .fromTo(figures, { yPercent: (i) => ((people[i].ground + 1.5) / TALL) * 100 }, { yPercent: (i) => (-people[i].leap / TALL) * 100, duration: 0.36, ease: "power2.out", stagger: { each: 0.025, from: "center" } }, 0.42)
        .fromTo(".leap-impact > span", { yPercent: 115, visibility: "hidden" }, { yPercent: 0, visibility: "visible", duration: 0.26, ease: "power3.out" }, 0.56)
        .to({}, { duration: 0.1 }, 0.9);

      // The button fades as you go in, so tabbing back to it brings the first words back.
      const back = () => { if (window.scrollY > innerHeight * 0.05) window.scrollTo({ top: 0, behavior: "instant" }); };
      card.addEventListener("focusin", back);

      return () => {
        live = false;
        delete el.dataset.ready;
        watch.disconnect();
        card.removeEventListener("focusin", back);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} className="leap" aria-labelledby="hero-title">
      <div className="leap-pin">
        <div className="leap-view">
          <div className="leap-photo" role="img" aria-label="Six people leap into the air on a hill at sunrise.">
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet="/botweb/leap-tall.webp" />
              <img src="/botweb/leap.webp" alt="" fetchPriority="high" />
            </picture>
            {people.map((p, i) => <i key={i} style={{ left: `${p.left}%`, top: `${p.top}%`, backgroundPositionX: `${i * 20}%` }} />)}
          </div>
          <div className="leap-ember" />
          <div className="leap-night" />
          <p className="leap-impact" aria-hidden="true"><span>You build impact.</span></p>
        </div>
        <canvas aria-hidden="true" />
        <div className="leap-words">
          <h1 id="hero-title"><span className="leap-line"><span data-word>We</span> <span data-word>build</span></span> <span className="leap-line"><span data-word>websites.</span></span><span className="sr-only"> You build impact.</span></h1>
          <div className="leap-card">
            <p>We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
            <Magnet><a href="#contact" className="btn">Start a project</a></Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
