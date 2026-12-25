"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, useState } from "react";
import { Tumble } from "@/components/pocketful/tumble";
import { projects } from "@/lib/projects";
import { glass, posters } from "./live";
import { frame, shapes, type Pt } from "./shapes";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const n = projects.length;
/** Where each opening sits on the wall, as shares of its width and height. The names stand wherever it leaves room. */
const spots = [[0.7, 0.47, 1], [0.27, 0.47, 1], [0.5, 0.47, 1.04], [0.4, 0.47, 1.12]];
const mix = (a: Pt[], b: Pt[], t: number): Pt[] => a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

/**
 * One opening in the wall. It starts as the shape of a bean, opens onto the site behind it, then closes into the shape of
 * the next. Scroll sets the pace. Without motion, the same four articles sit one under another.
 */
export function Windows() {
  const root = useRef<HTMLElement>(null);
  const [rain, setRain] = useState(false);

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (min-height: 480px)", () => {
      el.dataset.live = "";
      const stage = el.querySelector<HTMLElement>(".win-stage")!, cut = el.querySelector<HTMLElement>(".win-cut")!;
      const views = [...el.querySelectorAll<HTMLElement>(".win-view")], arts = [...el.querySelectorAll<HTMLElement>(".win-art")];
      const names = arts.map((a) => a.querySelector<HTMLElement>(".win-name")!), ghosts = [...el.querySelectorAll<HTMLElement>(".win-ghost")], caps = arts.map((a) => a.querySelector<HTMLElement>(".win-cap")!);
      const tall = views.map((v) => v.firstElementChild as HTMLElement);
      const wall = gsap.utils.interpolate(projects.map((p) => p.wall));
      let W = 0, H = 0, full: Pt[] = [], small: Pt[][] = [], homes: Pt[] = [], fx = 0, fy = 0, run: number[] = [], shown = -1, px = 0, py = 0;
      const sheets = posters(el.querySelector<HTMLElement>(".live-posters")!); let table: ReturnType<typeof glass> | null = null, upright: boolean | null = null, wet = false;
      const measure = () => {
        W = stage.clientWidth; H = stage.clientHeight; const tallScreen = W / H < 0.85;
        // The frame keeps the shape of what it shows, and always leaves the caption its own space.
        const h = tallScreen ? Math.min(H - 64 - 196, (W - 24) * 1.64) : Math.min(H - 190, (W - Math.max(48, W * 0.06)) * 0.525), w = tallScreen ? Math.min(W - 24, h / 1.6) : W < 1000 ? W - 48 : Math.min(W - Math.max(48, W * 0.06), h / 0.5);
        full = frame(w, h); fx = W / 2; fy = tallScreen ? 64 + h / 2 : 72 + (H - 190 - h) / 2 + h / 2;
        const size = tallScreen ? Math.min(H * 0.44, W * 0.92) : Math.min(H * 0.7, W * 0.46);
        small = projects.map((p, i) => shapes[p.shape].map(([x, y]): Pt => [x * size * (tallScreen ? 1 : spots[i][2]), y * size * (tallScreen ? 1 : spots[i][2])]));
        homes = spots.map(([x, y], i) => tallScreen ? [W * [0.54, 0.46, 0.5, 0.2][i], H * 0.4] : [W * x, H * y]);
        views.forEach((v) => { v.style.width = `${w}px`; v.style.left = `${fx - w / 2}px`; v.style.top = `${fy - h / 2}px`; v.style.height = `${h}px`; });
        run = tall.map((t) => Math.max(0, t.offsetHeight - h));
        if (upright !== tallScreen) { upright = tallScreen; table = glass(el.querySelector<HTMLElement>(".live-glass")!, tallScreen); if (el.getBoundingClientRect().top < H * 2) table.load(); }
        table?.reset();
      };
      const ease = gsap.parseEase("power2.inOut"), out = gsap.parseEase("power3.out");
      let at = 0;
      const draw = () => {
        const f = Math.min(at * n, n - 0.0001), i = Math.floor(f), t = f - i;
        // Each site: open, look down the page, close into the next one's outline.
        const open = ease(gsap.utils.clamp(0, 1, (t - 0.1) / 0.24)), shut = i < n - 1 ? ease(gsap.utils.clamp(0, 1, (t - 0.8) / 0.2)) : 0;
        const next = Math.min(i + 1, n - 1), a = open * (1 - shut);
        const pts = shut > 0 ? mix(full, small[next], shut) : mix(small[i], full, open);
        const drift = 1 - a, [ax, ay] = homes[i], [bx, by] = homes[next], cx = shut > 0 ? bx : ax, cy = shut > 0 ? by : ay, X = cx + (fx - cx) * a + px * 14 * drift, Y = cy + (fy - cy) * a + py * 10 * drift;
        cut.style.clipPath = `polygon(${pts.map(([x, y]) => `${(X + x).toFixed(1)}px ${(Y + y).toFixed(1)}px`).join(",")})`;
        const swap = shut > 0.55 ? next : i;
        const look = gsap.utils.clamp(0, 1, (t - 0.3) / 0.5);
        // The glass keeps the page still for a whole day of sun before it moves on, and the posters never scroll: they slide.
        const down = projects[i].shape === "carafe" ? Math.max(0, (look - 0.55) / 0.45) * 0.5 : projects[i].shape === "sheet" ? 0 : look;
        tall[i].style.transform = `translate3d(0,${(-run[i] * down).toFixed(1)}px,0)`;
        if (i === 1 || next === 1) table?.draw(i === 1 ? Math.min(1, look / 0.6) : 0);
        if (i === 2 || next === 2) sheets(i === 2 ? look : 0, px, py);
        if (i === 0 && open > 0.3 && !wet) { wet = true; setRain(true); }
        if (next !== i) { tall[next].style.transform = "translate3d(0,0,0)"; views[next].style.opacity = String(gsap.utils.clamp(0, 1, (shut - 0.35) / 0.4)); }
        stage.style.setProperty("--wall", wall(gsap.utils.clamp(0, 1, (i + (i < n - 1 ? ease(gsap.utils.clamp(0, 1, (t - 0.72) / 0.28)) : 0)) / (n - 1))));
        arts.forEach((_, k) => {
          const now = k === i ? 1 : 0;
          const arrive = k === next && next !== i ? out(gsap.utils.clamp(0, 1, (shut - 0.5) / 0.5)) : now;
          const leave = k === i ? gsap.utils.clamp(0, 1, shut / 0.5) : 0;
          names[k].style.opacity = String(k === i ? Math.max(0, 1 - open * 1.7) : arrive);
          names[k].style.transform = `translate3d(0,${((1 - arrive) * 34 - leave * 26).toFixed(1)}%,0)`;
          ghosts[k].style.transform = names[k].style.transform; ghosts[k].style.opacity = String(+names[k].style.opacity * 1);
          caps[k].style.opacity = String(k === i ? 1 - leave : arrive); caps[k].style.pointerEvents = arrive > 0.5 && leave < 0.5 ? "auto" : "none";
        });
        if (swap !== shown) { shown = swap; stage.style.setProperty("--ink", projects[swap].ink); views.forEach((v, k) => { if (k !== next) v.style.opacity = k === i ? "1" : "0"; v.style.zIndex = String(k === next ? 2 : k === i ? 1 : 0); }); arts.forEach((a2, k) => { a2.dataset.on = String(k === swap); }); }
        views.forEach((v, k) => { if (k !== i && k !== next) v.style.opacity = "0"; else if (k === i) v.style.opacity = "1"; v.style.zIndex = String(k === next && next !== i ? 2 : 1); });
      };
      measure(); draw();
      const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); table?.load(); } }, { rootMargin: "100% 0px" }); near.observe(el);
      const st = ScrollTrigger.create({ trigger: ".win-track", start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => { at = s.progress; draw(); }, onRefresh: (s) => { measure(); at = s.progress; draw(); } });
      const ro = new ResizeObserver(() => { measure(); draw(); }); ro.observe(stage);
      const aim = { x: 0, y: 0 }; const qx = gsap.quickTo(aim, "x", { duration: 0.9, ease: "power3.out", onUpdate: () => { px = aim.x; py = aim.y; draw(); } }), qy = gsap.quickTo(aim, "y", { duration: 0.9, ease: "power3.out" });
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { qx((e.clientX / innerWidth - 0.5) * 2); qy((e.clientY / innerHeight - 0.5) * 2); } };
      stage.addEventListener("pointermove", move, { passive: true });
      // Tabbing to a site brings its window open.
      const focus = (e: FocusEvent) => {
        const k = arts.indexOf((e.target as HTMLElement).closest<HTMLElement>(".win-art")!);
        if (k < 0 || !(e.target as HTMLElement).matches(":focus-visible")) return;
        window.scrollTo({ top: st.start + ((k + 0.42) / n) * (st.end - st.start), behavior: "instant" });
      };
      el.addEventListener("focusin", focus);
      return () => { delete el.dataset.live; ro.disconnect(); near.disconnect(); stage.removeEventListener("pointermove", move); el.removeEventListener("focusin", focus); cut.style.clipPath = ""; [...views, ...tall, ...names, ...ghosts, ...caps].forEach((x) => x.removeAttribute("style")); };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} id="work" className="win" aria-labelledby="work-title" data-tone="dark-on-light">
      <div className="win-head">
        <h2 id="work-title">Four sites we made up to show you what we can do.</h2>
        <p>None of these organizations exist. They’re concept projects, not clients, but every one is a working website you can open and use.</p>
      </div>
      <div className="win-track" style={{ "--n": n } as React.CSSProperties}>
        <div className="win-stage" style={{ "--wall": projects[0].wall, "--ink": projects[0].ink } as React.CSSProperties}>
          <div className="win-names">
          {projects.map((p, i) => (
            <article key={p.slug} className={`win-art at-${p.shape}`} style={{ "--wall": p.wall, "--ink": p.ink } as React.CSSProperties} data-on={i === 0} aria-labelledby={`w-${p.slug}`}>
              <h3 id={`w-${p.slug}`} className="win-name">{p.name}</h3>
              <a className="win-still" href={p.href} tabIndex={-1} aria-hidden><Image src={`/work/${p.slug}.webp`} alt="" width={1440} height={756} sizes="92vw" /></a>
              <div className="win-cap">
                <p><strong>{p.kind}, concept project.</strong> {p.line} <span className="win-shows">{p.shows}</span></p>
                <a href={p.href} className="btn">Open {p.name}</a>
              </div>
            </article>
          ))}
          </div>
          <div className="win-cut" aria-hidden>
            {projects.map((p, i) => (
              <a key={p.slug} className="win-view" href={p.href} tabIndex={-1} style={{ opacity: i ? 0 : 1 }}>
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
              </a>
            ))}
            {projects.map((p) => <span key={p.slug} className={`win-name win-ghost at-${p.shape}`} style={{ color: p.wall }}>{p.name}</span>)}
          </div>
        </div>
      </div>
      <p className="win-more">An earlier concept, <a href="/afterlight">Afterlight</a>, a museum that only opens at night, is still open too.</p>
    </section>
  );
}
