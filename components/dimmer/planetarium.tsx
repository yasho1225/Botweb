"use client";

import { useEffect, useRef, useState } from "react";
import { faintest, tonight } from "./astro";
import { Sky, type Figures, type View } from "./sky";

const D = Math.PI / 180;
const unit = (ra: number, de: number) => [Math.cos(de * D) * Math.cos(ra * D), Math.cos(de * D) * Math.sin(ra * D), Math.sin(de * D)];
const compass = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
const facing = (az: number) => compass[Math.round((((az % 360) + 360) % 360) / 45) % 8];

/** The whole sky for one night. Drag or use the arrow keys to look around, and slide through the hours. */
export function Planetarium() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), over = useRef<HTMLCanvasElement>(null);
  const [start, setStart] = useState(0);
  const [hour, setHour] = useState(0), [level, setLevel] = useState(0), [lines, setLines] = useState(true);
  const [look, setLook] = useState({ az: 170, alt: 38 });
  const state = useRef({ hour, level, lines, look, start });
  const wake = useRef(() => {});
  useEffect(() => { state.current = { hour, level, lines, look, start }; wake.current(); }, [hour, level, lines, look, start]);

  useEffect(() => {
    let sky: Sky, fig: Figures | null = null, raf = 0, dead = false;
    queueMicrotask(() => setStart(tonight()));
    try { sky = new Sky(canvas.current!); } catch { return; }
    const ctx = over.current!.getContext("2d")!;
    let w = 1, h = 1, k = 1;
    const paint = () => {
      raf = 0;
      if (dead || !state.current.start) return;
      const s = state.current;
      const v: View = { time: s.start + s.hour * 3600000, az: s.look.az, alt: s.look.alt, fov: w < h ? 95 : 80, level: s.level, town: 0 };
      sky.draw({ ...v, town: 0 }, faintest(s.level));
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, w, h);
      if (!fig) return;
      const font = getComputedStyle(document.body).fontFamily;
      if (s.lines) {
        ctx.strokeStyle = "rgb(255 190 120 / 0.5)"; ctx.lineWidth = 1; ctx.beginPath();
        for (const l of fig.lines) {
          let last: [number, number] | null = null;
          for (let i = 0; i < l.length; i += 2) { const q = sky.project(unit(l[i], l[i + 1]), v); if (q && last && Math.hypot(q[0] - last[0], q[1] - last[1]) < w) { ctx.moveTo(...last); ctx.lineTo(...q); } last = q; }
        }
        ctx.stroke();
        ctx.fillStyle = "#ffc58a"; ctx.font = `500 15px ${font}`; ctx.textAlign = "center";
        for (const [name, ra, de] of fig.names) { const q = sky.project(unit(ra, de), v); if (q && q[1] < h - 120) ctx.fillText(name, ...q); }
      }
      ctx.fillStyle = "#fff"; ctx.font = `400 14px ${font}`; ctx.textAlign = "left";
      for (const [name, ra, de] of fig.stars) { const q = sky.project(unit(ra, de), v); if (q && q[1] < h - 120) ctx.fillText(name, q[0] + 9, q[1] - 7); }
      ctx.textAlign = "center"; ctx.font = `700 17px ${font}`; ctx.fillStyle = "#ffae5c";
      const b = sky.basis(v);
      compass.forEach((name, i) => {
        const a = i * 45 * D, d = [Math.cos(a), Math.sin(a), 0], dot = (q: number[]) => q[0] * d[0] + q[1] * d[1], c = dot(b.f);
        if (c < 0.1) return;
        const z = (2 / (1 + c)) * b.zoom * (h / 2);
        ctx.fillText(name[0].toUpperCase() + name.slice(1), w / 2 + dot(b.r) * z, h / 2 - dot(b.u) * z + 26);
      });
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const size = () => { const r = box.current!.getBoundingClientRect(); w = r.width; h = r.height; k = Math.min(2, devicePixelRatio || 1); over.current!.width = w * k; over.current!.height = h * k; sky.resize(w, h); wake.current(); };
    size(); addEventListener("resize", size);
    sky.load("/dimmer/stars.bin").then(() => wake.current());
    fetch("/dimmer/figures.json").then((r) => r.json()).then((f: Figures) => { fig = f; wake.current(); });
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, []);

  const drag = useRef<{ x: number; y: number; az: number; alt: number } | null>(null);
  const turn = (az: number, alt: number) => setLook({ az, alt: Math.max(18, Math.min(86, alt)) });
  const when = start ? new Date(start + hour * 3600000) : null;

  return (
    <div ref={box} className="d-planet">
      <canvas ref={canvas} aria-hidden="true" />
      <canvas
        ref={over}
        className="d-look"
        tabIndex={0}
        role="application"
        aria-label={`The sky tonight, looking ${facing(look.az)}. Drag, or use the arrow keys, to look around.`}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, ...look }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const d = drag.current; if (d) turn(d.az - (e.clientX - d.x) * 0.11, d.alt + (e.clientY - d.y) * 0.11); }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onKeyDown={(e) => { const m = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (m) { e.preventDefault(); turn(look.az + m[0], look.alt + m[1]); } }}
      />
      <h1>Tonight, looking {facing(look.az)}</h1>
      <form className="d-panel" onSubmit={(e) => e.preventDefault()}>
        <label>Time <output>{when ? when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : ""}</output><input type="range" min={-4} max={7} step={0.05} value={hour} onChange={(e) => setHour(+e.target.value)} aria-valuetext={when?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} /></label>
        <label>Town lights <output>{Math.round(level * 100)}%</output><input type="range" min={0} max={1} step={0.01} value={level} onChange={(e) => setLevel(+e.target.value)} /></label>
        <label className="d-check"><input type="checkbox" checked={lines} onChange={(e) => setLines(e.target.checked)} /> Draw the constellations</label>
      </form>
    </div>
  );
}
