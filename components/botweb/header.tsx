"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useScrollingDown } from "@/components/shared/use-media";

export function Header() {
  const path = usePathname(), away = useScrollingDown(), bar = useRef<HTMLElement>(null);

  // The words take their color from whatever they are standing in front of.
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-tone]")];
    const look = () => { const s = els.findLast((e) => { const b = e.getBoundingClientRect(); return b.top <= 36 && b.bottom > 36; }); if (bar.current && s) bar.current.dataset.on = s.dataset.tone; };
    look(); window.addEventListener("scroll", look, { passive: true }); window.addEventListener("resize", look);
    return () => { window.removeEventListener("scroll", look); window.removeEventListener("resize", look); };
  }, [path]);

  return (
    <header ref={bar} className="top" data-away={away || undefined}>
      <Link href="/" className="mark" aria-label="BotWeb home">BotWeb</Link>
      <nav aria-label="Main">
        <Link href="/#how">How it works</Link>
        <Link href="/#work">Work</Link>
        <Link href="/#answers">Questions</Link>
        <Link href="/#request">Request</Link>
      </nav>
    </header>
  );
}
