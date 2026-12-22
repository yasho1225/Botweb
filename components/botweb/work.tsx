"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { showcaseFonts } from "@/app/fonts";
import { Turntable } from "@/components/shared/turntable";
import { useReduced } from "@/components/shared/use-media";
import { getProject, type ProjectSlug } from "@/lib/projects";
import { EnterLink } from "./enter-link";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function Actions({ slug }: { slug: ProjectSlug }) {
  const p = getProject(slug)!;
  return (
    <div className="ws-actions">
      <p>{p.line}</p>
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
      <Image src="/afterlight/threads.webp" fill sizes="100vw" alt="" className="al-dim" />
      <Image src="/afterlight/threads.webp" fill sizes="100vw" alt={getProject("afterlight")!.cover.alt} className="al-lit" />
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
        <Image src="/form-field/long.webp" width={1760} height={1120} sizes="46vw" alt="A long rammed-earth house in tall grass." className="a" />
        <Image src="/form-field/cistern-c.webp" width={1760} height={1120} sizes="30vw" alt="A circular library seen from above, with a round pool at its center." className="b" />
        <Image src="/form-field/marsh.webp" width={1760} height={1120} sizes="52vw" alt={getProject("form-field")!.cover.alt} className="c" />
        <Image src="/form-field/orchard.webp" width={1760} height={1120} sizes="40vw" alt="A school of repeated timber vaults behind fruit trees." className="d" />
      </div>
      <span className="ff-ground" aria-hidden />
      <Actions slug="form-field" />
    </Sheet>
  );
}

function WildSignal() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const energy = useRef(0.25);
  const reduced = useReduced();

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    let raf = 0, on = false;
    const size = () => { c.width = c.offsetWidth * Math.min(2, devicePixelRatio); c.height = c.offsetHeight * Math.min(2, devicePixelRatio); };
    size();
    const draw = (t: number) => {
      if (!reduced) raf = requestAnimationFrame(draw);
      if (!on && !reduced) return;
      const { width: w, height: h } = c;
      energy.current += (0.25 - energy.current) * 0.02;
      ctx.clearRect(0, 0, w, h);
      const bars = Math.floor(w / (devicePixelRatio > 1 ? 14 : 8));
      ctx.fillStyle = "#ff6a13";
      for (let i = 0; i < bars; i++) {
        const u = i / bars;
        const env = Math.pow(Math.sin(u * Math.PI), 1.4) * (0.35 + 0.65 * Math.abs(Math.sin(u * 5.2 - t / 900)));
        const a = Math.max(0.015, env * (0.3 + energy.current) * Math.abs(Math.sin(i * 1.7 + t / 240)));
        const bh = Math.min(h, a * h);
        ctx.fillRect((i * w) / bars, (h - bh) / 2, (w / bars) * 0.46, bh);
      }
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    io.observe(c);
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", size); };
  }, [reduced]);

  return (
    <Sheet slug="wild-signal" onPointerMove={(e) => { energy.current = Math.min(1, energy.current + (Math.abs(e.movementX) + Math.abs(e.movementY)) / 260); }}>
      <div className="wsg-photo"><Image src="/wild-signal/whale.webp" fill sizes="80vw" alt={getProject("wild-signal")!.cover.alt} /></div>
      <h3 id="ws-wild-signal">Wild<br />Signal</h3>
      <canvas ref={canvas} className="wsg-wave" aria-hidden />
      <Actions slug="wild-signal" />
    </Sheet>
  );
}

function Outpace() {
  const frame = useRef(31);
  const target = useRef(31);
  const word = useRef<HTMLHeadingElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    if (reduced) return;
    let raf = 0, w = 100;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const d = target.current - frame.current;
      frame.current += d * 0.09;
      w += (100 + Math.min(50, Math.abs(d) * 9) - w) * 0.12;
      word.current?.style.setProperty("--w", w.toFixed(1));
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <Sheet
      slug="outpace"
      onPointerMove={(e) => { target.current = 22 + (e.clientX / window.innerWidth) * 20; }}
    >
      <h3 id="ws-outpace" ref={word}>Outpace</h3>
      <Turntable frame={frame} className="op-shoe" label="An orange running shoe that turns as you move across it." />
      <Actions slug="outpace" />
    </Sheet>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);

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
        gsap.fromTo(".ff-ground", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".ws-form-field", start: "top 70%", end: "top top", scrub: true } });
        gsap.fromTo(".wsg-photo img", { scale: 1.25, yPercent: -6 }, { scale: 1.02, yPercent: 4, ease: "none", scrollTrigger: { trigger: ".ws-wild-signal", start: "top bottom", end: "bottom top", scrub: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="work" ref={root} className={`work ${showcaseFonts}`} aria-labelledby="work-title">
      <div className="work-intro">
        <h2 id="work-title" className="big">Four websites for organizations that don’t exist.</h2>
        <p className="lede">We invented a night museum, an architecture studio, a wildlife group and a running brand so you can judge us on finished, working sites. These are concept projects. Nobody hired us to make them. Open any one and look around.</p>
      </div>
      <Afterlight />
      <FormField />
      <WildSignal />
      <Outpace />
    </section>
  );
}
