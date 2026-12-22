"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";

const tabs = [
  { label: "Why we do it", href: "#mission" },
  { label: "What we make", href: "#work" },
  null, // someone already took this one
  { label: "How it works", href: "#process" },
  { label: "Questions", href: "#questions" },
  { label: "Start a project", href: "#contact" },
];

function Collage() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();

  // A lens slides over the photocopy and shows the color underneath. It follows the
  // pointer when there is one and wanders on its own when there is not.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    let x = 0.62, y = 0.42, tx = x, ty = y, r = 0, tr = 0.2, held = 0, raf = 0, visible = true;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width;
      ty = (e.clientY - b.top) / b.height;
      held = performance.now();
      tr = tx > -0.1 && tx < 1.1 && ty > -0.1 && ty < 1.1 ? 0.26 : 0.17;
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (t - held > 2600) {
        tx = 0.52 + 0.3 * Math.sin(t / 2300);
        ty = 0.5 + 0.27 * Math.cos(t / 1700);
        tr = 0.2;
      }
      x += (tx - x) * 0.09; y += (ty - y) * 0.09; r += (tr - r) * 0.06;
      el.style.setProperty("--x", `${x * 100}%`);
      el.style.setProperty("--y", `${y * 100}%`);
      el.style.setProperty("--r", `${r * el.offsetWidth}px`);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", move); };
  }, [reduced]);

  return (
    <div className="collage" ref={root} data-still={reduced || undefined}>
      <Image src="/botweb/collage-print.webp" width={1651} height={1434} priority sizes="(max-width: 800px) 100vw, 58vw" alt="A photocopied collage of an owl, a pitted moon, a timber lookout tower and a running shoe, all taken from the websites below." />
      <Image className="collage-color" src="/botweb/collage-color.webp" width={1651} height={1434} sizes="(max-width: 800px) 100vw, 58vw" alt="" aria-hidden />
      <span className="lens" aria-hidden />
    </div>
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
      <h1 id="hero-title">
        <span className="hero-line"><span>Good causes.</span></span>{" "}
        <span className="hero-line"><span>Loud websites.</span></span>
      </h1>
      <Collage />
      <div className="hero-copy">
        <p>BotWeb is a team of student volunteers. We design and build websites that get nonprofits, school clubs and community groups noticed. We don’t charge for our work.</p>
        <a href="#contact" className="btn">Start a project</a>
      </div>
      <Strips />
    </section>
  );
}
