"use client";

import gsap from "gsap";
import { useEffect, useRef, type ReactNode } from "react";

const ID = "sheet-cover";

/**
 * Leaves BotWeb for a showcase site. A sheet of that site's own color grows out of
 * the link and fills the window; the showcase opens on the same color, so the two
 * separate documents read as one movement.
 */
export function EnterLink({ href, color, className, children, from, quiet }: { href: string; color: string; className?: string; children: ReactNode; from?: string; /** Repeats a link that is already in words beside it. */ quiet?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <a
      ref={ref}
      href={href}
      className={className}
      {...(quiet ? { tabIndex: -1, "aria-hidden": true } : {})}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        const origin = (from && ref.current?.closest(from)) || ref.current!;
        const r = origin.getBoundingClientRect();
        const el = document.createElement("div");
        el.id = ID;
        el.style.cssText = `position:fixed;inset:0;z-index:100;background:${color};`;
        const t = Math.max(0, r.top), l = Math.max(0, r.left);
        const b = Math.max(0, innerHeight - r.bottom), rr = Math.max(0, innerWidth - r.right);
        document.body.append(el);
        gsap.fromTo(
          el,
          { clipPath: `inset(${t}px ${rr}px ${b}px ${l}px)` },
          { clipPath: "inset(0px 0px 0px 0px)", duration: 0.55, ease: "power4.inOut", onComplete: () => window.location.assign(href) },
        );
      }}
    >
      {children}
    </a>
  );
}

/** Clears the cover if the visitor comes back with the browser's Back button. */
export function SheetArrival() {
  useEffect(() => {
    const clear = () => document.getElementById(ID)?.remove();
    window.addEventListener("pageshow", clear);
    return () => window.removeEventListener("pageshow", clear);
  }, []);
  return null;
}
