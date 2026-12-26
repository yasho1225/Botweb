"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { glide } from "@/components/shared/smooth-scroll";
import { townLink } from "./town-link";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where a link to a section should stop: its own top, or the part of it people came for (data-land) on tall windows. */
function stopAt(el: HTMLElement) {
  const part = innerWidth / innerHeight < 0.95 ? el.querySelector<HTMLElement>("[data-land]") : null;
  const bar = document.querySelector<HTMLElement>(".top")?.offsetHeight ?? 0;
  return Math.max(0, Math.round((part ?? el).getBoundingClientRect().top + scrollY - (part ? bar - 1 : 0)));
}

function go(el: HTMLElement, calm: boolean) {
  const top = stopAt(el), lenis = glide.current, near = Math.abs(top - scrollY) < innerHeight * 1.3;
  const land = () => {
    lenis?.stop(); lenis?.start(); // whatever was still gliding ends here
    window.scrollTo({ top, behavior: "instant" });
    lenis?.resize(); lenis?.scrollTo(top, { immediate: true, force: true });
    townLink.land();
    window.dispatchEvent(new Event("botweb:landed"));
    el.tabIndex = -1; el.focus({ preventScroll: true }); // the next Tab carries on from here
  };
  if (near && lenis && !calm) { lenis.scrollTo(top, { duration: 0.6, easing: (t) => 1 - (1 - t) ** 4, force: true, onComplete: () => { el.tabIndex = -1; el.focus({ preventScroll: true }); } }); return; }
  // Further away than that, nobody wants to watch the whole town go by. The two views dissolve into each other.
  if (document.startViewTransition && !reduced() && !calm) document.startViewTransition(land); else land();
}

/** Links to a section go there directly. On the way the page changes once, instead of playing every scene in between. */
export function Arrive() {
  const path = usePathname();
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.classList.contains("skip")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      const el = url.hash ? document.getElementById(url.hash.slice(1)) : document.getElementById("main");
      if (!el) return;
      e.preventDefault();
      if (url.href !== location.href) history.pushState(null, "", url);
      a.closest("dialog")?.close();
      go(el, false);
    };
    window.addEventListener("click", click, true);
    return () => window.removeEventListener("click", click, true);
  }, []);
  // Coming in from another page with a section in the address.
  useEffect(() => {
    const id = location.hash.slice(1), kind = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    if (!id || (performance.now() < 4000 && kind !== "navigate")) return; // Back and reload return people to where they were
    const t = window.setTimeout(() => { const el = document.getElementById(id); if (el) go(el, true); }, 60);
    return () => window.clearTimeout(t);
  }, [path]);
  return null;
}
