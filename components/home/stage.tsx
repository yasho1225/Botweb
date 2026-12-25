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
const wide = [[0.565, 0.7], [0.64, 0.665], [0.715, 0.705], [0.795, 0.668], [0.885, 0.7]], tall = [[0.405, 0.635], [0.462, 0.615], [0.52, 0.64], [0.575, 0.618], [0.632, 0.638]];

// The height, down each tall screenshot, that a phone's shorter frame is centered on.
const focus = [0.85, 0.282, 0.706, 0.652, 0.42];
// No two windows in a town are the same size.
const size0 = [1.25, 0.95, 1.4, 0.85, 1.15];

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
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  // What the frame loop reads: p is how far the row has formed, a which site leads it, out how far one has opened.
  const m = useRef({ p: 0, a: 0, W: 0, H: 0, leaving: -1, out: 0, over: -1 });
  const [row, setRow] = useState(false);
  const [lead, setLead] = useState(0);
  const [live, setLive] = useState(-1);
  const [ready, setReady] = useState(-1);

  const paint = useCallback(() => {
    const q = m.current, { W, H } = q;
    if (!W) return;
    const small = W < 900 || W < H * 0.9, phone = W < 600, side = W < 900 ? 16 : 32, gap = small ? 8 : 12;
    // What a picture is drawn on before it is cut to its frame: a whole window, kept at the shape of the screenshots, except on phones.
    const LH = phone ? (W * 844) / 390 : W / 1.6;
    const iw = Math.max(W, H * RATIO), ih = iw / RATIO, ix = (W - iw) * 0.52, iy = (H - ih) * 0.8;
    const box = small ? { x: side, y: 76, w: W - side * 2, h: phone ? Math.min(H * 0.6, H - 76 - 212) : H * 0.62 } : { x: side, y: Math.max(76, H * 0.11), w: W - side * 2, h: H * 0.62 };
    const long = (small ? box.h : box.w) - gap * (N - 1);
    // The leading site is shown whole where there is room, and the other four share what is left.
    const big = Math.min(small ? (box.w * LH) / W : box.h * 1.6, long - (N - 1) * (small ? 34 : 64), phone ? W * 0.68 : Infinity), thin = (long - big) / (N - 1);
    let along = 0;
    for (let i = 0; i < N; i++) {
      const el = layers.current[i];
      if (!el) continue;
      const lit = Math.max(0, 1 - Math.abs(q.a - i)), len = thin + (big - thin) * lit;
      const slot: Rect = small ? { x: box.x, y: box.y + along, w: box.w, h: len } : { x: box.x + along, y: box.y, w: len, h: box.h };
      along += len + gap;
      const [px, py] = (iw > W * 1.6 ? tall : wide)[i], w = Math.max(small ? 17 : 20, W * 0.0165) * size0[i], h = w * 0.74;
      const cxw = ix + iw * px, cyw = iy + ih * py;
      const home: Rect = { x: cxw - w / 2, y: cyw - h / 2, w, h };
      // They leave one after the other, and rise before they spread.
      const e = smooth((q.p - i * 0.045) / 0.82);
      let r = mixRect(home, slot, e);
      if (q.leaving === i) r = mixRect(r, { x: 0, y: 0, w: W, h: H }, q.out);
      const k = Math.max(r.w / W, r.h / LH), cx = (W - r.w / k) / 2, spare = LH - r.h / k, cy = phone ? Math.min(spare, Math.max(0, LH * focus[i] - r.h / k / 2)) : spare / 2;
      el.style.height = `${LH}px`;
      el.style.transform = `translate3d(${r.x - cx * k}px,${r.y - cy * k}px,0) scale(${k})`;
      el.style.clipPath = `inset(${cy}px ${cx}px ${spare - cy}px)`;
      el.style.setProperty("--warm", String(Math.max(0, 1 - e * 7)));
      el.style.setProperty("--dim", String((1 - lit) * smooth(e * 1.6 - 0.6)));
      el.style.visibility = "visible";
      const t = tags.current[i]!;
      t.style.transform = small ? `translate3d(${r.x + 14}px,${r.y + r.h / 2}px,0) translateY(-50%)` : `translate3d(${r.x + r.w / 2}px,${r.y + r.h - 20}px,0) translate(-50%,-100%)`;
      t.style.opacity = String(Math.max(0, 1 - lit * 3) * smooth(e * 5 - 4)); t.dataset.up = small ? "" : "yes";
      if (e < 0.02 && q.over === i) { t.style.transform = `translate3d(${cxw}px,${cyw - h / 2 - 12}px,0) translate(-50%,-100%)`; t.style.opacity = "1"; t.dataset.up = ""; }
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

  const held = useRef<HTMLStyleElement | null>(null);
  const reach = (i: number) => window.scrollTo({ top: wrap.current!.offsetTop + m.current.H * (1.2 + STEP * i + (i ? 0.05 : 0)), behavior: reduced ? "auto" : "smooth" });
  const open = (e: React.MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || reduced) return;
    e.preventDefault();
    const q = m.current;
    if (q.leaving >= 0) return;
    q.leaving = i;
    pin.current?.setAttribute("data-leaving", "");
    gsap.to(q, { out: 1, duration: 0.85, ease: CustomEase.create("open", "0.76,0,0.18,1"), onUpdate: paint, onComplete: () => { window.location.href = sites[i].href; } });
    // Where the browser can, the open picture stays up while the real site wakes behind it. See shared/arrive.css.
    held.current ??= document.head.appendChild(Object.assign(document.createElement("style"), { textContent: "@view-transition { navigation: auto; }" }));
  };
  // Coming back with the browser's Back button must not find a site still filling the window.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (!e.persisted) return; held.current?.remove(); held.current = null; m.current.leaving = -1; m.current.out = 0; pin.current?.removeAttribute("data-leaving"); paint(); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, [paint]);

  return (
    <section ref={wrap} className={s.wrap} aria-label="Opening" data-tone="light" data-bare>
      <div ref={pin} className={s.pin}>
        <div className={s.town}><Night name={typed.trim() || "Be easy to find"} live reduced={reduced} /></div>
        {sites.map((site, i) => (
          <i key={site.slug} ref={(el) => { glows.current[i] = el; }} className={s.glow} />
        ))}
        {sites.map((site, i) => (
          <div key={site.slug} ref={(el) => { layers.current[i] = el; }} className={s.layer} onPointerEnter={() => { m.current.over = i; paint(); }} onPointerLeave={() => { m.current.over = -1; paint(); }} onClick={(e) => { if (m.current.p < 0.9 || lead !== i) reach(i); else open(e, i); }}>
            <picture>
              <source media="(max-width: 599px)" srcSet={`/sites/${site.slug}-tall.webp`} />
              <img src={`/sites/${site.slug}-1000.webp`} srcSet={`/sites/${site.slug}-1000.webp 1000w, /sites/${site.slug}-2000.webp 2000w`} sizes="(max-width: 899px) 100vw, 62vw" alt={row ? site.alt : ""} />
            </picture>
            {live === i && <iframe src={site.href} title={`${site.name}, running`} tabIndex={-1} aria-hidden data-on={ready === i || undefined} onLoad={() => setTimeout(() => setReady(i), 1400)} />}
          </div>
        ))}

        {sites.map((site, i) => <span key={site.slug} ref={(el) => { tags.current[i] = el; }} className={s.tag} aria-hidden>{site.name}</span>)}

        <h1 className="sr">Be easy to find</h1>
        <div className={s.hello} inert={row}>
          <p>We’re student volunteers. We build websites for nonprofits, school clubs and neighborhood groups, so the people looking for you can find you. We don’t charge.</p>
          <label className={s.field}>
            <span>Your group’s name, in the sky</span>
            <input type="text" value={typed} maxLength={60} autoComplete="organization" placeholder="Type it here" onChange={(e) => setGroup(e.target.value)} />
          </label>
          <div className={s.acts}>
            <a className="solid" href="#start">Start a site</a>
            <a href="#work" onClick={(e) => { e.preventDefault(); reach(0); }}>Five sites we made</a>
          </div>
        </div>

        <div className={s.notes} data-on={row || undefined}>
          {sites.map((site, i) => (
            <article key={site.slug} data-on={lead === i || undefined} onFocus={() => { if (!row || lead !== i) reach(i); }}>
              <h2>{site.name}</h2>
              <p>{site.kind}. {site.line}</p>
              <div>
                <a href={site.href} onClick={(e) => open(e, i)}>Open the site<span className="sr">, {site.name}</span></a>
                {site.how && <a href={`/work/${site.slug}`}>How we designed it<span className="sr">, {site.name}</span></a>}
              </div>
            </article>
          ))}
          <p className={s.made}>We made all five groups up, to show what we can do.</p>
        </div>
      </div>
      <span id="work" className={s.mark} />
      {sites.map((site, i) => <span key={site.slug} id={`work-${site.slug}`} className={s.mark} style={{ top: `${(1.2 + STEP * i + (i ? 0.05 : 0.02)) * 100}svh` }} />)}
      <noscript>
        <style>{"h1.sr{width:100%;height:auto;top:24svh;clip-path:none;text-align:center;color:#e6ecff;font:200 16vw/.9 var(--f-tall)}"}</style>
        <ul className={s.plain}>{sites.map((site) => <li key={site.slug}><a href={site.href}>{site.name}</a> {site.kind}, made up by us. {site.line}</li>)}</ul>
      </noscript>
    </section>
  );
}
