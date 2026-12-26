"use client";

import { useEffect, useRef } from "react";
import { useReduced } from "@/components/shared/use-media";
import { demos } from "@/lib/demos";
import town from "@/lib/town.json";
import { townLink } from "./town-link";
import type { TownScene, View } from "./town-scene";

type V3 = [number, number, number];
const v = (at: V3, to: V3, fov: number, shift: [number, number] = [0, 0], night = 0, blur = 1): View => ({ at, to, fov, shift, night, blur });

/** Straight in front of the big screen, exactly as far away as it takes for its picture to fill the window. */
const screen = town.buildings.find((q) => q[1] === "screen0")!;
const facing = (aspect: number): View => {
  const [x, y] = screen[2] as number[], [w, h, z] = screen[3] as number[], a = ((screen[4] as number) * Math.PI) / 180, fov = 30;
  const off = Math.min(h, w / aspect) / 2 / Math.tan((fov * Math.PI) / 360) + 0.05, up = z + h / 2;
  return v([x + Math.sin(a) * off, up, -y + Math.cos(a) * off], [x, up, -y], fov, [0, 0], 1, 0);
};

/**
 * Every place the page stops on its way through town: where the camera arrives, and where it has moved to by the time
 * it leaves. The first pair is for wide windows, the second for tall ones.
 */
type Stop = [View, View?];
const places: Record<string, [Stop, Stop]> = {
  far: [[v([-34, 20, 62], [0, 3, -6], 24, [0.1, 0.2])], [v([-26, 26, 74], [0, 3, -6], 30, [0, 0.2])]],
  hero: [[v([-15, 8.7, 49], [1.5, 3.4, -3], 22, [0.15, 0.27])], [v([-13, 10, 47], [0.4, 3, -3], 26, [0, 0.24])]],
  open: [[v([-27, 5.4, 27], [2, 3, -5], 25, [0.13, 0.3], 0), v([-10.5, 2.8, 17], [0.3, 2.4, -1], 31, [0.17, 0.1], 1)], [v([-24, 5, 26], [0.5, 3, -4], 30, [0, 0.2], 0), v([-9, 3.4, 24], [0.5, 2.4, -1], 32, [0, 0.24], 1)]],
  who: [[v([-4, 74, 26], [2, 0, -1], 30, [0.14, 0.02], 1, 0.4), v([1, 69, 24], [2.5, 0, -1.5], 30, [0.14, 0.02], 1, 0.4)], [v([-62, 86, 2], [5, 0, -1], 34, [0, -0.05], 1, 0.4), v([-61, 85, 2], [5, 0, -1], 34, [0, -0.07], 1, 0.4)]],
  board: [[v([15, 3.2, 60], [22, 6.5, 26], 32, [0.1, -0.02], 1, 0.8)], [v([18, 3.2, 74], [23, 6.5, 26], 32, [0, 0.02], 1, 0.8)]],
  build: [[v([25.4, 4.2, 2.6], [32.4, 1.7, -6.6], 30, [0.2, 0.04]), v([25.6, 2.8, 2.4], [36, 2.2, -8.5], 31, [0.19, 0.03])], [v([24.6, 4.4, 10], [31.8, 1.7, -6.2], 34, [0, -0.13]), v([25, 4.2, 12], [36, 2, -8.5], 43, [0, -0.1])]],
  get: [[v([26, 2.2, 6], [36, 2.3, -8.5], 37.5, [-0.05, 0.2]), v([26.8, 2.1, 5.2], [36, 2.3, -8.5], 37.5, [-0.05, 0.2], 0.08)], [v([24, 3.4, 15], [36, 2.2, -8.5], 41, [0, -0.09]), v([24.6, 3.2, 14], [36, 2.2, -8.5], 41, [0, -0.09], 0.08)]],
  team: [[v([50, 15, 34], [9, 2, -3], 26, [0.06, 0.25], 1, 0.6)], [v([53, 18, 38], [9, 2, -3], 30, [0, 0.24], 1, 0.6)]],
  yours: [[v([25.4, 2.2, 3.4], [36, 2.2, -8.5], 30, [-0.225, 0.06], 0.6)], [v([23.4, 4.4, 14.4], [36, 2.2, -8.5], 41, [0, -0.26], 0.6)]],
};
/** Places on the front of the new house, measured from its middle: across, out and up. */
const newHouse = town.buildings.find((q) => q[1] === "fit")!;
const onHouse = (across: number, out: number, up: number): V3 => { const [x, y] = newHouse[2] as number[], a = ((newHouse[4] as number) * Math.PI) / 180; return [x + across * Math.cos(a) + out * Math.sin(a), up, -(y + across * Math.sin(a) - out * Math.cos(a))]; };
const doorstep = onHouse(1.47, 2.3, 0.22);
const spots: V3[] = [onHouse(-2.15, 2.15, 0.95), onHouse(-2.35, 2.3, 1.9), onHouse(2.35, 2.2, 1.0), onHouse(1.47, 2.3, 0.7)];
const helped = ["school", "foodbank", "shelter", "garden"];
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number) => a.map((x, i) => mix(x, b[i], t)) as V3;
const between = (A: View, B: View, f: number): View => ({ at: mix3(A.at, B.at, f), to: mix3(A.to, B.to, f), fov: mix(A.fov, B.fov, f), shift: [mix(A.shift[0], B.shift[0], f), mix(A.shift[1], B.shift[1], f)], night: mix(A.night, B.night, f), blur: mix(A.blur ?? 1, B.blur ?? 1, f) });
/** Daylight until about half past four, dark by nine. */
const darkness = (hour: number) => ease((hour - 16.2) / 5);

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
      const font = getComputedStyle(root).getPropertyValue("--font-commissioner").split(",")[0] || "sans-serif";
      await document.fonts.load(`600 80px ${font}`).catch(() => {});
      s.hang([innerWidth < 800 ? "/botweb/screen-s.webp" : demos[0].cover]).then(() => { moved = true; wake(); }).catch(() => {});

      const plot = ["stake", "string", "frame", "walls", "lid", "fit"].map(byName), hall = byName("hall"), four = helped.map(byName);
      const labels = [...document.querySelectorAll<HTMLElement>("[data-label]")];
      const words = ["hero", "open", "who", "board", "build", "get", "team"].map((n) => { const pin = document.querySelector<HTMLElement>(`[data-stop=${n}] .pin`)!; return [pin, [...pin.querySelectorAll<HTMLElement>(n === "board" ? "h2" : n === "build" ? "h2, li" : n === "get" ? "h2, li, svg" : ":scope > *:not(.labels)")], n] as const; });
      const notes = [...document.querySelectorAll<HTMLElement>("[data-part]")], lines = [...document.querySelectorAll<SVGGElement>(".lines g")];
      const title = document.getElementById("who-title")!, sheet = title.parentElement!.querySelector("ul")!;
      const mine = new Set<number>(); // the buildings this visitor put on the map
      // The map from above, on tall windows: far enough away for all four places to fit between the heading and the list.
      let map: View = places.who[1][0];
      let stops: { name: string; a: number; b: number }[] = [], covers: [number, number][] = [];
      const measure = () => {
        s.resize(innerWidth, innerHeight);
        const y = scrollY, h = innerHeight;
        if (tall()) {
          const top = title.getBoundingClientRect().bottom + 60, room = Math.max(0.3, (sheet.getBoundingClientRect().top - top) / h), from = title.closest(".pin")!.getBoundingClientRect().top;
          map = v([-62, 86, 1], [2.5, 0, -1], (Math.atan(24 / room / 106) * 360) / Math.PI, [0, (top - from) / h + room / 2 - 0.5], 1, 0.4);
        }
        stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => { const r = el.getBoundingClientRect(); return { name: el.dataset.stop!, a: r.top + y, b: Math.max(r.top + y, r.bottom + y - h) }; });
        covers = [...document.querySelectorAll<HTMLElement>("[data-cover]")].map((el) => { const r = el.getBoundingClientRect(); return [r.top + y, r.bottom + y]; });
        moved = true; wake();
      };
      let moved = true, last = 0, before = 0, born = 0, hover = 0, px = 0, py = 0, qx = 0, qy = 0;
      const tick = (now: number) => {
        frame = 0;
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
        const y = scrollY, h = innerHeight, t = tall() ? 1 : 0;
        if (covers.some(([a, b]) => a <= y && b >= y + h)) return;
        // Which two stops are we between, and how far.
        let i = 0; while (i < stops.length - 1 && y > stops[i + 1].a) i++;
        const here = stops[i], next = stops[i + 1], at = here.name;
        let inside = here.b > here.a ? Math.min(1, Math.max(0, (y - here.a) / (here.b - here.a))) : 1;
        const read = inside; // how far someone has read, also when the camera holds still
        let f = next && y > here.b ? ease((y - here.b) / Math.max(1, next.a - here.b)) : 0;
        if (reduced) { f = Math.round(f); inside = at === "build" && read < 0.24 ? 0 : 1; }
        const stand = (name: string, k: number) => {
          if (name === "who" && !t && innerWidth < 1101) { const [A, B] = places.who[0]; const V = between(A, B!, k), W: View = { ...V, shift: [V.shift[0] + 0.05, V.shift[1]], fov: V.fov * 1.08 }; return W; }
          if (name === "who" && t) return between(map, { ...map, at: mix3(map.at, map.to, 0.02) }, k);
          // On a phone held sideways the list needs a panel, so the house keeps its place beside it.
          if (name === "get" && h < 561 && !t) return places.build[0][1]!;
          const [A, B] = name === "board" ? ([places.board[t][0], facing(innerWidth / h)] as const) : places[name][t]; return B ? between(A, B, k) : A; };
        // The screen is reached after one window of scrolling, and stays.
        const reach = at === "board" ? (reduced ? 1 : ease((y - here.a) / h)) : 0;
        const view = f ? between(stand(at, 1), stand(next.name, 0), f) : { ...stand(at, at === "board" ? reach : at === "open" || at === "build" ? ease(inside) : inside) };
        // The building plot travels with its section, like a picture on the page, instead of sliding out from under it.
        const ride = next && (next.name === "build" || next.name === "yours") && next.a - y < h ? { ...stand(next.name, 0), by: (next.a - y) / h } : at === "team" && y > here.b ? { ...stand("team", 1), by: (here.b - y) / h } : at === "yours" ? { ...stand("yours", 0), by: (here.a - y) / h } : null;
        if (ride) Object.assign(view, { ...ride, shift: [ride.shift[0], ride.shift[1] + ride.by] });
        // Words leave before they reach the navigation, and arrive once the picture behind them has settled.
        words.forEach(([pin, list, name]) => {
          const top = pin.getBoundingClientRect().top / h;
          if (Math.abs(top) >= 1) return;
          const come = Math.min(1, Math.max(0, t && name === "team" ? 1 - (top - 0.35) / 0.3 : name === "get" || name === "team" ? 1 - (top - 0.05) / 0.17 : 1 - (top - 0.12) / 0.4));
          pin.style.setProperty("--words", String(top < 0 ? Math.max(0, 1 + top / 0.14) : come));
          // Words on a solid sheet arrive with it. Everything else waits for the picture, and each line goes as it reaches the bar.
          list.forEach((el) => { const solid = name === "build" ? !t || el.tagName === "LI" : t && name === "get" && el.tagName === "LI"; el.style.opacity = String(top < 0 ? Math.min(1, Math.max(0, (el.getBoundingClientRect().top - 40) / 50)) : solid ? 1 : come); });
        });
        // The hour: scrolling lets the evening fall, and the slider can take over.
        let hour = 17 + read * 6;
        if (at === "open" && f < 0.02) { if (townLink.hour !== null) hour = townLink.hour; view.night = darkness(hour); townLink.onHour(hour); }
        else { townLink.hour = null; if (at === "open") townLink.onHour(23); }
        if (next?.name === "open") view.night = darkness(17) * f;
        root.toggleAttribute("data-near", reach > 0.3);
        root.toggleAttribute("data-arrived", reach > 0.985 || i > stops.findIndex((q) => q.name === "board"));
        // Squarer windows have less room beside the subject, so the camera steps back. At the new house there are neighbours behind it, so it takes a wider lens instead.
        const back = t || at === "board" ? 1 : Math.min(1.4, Math.max(1, 1.55 / (innerWidth / h)));
        if (i >= stops.findIndex((q) => q.name === "build") || (ride && next?.name === "build")) view.fov *= back; else view.at = mix3(view.to, view.at, back);
        const near = (n: string) => at === n || (next?.name === n && f > 0.5);
        // The opening: one slow approach, once.
        if (!born) born = now;
        const intro = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, (now - born) / 2600), 4);
        if (intro < 1 && i === 0) { const F = places.far[t][0]; view.at = mix3(F.at, view.at, intro); view.to = mix3(F.to, view.to, intro); view.fov = mix(F.fov, view.fov, intro); view.shift = [mix(F.shift[0], view.shift[0], intro), mix(F.shift[1], view.shift[1], intro)]; }
        qx += (px - qx) * (1 - Math.exp(-dt * 4)); qy += (py - qy) * (1 - Math.exp(-dt * 4));
        const sway = at === "hero" || at === "open" ? 1 : 0; view.at[0] += qx * 0.9 * sway; view.at[1] -= qy * 0.5 * sway;

        // Who can be found right now.
        const dark = view.night;
        const order = stops.findIndex((x) => x.name === "who");
        const lights = i > order ? 4 : at === "who" ? Math.min(4, Math.floor(read * 5.4)) : 0;
        s.want.forEach((w, id) => { w.on = id === hall || mine.has(id) || id === hover ? 1 : 0; w.lift = id === hover && id !== hall && !mine.has(id) ? 0.35 : 0; w.lamp = w.on * dark; });
        if (reduced || now - born < 900) { if (!reduced) s.want[hall].on = 0; }
        four.forEach((id, k) => { if (k < lights) { s.want[id].on = 1; s.want[id].lamp = dark; } });
        const order2 = stops.findIndex((x) => x.name === "build");
        const step = i > order2 || (f > 0.6 && next?.name === "yours") ? 3 : at === "build" ? Math.min(3, Math.floor(read * 4.2)) : 0;
        if (at === "build") townLink.onStep(step);
        const built = [step === 0, step >= 1, step >= 2, step >= 3, step >= 3, step >= 3];
        plot.forEach((id, k) => { const w = s.want[id]; w.show = built[k] ? 1 : 0; w.on = k === 0 || k === 3 || k === 5 ? 1 : 0; w.lift = k === 4 && !built[4] ? 5 : 0; w.lamp = k > 2 && built[3] ? Math.max(0, (dark - 0.1) / 0.9) ** 0.5 : 0; });
        s.name(townLink.name || "Your group", font);
        let busy = s.step(dt, reduced);
        busy = s.screen(0, near("board") ? 1 : 0.42) || busy;
        const drift = Math.abs(px - qx) + Math.abs(py - qy) > 0.004;
        if (before) s.pace(now - before); before = now;
        s.draw(view);
        // Notes on the finished house: each line is drawn from the words to the part they are about.
        if (at === "get" || next?.name === "get") {
          const box = lines[0].ownerSVGElement!.getBoundingClientRect();
          notes.forEach((el, k) => {
            const r = el.getBoundingClientRect(), [x, yy] = s.point(...spots[k]), from = [r.left - box.left + 1, r.bottom - box.top + 8], to = [x - box.left, yy - box.top], drawn = reduced ? 1 : at === "get" ? ease((read - 0.04 - k * 0.13) / 0.16) : 0;
            const [line, dot] = lines[k].children as unknown as [SVGPolylineElement, SVGCircleElement];
            // The key goes round the window and up to the handle.
            const low = k === 3 ? s.point(...doorstep)[1] - box.top : to[1];
            line.setAttribute("points", `${from} ${from[0]},${low} ${to[0]},${low} ${to}`); line.style.strokeDashoffset = String(1 - drawn);
            dot.setAttribute("cx", `${to[0]}`); dot.setAttribute("cy", `${to[1]}`); dot.style.opacity = drawn > 0.97 ? "1" : "0";
          });
        }
        const under = at === "who" ? [title.getBoundingClientRect(), sheet.getBoundingClientRect()] : [];
        const taken: number[][] = [], rem = innerWidth < 1100 ? 17 : 18;
        if (at === "who") labels.forEach((el, k) => {
          const [x, yy] = s.where(helped[k]), hidden = t ? yy - 60 < under[0].bottom || yy > under[1].top : x < under[1].right + 16;
          // Four ways to hang a label: to the right or the left of its line, low or high. The first one that is free is taken.
          const w = (el.firstElementChild as HTMLElement).offsetWidth;
          const spot = [[0, 3.2], [1, 3.2], [0, 5.2], [1, 5.2]].map(([left, up]) => [left, up, left ? x - w : x, yy - (up + 2) * rem]).find(([, , a, b]) => a > 4 && a + w < innerWidth - 4 && !taken.some(([c, d, e]) => a < c + e && a + w > c && Math.abs(b - d) < 34)) ?? [0, 3.2, x, yy];
          if (!hidden) taken.push([spot[2], spot[3], w]);
          el.style.transform = `translate(${x}px, ${yy}px)`; el.style.setProperty("--up", `${spot[1]}rem`); el.toggleAttribute("data-left", !!spot[0]); el.toggleAttribute("data-on", !hidden && k < lights && f < 0.02);
        });
        else labels.forEach((el) => el.removeAttribute("data-on"));
        if (root.dataset.town !== "on") root.dataset.town = "on";
        root.toggleAttribute("data-night", dark > 0.42);
        list.forEach((el, k) => el.toggleAttribute("data-on", k < lights));
        if (busy || drift || intro < 1 || moved || now - born < 1200) { moved = false; wake(); } else before = 0;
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
      townLink.put = () => {
        const free = s.want.map((_, id) => id).filter((id) => { const b = town.buildings.find((q) => q[0] === id); if (!b || id === hall || mine.has(id) || plot.includes(id) || String(b[1]).startsWith("screen")) return false; const [x, yy] = s.where(b[1] as string, id); return x > innerWidth * 0.1 && x < innerWidth * 0.9 && yy > innerHeight * 0.45 && yy < innerHeight * 0.9 && s.pick((x / innerWidth) * 2 - 1, 1 - ((yy + 14) / innerHeight) * 2) === id; });
        if (free.length) { mine.add(free[Math.floor(Math.random() * free.length)]); wake(); }
      };
      const ro = new ResizeObserver(measure);
      ro.observe(document.body);
      window.addEventListener("resize", measure); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("pointermove", point, { passive: true }); window.addEventListener("click", press);
      measure();
      clean = () => { ro.disconnect(); window.removeEventListener("resize", measure); window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", point); window.removeEventListener("click", press); document.body.style.cursor = ""; townLink.wake = townLink.put = () => {}; };
    };
    start().catch((e) => { if (process.env.NODE_ENV !== "production") console.warn(e); if (!dead) root.dataset.town = "off"; });
    return () => { dead = true; cancelAnimationFrame(frame); clean(); scene?.dispose(); delete root.dataset.town; document.querySelectorAll<HTMLElement>(".pin [style*=opacity]").forEach((el) => { el.style.opacity = ""; }); ["data-night", "data-near", "data-arrived"].forEach((a) => root.removeAttribute(a)); };
  }, [reduced]);

  return <canvas ref={canvas} className="town" aria-hidden key={String(reduced)} />;
}
