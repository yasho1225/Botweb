"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import town from "@/lib/town.json";
import { groups } from "./groups";
import { pct, place, shapes, Shot } from "./scene";

type Building = Exclude<keyof typeof town.lights, "hall">;
type View = { fx: number; fy: number; sx: number; sy: number; z: number };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a: View, b: View, t: number): View => ({ fx: a.fx + (b.fx - a.fx) * t, fy: a.fy + (b.fy - a.fy) * t, sx: a.sx + (b.sx - a.sx) * t, sy: a.sy + (b.sy - a.sy) * t, z: a.z * (b.z / a.z) ** t });
const quarter = (h: number) => Math.round(h * 4) / 4;
const time = (h: number) => `${Math.floor(h) % 12 || 12}:${String((h % 1) * 60).padStart(2, "0")} pm`;

/** The buildings go dark in this order. The hall never does. */
const homeward: Building[][] = [["23", "112"], ["2"], ["77"], ["49", "27"], ["3"]];
/** Where the camera looks: a point of the picture (fx, fy), where it stands in the window (sx, sy), and how close it is. */
const views = {
  wide: { hero: { fx: 0.5, fy: 0.915, sx: 0.5, sy: 1, z: 1 }, late: { fx: 0.627, fy: 0.82, sx: 0.72, sy: 0.93, z: 1.62 }, who: groups.map(() => ({ fx: 0.5, fy: 0.9, sx: 0.5, sy: 1, z: 1.06 })) },
  tall: { hero: { fx: 0.63, fy: 0.95, sx: 0.5, sy: 1, z: 1 }, late: { fx: 0.627, fy: 0.82, sx: 0.5, sy: 0.89, z: 1.2 }, who: groups.map((g) => ({ fx: g.x, fy: 0.82, sx: g.name === "food banks" ? 0.6 : 0.5, sy: 0.87, z: 1.2 })) },
} satisfies Record<string, { hero: View; late: View; who: View[] }>;

/**
 * The town behind the first four stops of the page. The first three are one picture and one move: scrolling walks up to
 * the hall while the clock runs from five to eleven and the other buildings go dark one by one, then the camera steps
 * back and they are lit again, each with its flag. The picture and its lights are path traced (tools/town) and added up
 * on one canvas. After that the billboard comes, and its picture becomes the first project.
 */
export function Town() {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [ready, setReady] = useState(false);

  // The first view has the network to itself. The rest of the town follows, or comes at once when somebody starts to scroll.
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
    const [hero, late, who, board] = ["hero", "late", "who", "board"].map((s) => document.querySelector<HTMLElement>(`[data-stop=${s}]`)!);
    const lit = el.querySelector<HTMLElement>("[data-lit]")!, paper = el.querySelector("canvas")!, near = el.querySelector<HTMLElement>("[data-view=board]")!, wall = near.querySelector<HTMLElement>(".film-in")!;
    const pins = get("[data-pin]"), words = get("[data-group]"), clock = document.querySelector<HTMLElement>("[data-clock]")!, second = document.querySelector<HTMLElement>("[data-second]")!;
    let whole = false, gone = false, boardSeen = false, parts: ImageBitmap[] = [], painting = 0, last = 0, dusk = 0, hour = 17;
    const ids = homeward.flat(), level = ids.map(() => 1), goal = ids.map(() => true);
    if (ready) {
      const small = cam.offsetWidth * Math.min(2, devicePixelRatio) * 1.3 < 1900;
      const load = async (name: string) => createImageBitmap(await (await fetch(`/botweb/film/${name}.webp`)).blob());
      Promise.all([load(small ? "base-s" : "base"), load("hall"), ...ids.map((id) => load(`wide-${id}`))]).then((got) => {
        if (gone) return got.forEach((b) => b.close());
        parts = got;
        paper.width = small ? 1600 : 2560; paper.height = Math.round(paper.width / town.ratio);
        paint(); whole = true; wake();
      }).catch(() => {}); // Without them the picture stays as it is, with everybody home.
      Promise.all([...near.querySelectorAll("img")].filter((q) => q.offsetParent).map((q) => q.decode())).catch(() => {}).then(() => { boardSeen = true; if (!gone) wake(); });
    }

    // The town is only added up again when a light or the hour changes. The camera moves the finished picture.
    const paint = (now = 0) => {
      painting = 0;
      const c = paper.getContext("2d", { alpha: false })!, { width: W, height: H } = paper, step = last && now ? Math.min(64, now - last) : 16;
      last = now;
      let busy = false;
      ids.forEach((_, i) => { const to = goal[i] ? 1 : 0; if (level[i] !== to) { level[i] = reduced ? to : clamp(level[i] + (to ? step / 700 : -step / 500)); busy ||= level[i] !== to; } });
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.drawImage(parts[0], 0, 0, W, H);
      if (dusk) { const k = (v: number) => Math.round(255 * (1 - dusk * (1 - v))); c.globalCompositeOperation = "multiply"; c.fillStyle = `rgb(${k(0.27)} ${k(0.33)} ${k(0.56)})`; c.fillRect(0, 0, W, H); }
      const lay = (b: ImageBitmap, [x, y, w, h]: number[]) => c.drawImage(b, x * W, y * H, w * W, h * H);
      c.globalCompositeOperation = "source-over"; lay(parts[1], town.lights.hall);
      const [x, y, r] = town.clock;
      c.save(); c.translate(x * W, y * H); c.scale(r * W, r * W); c.strokeStyle = "#3a2b12"; c.lineCap = "round";
      for (const [turn, long, thick] of [[hour / 12, 0.5, 0.1], [hour % 1, 0.8, 0.065]]) { c.save(); c.rotate(turn * 2 * Math.PI); c.lineWidth = thick; c.beginPath(); c.moveTo(0, 0.08); c.lineTo(0, -long); c.stroke(); c.restore(); }
      c.restore();
      c.globalCompositeOperation = "lighter";
      ids.forEach((id, i) => { if (level[i]) { c.globalAlpha = level[i]; lay(parts[i + 2], town.lights[id]); } });
      c.globalAlpha = 1;
      if (busy) painting = requestAnimationFrame(paint); else last = 0;
    };
    const repaint = () => { if (parts.length && !painting) painting = requestAnimationFrame(paint); };

    let at: { a: number; b: number }[] = [], width = innerWidth, spot = 0;
    const read = () => { spot = scrollY / Math.max(1, root.scrollHeight - innerHeight); };
    const measure = () => { at = [hero, late, who, board].map((s) => { const r = s.getBoundingClientRect(); return { a: r.top + scrollY, b: r.bottom + scrollY - innerHeight }; }); wake(); };

    let frame = 0;
    const tick = () => {
      frame = 0;
      const y = scrollY, h = innerHeight, [, l, w, b] = at, away = y > b.b + h;
      el.style.visibility = away ? "hidden" : "";
      if (away) { root.toggleAttribute("data-arrived", true); for (const s of [hero, late, who, board]) s.removeAttribute("data-live"); return; }
      const tall = innerWidth / h <= 0.95, v = tall ? views.tall : views.wide;

      // The camera. It never stops at the edge between two stops, so all three are one move.
      const closer = ease(y / Math.max(1, l.a + h * 0.35)), out = ease((y - w.a + h * 0.35) / (h * 0.6));
      const turn = clamp((y - w.a) / Math.max(1, w.b - w.a - h * 0.55)) * 4, now = Math.min(3, Math.floor(turn));
      const pan = now && !reduced ? mix(v.who[now - 1], v.who[now], ease((turn - now) / 0.32)) : v.who[now];
      const s = reduced ? (y > w.a - h * 0.3 ? pan : y > l.a - h * 0.3 ? v.late : v.hero) : out > 0 ? mix(v.late, pan, out) : mix(v.hero, v.late, closer);
      const W = cam.offsetWidth * s.z, H = cam.offsetHeight * s.z, vw = el.offsetWidth, vh = el.offsetHeight;
      const x = Math.min(0, Math.max(vw - W, s.sx * vw - s.fx * W)), top = Math.min(0, Math.max(vh - H, s.sy * vh - s.fy * H));
      cam.style.transform = `translate(${x.toFixed(2)}px,${top.toFixed(2)}px) scale(${s.z.toFixed(4)})`;
      pins.forEach((q, i) => { q.style.transform = `translate(${(x + groups[i].x * W).toFixed(1)}px,${(top + groups[i].y * H).toFixed(1)}px)`; });

      // Words are there or they are not. They change while the camera is on its way.
      const leave = w.b - h * 0.15;
      hero.toggleAttribute("data-live", y < l.a - h * 0.37);
      late.toggleAttribute("data-live", y > l.a - h * 0.37 && y <= w.a - h * 0.15);
      who.toggleAttribute("data-live", y > w.a - h * 0.15 && y < leave);
      board.toggleAttribute("data-live", y >= b.a - h * 0.09);

      // The evening. From five on the buildings go dark, and one does not.
      const t = clamp((y - l.a + h * 0.1) / Math.max(1, w.a - l.a - h * 0.62)), deep = Math.round(ease(t * 1.15) * (1 - 0.22 * out) * 40) / 40, o = quarter(17 + t * 6);
      if (deep !== dusk || o !== hour) { dusk = deep; hour = o; repaint(); }
      clock.textContent = time(o);
      second.toggleAttribute("data-on", t > 0.5 || reduced);
      lit.style.visibility = whole && y > 4 ? "hidden" : "";
      const count = y > w.a - h * 0.15 ? now + 1 : 0;
      ids.forEach((id, i) => {
        const g = groups.findIndex((k) => (k.house as readonly string[]).includes(id)), on = t < 0.14 + homeward.findIndex((k) => k.includes(id)) * 0.13 || (g >= 0 && g < count) || (g < 0 && turn > 3.5);
        if (on !== goal[i]) { goal[i] = on; repaint(); }
      });
      pins.forEach((q, i) => { q.toggleAttribute("data-on", i < count && y < leave); q.toggleAttribute("data-now", i === count - 1); });
      words.forEach((q) => q.toggleAttribute("data-on", +q.dataset.group! === Math.max(0, count - 1)));

      // The billboard stands still while its heading is read, then comes closer until its picture is the window.
      const shown = !boardSeen ? 0 : reduced ? +(y > b.a - h * 0.1) : ease((y - b.a + h * 0.2) / (h * 0.16));
      near.style.visibility = shown ? "visible" : "hidden"; near.style.opacity = String(shown);
      const go = y - b.a - h * 0.5, reach = reduced ? +(go >= 0) : ease(go / (h * 0.85));
      root.toggleAttribute("data-near", y >= b.a - 1 && reach > 0.12);
      root.toggleAttribute("data-arrived", y >= b.a - 1 && reach > 0.995);
      if (shown && !reduced) {
        const [[x0, y0], [x1], [, y1]] = place("board", tall ? "tall" : "wide").spots!.screen as number[][], bw = wall.offsetWidth, bh = wall.offsetHeight, left = wall.offsetLeft - bw / 2, up = wall.offsetTop;
        const full = Math.max(innerWidth, h * 1.6) / ((x1 - x0) * bw), cx = left + ((x0 + x1) / 2) * bw, cy = up + ((y0 + y1) / 2) * bh;
        // The one point that stands still on the way there, so the whole move is a single even push.
        const fx = (innerWidth / 2 - full * cx) / (1 - full), fy = (h / 2 - full * cy) / (1 - full);
        wall.style.transformOrigin = `${fx - left}px ${fy - up}px`; wall.style.transform = reach ? `scale(${full ** reach})` : "";
      }
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const jump = () => { cancelAnimationFrame(frame); tick(); };
    const onScroll = () => { read(); wake(); };
    // Turning a phone or resizing a window keeps somebody's place.
    const onResize = () => { if (innerWidth !== width) { width = innerWidth; window.scrollTo({ top: spot * (root.scrollHeight - innerHeight), behavior: "instant" }); } measure(); };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", onResize); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("botweb:landed", jump);
    measure(); jump(); read();
    root.dataset.town = "on";
    return () => {
      gone = true; parts.forEach((p) => p.close()); ro.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(painting);
      window.removeEventListener("resize", onResize); window.removeEventListener("scroll", onScroll); window.removeEventListener("botweb:landed", jump);
      wall.style.cssText = near.style.cssText = ""; delete root.dataset.town; ["data-near", "data-arrived"].forEach((a) => root.removeAttribute(a));
    };
  }, [reduced, ready]);

  return (
    <div className="stage" ref={stage} aria-hidden>
      {/* eslint-disable @next/next/no-img-element -- pictures laid exactly over each other */}
      <div className="cam">
        <canvas />
        <img data-lit src="/botweb/film/lit.webp" srcSet="/botweb/film/lit-s.webp 1600w, /botweb/film/lit.webp 2560w" sizes="max(100vw, 135vh)" alt="" fetchPriority="high" />
      </div>
      <div className="sky" />
      {groups.map((g) => <span key={g.name} className="pin-on" data-pin><b>{g.name}</b></span>)}
      <div className="film" data-view="board">
        <div className="film-in">
          {ready && <Shot name="board" lazy={false} />}
          {ready && shapes.map((s) => {
            const [[x0, y0], [x1], [, y1]] = place("board", s).spots!.screen as number[][];
            return <img key={s} className={s} src="/afterlight/threads.webp" alt="" style={{ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0), objectFit: "cover" }} />;
          })}
        </div>
      </div>
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  );
}
