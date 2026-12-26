"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useReduced } from "./use-media";

gsap.registerPlugin(ScrollTrigger);

/** The page that is gliding, for anything that needs to move it itself. */
export const glide: { current: Lenis | null } = { current: null };

/** Lenis on GSAP's clock, so scroll-driven scenes and the page never disagree. Off for reduced motion. */
export function SmoothScroll({ lerp = 0.11, anchors = true }: { lerp?: number; anchors?: boolean }) {
  const reduced = useReduced();
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const l = new Lenis({ lerp, anchors });
    lenis.current = glide.current = l;
    l.on("scroll", ScrollTrigger.update);
    // The clock only runs while the page is gliding, so a page nobody touches costs nothing.
    let running = false, idle = 0;
    const tick = (time: number) => {
      l.raf(time * 1000);
      if (l.isScrolling) idle = 0;
      else if (++idle > 20) { running = false; gsap.ticker.remove(tick); }
    };
    const wake = () => {
      idle = 0;
      if (running) return;
      running = true;
      l.time = 0; // the time asleep must not count as one long frame
      gsap.ticker.add(tick);
    };
    l.on("virtual-scroll", wake);
    window.addEventListener("click", wake, true); // links to a place on this page glide too
    gsap.ticker.lagSmoothing(0);
    return () => {
      window.removeEventListener("click", wake, true);
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = glide.current = null;
    };
  }, [lerp, reduced, anchors]);

  // Lenis keeps its own idea of position, so tell it when a new page starts at the top.
  // The first page is left alone, so Back and reload return people to where they were.
  const shown = useRef(pathname);
  useEffect(() => {
    const moved = shown.current !== pathname;
    shown.current = pathname;
    if (moved && !window.location.hash) lenis.current?.scrollTo(0, { immediate: true, force: true });
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
