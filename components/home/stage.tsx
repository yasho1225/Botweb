"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { Kite } from "@/components/worlds/kite";
import { Night } from "@/components/worlds/night";
import { Voices } from "@/components/worlds/voices";
import { Wall } from "@/components/worlds/wall";
import { sites } from "@/lib/sites";
import { setGroup, useGroup } from "./group";
import s from "./stage.module.css";

gsap.registerPlugin(CustomEase);
const worlds = { dimmer: Night, backlot: Wall, "long-tail": Kite, basement: Voices };
const N = sites.length;
const HOLD = 7; // seconds each world stays before the next one opens
type Rect = { x: number; y: number; w: number; h: number };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixRect = (a: Rect, b: Rect, t: number): Rect => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
const smooth = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

/**
 * The opening and the portfolio are the same four pictures. Each fills the window in turn, with the next one waiting in the corner;
 * scrolling draws them together into a row, and opening one lets it fill the window again and become that site.
 */
export function Stage() {
  const reduced = useReduced();
  const typed = useGroup();
  const wrap = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  // Everything the frame loop reads. g is how far the next world has opened, p how far the row has formed, a which one leads it.
  const m = useRef({ cur: 0, g: 0, p: 0, a: 0, first: 0, W: 0, H: 0, leaving: -1, out: 0 });
  const [cur, setCur] = useState(0);
  const [runs, setRuns] = useState([0, 0, 0, 0]);
  const [row, setRow] = useState(false);
  const [lead, setLead] = useState(0);
  const [typing, setTyping] = useState(false);
  const opening = useRef<gsap.core.Tween | null>(null);

  const paint = useCallback(() => {
    const q = m.current, { W, H } = q;
    if (!W) return;
    const small = W < 700, side = small ? 16 : 32, gap = small ? 8 : 12;
    const full: Rect = { x: 0, y: 0, w: W, h: H };
    const mini: Rect = small ? { x: W - side - 84, y: H - 24 - 112, w: 84, h: 112 } : { x: W - side - Math.round(W * 0.15), y: H - side - Math.round(H * 0.15), w: Math.round(W * 0.15), h: Math.round(H * 0.15) };
    // The row (a column on phones): the leading one wide, the others waiting as slivers.
    const thin = small ? 0.17 : 0.2, share = Array.from({ length: N }, (_, k) => thin + (1 - thin) * Math.max(0, 1 - Math.abs(q.a - k)));
    const sum = share.reduce((a, b) => a + b, 0);
    const box = small ? { x: side, y: 76, w: W - side * 2, h: H * 0.6 } : { x: side, y: H * 0.11, w: W - side * 2, h: H * 0.62 };
    const long = (small ? box.h : box.w) - gap * (N - 1);
    const e = smooth(q.p);
    let along = 0;
    const slots = share.map((v) => { const len = (v / sum) * long, r: Rect = small ? { x: box.x, y: box.y + along, w: box.w, h: len } : { x: box.x + along, y: box.y, w: len, h: box.h }; along += len + gap; return r; });
    for (let i = 0; i < N; i++) {
      const el = layers.current[i];
      if (!el) continue;
      const after = (i - q.cur + N) % N; // 0 is on show, 1 is next
      const slot = slots[(i - q.first + N) % N];
      const from = after === 0 ? full : after === 1 ? mixRect(mini, full, q.g) : mini;
      let r = mixRect(from, slot, e);
      if (q.leaving === i) r = mixRect(r, full, q.out);
      const k = Math.max(r.w / W, r.h / H), cx = (W - r.w / k) / 2, cy = (H - r.h / k) / 2;
      el.style.transform = `translate3d(${r.x - cx * k}px,${r.y - cy * k}px,0) scale(${k})`;
      el.style.clipPath = `inset(${cy}px ${cx}px)`;
      el.style.zIndex = String(q.leaving === i ? 9 : after === 1 ? 4 : after === 0 ? 3 : 2 - after + 1);
      el.style.visibility = after > 2 && e === 0 ? "hidden" : "visible";
    }
    pin.current?.style.setProperty("--p", e.toFixed(4));
    pin.current?.style.setProperty("--g", q.g.toFixed(4));
  }, []);

  /** Lets the world in the corner open until it fills the window. */
  const next = useCallback(() => {
    const q = m.current;
    if (opening.current?.isActive() || q.p > 0.01) return;
    const to = (q.cur + 1) % N;
    setRuns((r) => r.map((v, i) => (i === to ? v + 1 : v)));
    opening.current = gsap.to(q, {
      g: 1, duration: reduced ? 0 : 1.25, ease: CustomEase.create("open", "0.76,0,0.18,1"), onUpdate: paint,
      onComplete: () => { q.cur = to; q.g = 0; setCur(to); paint(); },
    });
  }, [paint, reduced]);

  useEffect(() => {
    const el = pin.current!, q = m.current;
    const size = () => { q.W = el.clientWidth; q.H = el.clientHeight; scroll(); paint(); };
    const scroll = () => {
      const d = -wrap.current!.getBoundingClientRect().top / q.H;
      const p = Math.min(1, Math.max(0, d / 0.95));
      if (p > 0 && q.p === 0) { opening.current?.progress(1); q.first = q.cur; }
      q.p = p;
      const f = Math.min(N - 1, Math.max(0, (d - 1.15) / 0.72)), k = Math.floor(f);
      q.a = k + smooth((f - k - 0.2) / 0.6);
      setRow(p > 0.55); setLead((q.first + Math.round(q.a)) % N);
      paint();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener("scroll", scroll); };
  }, [paint]);

  // The next world opens on its own, unless someone is typing, reading further down, or asked for less motion.
  useEffect(() => {
    if (reduced || row || typing) return;
    let t = 0, last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      if (!document.hidden && m.current.p < 0.01) t += Math.min(400, now - last) / 1000;
      last = now;
      if (t > HOLD) { t = 0; next(); }
    }, 200);
    return () => clearInterval(id);
  }, [cur, row, typing, reduced, next]);

  // Typing holds the scene still; a pause lets the name travel on.
  useEffect(() => { if (!typing) return; const id = setTimeout(() => setTyping(false), 2600); return () => clearTimeout(id); }, [typing, typed]);

  const reach = (i: number) => {
    const q = m.current, k = (i - q.first + N) % N;
    window.scrollTo({ top: wrap.current!.offsetTop + q.H * (1.15 + 0.72 * k + (k ? 0.06 : 0)), behavior: reduced ? "auto" : "smooth" });
  };
  const open = (e: React.MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || reduced) return;
    e.preventDefault();
    const q = m.current;
    q.leaving = i; setLead(i);
    gsap.to(q, { out: 1, duration: 0.9, ease: CustomEase.create("open", "0.76,0,0.18,1"), onUpdate: paint, onComplete: () => { window.location.href = `/${sites[i].slug}`; } });
    pin.current?.setAttribute("data-leaving", "");
  };
  // Coming back with the browser's Back button must not find a site still filling the window.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (!e.persisted) return; m.current.leaving = -1; m.current.out = 0; pin.current?.removeAttribute("data-leaving"); paint(); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, [paint]);

  const name = typed.trim();
  return (
    <section ref={wrap} className={s.wrap} aria-label="Opening" data-tone="light">
      <div ref={pin} className={s.pin}>
        {sites.map((site, i) => {
          const World = worlds[site.slug];
          const on = row ? lead === i : cur === i || (cur + 1) % N === i;
          return (
            <div key={site.slug} ref={(el) => { layers.current[i] = el; }} className={s.layer} onClick={() => { if (m.current.p < 0.9) { if ((cur + 1) % N === i) next(); } else reach(i); }}>
              <World name={row ? site.name : name || site.name} live={on && (row || cur === i || runs[i] > 0)} run={runs[i]} reduced={reduced} />
            </div>
          );
        })}

        <div className={s.hello} inert={row}>
          <h1>We’re student volunteers. We build websites for nonprofits, school clubs and neighborhood groups.</h1>
          <label className={s.field}>
            <span>Put your group’s name up there</span>
            <input type="text" value={typed} maxLength={28} autoComplete="organization" placeholder="Type it here" onChange={(e) => { setGroup(e.target.value); setTyping(true); }} />
          </label>
          <button type="button" className={s.next} onClick={next}>Show the next example site</button>
        </div>

        <div className={s.notes} id="work" inert={!row}>
          {sites.map((site, i) => (
            <article key={site.slug} data-on={lead === i || undefined} onFocus={() => { if (row && lead !== i) reach(i); }}>
              <h2>{site.name}</h2>
              <p>{site.kind}. {site.line} <span>We made this one up to show what we can do.</span></p>
              <a href={`/${site.slug}`} onClick={(e) => open(e, i)}>Open the site<span className="sr"> for {site.name}</span></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
