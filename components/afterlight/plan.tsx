"use client";

import Link from "next/link";
import { useState } from "react";
import { exhibitions } from "./data";

const shapes: Record<string, { d: string; x: number; y: number }> = {
  "absent-sun": { d: "M40 40H330V270H40Z", x: 185, y: 160 },
  "slow-orbit": { d: "M344 40H600V400H470V270H344Z", x: 485, y: 150 },
  "the-sheet": { d: "M614 40H960V240H614Z", x: 787, y: 145 },
  "low-tide": { d: "M614 254H960V560H484V414H614Z", x: 740, y: 420 },
  "all-the-way-down": { d: "M40 284H456V414H470V560H40Z", x: 180, y: 430 },
};

/** `hour` dims rooms that are closed; without it the plan simply follows the pointer. */
/** Rounded so the server and every browser print the same digits. */
const pt = (c: number, r: number, i: number, f: "cos" | "sin") => Number((c + r * Math[f]((i * Math.PI) / 12)).toFixed(2));

export function Plan({ hour }: { hour?: number }) {
  const [at, setAt] = useState<string | null>(null);
  const e = exhibitions.find((x) => x.slug === at);
  return (
    <div className="plan">
      <svg viewBox="0 0 1000 600" aria-label="Floor plan of the museum. Each room is a link." role="group">
        {exhibitions.map((x) => {
          const s = shapes[x.slug];
          const open = hour === undefined ? at === x.slug : hour >= x.opens && hour < x.closes;
          return (
            <Link key={x.slug} href={`/afterlight/exhibitions/${x.slug}`} aria-label={`${x.room}, ${x.title}${hour === undefined ? "" : open ? ", open at this hour" : ", closed at this hour"}`} data-open={open || undefined}
              onPointerEnter={() => setAt(x.slug)} onPointerLeave={() => setAt(null)} onFocus={() => setAt(x.slug)} onBlur={() => setAt(null)}>
              <path d={s.d} />
              {x.slug === "all-the-way-down" && <g className="plan-stair">{Array.from({ length: 24 }, (_, i) => <line key={i} x1={pt(370, 20, i, "cos")} y1={pt(480, 20, i, "sin")} x2={pt(370, 58, i, "cos")} y2={pt(480, 58, i, "sin")} />)}</g>}
              {x.slug === "absent-sun" && <circle cx="185" cy="150" r="62" className="plan-line" />}
              {x.slug === "slow-orbit" && <g className="plan-line">{[22, 40, 58].map((r) => <circle key={r} cx="485" cy="150" r={r} strokeDasharray={`${r * 4.4} ${r}`} />)}</g>}
              {x.slug === "low-tide" && <g className="plan-line"><circle cx="740" cy="400" r="74" /><path d="M614 505H705" strokeWidth="9" /></g>}
              {x.slug === "the-sheet" && <path className="plan-line" d="M690 130q14 26 28 0t28 0 28 0 28 0 28 0 28 0 28 0" />}
              <path d={s.d} className="plan-ring" />
              <text x={s.x} y={x.slug === "all-the-way-down" ? 480 : x.slug === "low-tide" ? 530 : 230}>{x.room.replace("Room ", "")}</text>
            </Link>
          );
        })}
      </svg>
      {hour === undefined && <p className="plan-label" aria-hidden>{e ? <><b>{e.title}</b> {e.lead}</> : "Pick a room to light it."}</p>}
    </div>
  );
}
