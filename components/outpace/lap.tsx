"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clock, KM_PER_MILE, shoeFor } from "./data";
import { PaceSlider, usePace, type Unit } from "./pace";

const races = [{ n: "5K", km: 5 }, { n: "10K", km: 10 }, { n: "Half", km: 21.0975 }, { n: "Marathon", km: 42.195 }];

/** The section is a running track and you are the dot, lapping 400 meters in real time at the pace you set. */
export function Lap() {
  const { pace, setPace, unit, setUnit, moving, setMoving } = usePace();
  const live = useRef({ pace, moving });
  useEffect(() => { live.current = { pace, moving }; }, [pace, moving]);
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGRectElement>(null);
  const dot = useRef<SVGGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const shoe = shoeFor(pace);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(root.current!);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!box) return;
    const p = path.current!, total = p.getTotalLength();
    let raf = 0, u = 0.02, then = performance.now();
    const place = () => { if (!dot.current) return; const q = p.getPointAtLength(u * total); dot.current.setAttribute("transform", `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`); };
    place();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      if (!live.current.moving) return;
      u = (u + dt / (live.current.pace * 0.4)) % 1;
      place();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [box]);

  const lane = box ? Math.max(9, Math.min(20, box.w * 0.013)) : 0;
  return (
    <section id="pace" className="lap" aria-labelledby="lap-t">
      <div className="lap-track" ref={root}>
        {box && (
          <svg viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden>
            {[0, 1, 2].map((i) => {
              const o = lane * (i + 0.5), h = box.h - o * 2, w = box.w - o * 2;
              return <rect key={i} ref={i === 1 ? path : undefined} x={o} y={o} width={w} height={h} rx={Math.min(w, h) / 2 > 340 ? 340 : Math.min(w, h) / 2} strokeWidth={lane - 3} />;
            })}
            <g ref={dot}><circle r={lane * 0.95} /></g>
          </svg>
        )}
        <div className="lap-in">
          <h2 id="lap-t">What’s your pace?</h2>
          <p className="lap-num" aria-hidden>{clock(unit === "mi" ? pace * KM_PER_MILE : pace)}</p>
          <PaceSlider id="pace-lap" pace={pace} unit={unit} onChange={setPace} />
          <fieldset className="lap-unit"><legend className="sr">Units</legend>{(["mi", "km"] as Unit[]).map((u) => <label key={u}><input type="radio" name="unit" checked={unit === u} onChange={() => setUnit(u)} /><span>per {u === "mi" ? "mile" : "km"}</span></label>)}</fieldset>
          <dl className="lap-splits">{races.map((r) => <div key={r.n}><dt>{r.n}</dt><dd>{clock(pace * r.km)}</dd></div>)}</dl>
          <p className="lap-say">One lap of the track takes you {clock(pace * 0.4)}. The dot is you, in real time. At this pace we’d put you in <Link href={`/outpace/shoes/${shoe.slug}`}>{shoe.name}</Link>.</p>
          <button type="button" className="lap-stop" onClick={() => setMoving(!moving)}>{moving ? "Pause the dot" : "Run the lap"}</button>
        </div>
      </div>
    </section>
  );
}
