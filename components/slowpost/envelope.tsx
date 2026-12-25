"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { Stamp } from "./stamp";

gsap.registerPlugin(ScrollTrigger);

/** The page arrives in the mail. Scrolling turns the envelope over, opens it and unfolds the letter inside. */
export function Envelope() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const size = () => {
        const sheet = root.current!.querySelector<HTMLElement>(".s-letter")!, env = root.current!.querySelector<HTMLElement>(".s-env")!;
        return { fit: (env.offsetWidth * 0.86) / sheet.offsetWidth, h: sheet.offsetHeight, env: env.offsetHeight };
      };
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true } });
      gsap.set(".s-letter", { scale: () => size().fit, transformOrigin: "50% 50%", z: 2 });
      tl.to(".s-hint", { autoAlpha: 0, duration: 0.06 }, 0)
        .to(".s-env", { rotationY: 180, rotationZ: 0, duration: 0.26, ease: "power2.inOut" }, 0.02)
        .to(".s-flap", { rotationX: 176, duration: 0.14, ease: "power2.inOut" }, 0.29)
        .set(".s-flap b", { visibility: "visible" }, 0.36)
        .set(".s-flap", { z: -2 }, 0.4)
        .to(".s-letter", { y: () => -size().env * 0.78, duration: 0.16, ease: "power2.out" }, 0.41)
        .set(".s-letter", { z: 60 }, 0.57)
        .to(".s-env", { y: () => innerHeight * 0.95, duration: 0.2, ease: "power2.in" }, 0.58)
        .to(".s-letter", { y: () => -innerHeight * 0.95, scale: 1, duration: 0.2, ease: "power2.inOut" }, 0.58)
        .to(".s-top", { rotationX: 0, duration: 0.14, ease: "power2.out" }, 0.62)
        .to(".s-bottom", { rotationX: 0, duration: 0.14, ease: "power2.out" }, 0.7)
        .to({}, { duration: 0.12 });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} className="s-mail">
      <div className="s-stage">
        <div className="s-env">
          <div className="s-front">
            <p className="s-from">Slowpost<br />14 Maple Row<br />Little Wick</p>
            <h1>To someone who would <em>love</em> to hear from you</h1>
            <Stamp className="s-stamp" kind="bird" />
            <svg className="s-mark" viewBox="0 0 300 130" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="3"><circle cx="66" cy="65" r="56" /><circle cx="66" cy="65" r="38" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M128 ${29 + i * 18}q22-13 43 0t43 0 43 0 43 0`} />)}</g><path id="ring" d="M66 65m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" fill="none" /><text fontSize="14" fontWeight="700" letterSpacing="2.4" fill="currentColor"><textPath href="#ring">LITTLE WICK  NO HURRY  </textPath></text><text x="66" y="71" textAnchor="middle" fontSize="19" fontWeight="700" fill="currentColor">SLOW</text></svg>
          </div>
          <div className="s-back">
            <div className="s-lining" />
            <article className="s-letter">
              <div className="s-fold s-top"><div><p>Hi,</p><p>You don’t know me, and that’s sort of the idea. On Maple Row there are forty people with good stories and an empty mailbox.</p></div><i /></div>
              <div className="s-fold s-mid"><p>Slowpost gives you a name and what they like. You write one page by hand, or type it here and we’ll print it. On Friday we walk the letters over.</p><p>Most people get an answer in about two weeks. It’s worth it.</p></div>
              <div className="s-fold s-bottom"><div><p>That’s all. No app, no streaks, no notifications.</p><p className="s-sign">Yours, slowly</p><a href="#people">Find someone to write to</a></div><i /></div>
            </article>
            <div className="s-pocket" />
            <div className="s-flap"><i /><b /></div>
          </div>
        </div>
        <p className="s-hint">Scroll to open it</p>
      </div>
    </section>
  );
}
