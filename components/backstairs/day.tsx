"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { word } from "./letters";
import { radio } from "./radio";
import { clock, shows } from "./shows";
import { useRadio } from "./use-radio";

/** The whole day in one window. The show you point at takes the room, and its letters stretch to fill it. */
export function Day() {
  const root = useRef<HTMLOListElement>(null), { index, playing, own } = useRadio(), reduced = useReduced();
  const [over, setOver] = useState<number | null>(null), open = over ?? index;

  useEffect(() => {
    const el = root.current!, rows = [...el.children] as HTMLElement[]; let raf = 0;
    const share = rows.map((r) => parseFloat(r.style.flexGrow) || 1);
    const draw = () => rows.forEach((r) => { const svg = r.querySelector("svg")!, W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); const d = word(r.dataset.name!, W, H, H).map((g) => g.d).join(""); svg.firstElementChild!.setAttribute("d", d); });
    const step = () => { raf = 0; let busy = false; rows.forEach((r, i) => { const to = i === open ? 3.6 : 1; share[i] += reduced ? to - share[i] : (to - share[i]) * 0.17; if (Math.abs(to - share[i]) > 0.004) busy = true; else share[i] = to; r.style.flexGrow = String(share[i]); }); draw(); if (busy) raf = requestAnimationFrame(step); };
    step(); const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(step); }); ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [open, reduced]);

  return (
    <section id="today" className="b-day" aria-labelledby="today-h">
      <h2 id="today-h" className="sr">Today on Backstairs</h2>
      <ol ref={root} onPointerLeave={() => setOver(null)}>
        {shows.map((s, i) => {
          const on = playing && !own && i === index;
          return (
            <li key={s.id} data-name={s.name} data-open={i === open || undefined} style={{ background: s.bg, color: s.fg }} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOver(i); }}>
              <svg aria-hidden="true"><path fillRule="evenodd" /></svg>
              <div><b>{clock(s.from)}</b><p>{s.about}</p><span>{s.host}</span></div>
              <button type="button" aria-pressed={on} onFocus={() => setOver(i)} onBlur={() => setOver(null)} onClick={() => { if (on) radio.stop(); else radio.tune(i); }} aria-label={`${s.name}, ${clock(s.from)} to ${clock(s.to)}. ${s.about} ${on ? "Turn off" : "Listen"}`}><i>{on ? "Stop" : "Listen"}</i></button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
