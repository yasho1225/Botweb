"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";

const tabs = [
  { label: "Why we do it", href: "#mission" },
  { label: "How it works", href: "#process" },
  { label: "What we make", href: "#work" },
  { label: "Questions", href: "#questions" },
];

/** Radius of the lens ring at full size, as a share of the collage width. */
const LENS = 0.26;

function Collage() {
  const root = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const reduced = useReduced();

  // A lens slides over the photocopy and shows the color underneath. It crosses the page
  // once, settles on the owl’s face, and after that only moves when someone moves it.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    let x = 0.62, y = 0.42, tx = x, ty = y, r = 0, tr = 0.2, start = 0, held = false, raf = 0, visible = true;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width;
      ty = (e.clientY - b.top) / b.height;
      held = true;
      tr = tx > -0.1 && tx < 1.1 && ty > -0.1 && ty < 1.1 ? 0.26 : 0.17;
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      start ||= t;
      if (!held) {
        const k = Math.min(1, (t - start) / 3200);
        tx = 0.86 - 0.44 * k;
        ty = 0.26 + 0.08 * Math.sin(k * Math.PI);
        tr = 0.2 + 0.03 * k;
      }
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tr - r) < 0.0005) return;
      x += (tx - x) * 0.09; y += (ty - y) * 0.09; r += (tr - r) * 0.06;
      el.style.setProperty("--x", `${x * 100}%`);
      el.style.setProperty("--y", `${y * 100}%`);
      el.style.setProperty("--r", `${r * w}px`);
      // Only the transform moves, so the ring never causes a layout.
      if (lens.current) lens.current.style.transform = `translate(${(x - LENS) * w}px, ${(y * h) - LENS * w}px) scale(${r / LENS})`;
    };
    let w = el.offsetWidth, h = el.offsetHeight;
    const ro = new ResizeObserver(() => { w = el.offsetWidth; h = el.offsetHeight; });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", move); };
  }, [reduced]);

  return (
    <div className="collage" ref={root} data-still={reduced || undefined}>
      <Image src="/botweb/owl-print.webp" width={1656} height={1298} priority sizes="(max-width: 800px) 62vw, 40vw" alt="A photocopied collage of an owl calling through a megaphone, with a moon and a timber lookout tower behind it." />
      <Image className="collage-color" src="/botweb/owl-color.webp" width={1656} height={1298} sizes="(max-width: 800px) 62vw, 40vw" fetchPriority="low" alt="" aria-hidden />
      <span className="lens" ref={lens} aria-hidden />
    </div>
  );
}

function Strips() {
  const [torn, setTorn] = useState<string | null>(null);
  return (
    <nav className="strips" aria-label="On this page">
      {tabs.map((t, i) => (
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
      ))}
    </nav>
  );
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title">
        <span className="hero-line"><span>Good causes.</span></span>{" "}
        <span className="hero-line"><span>Loud websites.</span></span>
      </h1>
      <Collage />
      <div className="hero-copy">
        <p className="hero-who">We’re student volunteers who build websites for nonprofits, school clubs and community groups.</p>
        <p>You bring the cause, we make sure people find it. We don’t charge for our work.</p>
        <a href="#contact" className="btn">Start a project</a>
      </div>
      <Strips />
    </section>
  );
}
