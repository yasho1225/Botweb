"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import village from "@/lib/village.json";
import { groups } from "./groups";

type House = keyof typeof village.lights;
type View = { fx: number; fy: number; sx: number; sy: number; z: number };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a: View, b: View, t: number): View => ({ fx: a.fx + (b.fx - a.fx) * t, fy: a.fy + (b.fy - a.fy) * t, sx: a.sx + (b.sx - a.sx) * t, sy: a.sy + (b.sy - a.sy) * t, z: a.z * (b.z / a.z) ** t });
const time = (h: number) => { const m = Math.min(23.75, Math.round(h * 4) / 4), f = Math.floor(m); return `${f % 12 || 12}:${String((m - f) * 60).padStart(2, "0")} pm`; };

/** Where the camera looks: a point of the photo (fx, fy), where it stands in the window (sx, sy), and how close it is. */
const views = {
  wide: { hero: { fx: 0.5, fy: 0.972, sx: 0.5, sy: 1, z: 1 }, late: { fx: 0.7, fy: 0.88, sx: 0.715, sy: 0.82, z: 1.5 }, who: groups.map(() => ({ fx: 0.5, fy: 0.972, sx: 0.5, sy: 1, z: 1.1 })) },
  tall: { hero: { fx: 0.665, fy: 0.98, sx: 0.5, sy: 1, z: 1 }, late: { fx: 0.7, fy: 0.88, sx: 0.5, sy: 0.77, z: 1.3 }, who: [{ fx: 0.7, fy: 0.88, sx: 0.5, sy: 0.77, z: 1.22 }, { fx: 0.285, fy: 0.87, sx: 0.5, sy: 0.77, z: 1.22 }, { fx: 0.46, fy: 0.89, sx: 0.5, sy: 0.77, z: 1.22 }, { fx: 0.49, fy: 0.82, sx: 0.5, sy: 0.7, z: 1.22 }] },
} satisfies Record<string, { hero: View; late: View; who: View[] }>;

/**
 * One photograph of one village, behind the first three stops of the page. Every house has its own light, taken out of
 * the photo and added back on top of it, so a house can go dark and be lit again. Scrolling moves the camera and the
 * clock: at five the houses go out one by one, one stays lit, and then we put the others back on the map.
 */
export function Village() {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [ready, setReady] = useState(false);

  // The first view has the network to itself. What the evening needs follows, or comes at once when somebody scrolls.
  useEffect(() => {
    const go = () => setReady(true), later = () => { t = window.setTimeout(go, 300); };
    let t = 0;
    if (document.readyState === "complete") later(); else window.addEventListener("load", later);
    window.addEventListener("scroll", go, { passive: true, once: true });
    return () => { clearTimeout(t); window.removeEventListener("load", later); window.removeEventListener("scroll", go); };
  }, []);

  useEffect(() => {
    const root = document.documentElement, el = stage.current!, cam = el.querySelector<HTMLElement>(".cam")!;
    const get = (q: string) => [...document.querySelectorAll<HTMLElement>(q)];
    const [hero, late, who] = ["hero", "late", "who"].map((s) => document.querySelector<HTMLElement>(`[data-stop=${s}]`)!);
    const lit = el.querySelector<HTMLElement>("[data-lit]")!, dark = el.querySelector<HTMLElement>(".curtain")!;
    const paper = el.querySelector("canvas")!, pins = get("[data-pin]"), words = get("[data-group]"), clock = document.querySelector<HTMLElement>("[data-clock]")!, second = document.querySelector<HTMLElement>("[data-second]")!;
    // The dark village only takes over once all of its lights are there, and with all of them on it looks the same as the photo.
    // Everything is added up on one canvas, and only when a light or the hour changes: the camera then moves a single picture.
    let whole = false, gone = false, parts: ImageBitmap[] = [], painting = 0, hour = 0, last = 0;
    const ids = Object.keys(village.lights) as House[], level = ids.map(() => 1), goal = ids.map(() => true);
    if (ready) {
      const need = cam.offsetWidth * Math.min(2, devicePixelRatio) * 1.2, small = need < 2100;
      const load = async (name: string) => createImageBitmap(await (await fetch(`/botweb/village/${name}.webp`)).blob());
      Promise.all([load(small ? "dark-s" : "dark"), ...ids.map(load)]).then((got) => {
        if (gone) return got.forEach((b) => b.close());
        parts = got;
        paper.width = small ? 1920 : 2560; paper.height = Math.round(paper.width / village.ratio);
        paint(); whole = true; wake();
      }).catch(() => {}); // Without them the photo stays as it is, with every house lit.
    }
    const paint = (now = 0) => {
      painting = 0;
      const c = paper.getContext("2d", { alpha: false })!, { width: W, height: H } = paper, step = last && now ? Math.min(64, now - last) : 16;
      last = now;
      let busy = false;
      ids.forEach((_, i) => { const to = goal[i] ? 1 : 0; if (level[i] !== to) { level[i] = reduced ? to : Math.min(1, Math.max(0, level[i] + (to ? step / 700 : -step / 500))); busy ||= level[i] !== to; } });
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.drawImage(parts[0], 0, 0, W, H);
      if (hour) { c.globalAlpha = hour; c.fillStyle = "#01060f"; c.fillRect(0, 0, W, H); }
      c.globalCompositeOperation = "lighter";
      ids.forEach((id, i) => { if (!level[i]) return; const [x, y, w, h] = village.lights[id]; c.globalAlpha = level[i]; c.drawImage(parts[i + 1], x * W, y * H, w * W, h * H); });
      if (busy) painting = requestAnimationFrame(paint); else last = 0;
    };
    const repaint = () => { if (parts.length && !painting) painting = requestAnimationFrame(paint); };

    let end = Infinity, at: { a: number; b: number }[] = [], width = innerWidth, spot = 0;
    const read = () => { spot = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); };
    const measure = () => {
      at = [hero, late, who].map((s) => { const r = s.getBoundingClientRect(); return { a: r.top + scrollY, b: r.bottom + scrollY - innerHeight }; });
      end = document.querySelector(".board")!.getBoundingClientRect().top + scrollY;
      wake();
    };

    let frame = 0;
    const tick = () => {
      frame = 0;
      const y = scrollY, h = innerHeight, [, l, w] = at;
      if (y > end) { el.style.visibility = "hidden"; hero.removeAttribute("data-live"); return; }
      el.style.visibility = "";
      const v = innerWidth / innerHeight <= 0.95 ? views.tall : views.wide;

      // The camera. It never stops at the edge between two stops, so all three are one move.
      const near = ease(y / Math.max(1, l.a + h * 0.35)), out = ease((y - w.a + h * 0.35) / (h * 0.6));
      const turn = clamp((y - w.a) / Math.max(1, w.b - w.a - h * 1.1)) * 4, now = Math.min(3, Math.floor(turn));
      const pan = now && !reduced ? mix(v.who[now - 1], v.who[now], ease((turn - now) / 0.45)) : v.who[now];
      const s = reduced ? (y > w.a - h * 0.3 ? pan : y > l.a - h * 0.3 ? v.late : v.hero) : out > 0 ? mix(v.late, pan, out) : mix(v.hero, v.late, near);
      const W = cam.offsetWidth * s.z, H = cam.offsetHeight * s.z, vw = el.offsetWidth, vh = el.offsetHeight;
      const x = Math.min(0, Math.max(vw - W, s.sx * vw - s.fx * W)), top = Math.min(0, Math.max(vh - H, s.sy * vh - s.fy * H));
      cam.style.transform = `translate(${x.toFixed(2)}px,${top.toFixed(2)}px) scale(${s.z.toFixed(4)})`;
      pins.forEach((q, i) => { q.style.transform = `translate(${(x + groups[i].x * W).toFixed(1)}px,${(top + groups[i].y * H).toFixed(1)}px)`; });

      // Words are there or they are not. They change while the camera is on its way.
      hero.toggleAttribute("data-live", y < l.a - h * 0.37);
      late.toggleAttribute("data-live", y > l.a - h * 0.37 && y <= w.a - h * 0.15);
      who.toggleAttribute("data-live", y > w.a - h * 0.15 && y < w.b - h * 0.84);

      // The evening. From five on the houses go dark, and one does not.
      const t = clamp((y - l.a + h * 0.1) / Math.max(1, w.a - l.a - h * 0.62));
      clock.textContent = time(17 + t * 6);
      second.toggleAttribute("data-on", t > 0.5 || reduced);
      const dusk = Math.round(0.5 * ease(t) * (1 - 0.45 * out) * 40) / 40;
      if (dusk !== hour) { hour = dusk; repaint(); }
      lit.style.visibility = whole && y > 4 ? "hidden" : "";
      const count = y > w.a - h * 0.15 ? now + 1 : 0, off: House[] = ["rest", "back", "left", "mid"];
      ids.forEach((id, i) => {
        const n = off.indexOf(id), g = groups.findIndex((k) => k.house === id);
        const on = id === "yours" || t < 0.16 + n * 0.14 || (g > 0 && g < count) || (id === "rest" && turn > 3.6);
        if (on !== goal[i]) { goal[i] = on; repaint(); }
      });
      pins.forEach((q, i) => { q.toggleAttribute("data-on", i < count && y < w.b - h * 0.84); q.toggleAttribute("data-now", i === count - 1); });
      words.forEach((q) => q.toggleAttribute("data-on", +q.dataset.group! === Math.max(0, count - 1)));
      // Then it gets late in the whole village, and the websites are named in front of it.
      dark.style.opacity = String(0.6 * ease((y - w.b + h * 0.84) / (h * 0.36)));
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const jump = () => { cancelAnimationFrame(frame); tick(); };
    const onScroll = () => { read(); wake(); };
    // Turning a phone or resizing a window keeps somebody's place.
    const onResize = () => { if (innerWidth !== width) { width = innerWidth; window.scrollTo({ top: spot * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" }); } measure(); };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", onResize); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("botweb:landed", jump);
    measure(); jump(); read();
    root.dataset.village = "on";
    return () => { gone = true; parts.forEach((b) => b.close()); ro.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(painting); window.removeEventListener("resize", onResize); window.removeEventListener("scroll", onScroll); window.removeEventListener("botweb:landed", jump); delete root.dataset.village; };
  }, [reduced, ready]);

  const sizes = "max(100vw, 163vh)";
  return (
    <div className="stage" ref={stage} aria-hidden>
      {/* eslint-disable @next/next/no-img-element -- layers of one photo, cut to fit each other */}
      <div className="cam">
        <canvas />
        <img data-lit src="/botweb/village/lit.webp" srcSet="/botweb/village/lit-s.webp 1920w, /botweb/village/lit.webp 3200w" sizes={sizes} alt="" fetchPriority="high" />
      </div>
      <div className="sky" />
      <div className="names">
        {groups.map((g) => <span key={g.name} className="pin-on" data-pin><b>{g.name}</b></span>)}
      </div>
      <div className="curtain" />
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  );
}
