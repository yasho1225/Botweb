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
  hero: [[v([-12.4, 6, 42], [1.9, 4.5, -2.4], 23, [0.165, 0.2], 0, 0.8)], [v([-11, 8, 48], [0.9, 4.2, -3], 28, [0.075, 0.155], 0, 0.8)]],
  open: [[v([-19, 3.8, 32], [1.4, 4.4, -1], 25, [0.17, 0.15], 0), v([-11.5, 2.6, 19.5], [0.5, 3.9, 0], 34, [0.19, 0.1], 1)], [v([-17, 4.4, 34], [0.6, 4.2, -2], 30, [0, 0.18], 0), v([-9.5, 3, 25], [0.6, 3.9, 0], 35, [0, 0.21], 1)]],
  who: [[v([-4, 76, 26], [2, 0, -1], 31.5, [0.155, 0.02], 1, 0.4), v([1, 72, 24], [2, 0, -1.5], 31.5, [0.155, 0.02], 1, 0.4)], [v([-62, 86, 2], [5, 0, -1], 34, [0, -0.05], 1, 0.4), v([-61, 85, 2], [5, 0, -1], 34, [0, -0.07], 1, 0.4)]],
  board: [[v([15, 3.2, 60], [22, 6.5, 26], 32, [0.1, -0.02], 1, 0.8)], [v([18, 3.2, 74], [23, 6.5, 26], 32, [0, 0.02], 1, 0.8)]],
  build: [[v([25.4, 4.2, 2.6], [32.7, 1.9, -6.6], 35.5, [0.185, 0.06]), v([25.6, 2.8, 2.4], [36, 2.2, -8.5], 31, [0.19, 0.03])], [v([24.6, 4.4, 10], [32.6, 1.9, -6.2], 41, [0, -0.13]), v([25, 4.2, 12], [36, 2, -8.5], 43, [0, -0.1])]],
  get: [[v([26, 2.2, 6], [36, 2.3, -8.5], 37.5, [-0.155, 0.2]), v([26.8, 2.1, 5.2], [36, 2.3, -8.5], 37.5, [-0.155, 0.2], 0.08)], [v([24, 3.4, 15], [36, 2.2, -8.5], 41, [0, -0.09]), v([24.6, 3.2, 14], [36, 2.2, -8.5], 41, [0, -0.09], 0.08)]],
  team: [[v([44, 13, 32], [3, 3, -1], 25, [0.16, 0.16], 1, 0.6), v([6.6, 1.3, 11.4], [1.75, 1.25, 2.9], 28, [0.2, 0.14], 1, 0.7)], [v([48, 17, 38], [4, 2.6, -2], 30, [0, 0.2], 1, 0.6), v([6.8, 1.5, 11.6], [1.8, 1.15, 2.6], 40, [0, 0.265], 1, 0.7)]],
  yours: [[v([25.4, 2.2, 3.4], [36, 2.2, -8.5], 30, [-0.225, 0.06], 0.6)], [v([23.4, 4.4, 14.4], [36, 2.2, -8.5], 41, [0, -0.26], 0.6)]],
};
/** Places on the front of the new house, measured from its middle: across, out and up. */
const newHouse = town.buildings.find((q) => q[1] === "fit")!;
const onHouse = (across: number, out: number, up: number): V3 => { const [x, y] = newHouse[2] as number[], a = ((newHouse[4] as number) * Math.PI) / 180; return [x + across * Math.cos(a) + out * Math.sin(a), up, -(y + across * Math.sin(a) - out * Math.cos(a))]; };
const spots: V3[] = [onHouse(-2.0, 2.15, 1.25), onHouse(-1.9, 2.3, 2.17), onHouse(2.15, 2.2, 1.25), onHouse(1.05, 2.25, 0.62)];
/** What a building turns out to be, once somebody puts it on the map. Kinds of groups, not clients. */
const kinds = ["Chess club", "Animal rescue", "Youth choir", "Tool library", "Reading program", "Community kitchen", "Debate team", "Bike repair club", "Senior center", "Robotics club", "Little league", "Clothing closet"];
const own: Record<string, string> = { school: "School club", foodbank: "Food bank", shelter: "Shelter", garden: "Community garden" };
const kindOf = (id: number) => own[town.buildings.find((b) => b[0] === id)![1] as string] ?? kinds[id % kinds.length];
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
      const font = getComputedStyle(root).getPropertyValue("--font-display").split(",")[0] || "sans-serif";
      await document.fonts.load(`560 80px ${font}`).catch(() => {});
      s.hang([innerWidth < 800 ? "/botweb/screen-s.webp" : demos[0].cover]).then(() => { moved = true; wake(); }).catch(() => {});

      s.letter(font);
      const plot = ["stake", "string", "frame", "walls", "lid", "fit"].map(byName), hall = byName("hall"), four = helped.map(byName);
      const labels = [...document.querySelectorAll<HTMLElement>("[data-label]")];
      const words = ["hero", "open", "who", "board", "build", "team"].map((n) => { const pin = document.querySelector<HTMLElement>(`[data-stop=${n}] .pin`)!; return [pin, [...pin.querySelectorAll<HTMLElement>(n === "board" ? "h2" : n === "build" ? "h2, li" : ":scope > *:not(.labels):not(.found)")], n] as const; });
      const notes = [...document.querySelectorAll<HTMLElement>("[data-part]")], lines = [...document.querySelectorAll<SVGGElement>(".lines g")];
      const tag = document.querySelector<HTMLElement>("[data-found]")!, tagName = tag.querySelector("b")!;
      const title = document.getElementById("who-title")!, sheet = title.parentElement!.querySelector("ul")!;
      const heroEnd = document.querySelector<HTMLElement>(".hero .btn")!, tryIt = document.querySelector<HTMLElement>(".try")!, teamWords = document.querySelector<HTMLElement>(".team-words")!;
      let eye: V3 = [0, 0, 0];
      const getPin = document.querySelector<HTMLElement>("[data-stop=get] .pin")!;
      const mine = new Set<number>(); // the buildings this visitor put on the map
      let latest = 0, snap = true;
      const run = (tall: number) => (tall > innerHeight * 1.05 ? tall - innerHeight : tall); // how far a section scrolls while it holds still
      const place = (id: number) => { if (mine.delete(id)) { if (latest === id) latest = 0; } else { mine.add(id); latest = id; } townLink.onPut(latest ? kindOf(latest) : "", mine.size); wake(); };
      // Which part of the page somebody is looking at, and how far into it, so that turning a phone or resizing a window keeps their place.
      let blocks: { el: HTMLElement; top: number; tall: number }[] = [], spot: { el: HTMLElement; part: number } | null = null, width = innerWidth;
      const keep = () => { const b = blocks.findLast((q) => q.top <= scrollY + 1); spot = b ? { el: b.el, part: (scrollY - b.top) / Math.max(1, run(b.tall)) } : null; };
      // The map from above, on tall windows: far enough away for all four places to fit between the heading and the list.
      let map: View = places.who[1][0];
      // What the words leave free for the finished house: the middle of that band and its height, in windows.
      let lot = [0.375, 0.36], room = [0.7, 0.6], said = 0.5; // and how far down the words about us reach, on a tall window
      let stops: { name: string; a: number; b: number }[] = [], covers: [number, number][] = [];
      const measure = () => {
        s.resize(innerWidth, innerHeight);
        const y = scrollY, h = innerHeight;
        if (tall()) {
          const top = title.getBoundingClientRect().bottom + 60, room = Math.max(0.3, (sheet.getBoundingClientRect().top - top) / h), from = title.closest(".pin")!.getBoundingClientRect().top;
          map = v([-62, 86, 1], [2.5, 0, -1], (Math.atan(24 / room / 106) * 360) / Math.PI, [0, (top - from) / h + room / 2 - 0.5], 1, 0.4);
        }
        const [head, list, whole] = ["h2", "ul", ".pin"].map((q) => document.querySelector(`[data-stop=get] ${q}`)!.getBoundingClientRect());
        const from = ((tall() ? head.bottom : list.bottom + 20) - whole.top) / h, to = tall() ? (list.top - whole.top) / h : 1;
        room = [(from + to) / 2, Math.max(0.2, to - from)];
        const [plan, steps, yard] = ["h2", "ol", ".pin"].map((q) => document.querySelector(`[data-stop=build] ${q}`)!.getBoundingClientRect());
        lot = [((plan.bottom + steps.top) / 2 - yard.top) / h, (steps.top - plan.bottom) / h];
        const us = teamWords.getBoundingClientRect(); said = (us.bottom - teamWords.closest(".pin")!.getBoundingClientRect().top) / h;
        teamWords.closest<HTMLElement>(".pin")!.style.setProperty("--said", `${Math.round(said * 100)}%`);
        stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => { const r = el.getBoundingClientRect(); return { name: el.dataset.stop!, a: r.top + y, b: Math.max(r.top + y, r.bottom + y - h) }; });
        blocks = [...document.querySelectorAll<HTMLElement>("#main > section, #work > article, .sheet, .earlier")].filter((el) => el.id !== "work").map((el) => { const r = el.getBoundingClientRect(); return { el, top: r.top + y, tall: r.height }; }).sort((a, b) => a.top - b.top);
        keep();
        covers = [...document.querySelectorAll<HTMLElement>("[data-cover]")].map((el) => { const r = el.getBoundingClientRect(); return [r.top + y, r.bottom + y]; });
        moved = true; wake();
      };
      let moved = true, last = 0, before = 0, born = 0, hover = 0, px = 0, py = 0, qx = 0, qy = 0;
      const tick = (now: number) => {
        frame = 0;
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000 || 0.016)); last = now;
        const y = scrollY, h = innerHeight, t = tall() ? 1 : 0;
        if (covers.some(([a, b]) => a <= y && b >= y + h)) { if (townLink.step === null && stops.length) townLink.onStep(y > stops[stops.findIndex((q) => q.name === "build")].a ? 3 : 0); return; }
        // Which two stops are we between, and how far.
        let i = 0; while (i < stops.length - 1 && y > stops[i + 1].a) i++;
        const here = stops[i], next = stops[i + 1], at = here.name;
        let inside = here.b > here.a ? Math.min(1, Math.max(0, (y - here.a) / (here.b - here.a))) : 1;
        const read = inside; // how far someone has read, also when the camera holds still
        let f = next && y > here.b ? ease((y - here.b) / Math.max(1, next.a - here.b)) : 0;
        if (reduced) { f = Math.round(f); inside = at === "build" && read < 0.71 ? 0 : 1; }
        const stand = (name: string, k: number) => {
          if (name === "who" && !t && innerWidth < 1101) { const [A, B] = places.who[0]; const V = between(A, B!, k), W: View = { ...V, shift: [V.shift[0] + 0.05, V.shift[1]], fov: V.fov * 1.08 }; return W; }
          if (name === "who" && t) return between(map, { ...map, at: mix3(map.at, map.to, 0.02) }, k);
          // On a phone held sideways the list needs a panel, so the house keeps its place beside it.
          if (name === "get" && h < 561 && !t) return places.build[0][1]!;
          if (name === "get") { const [A, B] = places.get[t], V = between(A, B!, k); return { ...V, fov: V.fov * Math.max(0.92, (t ? 0.36 : 0.6) / room[1]), shift: [V.shift[0], room[0] - 0.5] } as View; }
          if (name === "build" && t) { const [A, B] = places.build[1], V = between(A, B!, k); return { ...V, fov: V.fov * Math.min(1.5, Math.max(0.82, 0.57 * innerHeight / innerWidth, 0.36 / Math.max(0.1, lot[1]))), shift: [0, lot[0] - 0.495] as [number, number] }; }
          if (name === "team") {
            // Down to the hall over the roofs, not through them: the camera stays high until the square opens up.
            const [A, B] = places.team[t], V = between(A, B!, k); V.at = [V.at[0], mix(B!.at[1], A.at[1], 1 - k ** 3), V.at[2]];
            if (t) V.shift = [0, said / 2 + mix(-0.04, 0.02, k)];
            return V;
          }
          const [A, B] = name === "board" ? ([places.board[t][0], facing(innerWidth / h)] as const) : places[name][t]; return B ? between(A, B, k) : A; };
        // The screen is reached after one window of scrolling, and stays.
        const reach = at === "board" ? (reduced ? 1 : ease((y - here.a) / (h * 0.85))) : 0;
        const view = f ? between(stand(at, 1), stand(next.name, 0), f) : { ...stand(at, at === "board" ? reach : at === "build" ? ease((inside - 0.46) / 0.42) : at === "open" || at === "team" ? ease(inside) : inside) };
        // The building plot travels with its section, like a picture on the page, instead of sliding out from under it.
        const ride = next && (next.name === "build" || next.name === "yours") && next.a - y < h ? { ...stand(next.name, 0), by: (next.a - y) / h } : next?.name === "get" && y > here.b ? { ...stand("build", 1), by: (here.b - y) / h } : at === "get" && t ? { ...stand("get", inside), by: (here.a - y) / h } : at === "team" && y > here.b ? { ...stand("team", 1), by: (here.b - y) / h } : at === "yours" ? { ...stand("yours", 0), by: (here.a - y) / h } : null;
        if (ride) Object.assign(view, { ...ride, shift: [ride.shift[0], ride.shift[1] + ride.by] });
        // Two pictures of two places can be in the window at once. Each stays on its own piece of the page.
        const split = next && ((next.name === "get" && y > here.b) || (t && at === "get" && next.name === "team")) && next.a - y < h ? (next.a - y) / h : 0;
        const other = split ? stand(next.name, 0) : null, second = other ? { view: { ...other, shift: [other.shift[0], other.shift[1] + split] } as View, from: split } : undefined;
        // Words leave before they reach the navigation, and arrive once the picture behind them has settled.
        words.forEach(([pin, list, name]) => {
          const top = pin.getBoundingClientRect().top / h;
          if (Math.abs(top) >= 1) return;
          const come = Math.min(1, Math.max(0, t && name === "team" ? 1 : name === "team" ? 1 - (top - 0.05) / 0.17 : name === "build" ? 1 - (top - 0.12) / 0.4 : name === "board" ? 1 - (top - 0.01) / 0.09 : 1 - (top - 0.03) / 0.2));
          pin.style.setProperty("--words", String(top < 0 ? Math.max(0, 1 + top / (name === "who" ? 0.34 : 0.14)) : come));
          // Words on a solid sheet arrive with it. Everything else waits for the picture, and each line goes as it reaches the bar.
          list.forEach((el) => { const solid = name === "build" && (!t || el.tagName === "LI"); el.style.opacity = String(top < 0 ? Math.min(1, Math.max(0, name === "who" || name === "open" ? 1 + top / 0.3 : 1), Math.max(0, (el.getBoundingClientRect().top - 38) / 34)) : solid ? 1 : come); });
        });
        if (at === "hero") tryIt.style.opacity = String(f ? Math.max(0, 1 + (tryIt.closest(".pin")!.getBoundingClientRect().top / h) / 0.12) : 1);
        // The hour: scrolling lets the evening fall, and the slider can take over.
        let hour = 17 + read * 6;
        if (at === "open" && f < 0.02) { if (townLink.hour !== null) hour = townLink.hour; view.night = darkness(hour); townLink.onHour(hour); }
        else { townLink.hour = null; if (at === "open") townLink.onHour(23); }
        if (next?.name === "open") view.night = darkness(17) * f;
        s.clock(at === "open" ? hour : at === "hero" ? 17 : 23);
        root.toggleAttribute("data-near", reach > 0.3);
        root.toggleAttribute("data-arrived", reach > 0.985 || i > stops.findIndex((q) => q.name === "board"));
        // Squarer windows have less room beside the subject, so the camera steps back. At the new house there are neighbours behind it, so it takes a wider lens instead.
        const back = t || at === "board" ? 1 : Math.min(1.4, Math.max(1, 1.55 / (innerWidth / h)));
        if (i >= stops.findIndex((q) => q.name === "build") || (ride && next?.name === "build")) view.fov *= back; else view.at = mix3(view.to, view.at, back);
        const near = (n: string) => at === n || (next?.name === n && f > 0.5);
        // The opening, once: the picture that was already there comes a little closer, and the hall lights up.
        if (!born) born = now;
        const intro = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, (now - born) / 2400), 3);
        if (intro < 1 && i === 0) view.fov *= 1 + 0.05 * (1 - intro);
        qx += (px - qx) * (1 - Math.exp(-dt * 4)); qy += (py - qy) * (1 - Math.exp(-dt * 4));
        const sway = at === "hero" || at === "open" ? 1 : 0; view.at[0] += qx * 0.9 * sway; view.at[1] -= qy * 0.5 * sway;

        // Who can be found right now.
        const dark = Math.max(view.night, second?.view.night ?? 0);
        const order = stops.findIndex((x) => x.name === "who");
        const lights = i > order ? 4 : at === "who" ? Math.min(4, Math.floor(read * 5.4)) : 0;
        s.want.forEach((w, id) => { w.on = id === hall || mine.has(id) || id === hover ? 1 : 0; w.lift = id === hover && id !== hall && !mine.has(id) ? 0.35 : 0; w.lamp = w.on * dark; });
        if (reduced || now - born < 700) { if (!reduced) s.want[hall].on = 0; }
        four.forEach((id, k) => { if (k < lights) { s.want[id].on = 1; s.want[id].lamp = dark; } });
        const order2 = stops.findIndex((x) => x.name === "build");
        const step = townLink.step ?? (i > order2 || (f > 0.6 && next?.name === "yours") ? 3 : at === "build" ? Math.min(3, Math.floor(read * 4.2)) : 0);
        townLink.onStep(step);
        const built = [step <= 2, step >= 1, step >= 2, step >= 3, step >= 3, step >= 3];
        plot.forEach((id, k) => { const w = s.want[id]; w.show = built[k] ? 1 : 0; w.on = k === 0 || k === 3 || k === 5 ? 1 : 0; w.lift = k === 4 && !built[4] ? 5 : 0; w.lamp = k > 2 && built[3] ? Math.max(0, (view.night - 0.1) / 0.9) ** 0.5 : 0; });
        s.name(townLink.name || "Your group", font);
        let busy = s.step(dt, reduced || snap);
        busy = s.screen(0, near("board") ? 1 : 0.42) || busy;
        snap = false;
        const drift = Math.abs(px - qx) + Math.abs(py - qy) > 0.004;
        if (before) s.pace(now - before); before = now;
        eye = view.at;
        s.draw(view, second);
        // Notes on the finished house: each line is drawn from the words to the part they are about.
        if (at === "get" || next?.name === "get") {
          const box = lines[0].ownerSVGElement!.getBoundingClientRect(), sheetEnd = notes[0].closest(".get-sheet")!.getBoundingClientRect().bottom;
          const gone = Math.max(0, Math.min(1, 1 + getPin.getBoundingClientRect().top / h / 0.12));
          notes.forEach((el, k) => {
            const r = el.getBoundingClientRect(), [x, yy] = s.point(...spots[k]), from = [r.left - box.left + 1, sheetEnd - box.top], to = [x - box.left, yy - box.top], drawn = reduced ? 1 : Math.min(1, Math.max(0, 1 - (notes[0].closest(".pin")!.getBoundingClientRect().top / h - 0.02) / 0.4));
            const [line, dot] = lines[k].children as unknown as [SVGPolylineElement, SVGCircleElement];
            line.setAttribute("points", `${from} ${from[0]},${to[1]} ${to}`); line.style.strokeDashoffset = String(1 - drawn); lines[k].style.opacity = String(gone);
            dot.setAttribute("cx", `${to[0]}`); dot.setAttribute("cy", `${to[1]}`); dot.style.opacity = drawn > 0.97 ? "1" : "0";
          });
        }
        const shown = hover && hover !== hall && !mine.has(hover) ? hover : latest;
        tag.toggleAttribute("data-on", !!shown && at === "hero" && f < 0.4);
        if (shown && at === "hero") { const [x, yy] = s.where("", shown), words = shown === hover && !mine.has(hover) ? "Put this one on the map" : kindOf(shown); if (tagName.textContent !== words) tagName.textContent = words; tag.toggleAttribute("data-mine", mine.has(shown)); tag.style.transform = `translate(${Math.min(innerWidth - tagName.offsetWidth - 12, Math.max(12, x - 1))}px, ${yy}px)`; }
        const under = at === "who" ? [title.getBoundingClientRect(), sheet.getBoundingClientRect()] : [];
        const taken: number[][] = [], rem = innerWidth < 1100 ? 17 : 18;
        if (at === "who") labels.forEach((el, k) => {
          const [x, yy] = s.where(helped[k]), hidden = t ? yy - 60 < under[0].bottom || yy > under[1].top : x < under[1].right + 16;
          // Four ways to hang a label: to the right or the left of its line, low or high. The first one that is free is taken.
          const w = (el.firstElementChild as HTMLElement).offsetWidth;
          const spot = [[0, 3.2], [1, 3.2], [0, 6.4], [1, 6.4]].map(([left, up]) => [left, up, left ? x - w : x, yy - (up + 2) * rem]).find(([, , a, b]) => a > 4 && a + w < innerWidth - 4 && !taken.some(([c, d, e]) => a < c + e + 12 && a + w + 12 > c && Math.abs(b - d) < 44)) ?? [0, 3.2, x, yy];
          if (!hidden) taken.push([spot[2], spot[3], w]);
          el.style.transform = `translate(${x}px, ${yy}px)`; el.style.setProperty("--up", `${spot[1]}rem`); el.toggleAttribute("data-left", !!spot[0]); el.toggleAttribute("data-on", !hidden && k < lights && f < 0.02);
        });
        else labels.forEach((el) => el.removeAttribute("data-on"));
        if (root.dataset.town !== "on") root.dataset.town = "on";
        root.toggleAttribute("data-night", view.night > 0.42);
        list.forEach((el, k) => el.toggleAttribute("data-on", k < lights));
        if (busy || drift || intro < 1 || moved || now - born < 1200) { moved = false; wake(); } else before = 0;
      };
      const list = [...document.querySelectorAll("[data-helped]")];
      const wake = () => { if (!frame && !dead) frame = requestAnimationFrame(tick); };
      townLink.wake = wake;
      const onScroll = () => { moved = true; keep(); wake(); };
      const onResize = () => { if (innerWidth !== width && spot) { width = innerWidth; const r = spot.el.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY + spot.part * run(r.height), behavior: "instant" }); } measure(); };
      const onWheel = () => { townLink.step = null; };
      townLink.land = () => { snap = true; born = born ? Math.min(born, performance.now() - 5000) : 0; cancelAnimationFrame(frame); tick(performance.now()); moved = true; wake(); };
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
        place(id);
      };
      townLink.put = () => {
        // The nearest building that stands clear in the window, with room for its name beside the clock tower.
        const [tx, ty] = s.where("hall"), top = tall() ? heroEnd.getBoundingClientRect().bottom : innerHeight * 0.3, low = tryIt.getBoundingClientRect();
        const seen = (x: number, yy: number, id: number) => s.pick((x / innerWidth) * 2 - 1, 1 - (yy / innerHeight) * 2) === id;
        const free = town.buildings.flatMap(([n, name, c, size]) => {
          const id = n as number, [bx, by, z] = c as number[], tallness = (size as number[])[2];
          if (id === hall || mine.has(id) || plot.includes(id) || String(name).startsWith("screen")) return [];
          const [x, yy] = s.where(name as string, id), [mx, my] = s.point(bx, z + tallness * 0.45, -by), left = Math.min(innerWidth - 172, Math.max(12, x));
          const clear = yy - 72 > top && x > 20 && x < innerWidth - 30 && seen(x, yy + 12, id) && seen(mx, my, id) && !(my > low.top - 8 && mx < low.right + 8);
          const tower = left < tx + 44 && left + 160 > tx - 44 && yy - 72 < ty + 150;
          return clear ? [{ id, far: Math.hypot(bx - eye[0], z - eye[1], -by - eye[2]) + (tower ? 60 : 0) }] : [];
        }).sort((a, b) => a.far - b.far);
        if (free.length) place(free[0].id);
      };
      const ro = new ResizeObserver(measure);
      ro.observe(document.body);
      window.addEventListener("resize", onResize); window.addEventListener("wheel", onWheel, { passive: true }); window.addEventListener("touchmove", onWheel, { passive: true }); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("pointermove", point, { passive: true }); window.addEventListener("click", press);
      measure();
      clean = () => { ro.disconnect(); window.removeEventListener("resize", onResize); window.removeEventListener("wheel", onWheel); window.removeEventListener("touchmove", onWheel); window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", point); window.removeEventListener("click", press); document.body.style.cursor = ""; townLink.wake = townLink.put = townLink.land = () => {}; townLink.step = null; };
    };
    start().catch((e) => { if (process.env.NODE_ENV !== "production") console.warn(e); if (!dead) root.dataset.town = "off"; });
    return () => { dead = true; cancelAnimationFrame(frame); clean(); scene?.dispose(); delete root.dataset.town; document.querySelectorAll<HTMLElement>(".pin [style*=opacity]").forEach((el) => { el.style.opacity = ""; }); ["data-night", "data-near", "data-arrived"].forEach((a) => root.removeAttribute(a)); };
  }, [reduced]);

  return (
    <>
      {/* The first view as a picture, so the town is there before the 3D is. */}
      <div className="town-still" aria-hidden />
      <canvas ref={canvas} className="town" aria-hidden key={String(reduced)} />
    </>
  );
}
