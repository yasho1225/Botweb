"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { demos } from "@/lib/demos";
import type { TabsScene } from "./tabs-scene";

const PAPER = "#ff9cc2", INK = "#0b2a1f";
type Tab = { title: string; note: string; href: string; wide?: boolean; color?: string };

const tabs: Tab[] = [
  ...demos.map((d) => ({ title: d.name, note: d.tab, href: d.href, wide: true, color: d.color })),
  { title: "Our work", note: "four sites to walk around in", href: "#work" },
  { title: "What you get", note: "and what it costs", href: "#get" },
  { title: "How it works", note: "four steps, no application", href: "#process" },
  { title: "Questions", note: "with straight answers", href: "#questions" },
  { title: "Get a website", note: "tell us about your group", href: "#contact" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), list = useRef<HTMLUListElement>(null);
  const scene = useRef<TabsScene | null>(null);
  const gone = useRef(new Set<string>());
  const [live, setLive] = useState(false);
  const [torn, setTorn] = useState<string[]>([]);
  const reduced = useReduced();

  useEffect(() => {
    if (reduced) return;
    let dead = false, stop = () => {};
    const start = async () => {
      const { TabsScene } = await import("./tabs-scene");
      await document.fonts.ready;
      if (dead) return;
      const host = root.current!, css = getComputedStyle(host);
      let s: TabsScene;
      try { s = new TabsScene(canvas.current!, { paper: PAPER, ink: INK, title: css.getPropertyValue("--font-londrina"), body: css.getPropertyValue("--font-canada") }); } catch { return; }
      scene.current = s;
      const lay = () => {
        const c = canvas.current!, b = c.getBoundingClientRect();
        const items = [...list.current!.querySelectorAll("a")];
        s.layout(c.clientWidth, c.clientHeight, items.flatMap((a) => {
          if (!a.offsetParent) return [];
          const r = a.getBoundingClientRect(), t = tabs[Number(a.dataset.i)];
          return [{ x: r.left - b.left, y: r.top - b.top, w: r.width - 2, len: r.height, text: t, gone: gone.current.has(t.href) }];
        }));
      };
      lay(); setLive(true);
      const ro = new ResizeObserver(lay); ro.observe(host);
      const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? s.play() : s.pause())); io.observe(host);
      const hide = () => (document.hidden ? s.pause() : s.play());
      document.addEventListener("visibilitychange", hide);
      const move = (e: PointerEvent) => { const b = canvas.current!.getBoundingClientRect(); s.move(e.clientX - b.left, e.clientY - b.top); };
      const out = () => s.leave();
      host.addEventListener("pointermove", move, { passive: true }); host.addEventListener("pointerleave", out);
      stop = () => { ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", hide); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", out); s.dispose(); scene.current = null; };
    };
    start();
    return () => { dead = true; stop(); setLive(false); };
  }, [reduced]);

  // The strips are counted in the order they are shown, which on a phone leaves the demonstration sites out.
  const place = (a: HTMLElement) => [...list.current!.querySelectorAll<HTMLElement>("a")].filter((x) => x.offsetParent).indexOf(a);
  const passing = useRef(false);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);

  const take = (a: HTMLAnchorElement, t: Tab) => {
    scene.current!.tear(place(a));
    gone.current.add(t.href);
    setTorn([...gone.current]);
    window.setTimeout(() => { passing.current = true; a.click(); passing.current = false; }, t.href.startsWith("#") ? 380 : 520);
  };

  return (
    <section className="hero" ref={root} aria-labelledby="hero-title" data-live={live || undefined}>
      <div className="flyer">
        <h1 id="hero-title">Free websites for people doing good.</h1>
        <div className="flyer-foot">
          <p>We’re student volunteers. We design and build websites for nonprofits, school clubs and community groups, and we don’t charge for it.</p>
          <a className="btn btn-ink" href="#contact">Get your website</a>
        </div>
        <nav className="fringe" aria-label="Take one">
          <ul ref={list}>
            {tabs.map((t, i) => (
              <li key={t.href} data-demo={t.wide || undefined} data-torn={torn.includes(t.href) || undefined}>
                <a
                  href={t.href}
                  data-i={i}
                  draggable={false}
                  onClick={(e) => {
                    if (passing.current || !scene.current || e.metaKey || e.ctrlKey || e.shiftKey || e.detail === 0 || gone.current.has(t.href)) return;
                    e.preventDefault(); e.stopPropagation();
                    take(e.currentTarget, t);
                  }}
                  onPointerEnter={(e) => scene.current?.hover(place(e.currentTarget), true)}
                  onPointerLeave={(e) => scene.current?.hover(place(e.currentTarget), false)}
                  onPointerDown={(e) => { if (e.pointerType === "mouse") { drag.current = { y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); } }}
                  onPointerMove={(e) => { if (drag.current) scene.current?.pull(place(e.currentTarget), e.clientY - drag.current.y); }}
                  onPointerUp={(e) => { if (drag.current) { scene.current?.pull(place(e.currentTarget), 0); drag.current = null; } }}
                >
                  <strong>{t.title}</strong><span>{t.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="hint" aria-hidden>Go on, pull one off.</p>
      </div>
      <canvas ref={canvas} aria-hidden />
      <div className="leaves" aria-hidden />
    </section>
  );
}
