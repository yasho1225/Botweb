"use client";

import { useEffect, useRef, useState } from "react";

const lines = ["This is one whale, calling.", "Now add a ship.", "And the shipping lane.", "And the drilling.", "She is still calling. Can you find her?"];

/** Scroll position is the volume knob: the call never changes, only what is laid over it. */
export function Noise() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const c = canvas.current!, ctx = c.getContext("2d")!;
    let raf = 0, last = "";
    const draw = () => {
      raf = 0;
      if (!root.current) return;
      const r = root.current.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
      setStep(Math.min(lines.length - 1, Math.floor(p * lines.length * 0.999)));
      const d = Math.min(2, devicePixelRatio), w = c.clientWidth * d, h = c.clientHeight * d;
      const key = `${p.toFixed(4)}${w}${h}`;
      if (key === last) return;
      last = key;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      ctx.clearRect(0, 0, w, h);
      const n = Math.round(c.clientWidth / 9), bw = w / n, mid = h / 2;
      const loud = Math.max(0, (p - 0.14) / 0.86);
      for (let i = 0; i < n; i++) {
        const u = i / n;
        const pulse = Math.exp(-(((u % 0.25) - 0.1) ** 2) / 0.0011) * (0.75 + 0.25 * Math.sin(i * 1.9));
        const call = Math.max(0.006, pulse * 0.34) * h;
        ctx.fillStyle = "#ff6a13";
        ctx.fillRect(i * bw, mid - call / 2, bw * 0.55, call);
        const rough = Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1);
        const swell = 0.5 + 0.5 * Math.sin(u * 9 + p * 14);
        const noise = loud * (0.22 + 0.5 * rough + 0.28 * swell) * h * 0.98;
        ctx.globalAlpha = 0.25 + 0.72 * Math.min(1, loud * 1.25);
        ctx.fillStyle = "#eef3ff";
        ctx.fillRect(i * bw + bw * 0.12, mid - noise / 2, bw * 0.66, noise);
        ctx.globalAlpha = 1;
      }
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);

  return (
    <section ref={root} className="noise" aria-label="How noise hides a call">
      <div className="noise-pin">
        <canvas ref={canvas} aria-hidden />
        <div className="noise-lines">{lines.map((l, i) => <p key={l} data-on={i === step || undefined}>{l}</p>)}</div>
      </div>
    </section>
  );
}
