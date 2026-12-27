"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import film from "@/lib/film.json";
import { Film } from "./film";
import { pct, place, shapes, Shot } from "./scene";
import { townLink } from "./town-link";

const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const helped = [["school", "School clubs"], ["foodbank", "Food banks"], ["shelter", "Shelters"], ["garden", "Community groups"]] as const;
/** Labels that hang to the left of their line, because the edge of a phone is close on the right. */
const leftward: Record<string, string[]> = { wide: [], tall: ["shelter", "garden"] };

/** The hands of the hall's clock. The faces are part of the picture; the hour is not, because the visitor can change it. */
function Clock() {
  return shapes.map((s) => (
    <svg key={s} className={`over ${s}`} viewBox={s === "wide" ? "0 0 1920 1080" : "0 0 1056 1600"}>
      {["front", "side"].map((f) => {
        const [w, h] = s === "wide" ? [1920, 1080] : [1056, 1600], [c, r, u] = place("open", s).spots![f] as number[][];
        return (
          <g key={f} transform={`matrix(${(r[0] - c[0]) * w} ${(r[1] - c[1]) * h} ${(u[0] - c[0]) * w} ${(u[1] - c[1]) * h} ${c[0] * w} ${c[1] * h})`}>
            <path data-hand="hour" d="M-.06 -.14H.06V.66H-.06Z" /><path data-hand="minute" d="M-.045 -.16H.045V.98H-.045Z" />
          </g>
        );
      })}
    </svg>
  ));
}

/**
 * The town behind the first four stops of the page. Every place is a path traced picture; one dissolves into the next
 * while the words are away, so words and pictures never cross. Nothing is drawn while nobody scrolls.
 */
export function Town() {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [ready, setReady] = useState(false);

  // The first view has the network to itself. The rest of the town follows, or comes at once when somebody starts to scroll.
  useEffect(() => {
    const go = () => setReady(true);
    const later = () => { t = window.setTimeout(go, 400); };
    let t = 0;
    if (document.readyState === "complete") later(); else window.addEventListener("load", later);
    window.addEventListener("scroll", go, { passive: true, once: true });
    return () => { clearTimeout(t); window.removeEventListener("load", later); window.removeEventListener("scroll", go); };
  }, []);

  useEffect(() => {
    const root = document.documentElement, el = stage.current!;
    const views = [...el.querySelectorAll<HTMLElement>("[data-view]")].map((v) => ({ el: v, inner: v.querySelector<HTMLElement>(".film-in")!, name: v.dataset.view!, seen: v.dataset.view === "hero" }));
    // A picture is only shown once it is ready to be shown, so nothing pops in half loaded.
    for (const v of views) if (!v.seen) {
      const shots = [...v.el.querySelectorAll<HTMLImageElement>("img.shot")];
      if (shots.length) Promise.all(shots.map((q) => q.decode())).catch(() => {}).then(() => { v.seen = true; wake(); });
    }
    const hands = [...el.querySelectorAll<SVGElement>("[data-hand]")], night = el.querySelector<HTMLElement>(".night");
    const lamps = [...el.querySelectorAll<HTMLElement>("[data-lamp-of]")], list = [...document.querySelectorAll("[data-helped]")];
    const tall = () => innerWidth / innerHeight <= 0.95;

    // Which part of the page somebody is looking at, so that turning a phone or resizing a window keeps their place.
    let blocks: { el: HTMLElement; top: number; tall: number }[] = [], spot: { el: HTMLElement; part: number } | null = null, width = innerWidth;
    const run = (h: number) => (h > innerHeight * 1.05 ? h - innerHeight : h);
    const keep = () => { const b = blocks.findLast((q) => q.top <= scrollY + 1); spot = b ? { el: b.el, part: (scrollY - b.top) / Math.max(1, run(b.tall)) } : null; };
    let stops: { el: HTMLElement; name: string; a: number; b: number }[] = [], end = 0;
    const measure = () => {
      const y = scrollY, h = innerHeight;
      stops = views.map((v) => { const s = document.querySelector<HTMLElement>(`[data-stop=${v.name}]`)!, r = s.getBoundingClientRect(); return { el: s, name: v.name, a: r.top + y, b: r.bottom + y - h }; });
      end = stops.at(-1)!.b + h;
      blocks = [...document.querySelectorAll<HTMLElement>("#main > section, #work > article, .sheet, .earlier")].filter((q) => q.id !== "work").map((q) => { const r = q.getBoundingClientRect(); return { el: q, top: r.top + y, tall: r.height }; }).sort((a, b) => a.top - b.top);
      keep(); wake();
    };

    let frame = 0;
    const tick = () => {
      frame = 0;
      const y = scrollY, h = innerHeight, away = y > end;
      el.style.visibility = away ? "hidden" : "";
      if (away) { root.toggleAttribute("data-arrived", true); stops.forEach((s) => s.el.removeAttribute("data-live")); return; }
      const shown = stops.map((s, i) => (i === 0 ? 1 : !views[i].seen ? 0 : reduced ? +(y > s.a - h * 0.1) : ease((y - s.a + h * 0.2) / (h * 0.16))));
      const top = shown.lastIndexOf(1);
      stops.forEach((s, i) => {
        const v = views[i], next = stops[i + 1];
        // Words are either there or not. They leave before the picture changes and come once it has.
        s.el.toggleAttribute("data-live", y >= s.a - h * 0.05 && (i ? !next || y < next.a - h * 0.21 : y < h * 0.1));
        v.el.style.visibility = i < top || !shown[i] ? "hidden" : "visible"; v.el.style.opacity = i > top ? String(shown[i]) : "";
        if (i < top || !shown[i] || reduced || s.name === "board") return;
        const p = Math.min(1, Math.max(0, (y - s.a + (i ? h * 0.2 : 0)) / (s.b - s.a + (i ? h * 0.2 : 0))));
        if (i) { v.inner.style.transform = `scale(${1 + 0.05 * p})`; return; }
        // The first view walks up to the hall, and ends exactly where the next picture was taken. So one hall becomes the other.
        const shape = tall() ? "tall" : "wide", [foot, tip, x] = film[shape].hall, [[tx, tf], [, tt]] = place("open", shape).spots!.hall as number[][], W = v.inner.offsetWidth, H = v.inner.offsetHeight, k = ease(y / (h * 0.36));
        const W2 = views[1].inner.offsetWidth, H2 = views[1].inner.offsetHeight, full = ((tf - tt) * H2) / ((foot - tip) * H), dx = (tx - 0.5) * W2 - (x - 0.5) * W, dy = views[1].inner.offsetTop + tf * H2 - v.inner.offsetTop - foot * H;
        v.inner.style.transformOrigin = `${x * 100}% ${foot * 100}%`; v.inner.style.transform = p ? `translate(${dx * k}px, ${dy * k}px) scale(${full ** k})` : "";
      });

      // The square: scrolling lets the evening fall, and the slider can take over.
      const open = stops[1], read = Math.min(1, Math.max(0, (y - open.a) / Math.max(1, open.b - open.a - h * 0.25)));
      if (y < open.a - h * 0.2 || y > open.b) townLink.hour = null;
      const hour = townLink.hour ?? 17 + read * 6;
      if (night) night.style.opacity = String(ease((hour - 17) / 3.6));
      hands.forEach((q) => q.setAttribute("transform", `rotate(${-(q.dataset.hand === "hour" ? hour * 30 : hour * 360) % 360})`));
      townLink.onHour(hour);

      // The map: one kind of group after another can be found.
      const who = stops[2], lit = Math.min(4, Math.max(0, Math.floor(((y - who.a) / Math.max(1, who.b - who.a - h * 0.25)) * 4.6 + 0.6)));
      lamps.forEach((q) => q.toggleAttribute("data-on", helped.findIndex(([id]) => id === q.dataset.lampOf) < lit));
      list.forEach((q, k) => q.toggleAttribute("data-on", k < lit));

      // The billboard comes closer until its picture is the window.
      const board = stops[3], reach = reduced ? +(y >= board.a - 1) : ease((y - board.a) / (h * 0.85)), v = views[3].inner;
      root.toggleAttribute("data-near", y >= board.a - 1 && reach > 0.12);
      root.toggleAttribute("data-arrived", y >= board.a - 1 && reach > 0.995);
      if (shown[3] && !reduced) {
        const [[x0, y0], [x1], [, y1]] = place("board", tall() ? "tall" : "wide").spots!.screen as number[][], W = v.offsetWidth, H = v.offsetHeight, left = v.offsetLeft - W / 2, up = v.offsetTop;
        const full = Math.max(innerWidth, h * 1.6) / ((x1 - x0) * W), cx = left + ((x0 + x1) / 2) * W, cy = up + ((y0 + y1) / 2) * H;
        // The one point that stands still on the way there, so the whole move is a single even push.
        const fx = (innerWidth / 2 - full * cx) / (1 - full), fy = (h / 2 - full * cy) / (1 - full);
        v.style.transformOrigin = `${fx - left}px ${fy - up}px`; v.style.transform = reach ? `scale(${full ** reach})` : "";
      }
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    townLink.wake = wake;
    townLink.land = () => { cancelAnimationFrame(frame); tick(); };
    const onScroll = () => { keep(); wake(); };
    const onResize = () => { if (innerWidth !== width && spot) { width = innerWidth; const r = spot.el.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY + spot.part * run(r.height), behavior: "instant" }); } measure(); };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", onResize); window.addEventListener("scroll", onScroll, { passive: true });
    measure(); cancelAnimationFrame(frame); tick();
    root.dataset.town = "on";
    return () => {
      ro.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("resize", onResize); window.removeEventListener("scroll", onScroll);
      townLink.wake = townLink.land = () => {}; views.forEach((v) => { v.el.style.cssText = v.inner.style.cssText = ""; });
      delete root.dataset.town; ["data-near", "data-arrived"].forEach((a) => root.removeAttribute(a));
    };
  }, [reduced, ready]);

  return (
    <div className="stage" ref={stage}>
      <Film />
      <div className="film" data-view="open" aria-hidden>
        <div className="film-in" style={{ transformOrigin: "74% 90%" }}>{ready && <><Shot name="open" part="dusk" lazy={false} /><div className="night"><Shot name="open" part="night" lazy={false} /></div><Clock /></>}</div>
      </div>
      <div className="film" data-view="who" aria-hidden>
        <div className="film-in">
          {ready && <Shot name="who" lazy={false} />}
          {ready && shapes.map((s) => (
            <div key={s} className={`over ${s}`}>
              {helped.map(([id, name]) => {
                const { spots, lights } = place("who", s), [x, y, w, h] = lights![id], at = spots![id] as number[];
                return (
                  <div key={id}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- light on its own, added to the picture */}
                    <img className="film-light" data-lamp-of={id} src={`/botweb/town/who-${s}-${id}.webp`} alt="" loading="lazy" style={{ left: pct(x), top: pct(y), width: pct(w), height: pct(h) }} />
                    <span className="label" data-lamp-of={id} data-left={leftward[s].includes(id) || undefined} style={{ left: pct(at[0]), top: pct(at[1]) }}><b>{name}</b></span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="film" data-view="board" aria-hidden>
        <div className="film-in">
          {ready && <Shot name="board" lazy={false} />}
          {ready && shapes.map((s) => {
            const [[x0, y0], [x1], [, y1]] = place("board", s).spots!.screen as number[][];
            // eslint-disable-next-line @next/next/no-img-element -- the sharp picture, laid over its render
            return <img key={s} className={s} src="/afterlight/threads.webp" alt="" style={{ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0), objectFit: "cover" }} />;
          })}
        </div>
      </div>
    </div>
  );
}
