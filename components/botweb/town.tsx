"use client";

import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { demos } from "@/lib/demos";
import town from "@/lib/town.json";
import { townLink } from "./town-link";
import type { TownScene, View } from "./town-scene";

type V3 = [number, number, number];
const v = (at: V3, to: V3, fov: number, shift: [number, number] = [0, 0], night = 0): View => ({ at, to, fov, shift, night });

/** Stands in front of one of the four boards, `off` metres away and a little to the side. */
const board = (i: number, off: number, side: number, shift: [number, number]): View => {
  const b = town.buildings.find((q) => q[1] === `screen${i}`)!, [x, y] = b[2] as number[], turn = b[4] as number, up = 5, fov = 34;
  const a = (turn * Math.PI) / 180, n: V3 = [Math.sin(a), 0, Math.cos(a)], s: V3 = [Math.cos(a), 0, -Math.sin(a)];
  return v([x + n[0] * off + s[0] * side, up, -y + n[2] * off + s[2] * side], [x, 4.4, -y], fov, shift, 1);
};

/** Every place the page stops on its way through town: once for wide windows, once for tall ones. */
const places: Record<string, [View, View]> = {
  far: [v([-20, 22, 62], [1, 3, -4], 30, [0.12, 0.2]), v([-14, 26, 70], [0, 3, -6], 34, [0, 0.17])],
  hero: [v([-8, 12, 43], [0.6, 3, -2], 31, [0.14, 0.12]), v([-8, 13, 40], [0.6, 3, -3], 32, [0, 0.2])],
  open: [v([-7, 3.2, 17], [0.4, 3, -1.2], 34, [0.2, 0.1], 1), v([-9, 4, 31], [0.6, 2.6, -1.2], 34, [0, 0.21], 1)],
  who: [v([-4, 32, 52], [2, 0, 0], 32, [0.24, 0.02], 1), v([0, 50, 62], [0, 0, 3], 55, [0, 0.19], 1)],
  site0: [board(0, 17, -3, [0.17, 0]), board(0, 32, -3, [0, -0.14])],
  site1: [board(1, 17, -4, [0.17, 0]), board(1, 32, 3, [0, -0.14])],
  site2: [board(2, 17, -3, [0.17, 0]), board(2, 32, -3, [0, -0.14])],
  site3: [board(3, 17, 3, [0.17, 0]), board(3, 32, 3, [0, -0.14])],
  step0: [v([26, 4, 7], [36, 1.6, -8.5], 32, [0.2, 0.06]), v([24.5, 4, 5], [31.2, 1, -7.6], 32, [0, -0.1])],
  step1: [v([28, 10, 8], [36, 1, -8.5], 32, [0.2, 0.04]), v([28.5, 15, 17], [36, 1, -8.5], 32, [0, -0.12])],
  step2: [v([22, 5, 1], [36, 2, -8.5], 32, [0.2, 0.06]), v([18, 8, 9], [36, 2, -8.5], 32, [0, -0.12])],
  step3: [v([25, 3.2, 6], [36, 2.2, -8.5], 32, [0.2, 0.06]), v([23, 5, 15], [36, 2.2, -8.5], 32, [0, -0.12])],
  yours: [v([26.6, 2.8, 4.6], [36, 2.2, -8.5], 32, [-0.22, 0.06]), v([23, 4.4, 13], [36, 1.8, -8.5], 32, [0, 0.1])],
};
const helped = ["school", "foodbank", "shelter", "garden"];
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number) => a.map((x, i) => mix(x, b[i], t)) as V3;

export function Town() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const root = document.documentElement;
    let dead = false, frame = 0, scene: TownScene | null = null, clean = () => {};
    root.dataset.town = "waiting";
    const start = async () => {
      const { TownScene: Scene, byName } = await import("./town-scene");
      if (dead || !canvas.current) return;
      const s = scene = new Scene(canvas.current), tall = () => innerWidth / innerHeight < 0.95;
      await s.load(innerWidth < 800);
      if (dead) return;
      const font = getComputedStyle(root).getPropertyValue("--font-tilt").split(",")[0] || "sans-serif";
      await document.fonts.load(`80px ${font}`).catch(() => {});
      s.hang(demos.map((d) => d.cover)).then(() => { moved = true; wake(); }).catch(() => {});

      const plot = ["stake", "string", "frame", "walls", "lid", "fit"].map(byName), hall = byName("hall"), four = helped.map(byName);
      const mine = new Set<number>(); // the buildings this visitor put on the map
      let stops: { name: string; a: number; b: number }[] = [], covers: [number, number][] = [];
      const measure = () => {
        s.resize(innerWidth, innerHeight);
        const y = scrollY, h = innerHeight;
        stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => { const r = el.getBoundingClientRect(); return { name: el.dataset.stop!, a: r.top + y, b: Math.max(r.top + y, r.bottom + y - h) }; });
        covers = [...document.querySelectorAll<HTMLElement>("[data-cover]")].map((el) => { const r = el.getBoundingClientRect(); return [r.top + y, r.bottom + y]; });
        moved = true; wake();
      };
      let moved = true, last = 0, born = 0, hover = 0, px = 0, py = 0, qx = 0, qy = 0;
      const tick = (now: number) => {
        frame = 0;
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
        const y = scrollY, h = innerHeight, t = tall() ? 1 : 0;
        if (covers.some(([a, b]) => a <= y && b >= y + h)) return;
        // Which two stops are we between, and how far.
        let i = 0; while (i < stops.length - 1 && y > stops[i + 1].a) i++;
        const here = stops[i], next = stops[i + 1];
        let f = next && y > here.b ? ease((y - here.b) / Math.max(1, next.a - here.b)) : 0;
        if (reduced) f = Math.round(f);
        const A = places[here.name][t], B = next ? places[next.name][t] : A;
        const view: View = { at: mix3(A.at, B.at, f), to: mix3(A.to, B.to, f), fov: mix(A.fov, B.fov, f), shift: [mix(A.shift[0], B.shift[0], f), mix(A.shift[1], B.shift[1], f)], night: mix(A.night, B.night, f) };
        // Squarer windows have less room beside the subject, so the camera steps back.
        const back = t ? 1 : Math.min(1.4, Math.max(1, 1.58 / (innerWidth / h)));
        view.at = mix3(view.to, view.at, back);
        const inside = here.b > here.a ? Math.min(1, Math.max(0, (y - here.a) / (here.b - here.a))) : 1;
        // The flight between two boards swings out, so it never cuts through one.
        if (next && here.name.startsWith("site") && next.name.startsWith("site")) { const out = Math.sin(f * Math.PI); view.at[1] += out * 5; view.at[2] += out * 6; }
        const at = here.name, near = (n: string) => at === n || (next?.name === n && f > 0.5);
        if (at === "open" && townLink.hour !== null && f < 0.02) view.night = ease((townLink.hour - 16.5) / 4.5);
        // The opening: one slow approach, once.
        if (!born) born = now;
        const intro = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, (now - born) / 2600), 4);
        if (intro < 1 && i === 0) { const F = places.far[t]; view.at = mix3(F.at, view.at, intro); view.to = mix3(F.to, view.to, intro); view.fov = mix(F.fov, view.fov, intro); view.shift = [mix(F.shift[0], view.shift[0], intro), mix(F.shift[1], view.shift[1], intro)]; }
        qx += (px - qx) * (1 - Math.exp(-dt * 4)); qy += (py - qy) * (1 - Math.exp(-dt * 4));
        view.at[0] += qx * 1.1; view.at[1] -= qy * 0.6;

        // Who can be found right now.
        const dark = view.night;
        const order = stops.findIndex((x) => x.name === "who");
        const lights = i > order ? 4 : at === "who" ? Math.floor(inside * 4.6) : 0;
        s.want.forEach((w, id) => { w.on = id === hall || mine.has(id) || id === hover ? 1 : 0; w.lift = id === hover ? 0.35 : 0; w.lamp = w.on * dark; });
        if (reduced || now - born < 900) { if (!reduced) s.want[hall].on = 0; }
        four.forEach((id, k) => { if (k < lights) { s.want[id].on = 1; s.want[id].lamp = dark; } });
        const place = f > 0.55 ? next.name : at, step = place === "yours" ? 3 : Number(/^step(\d)/.exec(place)?.[1] ?? -1);
        const built = [step === 0, step >= 1, step >= 2, step >= 3, step >= 3, step >= 3];
        plot.forEach((id, k) => { const w = s.want[id]; w.show = built[k] ? 1 : 0; w.on = k === 0 || k === 3 || k === 4 || k === 5 ? 1 : 0; w.lift = k === 4 && !built[4] ? 5 : 0; w.lamp = 0; });
        s.name(townLink.name || (near("yours") ? "Your group" : ""), font);
        let busy = s.step(dt, reduced);
        for (let k = 0; k < demos.length; k++) busy = s.screen(k, near(`site${k}`) ? 1 : 0.42) || busy;
        const drift = Math.abs(px - qx) + Math.abs(py - qy) > 0.004;
        s.draw(view);
        if (root.dataset.town !== "on") root.dataset.town = "on";
        root.toggleAttribute("data-night", dark > 0.5);
        list.forEach((el, k) => el.toggleAttribute("data-on", k < lights));
        if (busy || drift || intro < 1 || moved || now - born < 1200) { moved = false; wake(); }
      };
      const list = [...document.querySelectorAll("[data-helped]")];
      const wake = () => { if (!frame && !dead) frame = requestAnimationFrame(tick); };
      townLink.wake = wake;
      const onScroll = () => { moved = true; wake(); };
      const free = (e: Event) => scrollY < innerHeight * 0.9 && !(e.target as Element).closest?.("a, button, dialog, header");
      const point = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1;
        hover = free(e) ? s.pick(px, -py) : 0;
        document.body.style.cursor = hover ? "pointer" : "";
        if (!reduced || hover) wake();
        if (reduced) px = py = 0;
      };
      const press = (e: MouseEvent) => {
        if (!free(e)) return;
        const id = s.pick((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
        if (!id || id === hall) return;
        if (!mine.delete(id)) mine.add(id);
        wake();
      };
      const ro = new ResizeObserver(measure);
      ro.observe(document.body);
      window.addEventListener("resize", measure); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("pointermove", point, { passive: true }); window.addEventListener("click", press);
      measure();
      clean = () => { ro.disconnect(); window.removeEventListener("resize", measure); window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", point); window.removeEventListener("click", press); document.body.style.cursor = ""; townLink.wake = () => {}; };
    };
    start().catch((e) => { if (process.env.NODE_ENV !== "production") console.warn(e); if (!dead) root.dataset.town = "off"; });
    return () => { dead = true; cancelAnimationFrame(frame); clean(); scene?.dispose(); delete root.dataset.town; root.removeAttribute("data-night"); };
  }, [reduced]);

  return <canvas ref={canvas} className="town" aria-hidden key={String(reduced)} />;
}
