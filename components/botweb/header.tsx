"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useScrollingDown } from "@/components/shared/use-media";

const links = [
  { label: "What it costs", href: "/#cost" },
  { label: "Work", href: "/#work" },
  { label: "Who we help", href: "/#who" },
  { label: "How it works", href: "/#how" },
  { label: "About", href: "/#about" },
];

export function Header() {
  const path = usePathname(), away = useScrollingDown();
  const bar = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null), picked = useRef<string | null>(null);
  const [open, setOpen] = useState(false);

  // The words take their color from whichever wall they are standing in front of.
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-tone]")];
    const look = () => { const y = 36; const s = els.find((e) => { const b = e.getBoundingClientRect(); return b.top <= y && b.bottom > y; }); if (bar.current && s) bar.current.dataset.on = s.dataset.tone; bar.current?.toggleAttribute("data-solid", window.scrollY > 90); const ask = document.getElementById("request"); bar.current?.toggleAttribute("data-asked", !!ask && ask.getBoundingClientRect().top < innerHeight * 0.6); };
    look(); window.addEventListener("scroll", look, { passive: true }); window.addEventListener("resize", look);
    return () => { window.removeEventListener("scroll", look); window.removeEventListener("resize", look); };
  }, [path]);
  useEffect(() => { const d = dialog.current!; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const land = () => { const el = picked.current ? document.getElementById(picked.current) : null; picked.current = null; if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); } };

  return (
    <>
      <header ref={bar} className="top" data-away={away || undefined} data-on="light-on-dark">
        <Link href="/" className="mark" aria-label="BotWeb home">BotWeb</Link>
        <nav aria-label="Main">{links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>
        <Link href="/#request" className="top-do">Request a website</Link>
        <button type="button" className="top-menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
      </header>
      <dialog ref={dialog} className="menu" aria-label="Menu" onClose={() => { setOpen(false); land(); }} data-lenis-prevent>
        <div><Link href="/" className="mark" onClick={() => setOpen(false)}>BotWeb</Link><button type="button" onClick={() => setOpen(false)}>Close</button></div>
        <nav aria-label="Menu">{[...links, { label: "Questions", href: "/#questions" }, { label: "Request a website", href: "/#request" }].map((l) => <Link key={l.href} href={l.href} onClick={() => { picked.current = l.href.split("#")[1]; setOpen(false); }}>{l.label}</Link>)}</nav>
      </dialog>
    </>
  );
}
