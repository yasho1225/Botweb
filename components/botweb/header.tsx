"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PRIMARY_CONTACT_EMAIL } from "@/lib/contact";
import { Wordmark } from "./wordmark";

const links = [
  { label: "Work", href: "/#work", bar: true },
  { label: "How it works", href: "/#process", bar: true },
  { label: "What you get", href: "/#get", bar: true },
  { label: "About", href: "/#team", bar: true },
  { label: "Questions", href: "/#questions", bar: false },
  { label: "Get your website", href: "/#contact", bar: false },
];

/**
 * The bar is drawn twice. Where one section ends and the next begins, each copy keeps the colors of its own section and
 * is cut off exactly at the edge between them. So no letter ever stands on the wrong ground, at any scroll position.
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);
  const path = usePathname();

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const root = document.documentElement, [first, second] = [...bar.current!.children] as HTMLElement[];
    const dress = (el: HTMLElement, [tone, ground]: readonly [string, string]) => {
      el.dataset.on = tone; el.toggleAttribute("data-solid", !!ground);
      if (ground) el.style.setProperty("--ground", ground); else el.style.removeProperty("--ground");
    };
    const look = () => {
      frame = 0;
      const tall = bar.current!.offsetHeight, town = root.dataset.town === "on";
      let now: readonly [string, string] = ["", ""], next = now, edge = Infinity;
      for (const el of document.querySelectorAll<HTMLElement>("[data-tone], [data-stop]")) {
        if (el.matches(".lit") && town && !root.hasAttribute("data-arrived")) continue;
        if (el.hasAttribute("data-tall") && innerWidth / innerHeight >= 0.95) continue;
        const r = el.getBoundingClientRect();
        if (r.top >= tall || r.bottom <= 0) continue;
        const style = getComputedStyle(el), own = style.getPropertyValue("--bar-ground").trim(), ground = own || (el.dataset.stop && town ? "" : style.getPropertyValue("--nav").trim());
        // Over the town it is always evening.
        const is = [own ? "dark" : el.dataset.tone || (el.dataset.stop && town ? "dark" : style.getPropertyValue("--tone").trim() || "light"), ground] as const;
        if (r.top <= 1) { now = is; edge = Infinity; } else if (is[0] !== now[0] || is[1] !== now[1]) { next = is; edge = r.top; }
      }
      // On the first screen the gold button does the asking, so the bar's own is only a word.
      bar.current!.querySelectorAll(".bar").forEach((b) => b.toggleAttribute("data-first", path === "/" && scrollY < innerHeight * 0.3));
      dress(first, now);
      first.style.clipPath = edge < tall ? `inset(0 0 ${tall - edge}px 0)` : "";
      second.style.visibility = edge < tall ? "visible" : "hidden";
      if (edge < tall) { dress(second, next); second.style.clipPath = `inset(${edge}px 0 -2rem 0)`; }
      // The section in the middle of the window is the one people are reading.
      let at = "";
      for (const l of links) { const el = document.getElementById(l.href.slice(2)); if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) at = l.href; }
      if (document.querySelector("#who, #mission") && (document.getElementById("work")?.getBoundingClientRect().top ?? 0) > innerHeight * 0.1) at = "";
      setHere(at);
    };
    let frame = 0;
    const ask = () => { if (!frame) frame = requestAnimationFrame(look); };
    look();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("botweb:landed", look);
    const town = new MutationObserver(ask);
    town.observe(root, { attributeFilter: ["data-town", "data-arrived"] });
    return () => { town.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); window.removeEventListener("botweb:landed", look); };
  }, [path]);

  // The second copy answers a click like the first, but the keyboard and screen readers only meet one.
  const inside = (again?: boolean) => { const skip = again ? -1 : undefined; return (
    <>
      <Link href="/" className="wordmark" aria-label="BotWeb home" tabIndex={skip}><Wordmark /></Link>
      <nav aria-label="Sections">
        {links.filter((l) => l.bar).map((l) => <Link key={l.href} href={l.href} tabIndex={skip} aria-current={here === l.href ? "true" : undefined}>{l.label}</Link>)}
      </nav>
      <Link href="/#contact" className="top-cta" tabIndex={skip}>Get your website</Link>
      <button type="button" className="menu-btn" tabIndex={skip} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
    </>
  ); };

  return (
    <>
      <header className="top" ref={bar}>
        <div className="bar" data-on={path === "/" ? "dark" : undefined} data-first={path === "/" || undefined}>{inside()}</div>
        <div className="bar" aria-hidden style={{ visibility: "hidden" }}>{inside(true)}</div>
      </header>
      <dialog ref={dialog} className="menu" aria-label="Menu" onClose={() => setOpen(false)} data-lenis-prevent>
        <div className="menu-top"><span className="wordmark"><Wordmark /></span><button type="button" className="menu-btn" onClick={() => setOpen(false)}>Close</button></div>
        <nav aria-label="Main">
          <ul>
            {links.map((l) => <li key={l.href}><Link href={l.href} aria-current={here === l.href ? "true" : undefined} className={l.href === "/#contact" ? "btn" : undefined} onClick={() => setOpen(false)}>{l.label}</Link></li>)}
          </ul>
        </nav>
        <p className="menu-end"><a href={`mailto:${PRIMARY_CONTACT_EMAIL}`}>{PRIMARY_CONTACT_EMAIL}</a><span><a href="https://www.instagram.com/botweb.development/" rel="noopener">Instagram</a><a href="https://www.linkedin.com/company/botweb/" rel="noopener">LinkedIn</a></span></p>
      </dialog>
    </>
  );
}
