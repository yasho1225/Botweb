"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [["/crossways#up", "The crossings"], ["/crossways/report", "Report an animal"], ["/crossways/about", "About"], ["/crossways/give", "Give"]] as const;

/** The navigation is the sign gantry over the road. The name hangs above the lanes, the exits to either side. */
export function Gantry() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);
  const item = ([href, name]: (typeof links)[number]) => <Link key={href} href={href} className="sign" aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{name}</Link>;
  return (
    <header className="gantry">
      <nav aria-label="Main" data-open={open || undefined}>
        <Link href="/crossways" className="sign sign-name" onClick={() => setOpen(false)}>Crossways</Link>
        <button ref={button} type="button" className="sign sign-menu" aria-expanded={open} aria-controls="exits" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <div id="exits" className="exits"><div>{links.slice(0, 2).map(item)}</div><div>{links.slice(2).map(item)}</div></div>
      </nav>
    </header>
  );
}
