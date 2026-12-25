"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { Night, RATIO } from "@/components/worlds/night";
import { sites } from "@/lib/sites";
import { setGroup, useGroup } from "./group";
import s from "./stage.module.css";

gsap.registerPlugin(CustomEase);
const N = sites.length;
const STEP = 0.62; // of a window's height, for each site to have its turn
type Rect = { x: number; y: number; w: number; h: number };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixRect = (a: Rect, b: Rect, t: number): Rect => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
const smooth = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
// Where in the photograph of the town the five lit windows are.
const wide = [[0.565, 0.7], [0.64, 0.665], [0.715, 0.705], [0.795, 0.668], [0.885, 0.7]], tall = [[0.405, 0.655], [0.462, 0.635], [0.52, 0.66], [0.575, 0.638], [0.632, 0.66]];

// Which part of each tall screenshot a phone shows while it is cropped, 0 is the top.
const focus = [0.96, 0.16, 0.72, 0.86, 0.6];

/**
 * A town whose lights go out until the stars show, except for five windows. Those are our example sites:
 * scrolling brings them up out of the valley into a row, and opening one lets it fill the window and become that site.
 */
export function Stage() {
  const reduced = useReduced();
  const typed = useGroup();
  const wrap = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const glows = useRef<(HTMLElement | null)[]>([]);
  // What the frame loop reads: p is how far the row has formed, a which site leads it, out how far one has opened.
  const m = useRef({ p: 0, a: 0, W: 0, H: 0, leaving: -1, out: 0 });
  const [row, setRow] = useState(false);
  const [lead, setLead] = useState(0);
  const [live, setLive] = useState(-1);
  const [ready, setReady] = useState(-1);

  const paint = useCallback(() => {
    const q = m.current, { W, H } = q;
    if (!W) return;
    const small = W < 900, side = small ? 16 : 32, gap = small ? 8 : 12;
    const iw = Math.max(W, H * RATIO), ih = iw / RATIO, ix = (W - iw) * 0.52, iy = (H - ih) * 0.8;
    const thin = small ? 0.13 : 0.15, share = Array.from({ length: N }, (_, k) => thin + (1 - thin) * Math.max(0, 1 - Math.abs(q.a - k)));
    const sum = share.reduce((a, b) => a + b, 0);
    const box = small ? { x: side, y: 72, w: W - side * 2, h: H * 0.6 } : { x: side, y: H * 0.11, w: W - side * 2, h: H * 0.62 };
    const long = (small ? box.h : box.w) - gap * (N - 1);
    let along = 0;
    for (let i = 0; i < N; i++) {
      const el = layers.current[i];
      if (!el) continue;
      const len = (share[i] / sum) * long;
      const slot: Rect = small ? { x: box.x, y: box.y + along, w: box.w, h: len } : { x: box.x + along, y: box.y, w: len, h: box.h };
      along += len + gap;
      const [px, py] = (iw > W * 1.6 ? tall : wide)[i], w = Math.max(small ? 13 : 18, W * 0.014), h = w * 0.72;
      const cxw = ix + iw * px, cyw = iy + ih * py;
      const home: Rect = { x: cxw - w / 2, y: cyw - h / 2, w, h };
      // They leave one after the other, and rise before they spread.
      const e = smooth((q.p - i * 0.045) / 0.82);
      let r = mixRect(home, slot, e);
      if (q.leaving === i) r = mixRect(r, { x: 0, y: 0, w: W, h: H }, q.out);
      const k = Math.max(r.w / W, r.h / H), cx = (W - r.w / k) / 2, spare = H - r.h / k, cy = spare * (small ? focus[i] : 0.5);
      el.style.transform = `translate3d(${r.x - cx * k}px,${r.y - cy * k}px,0) scale(${k})`;
      el.style.clipPath = `inset(${cy}px ${cx}px ${spare - cy}px)`;
      el.style.setProperty("--warm", String(Math.max(0, 1 - e * 7)));
      el.style.visibility = "visible";
      el.style.zIndex = q.leaving === i ? "9" : "2";
      const g = glows.current[i]!;
      g.style.transform = `translate3d(${cxw}px,${cyw}px,0)`; g.style.opacity = String(Math.max(0, 1 - e * 9));
    }
    pin.current?.style.setProperty("--p", smooth(q.p).toFixed(4));
  }, []);

  useEffect(() => {
    const el = pin.current!, q = m.current;
    const size = () => { q.W = el.clientWidth; q.H = el.clientHeight; scroll(); };
    const scroll = () => {
      const d = -wrap.current!.getBoundingClientRect().top / q.H;
      q.p = Math.min(1, Math.max(0, d / 1.05));
      const f = Math.min(N - 1, Math.max(0, (d - 1.2) / STEP)), k = Math.floor(f);
      q.a = k + smooth((f - k - 0.2) / 0.6);
      setRow(q.p > 0.7); setLead(Math.round(q.a));
      paint();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener("scroll", scroll); };
  }, [paint]);

  // Resting on one starts the real site inside its frame, on machines that can carry it.
  useEffect(() => {
    if (!row || reduced) return;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (c?.saveData || !window.matchMedia("(hover: hover) and (min-width: 1000px)").matches || navigator.hardwareConcurrency < 6) return;
    const id = setTimeout(() => { setReady(-1); setLive(lead); }, 900);
    return () => clearTimeout(id);
  }, [row, lead, reduced]);

  const reach = (i: number) => window.scrollTo({ top: wrap.current!.offsetTop + m.current.H * (1.2 + STEP * i + (i ? 0.05 : 0)), behavior: reduced ? "auto" : "smooth" });
  const open = (e: React.MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || reduced) return;
    e.preventDefault();
    const q = m.current;
    if (q.leaving >= 0) return;
    q.leaving = i;
    pin.current?.setAttribute("data-leaving", "");
    gsap.to(q, { out: 1, duration: 0.85, ease: CustomEase.create("open", "0.76,0,0.18,1"), onUpdate: paint, onComplete: () => { window.location.href = sites[i].href; } });
  };
  // Coming back with the browser's Back button must not find a site still filling the window.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (!e.persisted) return; m.current.leaving = -1; m.current.out = 0; pin.current?.removeAttribute("data-leaving"); paint(); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, [paint]);

  return (
    <section ref={wrap} className={s.wrap} aria-label="Opening" data-tone="light">
      <div ref={pin} className={s.pin}>
        <div className={s.town}><Night name={typed.trim() || "Be easy to find"} live reduced={reduced} /></div>
        {sites.map((site, i) => (
          <i key={site.slug} ref={(el) => { glows.current[i] = el; }} className={s.glow} />
        ))}
        {sites.map((site, i) => (
          <div key={site.slug} ref={(el) => { layers.current[i] = el; }} className={s.layer} onClick={(e) => { if (m.current.p < 0.9 || lead !== i) reach(i); else open(e, i); }}>
            <picture>
              <source media="(max-aspect-ratio: 4/5)" srcSet={`/sites/${site.slug}-tall.webp`} />
              { }
              <img src={`/sites/${site.slug}-1000.webp`} srcSet={`/sites/${site.slug}-1000.webp 1000w, /sites/${site.slug}-2000.webp 2000w`} sizes="60vw" alt={row ? site.alt : ""} />
            </picture>
            {live === i && <iframe src={site.href} title={`${site.name}, running`} tabIndex={-1} aria-hidden data-on={ready === i || undefined} onLoad={() => setTimeout(() => setReady(i), 1400)} />}
          </div>
        ))}

        <h1 className="sr">Be easy to find</h1>
        <div className={s.hello} inert={row}>
          <div>
            <p>We’re student volunteers. We build websites for nonprofits, school clubs and neighborhood groups, so the people looking for you can find you. We don’t charge.</p>
          </div>
          <label className={s.field}>
            <span>See your group’s name in the sky</span>
            <input type="text" value={typed} maxLength={28} autoComplete="organization" placeholder="Type it here" onChange={(e) => setGroup(e.target.value)} />
          </label>
          <a className={s.down} href="#work" onClick={(e) => { e.preventDefault(); reach(0); }}>Five sites we made</a>
        </div>

        <div className={s.notes} data-on={row || undefined}>
          {sites.map((site, i) => (
            <article key={site.slug} data-on={lead === i || undefined} onFocus={() => { if (!row || lead !== i) reach(i); }}>
              <h2>{site.name}</h2>
              <p>{site.kind}. {site.line} <span>We made this group up to show what we can do.</span></p>
              <div>
                <a href={site.href} onClick={(e) => open(e, i)}>Open the site<span className="sr">, {site.name}</span></a>
                {site.how && <a href={`/work/${site.slug}`}>How we designed it<span className="sr">, {site.name}</span></a>}
              </div>
            </article>
          ))}
        </div>
      </div>
      <span id="work" className={s.mark} />
      <noscript>
        <style>{"h1.sr{width:100%;height:auto;top:24svh;clip-path:none;text-align:center;color:#e6ecff;font:200 16vw/.9 var(--f-tall)}"}</style>
        <ul className={s.plain}>{sites.map((site) => <li key={site.slug}><a href={site.href}>{site.name}</a> {site.kind}, made up by us. {site.line}</li>)}</ul>
      </noscript>
    </section>
  );
}
