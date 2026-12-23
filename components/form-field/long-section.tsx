"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useRef } from "react";
import { buildings } from "./data";
import { SectionDrawing } from "./section-drawing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The whole home page is one drawing, read from left to right along a single ground line. */
export function LongSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Wide windows walk sideways as you scroll. Touch and small screens get a native swipe.
      mm.add("(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>(".ls-track")!;
        const run = () => track.scrollWidth - innerWidth;
        el.dataset.walk = "";
        const walk = gsap.to(track, { x: () => -run(), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${run()}`, pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1 } });
        gsap.utils.toArray<HTMLElement>(".ls-plot", el).forEach((plot, i) => {
          const at = { trigger: plot, containerAnimation: walk };
          // The first building is already standing when you arrive; the rest are drawn, then built, as you reach them.
          if (i) {
          gsap.fromTo(plot.querySelectorAll(".sec path"), { strokeDashoffset: 5 }, { strokeDashoffset: 0, stagger: 0.03, ease: "none", scrollTrigger: { ...at, start: "left 96%", end: "left 48%", scrub: true } });
          gsap.fromTo(plot.querySelector(".ls-photo"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power1.inOut", scrollTrigger: { ...at, start: "left 78%", end: "left 34%", scrub: true } });
          }
          gsap.fromTo(plot.querySelector("img"), { xPercent: -5 }, { xPercent: 5, ease: "none", scrollTrigger: { ...at, start: "left right", end: "right left", scrub: true } });
        });
        // Keyboard users: bring a focused plot into view by scrolling the page to match.
        const focus = (e: FocusEvent) => {
          const p = (e.target as HTMLElement).closest<HTMLElement>(".ls-plot");
          const st = walk.scrollTrigger;
          if (p && st && (e.target as HTMLElement).matches(":focus-visible")) window.scrollTo({ top: st.start + Math.min(p.offsetLeft - innerWidth * 0.12, run()), behavior: "instant" });
        };
        el.addEventListener("focusin", focus);
        return () => { el.removeEventListener("focusin", focus); delete el.dataset.walk; };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="ls" aria-label="Projects">
      <div className="ls-track">
        <div className="ls-intro">
          <h1>Buildings made from the ground they stand on.</h1>
          <p>We are a small studio of architects, soil scientists and one retired thatcher. Walk along the ground to see four places.</p>
          <p className="ls-hint">Swipe to walk the section <span aria-hidden>→</span></p>
        </div>
        {buildings.map((b, i) => (
          <article key={b.slug} id={i === 0 ? "projects" : undefined} className={`ls-plot p${i}`}>
            <Link href={`/form-field/projects/${b.slug}`}>
              <div className="ls-view">
                <SectionDrawing paths={b.section} />
                <ViewTransition name={`bld-${b.slug}`} share="settle" default="none">
                  <div className="ls-photo"><Image src={b.image} alt={b.alt} fill sizes="(max-width: 900px) 140vw, 62vw" priority={i === 0} /></div>
                </ViewTransition>
              </div>
              <h2>{b.name}</h2>
              <p>{b.use}. {b.place}.</p>
            </Link>
          </article>
        ))}
        <div className="ls-end"><p>The line keeps going. We only draw the part we have walked.</p><Link href="/form-field/studio">Meet the studio</Link></div>
        <div className="ls-ground" aria-hidden />
      </div>
    </section>
  );
}
