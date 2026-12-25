"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, useState } from "react";
import { Tumble } from "@/components/pocketful/tumble";
import { projects } from "@/lib/projects";
import { glass, posters } from "./live";
import { shapes, type Pt } from "./shapes";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const n = projects.length;
/** Where each new wall slides in from: across, up like a sheet of paper, or down like a drill. */
const from: [number, number][] = [[0, 0], [1, 0], [0, 1], [0, -1]];
/** What shows through each opening before you reach it: a point on the page and how close up, on wide and on tall screens. */
const aims = [[[0.42, 0.47, 2.1], [0.45, 0.29, 1.7]], [[0.29, 0.42, 1.3], [0.29, 0.46, 1.35]], [[0.5, 0.5, 1], [0.5, 0.5, 1]], [[0.5, 0.6, 2.2], [0.14, 0.7, 2.6]]];
const clamp = gsap.utils.clamp(0, 1);

const inside = (poly: Pt[], x: number, y: number) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit; } return hit; };
const bounds = (p: Pt[]) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) }; };
type Scene = { w: number; h: number; run: number; size: number; big: number; x: number; y: number; X: number; Y: number; zoom: number; tx: number; ty: number };

/**
 * Four walls, one behind the other. Each has an opening in the shape of what the project is about. Scrolling walks you up to
 * the opening until it is all you see, then the next wall slides across. Without motion, the articles sit one under another.
 */
export function Windows() {
  const root = useRef<HTMLElement>(null);
  const [rain, setRain] = useState(false);

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (min-height: 480px)", () => {
      el.dataset.live = "";
      const stage = el.querySelector<HTMLElement>(".win-stage")!, arts = [...el.querySelectorAll<HTMLElement>(".win-art")];
      const names = arts.map((a) => a.querySelector<HTMLElement>(".win-name")!), views = arts.map((a) => a.querySelector<HTMLElement>(".win-view")!), caps = arts.map((a) => a.querySelector<HTMLElement>(".win-cap")!);
      const tall = views.map((v) => v.firstElementChild as HTMLElement);
      const sheets = posters(el.querySelector<HTMLElement>(".live-posters")!);
      const pile = el.querySelector<HTMLElement>(".win-pile")!;
      let table: ReturnType<typeof glass> | null = null, upright: boolean | null = null, wet = false, W = 0, H = 0, at = 0, px = 0, py = 0, scenes: Scene[] = [];
      const measure = () => {
        W = stage.clientWidth; H = stage.clientHeight; const phone = W / H < 0.85, g = names[0].offsetLeft;
        if (upright !== phone) { upright = phone; table = glass(el.querySelector<HTMLElement>(".live-glass")!, phone); if (el.getBoundingClientRect().top < H * 2) table.load(); }
        scenes = projects.map((p, i) => {
          const cap = caps[i].offsetHeight, name = names[i], v = views[i], out = shapes[p.shape], box = bounds(out);
          // The first two open onto a framed page. The posters take the whole wall, and the ice runs from floor to ceiling.
          let l = 0, t = 0, w = W, h = H - cap - (phone ? 26 : 0);
          if (p.shape === "core" && !phone) { w = Math.round(W * 0.6); h = H; }
          else if (p.shape === "bean" || p.shape === "carafe") { w = Math.min(W - (phone ? 24 : g * 2), (h - (phone ? 64 : 76)) * (phone ? 0.64 : 2)); h = Math.min(h - (phone ? 64 : 76), phone ? w * 1.64 : w * 0.525); l = (W - w) / 2; t = phone ? 64 : 76 + (H - cap - 76 - h) / 2; }
          v.style.setProperty("--vw", `${w}px`); Object.assign(v.style, { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px` });
          // The opening gets whatever room the name leaves, so the two never meet.
          const right = name.offsetLeft > W * 0.3, gap = W * 0.03;
          let L = g, R = W - g, T = phone ? 72 : 60, B = H - cap - 8;
          if (phone) B = name.offsetTop - 14; else if (right) R = name.offsetLeft - gap; else L = name.offsetLeft + name.offsetWidth + gap;
          L = Math.max(L, l); R = Math.min(R, l + w); T = Math.max(T, t); B = Math.min(B, t + h);
          const size = Math.min((R - L) / (box.r - box.l), (B - T) / (box.b - box.t)) * 0.94;
          const x = (L + R) / 2 - l - ((box.l + box.r) / 2) * size, y = (T + B) / 2 - t - ((box.t + box.b) / 2) * size;
          // Grow the outline about its widest part until every edge of the view is inside it.
          const mid = p.shape === "carafe" ? 0.2 : 0; let big = size;
          const edge: Pt[] = Array.from({ length: 24 }, (_, k) => { const q = k / 6, f = q % 1; return q < 1 ? [f, 0] : q < 2 ? [1, f] : q < 3 ? [1 - f, 1] : [0, 1 - f]; });
          while (big < size * 60 && !edge.every(([a, b]) => inside(out, ((a - 0.5) * w) / big, ((b - 0.5) * h) / big + mid))) big *= 1.04;
          const [ax, ay, zoom] = aims[i][+phone], deep = tall[i].offsetHeight * zoom, keep = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
          const tx = keep(x - ax * w * zoom, x + box.r * size - w * zoom, x + box.l * size), ty = keep(y - ay * h * zoom, y + box.b * size - deep, y + box.t * size);
          if (p.shape === "sheet") {
            // The staircase poster stands at 565, 289 on a wall 900 by 472, and is 342 tall.
            const k = phone ? h / 472 : Math.max((1.5 * w) / 900, (1.5 * h) / 472), z = size / (342 * k);
            return { zoom: z, tx: x - 565 * k * z, ty: y - 289 * k * z, w, h, size, big, x, y, X: w / 2, Y: h / 2, run: 0 };
          }
          return { zoom, tx, ty, w, h, size, big, x, y, X: w / 2, Y: h / 2 - mid * big, run: Math.max(0, tall[i].offsetHeight - h) };
        });
        table?.reset();
      };
      const ease = gsap.parseEase("sine.inOut");
      const draw = () => {
        const f = Math.min(at * n, n - 0.0001), i = Math.floor(f), t = f - i, next = Math.min(i + 1, n - 1);
        const open = ease(clamp((t - 0.12) / 0.26)), look = clamp((t - 0.34) / 0.38), slide = i < n - 1 ? ease(clamp((t - 0.72) / 0.28)) : 0;
        arts.forEach((a, k) => {
          const here = k === i, coming = k === next && next !== i;
          a.style.visibility = here || (coming && slide > 0) ? "visible" : "hidden";
          if (!here && !coming) return;
          const s = scenes[k], o = here ? open : 0, size = s.size * Math.exp(Math.log(s.big / s.size) * o), m = clamp(o * 1.5), drift = 1 - m;
          const x = s.x + (s.X - s.x) * m + px * 12 * drift, y = s.y + (s.Y - s.y) * m + py * 9 * drift;
          views[k].style.clipPath = o > 0.999 ? "none" : `polygon(${shapes[projects[k].shape].map(([a, b]) => `${(x + a * size).toFixed(1)}px ${(y + b * size).toFixed(1)}px`).join(",")})`;
          if (k !== 3 || upright) names[k].style.opacity = String(1 - clamp(o * 5));
          if (k === 0) pile.style.opacity = String(1 - clamp((o - 0.35) / 0.45));
          a.style.transform = coming ? `translate3d(${(from[k][0] * (1 - slide) * W).toFixed(1)}px,${(from[k][1] * (1 - slide) * H).toFixed(1)}px,0)` : "none";
          // The glass keeps the page still for a whole day of sun before it moves on, and the posters never scroll: they slide.
          const d = !here || k === 2 ? 0 : k === 1 ? Math.max(0, (look - 0.55) / 0.45) * 0.5 : look;
          tall[k].style.transform = `translate3d(${(s.tx * drift).toFixed(1)}px,${(s.ty * drift - s.run * d).toFixed(1)}px,0) scale(${(1 + (s.zoom - 1) * drift).toFixed(4)})`;
          if (k === 1) table?.draw(here ? Math.min(1, look / 0.6) : 0);
          if (k === 2) sheets(here ? look : 0, px, py);
        });
        if (i === 0 && open > 0.3 && !wet) { wet = true; setRain(true); }
      };
      measure(); draw();
      const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); table?.load(); } }, { rootMargin: "100% 0px" }); near.observe(el);
      const st = ScrollTrigger.create({ trigger: ".win-track", start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => { at = s.progress; draw(); }, onRefresh: (s) => { measure(); at = s.progress; draw(); } });
      const ro = new ResizeObserver(() => { measure(); draw(); }); ro.observe(stage); names.forEach((x) => ro.observe(x));
      const aim = { x: 0, y: 0 }; const qx = gsap.quickTo(aim, "x", { duration: 0.9, ease: "power3.out", onUpdate: () => { px = aim.x; py = aim.y; draw(); } }), qy = gsap.quickTo(aim, "y", { duration: 0.9, ease: "power3.out" });
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { qx((e.clientX / innerWidth - 0.5) * 2); qy((e.clientY / innerHeight - 0.5) * 2); } };
      stage.addEventListener("pointermove", move, { passive: true });
      // Links on walls that are still out of sight stay reachable: tabbing onto the section steps through the walls.
      const key = (e: KeyboardEvent) => {
        if (e.key !== "Tab") return;
        const k = arts.indexOf((document.activeElement as HTMLElement)?.closest<HTMLElement>(".win-art") as HTMLElement); if (k < 0) return;
        const to = k + (e.shiftKey ? -1 : 1); if (to < 0 || to >= n) return;
        e.preventDefault(); window.scrollTo({ top: st.start + ((to + 0.45) / n) * (st.end - st.start), behavior: "instant" }); ScrollTrigger.update();
        at = (to + 0.45) / n; draw(); caps[to].querySelector("a")!.focus({ preventScroll: true });
      };
      el.addEventListener("keydown", key);
      return () => { delete el.dataset.live; ro.disconnect(); near.disconnect(); stage.removeEventListener("pointermove", move); el.removeEventListener("keydown", key); [...arts, ...views, ...tall, ...names, pile].forEach((x) => { for (const q of ["visibility", "opacity", "transform", "clip-path", "left", "top", "width", "height"]) x.style.removeProperty(q); }); };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} id="work" className="win" aria-labelledby="work-title" data-tone="dark-on-light">
      <div className="win-head">
        <h2 id="work-title">Four invented groups. Four working websites.</h2>
        <p>These are concept projects, not clients. We made them to show how different a site can look when it’s drawn for one group. Open any of them and use it.</p>
      </div>
      <div className="win-track" style={{ "--n": n } as React.CSSProperties}>
        <div className="win-stage">
          {projects.map((p, i) => (
            <article key={p.slug} className={`win-art at-${p.shape}`} style={{ "--wall": p.wall, "--ink": p.ink, zIndex: i } as React.CSSProperties} aria-labelledby={`w-${p.slug}`}>
              <h3 id={`w-${p.slug}`} className="win-name">{p.name}</h3>
              <a className="win-still" href={p.href} tabIndex={-1} aria-hidden><Image src={`/work/${p.slug}.webp`} alt="" width={1440} height={756} sizes="92vw" /></a>
              <a className="win-view" href={p.href} tabIndex={-1} aria-hidden>
                <div className="win-tall">
                  {p.shape !== "sheet" && (
                    <picture>
                      <source media="(max-aspect-ratio: 85/100)" srcSet={`/work/${p.slug}-phone.webp`} width={780} height={5120} />
                      <img src={`/work/${p.slug}-tall.webp`} alt="" width={1440} height={3024} loading="lazy" decoding="async" />
                    </picture>
                  )}
                  {p.shape === "bean" && <div className="live">{rain && <Tumble count={34} />}</div>}
                  {p.shape === "carafe" && <div className="live live-glass"><canvas /><picture><source media="(max-aspect-ratio: 85/100)" srcSet="/work/morrow-fen-words-phone.webp" /><img src="/work/morrow-fen-words.webp" alt="" width={1440} height={756} loading="lazy" /></picture></div>}
                  {p.shape === "sheet" && <div className="live live-posters"><i /><i /></div>}
                </div>
                {p.shape === "bean" && <div className="win-pile" />}
              </a>
              <div className="win-cap">
                <p><strong>{p.kind}, concept project.</strong> {p.line} <span className="win-shows">{p.shows}</span></p>
                <a href={p.href} className="btn">Open {p.name}</a>
              </div>
            </article>
          ))}
        </div>
      </div>
      <p className="win-more">An earlier concept, <a href="/afterlight">Afterlight</a>, a museum that only opens at night, is still open too.</p>
    </section>
  );
}
