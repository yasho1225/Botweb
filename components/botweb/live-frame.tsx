"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMedia } from "@/components/shared/use-media";
import type { Project } from "@/lib/projects";

const sizes = { Desktop: [1280, 800], Tablet: [820, 1060], Phone: [390, 800] } as const;
/** What a phone sees before the preview starts: the site as it looks on a phone. The photo covers of the others crop well by themselves. */
const upright: Partial<Record<Project["slug"], string>> = { crossways: "/crossways/page-tall.webp", "small-hours": "/small-hours/shot-lit-tall.webp", "one-eye-shut": "/one-eye-shut/step/tall-5.webp", samegray: "/samegray/shot-on-tall.webp", afterlight: "/afterlight/threads-tall.webp", "wild-signal": "/wild-signal/whale-tall.webp" };
type Size = keyof typeof sizes;

/** The real site, running inside the case study at true device widths. Loads only when asked. */
export function LiveFrame({ project }: { project: Project }) {
  const [on, setOn] = useState(false);
  const small = useMedia("(max-width: 700px)");
  const [picked, setSize] = useState<Size>("Desktop");
  const size: Size = small ? "Phone" : picked;
  const [room, setRoom] = useState<{ w: number; h: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setRoom({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(stage.current!);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (on) frame.current?.focus({ preventScroll: true }); }, [on]);
  const [w, h] = sizes[size];
  const scale = room ? Math.min(room.w / w, room.h / h, 1.25) : 0;

  return (
    <section className="live" data-tone="dark" data-ground aria-labelledby="live-t">
      <div className="live-head">
        <h2 id="live-t">It’s running right here.</h2>
        <fieldset disabled={!on}>
          <legend className="sr-only">Screen size</legend>
          {(Object.keys(sizes) as Size[]).map((s) => (
            <label key={s}><input type="radio" name="size" checked={size === s} onChange={() => setSize(s)} /><span>{s}</span></label>
          ))}
        </fieldset>
      </div>
      <div className="live-stage" ref={stage} data-on={on || undefined}>
        {on && room ? (
          <div className="live-box" style={{ width: w * scale, height: h * scale }} data-lenis-prevent>
            <iframe ref={frame} src={project.href} title={`${project.name}, live preview at ${size.toLowerCase()} size`} width={w} height={h} style={{ transform: `scale(${scale})` }} />
          </div>
        ) : (
          <button type="button" className="live-poster" onClick={() => setOn(true)}>
            <Image src={(small && upright[project.slug]) || project.cover.src} alt="" fill sizes="100vw" />
            <span className="btn">Start the live preview</span>
          </button>
        )}
      </div>
    </section>
  );
}
