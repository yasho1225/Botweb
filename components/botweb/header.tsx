"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useScrollingDown } from "@/components/shared/use-media";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";

const links = [
  { label: "Work", href: "/#work", bar: true },
  { label: "How it works", href: "/#process", bar: true },
  { label: "What you get", href: "/#get", bar: true },
  { label: "About", href: "/#team", bar: true },
  { label: "Questions", href: "/#questions", bar: false },
  { label: "Get your website", href: "/#contact", bar: false },
];

/** Solid paper slips, so they read on any ground. They step aside while somebody reads down, and come back on the way up. */
export function Header() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const away = useScrollingDown();
  const path = usePathname();

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // The section in the middle of the window is the one people are reading.
  useEffect(() => {
    let frame = 0;
    const look = () => { frame = 0; setHere(links.findLast((l) => { const el = document.getElementById(l.href.slice(2)); return el && el.getBoundingClientRect().top <= innerHeight * 0.45; })?.href ?? ""); };
    const ask = () => { if (!frame) frame = requestAnimationFrame(look); };
    ask();
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [path]);

  return (
    <>
      <header className="top" data-away={away || undefined}>
        <Link href="/" className="wordmark" aria-label="BotWeb home">botweb</Link>
        <div className="top-actions">
          <nav aria-label="Sections">{links.filter((l) => l.bar).map((l) => <Link key={l.href} href={l.href} aria-current={here === l.href ? "true" : undefined}>{l.label}</Link>)}</nav>
          <Link href="/#contact" className="btn btn-small">Get your website</Link>
          <button type="button" className="menu-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
        </div>
      </header>
      <dialog ref={dialog} className="menu" aria-label="Menu" onClose={() => setOpen(false)} data-lenis-prevent>
        <button type="button" className="menu-btn menu-close" onClick={() => setOpen(false)}>Close</button>
        <nav aria-label="Main"><ul>{links.map((l) => <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)}>{l.label}</Link></li>)}</ul></nav>
        <p className="menu-end"><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a> <a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a> <a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></p>
      </dialog>
    </>
  );
}
