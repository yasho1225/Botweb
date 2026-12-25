"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { word } from "./letters";
import { radio } from "./radio";
import { clock } from "./shows";
import { useRadio } from "./use-radio";

const NAME = "BACKSTAIRS";

/** The name of the station is its staircase. Turn the radio on and each step moves to its own slice of the sound. */
export function Stairs() {
  const root = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null), keys = useRef<HTMLDivElement>(null);
  const { show, playing } = useRadio(), reduced = useReduced();

  useEffect(() => {
    const el = root.current!, art = svg.current!, paths = [...art.querySelectorAll("path")], pads = [...keys.current!.children] as HTMLElement[];
    const now = new Float32Array(10), speed = new Float32Array(10), lv = new Float32Array(10);
    let W = 0, H = 0, raf = 0, seen = true, t0 = performance.now();
    const size = () => { W = art.clientWidth; H = art.clientHeight; art.setAttribute("viewBox", `0 0 ${W} ${H}`); kick(); };
    const draw = () => word(NAME, W, (i) => Math.max(H * 0.06, now[i] * H), H, 0.24).forEach((g, i) => { paths[i].setAttribute("d", g.d); pads[i].style.left = `${g.x}px`; pads[i].style.width = `${g.w}px`; pads[i].style.height = `${now[i] * H}px`; });
    const frame = (t: number) => {
      raf = 0; if (!W) return; radio.levels(10, lv);
      const p = reduced ? 0 : Math.min(1, Math.max(0, scrollY / (el.offsetHeight - innerHeight || 1))); el.style.setProperty("--fade", String(Math.max(0, 1 - p * 5))); let busy = radio.playing || t - t0 < 1600;
      for (let i = 0; i < 10; i++) {
        const rest = 0.94 - i * 0.082, room = i < 4 ? 0.97 : 0.62 - (i - 4) * 0.015, loud = reduced ? 0 : lv[i];
        let to = radio.playing && !reduced ? Math.min(room, rest * 0.52 + loud * 0.62) : Math.min(0.97, rest + loud * 0.09);
        const k = Math.min(1, Math.max(0, p * 1.9 - i * 0.085)); to += (1.05 - to) * k * k * (3 - 2 * k);
        if (reduced) now[i] = to; else if (t - t0 > i * 45) { speed[i] = (speed[i] + (to - now[i]) * 0.2) * 0.62; now[i] += speed[i]; }
        if (Math.abs(to - now[i]) > 0.0008 || loud > 0.01) busy = true;
      }
      draw(); if (busy && seen) kick();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); });
    ro.observe(art); io.observe(el); addEventListener("scroll", kick, { passive: true }); el.addEventListener("pointerdown", kick); el.addEventListener("keydown", kick);
    const off = radio.subscribe(() => { t0 = performance.now() - 1000; kick(); });
    const type = (e: KeyboardEvent) => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !/^[0-9]$/.test(e.key) || (e.target as HTMLElement).closest("input,textarea,select")) return; radio.press((+e.key + 9) % 10); kick(); };
    addEventListener("keydown", type);
    return () => { cancelAnimationFrame(raf); raf = -1; ro.disconnect(); io.disconnect(); off(); removeEventListener("scroll", kick); removeEventListener("keydown", type); };
  }, [reduced]);

  return (
    <section ref={root} className="b-stairs">
      <div className="b-stage">
        <h1 className="sr">Backstairs Radio</h1>
        <div className="b-say">
          <p>The radio station in a stairwell at the Harbor Street community center. Six shows a day, made by whoever turns up.</p>
          <p className="b-now"><button type="button" className="b-on" onClick={() => radio.toggle()}>{playing ? "Turn it off" : "Turn it on"}</button><span>{playing ? "You’re hearing" : "On now:"} {show.name}{!radio.own && <>, until {clock(show.to)}</>}</span></p>
          <p className="b-hint">The letters are keys. Press one, or use 1 to 0.</p>
        </div>
        <svg ref={svg} aria-hidden="true">{[...NAME].map((_, i) => <path key={i} fillRule="evenodd" />)}</svg>
        <div ref={keys} className="b-keys" role="group" aria-label="Play along">{[...NAME].map((c, i) => <button key={i} type="button" tabIndex={i ? -1 : 0} aria-label={`Play note ${i + 1}, letter ${c}`} onPointerDown={(e) => { if (e.button === 0) radio.press(i); }} onPointerEnter={(e) => { if (e.buttons === 1) radio.press(i); }}
          onKeyDown={(e) => { const go = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (go) { e.preventDefault(); (keys.current!.children[(i + go + 10) % 10] as HTMLElement).focus(); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); radio.press(i); } }} />)}</div>
      </div>
      <Link className="sr" href="#today">See today’s shows</Link>
    </section>
  );
}
