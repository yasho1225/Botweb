"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Eyes } from "./marks";
import { COURT_LINK, COURT_NAMES } from "./work";
import type { CourtId } from "./places";
import { useYard } from "./yard-view";

const COURTS: [CourtId, number, number, number, number][] = [["A", -8, -2, 16, 18], ["B", 8, -2, 16, 18], ["C", 24, -2, 16, 18], ["D", 24, 16, 16, 18], ["E", 8, 16, 16, 18]];
const links = [["/one-eye-shut", "Yard"], ["/one-eye-shut/studio", "Studio"], ["/one-eye-shut/start", "Start a picture"]] as const;

/** The bar along the bottom: name, pages, and a plan that shows where in the yard you are standing. */
export function Dock() {
  const path = usePathname();
  const yard = useYard();
  const me = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!yard) return;
    const move = () => { const h = yard.here; me.current?.setAttribute("transform", `translate(${h.x.toFixed(2)} ${(-h.y).toFixed(2)}) rotate(${h.yaw.toFixed(1)})`); };
    move();
    return yard.onFrame(move);
  }, [yard]);
  return (
    <header className="dock">
      <Link href="/one-eye-shut" className="name" aria-label="One Eye Shut, home"><Eyes /><span>One Eye Shut</span></Link>
      <nav aria-label="Main"><ul>{links.map(([href, label]) => <li key={href}><Link href={href} aria-current={path === href ? "page" : undefined}>{label}</Link></li>)}</ul></nav>
      <nav className="dock-plan" aria-label="Plan of the yard">
        <svg viewBox="-9.5 -35.5 51 39" role="presentation">
          <rect x="-8" y="-34" width="16" height="18" className="roof" />
          {COURTS.map(([id, x, y, w, h]) => (
            <Link key={id} href={COURT_LINK[id]} aria-label={COURT_NAMES[id]}><title>{COURT_NAMES[id]}</title><rect x={x} y={-y - h} width={w} height={h} className={`c-${id}`} /></Link>
          ))}
          <g ref={me} className="me" transform="translate(0 -0.4)"><path d="M0 0 -5.5 -9 5.5 -9Z" /><circle r="1.9" /></g>
        </svg>
      </nav>
    </header>
  );
}
