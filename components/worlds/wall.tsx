"use client";

import { useMemo } from "react";
import { fitLines, ruler } from "./fit";
import { useBox, type WorldProps } from "./use-box";
import s from "./worlds.module.css";

const RATIO = 4 / 3; // of the photograph
const SOIL = 0.252; // where the plants meet the wall, as a share of its height

/** A garden behind a brick wall, with the name rolled onto the bricks behind the people and the beans. */
export function Wall({ name, live, run = 0, reduced, drawn }: WorldProps & { /** Shows the pen drawing it started from. */ drawn?: boolean }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const iw = Math.max(box.w, box.h * RATIO), ih = iw / RATIO;
  const x = Math.min(0, Math.max(box.w - iw, box.w / 2 - iw * (box.w < 700 ? 0.47 : 0.5)));
  const top = box.w < 700 ? 66 : Math.max(58, box.h * 0.075);
  const fit = useMemo(() => {
    if (!box.w || !ref.current) return null;
    const room = { w: box.w * (box.w < 700 ? 0.9 : 0.86), h: ih * SOIL - top };
    return fitLines(name, ruler(ref.current.querySelector(`.${s.paint}`)!, -0.045), room, 0.8, box.w * 0.24, box.w < 700 ? 2 : 3);
  }, [name, box, ih, top, ref]);
  let n = 0;
  return (
    <div ref={ref} className={`${s.world} ${drawn ? s.draft : s.wall}`} data-live={live || undefined}>
      <div className={s.plate} style={{ width: iw, height: ih, left: x }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={drawn ? "/worlds/wall-sketch-1200.webp" : "/worlds/wall-1280.webp"} srcSet={drawn ? "/worlds/wall-sketch-1200.webp 1200w, /worlds/wall-sketch-2400.webp 2400w" : "/worlds/wall-1280.webp 1280w, /worlds/wall-2560.webp 2560w"} sizes="(max-aspect-ratio: 4/3) 134vh, 100vw" alt="" className={s.full} loading="lazy" />
      </div>
      <div className={s.paint} aria-hidden style={{ top, height: ih * SOIL - top, fontSize: fit?.size ?? 0 }} key={reduced ? 0 : run}>
        {fit?.lines.map((l, i) => (
          <div key={i}>
            {[...l].map((c, j) => <span key={j + c} style={{ animationDelay: `${reduced ? 0 : 0.15 + 0.055 * n++}s` }}>{c === " " ? "\u00a0" : c}</span>)}
          </div>
        ))}
      </div>
      {!drawn && <>
        <div className={s.plate} style={{ width: iw, height: ih, left: x }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/worlds/wall-front-1280.webp" srcSet="/worlds/wall-front-1280.webp 1280w, /worlds/wall-front-2560.webp 2560w" sizes="(max-aspect-ratio: 4/3) 134vh, 100vw" alt="" className={s.front} />
        </div>
        <i className={s.sky} />
        <i className={s.shade} />
      </>}
    </div>
  );
}
