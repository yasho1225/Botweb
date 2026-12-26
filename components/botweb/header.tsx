"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  { label: "Why we do it", href: "/#mission" },
  { label: "How it works", href: "/#process" },
  { label: "Our examples", href: "/#work" },
  { label: "Questions", href: "/#questions" },
  { label: "Start a project", href: "/#contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  // The section someone picked. Focus goes there too, so the next Tab carries on from what they are looking at.
  const picked = useRef<string | null>(null);
  const land = () => {
    const el = picked.current && document.getElementById(picked.current);
    if (!el) return;
    picked.current = null;
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };
  const pick = (href: string) => { picked.current = href.split("#")[1]; };
  useEffect(land, [path]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <header className="top">
        <Link href="/" className="wordmark" aria-label="BotWeb home">botweb</Link>
        <nav className="top-links" aria-label="Sections">
          {links.slice(0, 4).map((l) => <Link key={l.href} href={l.href} onClick={() => { pick(l.href); land(); }}>{l.label}</Link>)}
        </nav>
        <div className="top-actions">
          <Link href="/#contact" className="btn btn-small" onClick={() => { pick("/#contact"); land(); }}>Start a project</Link>
          <button type="button" className="menu-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
        </div>
      </header>
      <dialog ref={dialog} className="menu" aria-label="Menu" onClose={() => { setOpen(false); land(); }} data-lenis-prevent>
        <button type="button" className="menu-btn menu-close" onClick={() => setOpen(false)}>Close</button>
        <nav aria-label="Main">
          <ul>
            {links.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <Link href={l.href} onClick={() => { pick(l.href); setOpen(false); }}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
