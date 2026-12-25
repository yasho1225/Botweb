"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useReduced } from "@/components/shared/use-media";
import s from "./backlot.module.css";

const pages = [["/backlot", "Garden"], ["/backlot/beds", "Beds"], ["/backlot/saturdays", "Saturdays"]] as const;

export function Top() {
  const path = usePathname();
  return (
    <header className={s.top}>
      <nav aria-label="Main">{pages.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}</nav>
    </header>
  );
}

/** The foot of the page is the bottom of the wall. */
export function Foot() {
  const reduced = useReduced();
  return (
    <footer className={s.foot}>
      <p className={s.bricks} data-still={reduced || undefined}>The gate’s open</p>
      <div>
        <p>Every day from 7 until it gets dark.<br />Behind the laundromat on Fifth. Follow the smell of soap, then the smell of tomatoes.</p>
        <p><a href="mailto:garden@backlot.example">garden@backlot.example</a></p>
        <nav aria-label="Pages">{pages.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      </div>
    </footer>
  );
}
