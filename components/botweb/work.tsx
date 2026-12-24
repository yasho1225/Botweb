"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { showcaseFonts } from "@/app/fonts";
import { ArtImage } from "@/components/shared/art-image";
import { useReduced } from "@/components/shared/use-media";
import { getProject, type ProjectSlug } from "@/lib/projects";
import { EnterLink } from "./enter-link";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function Actions({ slug }: { slug: ProjectSlug }) {
  const p = getProject(slug)!;
  return (
    <div className="ws-actions">
      <p>{p.line}</p>
      <p className="ws-for">{p.proves}</p>
      <div>
        <EnterLink href={p.href} color={p.color} from=".ws" className="ws-open">Open {p.name}</EnterLink>
        <Link href={`/work/${slug}`} className="ws-how">How we designed it</Link>
      </div>
    </div>
  );
}

function Sheet({ slug, children, onPointerMove, innerRef }: { slug: ProjectSlug; children: ReactNode; onPointerMove?: (e: PointerEvent<HTMLElement>) => void; innerRef?: React.RefObject<HTMLDivElement | null> }) {
  const p = getProject(slug)!;
  return (
    <article className={`ws ws-${slug}`} style={{ background: p.color, color: p.ink }} onPointerMove={onPointerMove} aria-labelledby={`ws-${slug}`}>
      <div className="ws-inner" ref={innerRef}>{children}</div>
    </article>
  );
}

/** The everyday one comes first: it is the site a small nonprofit can most easily picture owning. */
function Pantry() {
  return (
    <article className="ws ws-pantry" aria-labelledby="ws-pantry">
      <div className="ws-inner">
        <ArtImage src="/pantry/lamp.webp" tall="/pantry/lamp-tall.webp" asMade alt="A paper bag of groceries under a lamp. Its shadow on the green wall is a table full of people eating." className="ws-photo" />
        <h3 id="ws-pantry">Elm Street Pantry</h3>
        <div className="ws-actions">
          <p>A one-page site for a food pantry, in English and Spanish. It says when you’re open, plans a visit and shows what the shelves need.</p>
          <p className="ws-for">For a real group, this could be the whole website.</p>
          <div><EnterLink href="/examples/elm-street-pantry" color="#082517" from=".ws" className="ws-open">Open Elm Street Pantry</EnterLink></div>
        </div>
      </div>
    </article>
  );
}

function Afterlight() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <Sheet
      slug="afterlight"
      innerRef={ref}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        ref.current?.style.setProperty("--x", `${e.clientX - b.left}px`);
        ref.current?.style.setProperty("--y", `${e.clientY - b.top}px`);
      }}
    >
      <Image src="/afterlight/threads.webp" fill unoptimized alt="" className="al-dim" />
      <Image src="/afterlight/threads.webp" fill unoptimized alt={getProject("afterlight")!.cover.alt} className="al-lit" />
      <h3 id="ws-afterlight">Afterlight</h3>
      <Actions slug="afterlight" />
    </Sheet>
  );
}

function FormField() {
  return (
    <Sheet slug="form-field">
      <h3 id="ws-form-field">Form / Field</h3>
      <div className="ff-strip">
        <Image src="/form-field/long.webp" width={1760} height={1120} sizes="(max-width: 800px) 140vw, 46vw" alt="A long rammed-earth house in tall grass." className="a" />
        <Image src="/form-field/cistern-c.webp" width={1760} height={1120} sizes="(max-width: 800px) 95vw, 30vw" alt="A circular library seen from above, with a round pool at its center." className="b" />
        <Image src="/form-field/marsh.webp" width={1760} height={1120} sizes="(max-width: 800px) 150vw, 52vw" alt={getProject("form-field")!.cover.alt} className="c" />
        <Image src="/form-field/orchard.webp" width={1760} height={1120} sizes="(max-width: 800px) 120vw, 40vw" alt="A school of repeated timber vaults behind fruit trees." className="d" />
      </div>
      <span className="ff-ground" aria-hidden />
      <Actions slug="form-field" />
    </Sheet>
  );
}

function WildSignal() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stir = useRef<(by: number) => void>(() => {});
  const reduced = useReduced();

  // The call sounds once when the sheet comes into view and whenever someone moves over it. Then it settles and the drawing stops.
  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    let raf = 0, energy = 0, clock = 900, last = 0;
    const draw = () => {
      const { width: w, height: h } = c;
      ctx.clearRect(0, 0, w, h);
      const bars = Math.floor(w / (devicePixelRatio > 1 ? 14 : 8));
      ctx.fillStyle = "#ff6a13";
      for (let i = 0; i < bars; i++) {
        const u = i / bars;
        const env = Math.pow(Math.sin(u * Math.PI), 1.4) * (0.35 + 0.65 * Math.abs(Math.sin(u * 5.2 - clock / 900)));
        const a = Math.max(0.015, env * (0.45 + energy * 0.85) * Math.abs(Math.sin(i * 1.7 + clock / 240)));
        const bh = Math.min(h, a * h);
        ctx.fillRect((i * w) / bars, (h - bh) / 2, (w / bars) * 0.46, bh);
      }
    };
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      energy *= Math.exp(-dt / 900);
      clock += dt * Math.min(1, energy * 4);
      draw();
      raf = energy > 0.01 ? requestAnimationFrame(tick) : 0;
    };
    const size = () => { c.width = c.offsetWidth * Math.min(2, devicePixelRatio); c.height = c.offsetHeight * Math.min(2, devicePixelRatio); draw(); };
    size();
    window.addEventListener("resize", size);
    if (reduced) return () => window.removeEventListener("resize", size);
    stir.current = (by) => { energy = Math.min(1, energy + by); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) stir.current(0.6); }, { threshold: 0.4 });
    io.observe(c);
    return () => { stir.current = () => {}; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", size); };
  }, [reduced]);

  return (
    <Sheet slug="wild-signal" onPointerMove={(e) => { stir.current((Math.abs(e.movementX) + Math.abs(e.movementY)) / 260); }}>
      <div className="wsg-photo"><Image src="/wild-signal/whale.webp" fill sizes="(max-width: 800px) 210vw, 82vw" alt={getProject("wild-signal")!.cover.alt} /></div>
      <h3 id="ws-wild-signal">Wild<br />Signal</h3>
      <canvas ref={canvas} className="wsg-wave" aria-hidden />
      <Actions slug="wild-signal" />
    </Sheet>
  );
}

function Outpace() {
  return (
    <Sheet slug="outpace">
      <Image src="/outpace/dawn-road.webp" fill sizes="(max-aspect-ratio: 4/5) 150vw, 100vw" alt={getProject("outpace")!.cover.alt} className="ws-photo" />
      <h3 id="ws-outpace">Outpace</h3>
      <Actions slug="outpace" />
    </Sheet>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);
  // The showcase title faces only download once a visitor is heading for this section.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "250% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const sheets = gsap.utils.toArray<HTMLElement>(".ws", root.current);
        sheets.forEach((s, i) => {
          const next = sheets[i + 1];
          // Each sheet settles onto a pile, slightly crooked, as the next lands on it.
          if (next) {
            gsap.to(s.querySelector(".ws-inner"), {
              rotate: i % 2 ? 2.4 : -2.4, scale: 0.93, ease: "none",
              scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
            });
          }
        });
        gsap.fromTo(".ff-strip", { xPercent: 6 }, { xPercent: -34, ease: "none", scrollTrigger: { trigger: ".ws-form-field", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(".wsg-photo img", { scale: 1.25, yPercent: -6 }, { scale: 1.02, yPercent: 4, ease: "none", scrollTrigger: { trigger: ".ws-wild-signal", start: "top bottom", end: "bottom top", scrub: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Keyboard users: bring the focused sheet to its resting place, so the next one never covers it.
  useEffect(() => {
    const el = root.current!;
    const focus = (e: FocusEvent) => {
      const sheet = (e.target as HTMLElement).closest<HTMLElement>(".ws");
      if (!sheet || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const sheets = [...el.querySelectorAll<HTMLElement>(".ws")];
      if (getComputedStyle(sheet).position !== "sticky") return;
      const intro = el.querySelector<HTMLElement>(".work-intro")!;
      const step = sheet.offsetHeight + parseFloat(getComputedStyle(sheets[0]).marginBottom);
      const top = window.scrollY + intro.getBoundingClientRect().bottom + sheets.indexOf(sheet) * step + 2;
      requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
    };
    el.addEventListener("focusin", focus);
    return () => el.removeEventListener("focusin", focus);
  }, []);

  return (
    <section id="work" ref={root} className={near ? `work ${showcaseFonts}` : "work"} aria-labelledby="work-title">
      <div className="work-intro">
        <h2 id="work-title" className="big">Example websites.</h2>
        <div className="lede"><p>A food pantry, a night museum, an architecture studio, a wildlife group and a running brand. Open any of them and look around.</p><p className="work-note">These are only examples, made for organizations we invented. We don’t publish client websites.</p></div>
      </div>
      <Pantry />
      <Afterlight />
      <FormField />
      <WildSignal />
      <Outpace />
    </section>
  );
}
