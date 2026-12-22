"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const links = [
  { label: "Our work", href: "/#work" },
  { label: "What we do", href: "/#mission" },
  { label: "How it works", href: "/#process" },
  { label: "Questions", href: "/#questions" },
  { label: "Ask for a site", href: "/#contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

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
        <div className="top-actions">
          <Link href="/#contact" className="btn btn-small">Ask for a site</Link>
          <button type="button" className="menu-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
        </div>
      </header>
      <dialog ref={dialog} className="menu" aria-label="Menu" onClose={() => setOpen(false)} data-lenis-prevent>
        <button type="button" className="menu-btn menu-close" onClick={() => setOpen(false)}>Close</button>
        <nav aria-label="Main">
          <ul>
            {links.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <Link href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
