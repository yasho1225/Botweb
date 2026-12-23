"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useScrollingDown } from "@/components/shared/use-media";

const links = [
  { label: "Why we do it", href: "/#mission" },
  { label: "How it works", href: "/#process" },
  { label: "Example sites", href: "/#work" },
  { label: "Questions", href: "/#questions" },
  { label: "Start a project", href: "/#contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const away = useScrollingDown();

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <header className="top" data-away={away || undefined}>
        <Link href="/" className="wordmark" aria-label="BotWeb home">botweb</Link>
        <div className="top-actions">
          <Link href="/#contact" className="btn btn-small">Start a project</Link>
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
