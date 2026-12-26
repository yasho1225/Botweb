"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useReduced } from "@/components/shared/use-media";
import { traffic } from "./traffic-clock";
import { PX } from "./world";

const NORTH = PX * Math.cos((40 * Math.PI) / 180);
const STRIP = 250; // width of the canvas, in picture pixels
const LOOP = 2600; // each lane repeats after this many picture pixels
const kinds = ["a", "b", "c", "d", "e"];

type Vehicle = { at: number; kind: string; rank: number };
type Lane = { x: number; speed: number; dir: 1 | -1; cars: Vehicle[] };

/** A fixed, uneven stream of vehicles. `rank` decides who is still on the road when there is less traffic. */
const lanes: Lane[] = [[-5.8, 205, -1], [-2.05, 262, -1], [2.05, 270, 1], [5.8, 212, 1]].map(([x, speed, dir], l) => {
  let seed = 11 + l * 37;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cars: Vehicle[] = [];
  let at = 60 + random() * 120;
  while (at < LOOP - 210) {
    const truck = (l === 0 || l === 3) && random() < 0.26;
    cars.push({ at: at + (truck ? 60 : 0), kind: truck ? "t" : kinds[Math.floor(random() * kinds.length)], rank: random() });
    at += (truck ? 250 : 130) + random() * 230;
  }
  return { x, speed, dir: dir as 1 | -1, cars };
});

const pictures = new Map<string, HTMLImageElement>();
const picture = (src: string) => {
  let i = pictures.get(src);
  if (!i) { i = new Image(); i.src = src; pictures.set(src, i); }
  return i;
};

/** Something the cars pass beneath. `y` is its centre in picture pixels from the top of the picture. */
export type Cover = { src: string; y: number; from: number; to: number };

export function Traffic({ share = 1, covers = [], end }: { share?: number; covers?: Cover[]; end?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  const now = useRef({ share, covers, end });
  const redraw = useRef(() => {});
  useEffect(() => { now.current = { share, covers, end }; redraw.current(); });
  useEffect(() => { if (reduced) traffic.calm(); }, [reduced]);

  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!;
    let k = 1, top = 0, tall = 0, offset = 0, leave: (() => void) | null = null;
    const draw = (t: number) => {
      const { share, covers, end } = now.current;
      g.clearRect(0, 0, STRIP, tall);
      for (const lane of lanes) for (const v of lane.cars) {
        if (v.rank > share) continue;
        const along = v.at + t * lane.speed;
        const page = lane.dir < 0 ? along : -along;
        const img = picture(`/crossways/car-${v.kind}${lane.dir < 0 ? "s" : "n"}.webp`);
        if (!img.complete || !img.naturalWidth) { img.onload = () => redraw.current(); continue; }
        const [w, h, dx, dy] = v.kind === "t" ? [112, 300, 14, 2.2 * NORTH] : [72, 104, 8.4, 0.7 * NORTH];
        let y = (((page - top) % LOOP) + LOOP) % LOOP - 200;
        for (; y < tall + 200; y += LOOP) g.drawImage(img, STRIP / 2 + lane.x * PX + dx - w / 2, y - dy - h / 2, w, h);
      }
      g.globalCompositeOperation = "destination-out";
      for (const o of covers) {
        const img = picture(o.src);
        if (img.complete && img.naturalWidth) g.drawImage(img, STRIP / 2 - 150, offset + o.y + o.from, 300, o.to - o.from); else img.onload = () => redraw.current();
      }
      if (end !== undefined) g.fillRect(0, offset + end, STRIP, tall);
      g.globalCompositeOperation = "source-over";
    };
    redraw.current = () => draw(traffic.now());
    const fit = () => {
      const box = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio);
      if (!box.width) return;
      k = box.width / STRIP; tall = box.height / k; top = (box.top + scrollY) / k;
      const pic = c.parentElement!.querySelector<HTMLElement>(".pic"); offset = pic ? (pic.offsetTop + (pic.firstElementChild as HTMLElement).offsetTop) / k : 0; // where the top of the whole picture would be
      c.width = Math.round(box.width * dpr); c.height = Math.round(box.height * dpr);
      g.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
      redraw.current();
    };
    const size = new ResizeObserver(fit); size.observe(c);
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !leave) { fit(); leave = traffic.join(draw); }
      else if (!e.isIntersecting && leave) { leave(); leave = null; }
    });
    seen.observe(c);
    return () => { size.disconnect(); seen.disconnect(); leave?.(); };
  }, []);

  return <canvas ref={canvas} className="traffic" aria-hidden="true" />;
}

export function StopTraffic() {
  const on = useSyncExternalStore(traffic.watch, traffic.moving, () => true);
  return <button type="button" className="stop" onClick={() => traffic.set(!on)}>{on ? "Stop traffic" : "Drive on"}</button>;
}
