"use client";

import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import hill from "@/lib/hill.json";
import { showcaseFonts } from "@/app/fonts";
import { DarkHero } from "./dark-hero";
import { groups } from "./groups";
import { pct, place, shapes, Shot } from "./scene";

type View = { fx: number; fy: number; sx: number; sy: number; z: number };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a: View, b: View, t: number): View => ({ fx: a.fx + (b.fx - a.fx) * t, fy: a.fy + (b.fy - a.fy) * t, sx: a.sx + (b.sx - a.sx) * t, sy: a.sy + (b.sy - a.sy) * t, z: a.z * (b.z / a.z) ** t });
const quarter = (h: number) => Math.round(h * 4) / 4;
const time = (h: number) => `${Math.floor(h) % 12 || 12}:${String((h % 1) * 60).padStart(2, "0")} pm`;

/** The lights go out in this order, by their number in `hill.lights`. The hall's never does. */
const homeward = [4, 5, 1, 6, 3, 2, 0];
const tip = hill.spire[1];
/** How long each kind of group has the hill to itself, in milliseconds. */
const TURN = 1300;

/** Where the camera looks: a point of the picture (fx, fy), where it stands in the window (sx, sy), and how close it is. The first view is where the page's own layout puts the hill. */
const views = {
  wide: { late: { fx: 0.5, fy: tip, sx: 0.75, sy: 0.25, z: 1.85 }, who: groups.map(() => ({ fx: 0.5, fy: tip, sx: 0.62, sy: 0.38, z: 0.95 })) },
  tall: { late: { fx: 0.5, fy: tip, sx: 0.5, sy: 0.56, z: 1.7 }, who: groups.map((g) => ({ fx: g.x, fy: 0.4, sx: 0.5, sy: 0.62, z: 1.5 })) },
} satisfies Record<string, { late: View; who: View[] }>;

/**
 * The town behind the first four stops of the page: one hill above the clouds. The first three stops are one move.
 * Scrolling walks up to the hall while the clock runs from five to eleven and the other buildings go dark one by one, then
 * the camera steps back and they are lit again, each with its flag. Sky, far clouds, the two big words, the hill and the near clouds are
 * layers, so the hill stands in front of the words. Everything is path traced or ray marched from our own models (tools/town).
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
    const root = document.documentElement, el = stage.current!, cam = el.querySelector<HTMLElement>(".cam")!, back = el.querySelector<HTMLElement>(".back")!, giant = el.querySelector<HTMLElement>(".giant")!, veil = el.querySelector<HTMLElement>(".veil")!, near_ = el.querySelector<HTMLElement>(".front")!, nights = [...el.querySelectorAll<HTMLElement>("[data-night]")], days = [...el.querySelectorAll<HTMLElement>("[data-day]")];
    const get = (q: string) => [...document.querySelectorAll<HTMLElement>(q)];
    const [hero, late, who, board] = ["hero", "late", "who", "board"].map((s) => document.querySelector<HTMLElement>(`[data-stop=${s}]`)!);
    const lit = el.querySelector<HTMLElement>("[data-lit]")!, paper = el.querySelector<HTMLCanvasElement>(".cam canvas")!, near = el.querySelector<HTMLElement>("[data-view=board]")!, wall = near.querySelector<HTMLElement>(".film-in")!;
    const pins = get("[data-pin]"), words = get("[data-group]"), clock = document.querySelector<HTMLElement>("[data-clock]")!, seconds = get("[data-second]"), pass = el.querySelector<HTMLCanvasElement>(".pass")!;
    let since = 0, whole = false, passing = false, gone = false, boardSeen = false, parts: ImageBitmap[] = [], painting = 0, last = 0, dusk = 0, hour = 17;
    const ids = hill.lights.map((_, i) => i), level = ids.map(() => 1), goal = ids.map(() => true);
    if (ready) {
      const small = cam.offsetWidth * Math.min(2, devicePixelRatio) * 1.7 < 1500;
      const wide = small ? 1200 : 1800;
      // Pictures come in at the size they are painted at, so painting is a plain copy.
      const load = async (name: string, share?: number) => createImageBitmap(await (await fetch(`/botweb/hill/${name}.webp`)).blob(), share ? { resizeWidth: Math.round(wide * share), resizeQuality: "high" } : undefined);
      // The clouds on the way down: a bank, a second one under it, and one upside down whose hard edge melts into them. One small picture, so any computer can move it.
      load("front-night").then((bank) => {
        if (gone) return bank.close();
        const W = 1500, H = 560, c = pass.getContext("2d")!, last = new OffscreenCanvas(W, H), o = last.getContext("2d")!, soft = o.createLinearGradient(0, 0, 0, H * 0.18);
        pass.width = W; pass.height = H * 2;
        c.drawImage(bank, 0, 0, W, H); c.save(); c.scale(-1, 1); c.drawImage(bank, -W, H * 0.22, W, H); c.restore();
        o.save(); o.scale(1, -1); o.drawImage(bank, 0, -H, W, H); o.restore();
        // Seen from below, a cloud is in its own shade: the moon only lights the tops.
        const shade = o.createLinearGradient(0, H * 0.15, 0, H * 0.75); shade.addColorStop(0, "rgb(17 25 62 / 0.15)"); shade.addColorStop(1, "rgb(17 25 62 / 0.86)"); o.globalCompositeOperation = "source-atop"; o.fillStyle = shade; o.fillRect(0, 0, W, H);
        soft.addColorStop(0, "transparent"); soft.addColorStop(1, "#000"); o.globalCompositeOperation = "destination-in"; o.fillStyle = soft; o.fillRect(0, 0, W, H);
        c.drawImage(last, 0, H); bank.close(); passing = true; wake();
      }).catch(() => {});
      Promise.all([load("town-day", 1), load("town-night", 1), ...ids.map((id) => load(`light-${id}`, hill.lights[id][2]))]).then((got) => {
        if (gone) return got.forEach((b) => b.close());
        parts = got;
        paper.width = wide; paper.height = Math.round(paper.width / hill.ratio);
        paint(); whole = true; wake();
      }).catch(() => {}); // Without them the picture stays as it is, with everybody home.
      Promise.all([...near.querySelectorAll("img")].filter((q) => q.offsetParent).map((q) => q.decode())).catch(() => {}).then(() => { boardSeen = true; if (!gone) wake(); });
    }

    // The town is only added up again when a light or the hour changes. The camera moves the finished picture.
    const paint = (now = 0) => {
      painting = 0;
      const c = paper.getContext("2d")!, { width: W, height: H } = paper, step = last && now ? Math.min(64, now - last) : 16;
      last = now;
      let busy = false;
      ids.forEach((_, i) => { const to = goal[i] ? 1 : 0; if (level[i] !== to) { level[i] = reduced ? to : clamp(level[i] + (to ? step / 700 : -step / 500)); busy ||= level[i] !== to; } });
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.drawImage(parts[dusk === 1 ? 1 : 0], 0, 0, W, H);
      c.globalCompositeOperation = "source-atop";
      if (dusk && dusk < 1) { c.globalAlpha = dusk; c.drawImage(parts[1], 0, 0, W, H); }
      const [x, y, r] = hill.clock;
      c.globalAlpha = 1;
      c.save(); c.translate(x * W, y * H); c.scale(r * W, r * W); c.strokeStyle = "#3a2b12"; c.lineCap = "round";
      for (const [turn, long, thick] of [[hour / 12, 0.5, 0.13], [hour % 1, 0.8, 0.09]]) { c.save(); c.rotate(turn * 2 * Math.PI); c.lineWidth = thick; c.beginPath(); c.moveTo(0, 0.08); c.lineTo(0, -long); c.stroke(); c.restore(); }
      c.restore();
      // By day a lamp adds little, at night it is all there is.
      c.globalCompositeOperation = "lighter";
      ids.forEach((i) => { const [x, y, w, h] = hill.lights[i]; if (level[i]) { c.globalAlpha = level[i] * (0.5 + 0.5 * dusk); c.drawImage(parts[i + 2], x * W, y * H, w * W, h * H); } });
      c.globalAlpha = 1;
      if (busy) painting = requestAnimationFrame(paint); else last = 0;
    };
    const repaint = () => { if (parts.length && !painting) painting = requestAnimationFrame(paint); };

    let home = { x: 0, y: 0, w: 1, h: 1 }, at: { a: number; b: number }[] = [], width = innerWidth, spot = 0;
    const read = () => { spot = scrollY / Math.max(1, root.scrollHeight - innerHeight); };
    const measure = () => { home = { x: cam.offsetLeft, y: cam.offsetTop, w: cam.offsetWidth, h: cam.offsetHeight }; at = [hero, late, who, board].map((s) => { const r = s.getBoundingClientRect(); return { a: r.top + scrollY, b: r.bottom + scrollY - innerHeight }; }); for (const q of near.querySelectorAll<HTMLElement>(".screen")) { const room = q.firstElementChild as HTMLElement; if (q.offsetWidth) room.style.transform = `scale(${q.offsetWidth / room.offsetWidth})`; } wake(); };

    let frame = 0;
    const tick = () => {
      frame = 0;
      const y = scrollY, h = innerHeight, [, l, w, b] = at, away = y > b.b + h;
      el.style.visibility = away ? "hidden" : "";
      if (away) { root.toggleAttribute("data-arrived", true); for (const s of [hero, late, who, board]) s.removeAttribute("data-live"); return; }
      const tall = innerWidth / h <= 0.95, v = tall ? views.tall : views.wide;

      // The camera. It never stops at the edge between two stops, so all three are one move.
      const closer = ease(y / Math.max(1, l.a + h * 0.05)), out = ease((y - w.a + h * 0.42) / (h * 0.55));
      // Here the scroll only brings people to the hill. The four groups then light up on their own, one after the other.
      const there = y > w.a - h * 0.1, leave = b.a - h * 0.9, past = y >= leave;
      if (!there) since = 0; else if (!since) since = past ? -1e9 : performance.now();
      const turn = !there ? 0 : reduced ? 4 : Math.min(4, (performance.now() - since) / TURN), now = Math.min(3, Math.floor(turn));
      if (there && turn < 4) wake();
      const pan = now && !reduced ? mix(v.who[now - 1], v.who[now], ease((turn - now) / 0.32)) : v.who[now];
      const vw = el.offsetWidth, vh = el.offsetHeight, first: View = { fx: 0.5, fy: tip, sx: (home.x + home.w / 2) / vw, sy: (home.y + tip * home.h) / vh, z: 1 };
      const s = reduced ? (y > w.a - h * 0.3 ? pan : y > l.a - h * 0.3 ? v.late : first) : out > 0 ? mix(v.late, pan, out) : mix(first, v.late, closer);
      const W = home.w * s.z, H = home.h * s.z, x = s.sx * vw - s.fx * W, top = s.sy * vh - s.fy * H, dx = x + W / 2 - home.x - home.w / 2, dy = top + H / 2 - home.y - home.h / 2;
      cam.style.transform = `translate(${(x - home.x).toFixed(2)}px,${(top - home.y).toFixed(2)}px) scale(${s.z.toFixed(4)})`;
      // What is farther away moves less, what is nearer moves more.
      back.style.transform = `translate(${(dx * 0.4).toFixed(2)}px,${(dy * 0.4).toFixed(2)}px) scale(${(1 + (s.z - 1) * 0.35).toFixed(4)})`;
      near_.style.transform = `translateY(${(Math.max(0, s.z - 1) * 9).toFixed(2)}%)`;
      const gone_ = clamp(y / (h * 0.2)); giant.style.opacity = String(1 - gone_); giant.style.visibility = gone_ >= 1 ? "hidden" : ""; giant.style.transform = reduced ? "" : `translateY(${(-gone_ * 7).toFixed(2)}%)`;
      veil.style.opacity = String(clamp(y / (h * 0.5)));
      pins.forEach((q, i) => { q.style.transform = `translate(${(x + groups[i].x * W).toFixed(1)}px,${(top + groups[i].y * H).toFixed(1)}px)`; });

      // Words are there or they are not. They change while the camera is on its way.
      hero.toggleAttribute("data-live", y < l.a - h * 0.3);
      late.toggleAttribute("data-live", y > l.a - h * 0.22 && y <= w.a - h * 0.2);
      who.toggleAttribute("data-live", y > w.a - h * 0.1 && y < leave);
      board.toggleAttribute("data-live", y >= b.a - 4);

      // The evening. From five on the buildings go dark, and one does not.
      const t = clamp((y - l.a + h * 0.1) / Math.max(1, w.a - l.a - h * 0.62)), deep = Math.round((0.5 * ease(y / (h * 0.75)) + 0.5 * ease(t * 1.3)) * 40) / 40, o = quarter(17 + t * 6);
      if (deep !== dusk || o !== hour) { dusk = deep; hour = o; for (const q of nights) q.style.opacity = String(deep); for (const q of days) q.style.visibility = deep === 1 ? "hidden" : ""; repaint(); }
      clock.textContent = time(o);
      seconds.forEach((q) => q.toggleAttribute("data-on", t > 0.45 || reduced));
      lit.style.visibility = whole && y > 4 ? "hidden" : "";
      const count = y > w.a - h * 0.1 ? now + 1 : 0;
      ids.forEach((id, i) => {
        const g = groups.findIndex((k) => k.light === id), on = t < 0.1 + homeward.indexOf(id) * 0.115 || (g >= 0 && g < count) || (g < 0 && turn > 3.5) || past;
        if (on !== goal[i]) { goal[i] = on; repaint(); }
      });
      pins.forEach((q, i) => { q.toggleAttribute("data-on", i < count && y < leave); q.toggleAttribute("data-now", i === count - 1); });
      words.forEach((q) => q.toggleAttribute("data-on", +q.dataset.group! === Math.max(0, count - 1)));

      // The hill is above the clouds and the first billboard is under them, so the way there goes down through the clouds.
      const down = clamp((y - b.a + h * 1.12) / (h * 1.1)), travel = vh + pass.offsetHeight;
      pass.style.visibility = passing && !reduced && down > 0 && down < 1 ? "visible" : "hidden";
      pass.style.transform = `translate(-50%, ${(vh - down * travel).toFixed(1)}px)`;

      // The billboard stands still while its heading is read, then comes closer until its picture is the window.
      const shown = !boardSeen ? 0 : reduced ? +(y > b.a - h * 0.1) : +(down > 0.5);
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
      <div className="heaven"><div data-night /></div>
      <div className="back"><img data-day src="/botweb/hill/back-day.webp" alt="" />{ready && <img data-night src="/botweb/hill/back-night.webp" alt="" />}</div>
      <p className="giant"><span>Free</span> <span>websites</span></p>
      <div className="veil" />
      <div className="cam">
        <canvas />
        <img data-lit src="/botweb/hill/town-lit.webp" srcSet="/botweb/hill/town-lit-s.webp 1200w, /botweb/hill/town-lit.webp 2200w" sizes="(max-aspect-ratio: 95/100) 122vw, min(96vw, 140vh)" alt="" fetchPriority="high" />
        <div className="front"><div className="bank" data-day />{ready && <div className="bank" data-night />}</div>
      </div>
      {groups.map((g) => <span key={g.name} className="pin-on" data-pin><b>{g.name}</b></span>)}
      <div className="film" data-view="board">
        <div className="film-in">
          {ready && <Shot name="board" lazy={false} />}
          {ready && shapes.map((s) => {
            const [[x0, y0], [x1], [, y1]] = place("board", s).spots!.screen as number[][];
            return <div key={s} className={`screen ${s} ${showcaseFonts}`} style={{ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) }}><DarkHero /></div>;
          })}
        </div>
      </div>
      <canvas className="pass" />
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  );
}
