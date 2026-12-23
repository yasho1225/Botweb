"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useReduced } from "./use-media";

gsap.registerPlugin(ScrollTrigger);

/** Lenis on GSAP's clock, so scroll-driven scenes and the page never disagree. Off for reduced motion. */
export function SmoothScroll({ lerp = 0.11 }: { lerp?: number }) {
  const reduced = useReduced();
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const l = new Lenis({ lerp, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
    };
  }, [lerp, reduced]);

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
