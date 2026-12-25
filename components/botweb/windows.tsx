"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import { projects } from "@/lib/projects";
import { frame, shapes, type Pt } from "./shapes";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const n = projects.length;
const mix = (a: Pt[], b: Pt[], t: number): Pt[] => a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

/**
 * One opening in the wall. It starts as the shape of a bean, opens onto the site behind it, then closes into the shape of
 * the next. Scroll sets the pace. Without motion, the same four articles sit one under another.
 */
export function Windows() {
  const root = useRef<HTMLElement>(null);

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
      let W = 0, H = 0, full: Pt[] = [], small: Pt[][] = [], cx = 0, cy = 0, fx = 0, fy = 0, run: number[] = [], shown = -1, px = 0, py = 0;
      const measure = () => {
        W = stage.clientWidth; H = stage.clientHeight; const phone = W < 800;
        const w = phone ? W - 24 : W - Math.max(48, W * 0.06), h = phone ? H * 0.62 : H - 190;
        full = frame(w, h); fx = W / 2; fy = (phone ? H * 0.075 + 24 : 72) + h / 2;
        const size = phone ? Math.min(H * 0.44, W * 0.92) : Math.min(H * 0.7, W * 0.46);
        small = projects.map((p) => shapes[p.shape].map(([x, y]): Pt => [x * size, y * size]));
        cx = phone ? W * 0.54 : W * 0.7; cy = phone ? H * 0.42 : H * 0.47;
        views.forEach((v) => { v.style.width = `${w}px`; v.style.left = `${fx - w / 2}px`; v.style.top = `${fy - h / 2}px`; v.style.height = `${h}px`; });
        run = tall.map((t) => Math.max(0, t.offsetHeight - h));
      };
      const ease = gsap.parseEase("power2.inOut"), out = gsap.parseEase("power3.out");
      let at = 0;
      const draw = () => {
        const f = Math.min(at * n, n - 0.0001), i = Math.floor(f), t = f - i;
        // Each site: open, look down the page, close into the next one's outline.
        const open = ease(gsap.utils.clamp(0, 1, (t - 0.1) / 0.24)), shut = i < n - 1 ? ease(gsap.utils.clamp(0, 1, (t - 0.8) / 0.2)) : 0;
        const next = Math.min(i + 1, n - 1), a = open * (1 - shut);
        const pts = shut > 0 ? mix(full, small[next], shut) : mix(small[i], full, open);
        const drift = 1 - a, X = cx + (fx - cx) * a + px * 14 * drift, Y = cy + (fy - cy) * a + py * 10 * drift;
        cut.style.clipPath = `polygon(${pts.map(([x, y]) => `${(X + x).toFixed(1)}px ${(Y + y).toFixed(1)}px`).join(",")})`;
        const swap = shut > 0.55 ? next : i;
        const look = gsap.utils.clamp(0, 1, (t - 0.3) / 0.5);
        tall[i].style.transform = `translate3d(0,${(-run[i] * look).toFixed(1)}px,0)`;
        if (next !== i) { tall[next].style.transform = "translate3d(0,0,0)"; views[next].style.opacity = String(gsap.utils.clamp(0, 1, (shut - 0.35) / 0.4)); }
        stage.style.setProperty("--wall", wall(gsap.utils.clamp(0, 1, (i + (i < n - 1 ? ease(gsap.utils.clamp(0, 1, (t - 0.72) / 0.28)) : 0)) / (n - 1))));
        arts.forEach((_, k) => {
          const now = k === i ? 1 : 0;
          const arrive = k === next && next !== i ? out(gsap.utils.clamp(0, 1, (shut - 0.5) / 0.5)) : now;
          const leave = k === i ? gsap.utils.clamp(0, 1, shut / 0.5) : 0;
          names[k].style.opacity = String(k === i ? 1 - leave : arrive);
          names[k].style.transform = `translate3d(0,${((1 - arrive) * 34 - leave * 26).toFixed(1)}%,0)`;
          ghosts[k].style.transform = names[k].style.transform; ghosts[k].style.opacity = String(+names[k].style.opacity * (k === i ? Math.max(0, 1 - open * 2.4) : 1));
          caps[k].style.opacity = String(k === i ? 1 - leave : arrive); caps[k].style.visibility = arrive > 0.02 && leave < 0.98 ? "visible" : "hidden";
        });
        if (swap !== shown) { shown = swap; stage.style.setProperty("--ink", projects[swap].ink); views.forEach((v, k) => { if (k !== next) v.style.opacity = k === i ? "1" : "0"; v.style.zIndex = String(k === next ? 2 : k === i ? 1 : 0); }); arts.forEach((a2, k) => { a2.dataset.on = String(k === swap); }); }
        views.forEach((v, k) => { if (k !== i && k !== next) v.style.opacity = "0"; else if (k === i) v.style.opacity = "1"; v.style.zIndex = String(k === next && next !== i ? 2 : 1); });
      };
      measure(); draw();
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
      return () => { delete el.dataset.live; ro.disconnect(); stage.removeEventListener("pointermove", move); el.removeEventListener("focusin", focus); cut.style.clipPath = ""; [...views, ...tall, ...names, ...ghosts, ...caps].forEach((x) => x.removeAttribute("style")); };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} id="work" className="win" aria-labelledby="work-title" data-tone="dark-on-light">
      <div className="win-head">
        <h2 id="work-title">Four windows, four worlds.</h2>
        <p>We invented these organizations so we could show you our range. They are concept projects, not clients, and every one is a real website you can open and use.</p>
      </div>
      <div className="win-track" style={{ "--n": n } as React.CSSProperties}>
        <div className="win-stage" style={{ "--wall": projects[0].wall, "--ink": projects[0].ink } as React.CSSProperties}>
          <div className="win-names">
          {projects.map((p, i) => (
            <article key={p.slug} className="win-art" style={{ "--wall": p.wall, "--ink": p.ink } as React.CSSProperties} data-on={i === 0} aria-labelledby={`w-${p.slug}`}>
              <h3 id={`w-${p.slug}`} className="win-name">{p.name}</h3>
              <a className="win-still" href={p.href} tabIndex={-1} aria-hidden><Image src={`/work/${p.slug}.webp`} alt="" width={1440} height={900} sizes="92vw" /></a>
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
                <picture>
                  <source media="(max-width: 799px)" srcSet={`/work/${p.slug}-phone.webp`} />
                  { }
                  <img src={`/work/${p.slug}-tall.webp`} alt="" width={1440} height={3600} loading="lazy" decoding="async" />
                </picture>
              </a>
            ))}
            {projects.map((p) => <span key={p.slug} className="win-name win-ghost" style={{ color: p.wall }}>{p.name}</span>)}
          </div>
        </div>
      </div>
      <p className="win-more">An earlier concept, <a href="/afterlight">Afterlight</a>, a museum that only opens at night, is still open too.</p>
    </section>
  );
}
