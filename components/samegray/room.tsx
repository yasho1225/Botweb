"use client";

import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArtImage } from "@/components/shared/art-image";
import { useMedia, useReduced } from "@/components/shared/use-media";
import { tall, wide, type Quad, type Tile } from "./room-tiles";
import { GRAY } from "./data";

const TALL = "(max-aspect-ratio: 4/5)";
const points = (q: Quad) => q.map((p) => p.join(",")).join(" ");
const middle = (q: Quad) => [0, 1].map((k) => q.reduce((s, p) => s + p[k], 0) / 4) as [number, number];
const mix = (a: Quad, b: Quad, t: number) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]) as Quad;
const moveTo = (q: Quad, [x, y]: [number, number]) => { const m = middle(q); return q.map((p) => [p[0] + x - m[0], p[1] + y - m[1]]) as Quad; };

/** The place right beside a tile, on its corner side, touching it. Two flat grays that touch have no seam. */
function beside(t: Tile): Quad {
  const [tl, tr, br, bl] = t.pts;
  const out = (a: number[], b: number[]) => [a[0] + (a[0] - b[0]) * 0.94, a[1] + (a[1] - b[1]) * 0.94] as [number, number];
  return t.side === "R" ? [out(tl, tr), tl, bl, out(bl, br)] : [tr, out(tr, tl), out(br, bl), br];
}

type Say = "start" | "off" | "carrying" | "same" | "back";
const words: Record<Say, string> = {
  start: "Pick up a blue tile and carry it into the other light.",
  off: "Lamps off. Every one of those tiles was gray all along.",
  carrying: "Keep going, across the corner.",
  same: "No seam. The tile didn’t change. Your eyes did.",
  back: "Back in its own light, and it looks colored again.",
};

export function Room() {
  const reduced = useReduced();
  const isTall = useMedia(TALL);
  const [lamps, setLamps] = useState(true);
  const [say, setSay] = useState<Say>("start");
  const [moved, setMoved] = useState<{ set: Tile[]; i: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; id: number; at: Quad; dx: number; dy: number } | null>(null);
  const set = isTall ? tall : wide;
  const away = moved && moved.set === set ? moved.i : null;

  useEffect(() => () => { gsap.killTweensOf(drag); }, []);

  const el = (i: number) => root.current?.querySelector<SVGPolygonElement>(`.tiles[data-set="${isTall ? "tall" : "wide"}"] [data-tile="${i}"]`) ?? null;
  const draw = (i: number, q: Quad) => { const p = el(i); p?.setAttribute("points", points(q)); };

  function glide(i: number, from: Quad, to: Quad, done?: () => void) {
    if (reduced) { draw(i, to); done?.(); return; }
    const s = { t: 0 };
    const far = Math.hypot(middle(from)[0] - middle(to)[0], middle(from)[1] - middle(to)[1]);
    gsap.to(s, { t: 1, duration: Math.min(1.1, 0.25 + far / 45), ease: far > 12 ? "power2.inOut" : "power3.out", onUpdate: () => draw(i, mix(from, to, s.t)), onComplete: done });
  }

  /** The nearest gray tile on the wall this one did not come from. */
  function target(i: number, x: number, y: number) {
    const others = set.filter((t) => t.side !== set[i].side);
    const near = (t: Tile) => { const m = middle(t.pts); return Math.hypot(m[0] - x, m[1] - y); };
    return beside(others.reduce((a, b) => (near(b) < near(a) ? b : a)));
  }
  const now = (i: number) => (el(i)?.getAttribute("points") ?? points(set[i].pts)).split(" ").map((p) => p.split(",").map(Number)) as Quad;
  /** Puts a tile above the others by moving the others under it, so the held one never leaves the page. */
  const raise = (i: number) => { const p = el(i), box = p?.parentNode; if (p && box) while (p.nextSibling) box.insertBefore(p.nextSibling, p); };

  function down(e: React.PointerEvent<SVGPolygonElement>, i: number) {
    if (e.button || drag.current) return;
    if (away !== null && away !== i) glide(away, now(away), set[away].pts);
    e.preventDefault();
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const q = now(i), m = middle(q);
    drag.current = { i, id: e.pointerId, at: q, dx: ((e.clientX - box.left) / box.width) * 100 - m[0], dy: ((e.clientY - box.top) / box.height) * 100 - m[1] };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.held = "true";
    raise(i);
    setMoved({ set, i });
    setSay("carrying");
  }
  function move(e: React.PointerEvent<SVGPolygonElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100 - d.dx, y = ((e.clientY - box.top) / box.height) * 100 - d.dy;
    const home = set[d.i].pts, there = target(d.i, x, y), a = middle(home)[0], b = middle(there)[0];
    // The tile turns to face the way the wall under it faces.
    d.at = moveTo(mix(home, there, Math.min(1, Math.max(0, (x - a) / (b - a)))), [x, y]);
    draw(d.i, d.at);
  }
  function up(e: React.PointerEvent<SVGPolygonElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    delete e.currentTarget.dataset.held;
    const m = middle(d.at), across = set[d.i].side === "L" ? m[0] > 50 : m[0] < 50;
    if (across) { glide(d.i, d.at, target(d.i, ...m)); setSay("same"); }
    else { glide(d.i, d.at, set[d.i].pts, () => setMoved(null)); setSay("back"); }
  }
  function button() {
    if (away !== null) { glide(away, now(away), set[away].pts, () => setMoved(null)); setSay("back"); return; }
    const i = set.findIndex((t) => t.side === "L" && t.lead), m = set.find((t) => t.side === "R" && t.lead)!;
    raise(i);
    setMoved({ set, i });
    glide(i, set[i].pts, beside(m));
    setSay("same");
  }

  return (
    <section className="room" data-lamps={lamps} aria-labelledby="room-h">
      <div className="room-fit" ref={root} onDragStart={(e) => e.preventDefault()}>
        <ArtImage src="/samegray/room.webp" tall="/samegray/room-tall.webp" alt="A tiled room corner. A yellow lamp lights the left wall and a blue lamp lights the right one." priority />
        <div className="unlit left" aria-hidden="true"><ArtImage src="/samegray/room.webp" tall="/samegray/room-tall.webp" alt="" priority /></div>
        <div className="unlit right" aria-hidden="true"><ArtImage src="/samegray/room.webp" tall="/samegray/room-tall.webp" alt="" priority /></div>
        {([["wide", wide], ["tall", tall]] as const).map(([name, tiles]) => (
          <svg key={name} className="tiles" data-set={name} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {tiles.map((t) => <polygon key={`h${t.pts[0]}`} className="gap" points={points(t.pts)} />)}
            {tiles.map((t, i) => <polygon key={`t${t.pts[0]}`} data-tile={i} className="tile" fill={GRAY} points={points(t.pts)} onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />)}
          </svg>
        ))}
        {([["wide", wide], ["tall", tall]] as const).map(([name, tiles]) => tiles.map((t, i) => t.lead && !(moved?.set === tiles && moved.i === i) && (
          <span key={name + i} className="named" data-set={name} aria-hidden="true" style={{ left: `${middle(t.pts)[0]}%`, top: `${middle(t.pts)[1]}%` }}>{!lamps ? "gray" : t.side === "L" ? "blue" : "yellow"}</span>
        )))}
      </div>
      <div className="room-say">
        <h1 id="room-h">The blue tiles and the yellow tiles are the same gray.</h1>
        <p className="who">Samegray is a research institute for seeing. We study how your eyes make color, movement and detail, and we need yours.</p>
        <p className="go"><Link href="/samegray/take-part" className="act">Take a 3 minute vision test</Link><a href="#balls" className="plain">See what we found</a></p>
      </div>
      <div className="room-do">
        <p role="status">{words[say]}</p>
        <button onClick={button}>{away !== null ? "Put it back" : "Carry one for me"}</button>
        <button aria-pressed={!lamps} onClick={() => { setLamps(!lamps); setSay(lamps ? "off" : "start"); }}>{lamps ? "Turn the lamps off" : "Turn the lamps on"}</button>
      </div>
    </section>
  );
}
