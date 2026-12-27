import type { CSSProperties, ReactNode } from "react";
import places from "@/lib/scenes.json";

/** Two pictures of every place: one for wide windows, one for tall ones. The style sheet shows the right one (.wide, .tall). */
export const shapes = ["wide", "tall"] as const;
export type Shape = (typeof shapes)[number];
type Places = Record<string, Record<Shape, { spots?: Record<string, number[] | number[][]>; lights?: Record<string, number[]> }>>;
export const place = (name: string, shape: Shape) => (places as Places)[name][shape];
export const pct = (v: number) => `${+(v * 100).toFixed(2)}%`;

const half: Record<Shape, [string, string]> = { wide: ["1280w", "1920w"], tall: ["720w", "1056w"] };
/** One path traced picture of the town (tools/town/scenes.sh). `part` is the hour or the stage of building it shows. */
export function Shot({ name, part, on, sizes = "max(100vw, 178vh)", tallSizes = "max(100vw, 66vh)", lazy = true }: { name: string; part?: string | number; on?: boolean; sizes?: string; tallSizes?: string; lazy?: boolean }) {
  const set = (s: Shape) => { const file = `/botweb/town/${name}-${s}${part === undefined ? "" : `-${part}`}`; return `${file}-s.webp ${half[s][0]}, ${file}.webp ${half[s][1]}`; };
  return (
    <picture>
      <source media="(max-aspect-ratio: 95/100)" srcSet={set("tall")} sizes={tallSizes} />
      <img className="shot" srcSet={set("wide")} sizes={sizes} alt="" loading={lazy ? "lazy" : undefined} decoding="async" data-on={on || undefined} />
    </picture>
  );
}

/** A picture that belongs to one section and scrolls with it, with whatever the page draws on top. */
export function Scene({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={`scene ${className}`} style={style} aria-hidden><div className="film-in">{children}</div></div>;
}
