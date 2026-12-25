"use client";

import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { ageAt, co2At, NOW, stops, years } from "./data";

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c: number[], a = 1) => `rgb(${c.map(Math.round).join(" ")} / ${a})`;
const sky = [[232, 243, 247], [176, 211, 226], [66, 118, 154], [38, 84, 128], [16, 44, 84], [9, 25, 56]];
const water = (p: number) => { const f = Math.min(0.9999, Math.max(0, p)) * (sky.length - 1), i = Math.floor(f); return mix(sky[i], sky[i + 1], f - i); };

/** The core, drawn from the measurements. Cold centuries carry more dust, bubbles vanish as the ice is squeezed, and the line beside it is the air itself. */
export function Core() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = root.current!, canvas = el.querySelector("canvas")!, x = canvas.getContext("2d")!;
    const age = el.querySelector<HTMLElement>(".lc-age b")!, unit = el.querySelector<HTMLElement>(".lc-age span")!, ppm = el.querySelector<HTMLElement>(".lc-ppm b")!;
    const jump = el.querySelector<HTMLInputElement>("input")!;
    let W = 0, H = 0, D = 1, raf = 0;
    const size = () => { D = Math.min(2, devicePixelRatio); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * D; canvas.height = H * D; ask(); };
    const draw = () => {
      raf = 0;
      const b = el.getBoundingClientRect(), span = b.height - H, depth = Math.max(0, Math.min(span, -b.top)), p = depth / span, phone = W < 800;
      x.setTransform(D, 0, 0, D, 0, 0);
      const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, css(water(p * 0.94))); bg.addColorStop(1, css(water(p * 0.94 + 0.1))); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      const cw = phone ? W * 0.27 : Math.min(W * 0.17, 270), cx = phone ? 14 : W * 0.4 - cw / 2, top = H * 0.5;
      const at = (sy: number) => ageAt((depth + sy - top) / span);
      // The ice: thin layers whose tint follows the carbon dioxide of their own time.
      const start = Math.max(0, top - depth), lh = 7, first = Math.floor((depth - top + start) / lh) - 1;
      x.save(); x.beginPath(); x.rect(cx, start, cw, H); x.clip();
      for (let i = first; i * lh - depth + top < H; i++) {
        const y = i * lh - depth + top, a = at(y), c = Math.max(0, Math.min(1, (co2At(a) - 175) / 115)), q = (depth + y - top) / span;
        const clear = mix([236, 247, 250], [120, 190, 220], Math.min(1, q * 1.25)), dirty = mix([196, 206, 208], [66, 98, 128], Math.min(1, q * 1.2)), k = hash(i);
        x.fillStyle = css(mix(mix(clear, dirty, (1 - c) * (0.35 + k * 0.65)), [255, 255, 255], hash(i + 900) > 0.93 ? 0.5 : 0)); x.fillRect(cx, y, cw, lh + 1);
        const many = Math.max(0, 1 - q * 2.1);
        for (let n = 0; n < 5 * many; n++) { const h = hash(i * 9 + n), r = 0.8 + hash(i * 5 + n * 3) * 2.6; x.fillStyle = "rgb(255 255 255 / 0.75)"; x.beginPath(); x.arc(cx + h * cw, y + hash(i + n * 17) * lh, r, 0, 7); x.fill(); }
      }
      const g = x.createLinearGradient(cx, 0, cx + cw, 0); g.addColorStop(0, "rgb(6 26 58 / 0.62)"); g.addColorStop(0.16, "rgb(6 26 58 / 0.12)"); g.addColorStop(0.3, "rgb(255 255 255 / 0.55)"); g.addColorStop(0.38, "rgb(255 255 255 / 0.08)"); g.addColorStop(0.72, "rgb(6 26 58 / 0.05)"); g.addColorStop(0.93, "rgb(6 26 58 / 0.5)"); g.addColorStop(1, "rgb(160 220 240 / 0.45)");
      x.fillStyle = g; x.fillRect(cx, start, cw, H);
      // Drillers cut the core into lengths that fit in a box.
      for (let k = Math.floor((depth - top) / 520); k < (depth + H) / 520 + 1; k++) { const y = k * 520 - depth + top; if (k > 0) { x.fillStyle = css(water(p), 0.95); x.fillRect(cx, y, cw, 5); } }
      x.restore();
      x.fillStyle = "rgb(255 255 255 / 0.95)"; x.beginPath(); x.ellipse(cx + cw / 2, start, cw / 2, cw * 0.1, 0, 0, 7); if (depth < top + 60) x.fill();
      // The air: 160 to 300 parts per million fills the space beside the core.
      const left = cx + cw + (phone ? 14 : 40), wide = phone ? W - left - 32 : W * 0.215, X = (c: number) => left + ((c - 160) / 140) * wide, light = p > 0.36;
      const ink = light ? "255 255 255" : "13 42 74";
      x.strokeStyle = `rgb(${ink} / 0.35)`; x.lineWidth = 1; for (const c of [200, 250, 300]) { x.beginPath(); x.moveTo(X(c), start); x.lineTo(X(c), H); x.stroke(); }
      x.fillStyle = `rgb(${ink} / 0.95)`; x.font = `600 ${phone ? 18 : 22}px ${getComputedStyle(el).fontFamily}`; x.textAlign = "center"; for (const c of [200, 250, 300]) x.fillText(String(c), X(c), Math.max(start - 12, H - (phone ? 92 : 28)));
      x.save(); if (phone && p > 0.004) { x.beginPath(); x.rect(0, H * 0.33, W, H); x.clip(); }
      x.beginPath(); if (depth < top) x.moveTo(X(NOW), start);
      for (let y = Math.max(-10, start); y <= H + 10; y += 3) x.lineTo(X(co2At(at(y))), y);
      x.strokeStyle = light ? "#ffcf5c" : "#d1303a"; x.lineWidth = 4; x.lineJoin = "round"; x.stroke(); x.restore(); x.lineWidth = 4;
      const here = at(top), value = p < 0.004 ? NOW : co2At(here);
      x.fillStyle = light ? "#ffcf5c" : "#d1303a"; x.beginPath(); x.arc(Math.min(W - 26, X(value)), top, 9, 0, 7); x.fill();
      if (p < 0.012) { x.textAlign = "right"; x.font = `800 ${phone ? 30 : 54}px ${getComputedStyle(el).fontFamily}`; x.fillText("427", Math.min(W - 26, X(value)) - 22, top - (phone ? 10 : 18)); }
      x.strokeStyle = `rgb(${ink} / 0.9)`; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - (phone ? 0 : 26), top); x.lineTo(cx + cw, top); x.stroke();
      age.textContent = p < 0.004 ? "Today" : years(here); unit.textContent = p < 0.004 ? "" : here < 1000 ? "the year" : "years ago"; ppm.textContent = value.toFixed(p < 0.004 ? 0 : 1);
      el.dataset.moving = String(p > 0.012); el.style.setProperty("--ink", light ? "#fff" : "#0d2a4a"); if (document.activeElement !== jump) jump.value = String(Math.round(p * 1000));
      el.querySelectorAll<HTMLElement>(".lc-stop").forEach((s, i) => { const q = i / (stops.length - 1); s.dataset.near = String(Math.abs(q - p) < 0.026 || (i === 0 && p < 0.02)); });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const go = () => { const b = el.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + b.top + (b.height - H) * (+jump.value / 1000), behavior: "instant" }); };
    size(); document.fonts.ready.then(ask);
    const ro = new ResizeObserver(size); ro.observe(canvas);
    window.addEventListener("scroll", ask, { passive: true }); jump.addEventListener("input", go);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("scroll", ask); jump.removeEventListener("input", go); };
  }, [reduced]);

  return (
    <section ref={root} className="lc" aria-label="The core, from the surface to the rock">
      <div className="lc-pin">
        <canvas aria-hidden />
        <div className="lc-read" aria-hidden><p className="lc-age"><b>Today</b><span /></p><p className="lc-ppm"><b>427</b><span>parts of CO₂ per million of air</span></p></div>
        <h1>The Long Cold</h1>
        <div className="lc-text">{stops.map((s, i) => <div className="lc-stop" key={s.age} data-near={i === 0}><h2>{s.title}</h2><p>{s.text}</p></div>)}</div>
        <label className="lc-jump"><span>Drill to</span><input type="range" min={0} max={1000} defaultValue={0} aria-label="Depth in the core, from today to 805,000 years ago" /></label>
      </div>
    </section>
  );
}
