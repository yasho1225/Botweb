"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useScrollingDown } from "@/components/shared/use-media";

const links = [
  { href: "/samegray/findings", label: "Findings" },
  { href: "/samegray/classroom", label: "Classroom" },
  { href: "/samegray/institute", label: "Institute" },
  { href: "/samegray/take-part", label: "Take part" },
];

/** The gray square stays in its corner on every page. The rest of the bar steps aside while people read downward. */
export function Top() {
  const down = useScrollingDown();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  return (
    <header className="top" data-away={down && !open} data-open={open}>
      <Link href="/samegray" className="mark" aria-label="Samegray, home" onClick={() => setOpen(false)}>
        <i aria-hidden="true" /><span>Samegray</span>
      </Link>
      <button ref={button} className="menu" aria-expanded={open} aria-controls="ways" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="ways" className="ways" aria-label="Samegray" data-lenis-prevent>
        {links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined} onClick={() => setOpen(false)}>{l.label}</Link>)}
        <a className="by" target="_top" href="/work/samegray">Concept by BotWeb</a>
      </nav>
    </header>
  );
}
