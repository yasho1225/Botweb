"use client";

import gsap from "gsap";
import { useEffect, useMemo, useRef } from "react";
import { fitLines, ruler } from "./fit";
import { useBox, type WorldProps } from "./use-box";
import s from "./worlds.module.css";

export const RATIO = 2400 / 1560;
/** A few porch lights are left on, or the town would disappear. */
const REST = 0.075;

/** A town on a lake. As its lights go out, a few streets at a time, the stars that were always there come out. */
export function Night({ name, live, run = 0, reduced, level }: WorldProps & { /** 1 is every light on. Left out, the scene dims itself. */ level?: number }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const own = useRef({ v: 1 });
  const iw = Math.max(box.w, box.h * RATIO), ih = iw / RATIO, y = (box.h - ih) * 0.8;
  const fit = useMemo(() => {
    if (!box.w) return null;
    const top = Math.max(76, box.h * 0.1);
    const size = { w: box.w * 0.88, h: y + ih * 0.475 - top };
    return { top, h: size.h, ...fitLines(name, ruler(200, "--f-tall", -0.035), size, box.w < 700 ? 1.06 : 0.92, box.w * (box.w < 700 ? 0.42 : 0.29)) };
  }, [name, box, ih, y]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = (v: number) => {
      for (let i = 0; i < 5; i++) el.style.setProperty(`--l${i}`, String(Math.min(1, Math.max(0, v * 5.6 - i * 1.05))));
      const dark = Math.min(1, Math.max(0, 1 - v * 1.25));
      el.style.setProperty("--dark", String(dark));
    };
    if (level !== undefined) { gsap.to(own.current, { v: level, duration: 0.5, ease: "power2.out", overwrite: true, onUpdate: () => set(own.current.v) }); return; }
    if (!live) { own.current.v = 1; set(1); return; }
    if (reduced) { set(REST); return; }
    own.current.v = 1; set(1);
    const t = gsap.to(own.current, { v: REST, duration: 3.6, delay: 1.1, ease: "sine.inOut", onUpdate: () => set(own.current.v) });
    return () => { t.kill(); };
  }, [live, run, reduced, level, ref]);

  return (
    <div ref={ref} className={`${s.world} ${s.night}`}>
      <div className={s.plate}>
        {/* eslint-disable @next/next/no-img-element */}
        <img src="/worlds/night-dusk-1200.webp" srcSet="/worlds/night-dusk-1200.webp 1200w, /worlds/night-dusk-2400.webp 2400w" sizes="(max-aspect-ratio: 3/2) 154vh, 100vw" alt="" className={s.full} />
        <img src="/worlds/night-stars-1200.webp" srcSet="/worlds/night-stars-1200.webp 1200w, /worlds/night-stars-2400.webp 2400w" sizes="(max-aspect-ratio: 3/2) 154vh, 100vw" alt="" className={`${s.full} ${s.stars}`} />
        {[0, 1, 2, 3, 4].map((i) => (
          <img key={i} src={`/worlds/night-l${i}-1200.webp`} srcSet={`/worlds/night-l${i}-1200.webp 1200w, /worlds/night-l${i}-1800.webp 1800w`} sizes="(max-aspect-ratio: 3/2) 154vh, 100vw" alt="" className={s.lights} style={{ opacity: `var(--l${i})` }} />
        ))}
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <div key={fit ? 1 : 0} className={s.lamp} aria-hidden style={{ top: fit?.top, height: fit?.h, fontSize: fit?.size ?? 0 }}>{fit?.lines.map((l, i) => <div key={i}>{l}</div>)}</div>
      <i className={s.shade} />
    </div>
  );
}
