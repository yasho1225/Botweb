"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  { label: "Work", href: "/#work", bar: true },
  { label: "What you get", href: "/#get", bar: true },
  { label: "How it works", href: "/#process", bar: true },
  { label: "About", href: "/#team", bar: true },
  { label: "Questions", href: "/#questions" },
  { label: "Get your website", href: "/#contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);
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

  // The bar has no background, so it takes light or dark letters from the section underneath it.
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      // Without the 3D town the evening sections have a dark ground of their own.
      let tone = "", ground = false;
      const flat = document.documentElement.dataset.town === "off";
      for (const el of document.querySelectorAll<HTMLElement>("[data-tone], [data-stop]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 34 && r.bottom > 34) { tone = el.dataset.tone ?? (flat && el.matches(".late, .who, .board") ? "dark" : ""); ground = el.hasAttribute("data-ground"); }
      }
      bar.current!.dataset.on = tone;
      bar.current!.toggleAttribute("data-solid", ground);
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(look); };
    look();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    const town = new MutationObserver(ask);
    town.observe(document.documentElement, { attributeFilter: ["data-town"] });
    return () => { town.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [path]);

  return (
    <>
      <header className="top" ref={bar}>
        <Link href="/" className="wordmark" aria-label="BotWeb home">BotWeb</Link>
        <nav aria-label="Sections">
          {links.filter((l) => l.bar).map((l) => <Link key={l.href} href={l.href} onClick={() => { pick(l.href); land(); }}>{l.label}</Link>)}
        </nav>
        <Link href="/#contact" className="top-cta" onClick={() => { pick("/#contact"); land(); }}>Get your website</Link>
        <button type="button" className="menu-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
      </header>
      <dialog ref={dialog} className="menu" aria-label="Menu" onClose={() => { setOpen(false); land(); }} data-lenis-prevent>
        <button type="button" className="menu-btn menu-close" onClick={() => setOpen(false)}>Close</button>
        <nav aria-label="Main">
          <ul>
            {links.map((l) => <li key={l.href}><Link href={l.href} onClick={() => { pick(l.href); setOpen(false); }}>{l.label}</Link></li>)}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
