"use client";

import Image from "next/image";
import { useState } from "react";
import { GRAY } from "./data";
import { wide } from "./room-tiles";

/** The room fades and its gray tiles stay exactly as they are. */
export function Lamps() {
  const [v, setV] = useState(100);
  return (
    <div className="demo">
      <div className="lamps-pic"><div>
        <Image src="/samegray/room.webp" alt="The tiled room. Eight gray tiles look blue on the yellow wall and yellow on the blue wall." width={2000} height={1250} sizes="100vw" priority style={{ opacity: v / 100 }} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{wide.map((t) => <polygon key={`${t.pts[0]}`} fill={GRAY} points={t.pts.map((p) => p.join(",")).join(" ")} />)}</svg>
      </div></div>
      <div className="demo-do">
        <label htmlFor="light">Fade the room, keep the tiles</label>
        <input id="light" type="range" min={0} max={100} value={v} aria-valuetext={v > 90 ? "The whole room: four tiles look blue, four look yellow" : v < 10 ? "Only the tiles: all eight are gray" : `Room at ${v}%`} onChange={(e) => setV(+e.target.value)} />
      </div>
    </div>
  );
}
