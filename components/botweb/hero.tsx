"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { drawSlogan, layouts, type Wave } from "./slogan";

const tabs = [
  { label: "Our work", href: "#work" },
  { label: "What we do", href: "#mission" },
  null, // someone already took this one
  { label: "How it works", href: "#process" },
  { label: "Questions", href: "#questions" },
  { label: "Start a project", href: "#contact" },
];

const wide = drawSlogan(layouts.wide);
const phone = drawSlogan(layouts.phone);

/** The owl calls the slogan out through its megaphone. Each call turns the photocopy to color and sends a wave through the letters. */
function Shout() {
  const words = useRef<HTMLHeadingElement>(null);
  const owl = useRef<HTMLButtonElement>(null);
  const call = useRef<() => void>(() => {});
  const [loud, setLoud] = useState(false);
  const reduced = useReduced();

  useEffect(() => {
    const el = words.current!;
    if (reduced) return;
    const paths = el.querySelectorAll("path");
    const started: number[] = [];
    let raf = 0, over = false, near = 0, at = 0.5, to = 0.5;
    const frame = (t: number) => {
      raf = 0;
      while (started.length && t - started[0] > 1250) started.shift();
      near += ((over ? 0.16 : 0) - near) * 0.12;
      at += (to - at) * 0.16;
      const waves: Wave[] = started.map((s) => {
        const k = Math.max(0, (t - s) / 1250);
        return { at: 1.15 - 1.4 * k, swell: 0.3 * Math.sin(Math.PI * Math.min(1, k)) };
      });
      const busy = waves.length > 0 || near > 0.002;
      if (near > 0.002) waves.push({ at, swell: near });
      const onPhone = getComputedStyle(paths[0].parentElement!).display === "none";
      paths[onPhone ? 1 : 0].setAttribute("d", drawSlogan(onPhone ? layouts.phone : layouts.wide, waves));
      if (busy || over) wake();
    };
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    call.current = () => { started.push(performance.now()); if (started.length > 3) started.shift(); wake(); };
    // The letters under the pointer get a little louder.
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      over = e.clientX > b.left - 20 && e.clientX < b.right + 20 && e.clientY > b.top - 20 && e.clientY < b.bottom + 20;
      const x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
      // Letters get narrower toward the megaphone, so undo the perspective to find the one under the pointer.
      if (over) { to = x / (2.34 - 1.34 * x); wake(); }
    };
    const hero = el.closest("section")!;
    const leave = () => { over = false; };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); call.current = () => {}; hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); };
  }, [reduced]);

  const kick = () => {
    const o = owl.current;
    if (!o || reduced) return;
    delete o.dataset.kick;
    void o.offsetWidth;
    o.dataset.kick = "";
    call.current();
  };

  return (
    <>
      <div className="beam" aria-hidden />
      <h1 id="hero-title" className="slogan" ref={words}>
        <span className="sr-only">Good causes. Loud websites.</span>
        <svg className="on-wide" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden><path d={wide} /></svg>
        <svg className="on-phone" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden><path d={phone} /></svg>
      </h1>
      <button
        type="button"
        className="collage"
        ref={owl}
        data-loud={loud || undefined}
        aria-label="An owl shouting through a megaphone. Press to switch it between photocopy and color."
        onClick={() => { kick(); setLoud((l) => !l || reduced); }}
      >
        {/* Four-tone and already small, so the image optimizer would only make it bigger. */}
        <Image src="/botweb/shout-photocopy.webp" width={1200} height={923} priority unoptimized alt="" />
        <Image
          className="collage-color"
          src="/botweb/shout-color.webp"
          width={1687}
          height={1298}
          sizes="(max-width: 800px) 100vw, 50vw"
          loading="eager"
          fetchPriority="low"
          alt=""
          ref={(img) => { if (img?.complete && img.naturalWidth) setLoud(true); }}
          onLoad={(e) => { if (e.currentTarget.naturalWidth) { setLoud(true); kick(); } }}
        />
      </button>
    </>
  );
}

function Strips() {
  const [torn, setTorn] = useState<string | null>(null);
  return (
    <nav className="strips" aria-label="On this page">
      {tabs.map((t, i) =>
        t ? (
          <a
            key={t.label}
            href={t.href}
            className="strip"
            data-torn={torn === t.href || undefined}
            style={{ "--tilt": `${(i % 2 ? 1 : -1) * (2 + (i % 3))}deg` } as React.CSSProperties}
            onClick={() => {
              setTorn(t.href);
              window.setTimeout(() => setTorn(null), 1400);
            }}
          >
            <span>{t.label}</span>
          </a>
        ) : (
          <span key="taken" className="strip-gap" aria-hidden />
        ),
      )}
    </nav>
  );
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Shout />
      <div className="hero-copy">
        <p className="hero-who">We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
        <div className="hero-do">
          <a href="#contact" className="btn">Start a project</a>
          <p>You bring the cause, we make sure people find it. We don’t charge for our work.</p>
        </div>
      </div>
      <Strips />
    </section>
  );
}
