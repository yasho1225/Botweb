"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { useName } from "./name";
import type { SignScene } from "./scene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The hill, fixed behind the page. Sections with a solid background cover it, and it rests while they do. */
export function Stage() {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<SignScene | null>(null);
  const [ready, setReady] = useState(false);
  const reduced = useReduced(), { name } = useName(), latest = useRef(name);

  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        // The picture underneath shows until the live hill is ready, and stays if it never is.
        const [{ createSign }, font] = await Promise.all([import("./scene"), fetch("/fonts/sign.json").then((r) => r.json())]);
        if (gone) return;
        const root = document.documentElement;
        const s = createSign(host.current!, canvas.current!, font, { reduced, onBox: (b) => { for (const k of ["left", "top", "right", "bottom"] as const) root.style.setProperty(`--sign-${k}`, `${Math.round(b[k])}px`); } });
        if (!s) return;
        s.setName(latest.current); scene.current = s; setReady(true);
      } catch { /* The picture stays. */ }
    })();
    return () => { gone = true; scene.current?.destroy(); scene.current = null; setReady(false); };
  }, [reduced]);

  useEffect(() => { latest.current = name; const id = setTimeout(() => scene.current?.setName(name), 280); return () => clearTimeout(id); }, [name]);

  useGSAP(() => {
    if (!ready) return;
    const s = scene.current!, seen = new Set<string>();
    const eye = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) seen.add(e.target.id); else seen.delete(e.target.id); });
      if (seen.size) s.setNight(!seen.has("open"));
      s.setRunning(seen.size > 0 && !document.hidden);
    });
    for (const id of ["open", "request"]) { const el = document.getElementById(id); if (el) eye.observe(el); }
    ScrollTrigger.create({
      trigger: "#open", start: "top top", end: "bottom bottom",
      onUpdate: (t) => s.setWalk(reduced ? Math.round(t.progress) : gsap.utils.clamp(0, 1, (t.progress - 0.08) / 0.72)),
      onRefresh: (t) => s.setWalk(reduced ? Math.round(t.progress) : gsap.utils.clamp(0, 1, (t.progress - 0.08) / 0.72)),
    });
    if (!reduced) {
      // Words leave before the sign reaches them, and arrive once it has cleared.
      gsap.to(".front > *", { opacity: 0, ease: "none", scrollTrigger: { trigger: "#open", start: "top top", end: () => `+=${innerHeight * 0.32}`, scrub: true } });
      gsap.fromTo(".request-top h2", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: "#request", start: "top 26%", end: "top 4%", scrub: true } });
    }
    const rest = () => { if (document.hidden) s.setRunning(false); else if (seen.size) s.setRunning(true); };
    document.addEventListener("visibilitychange", rest);
    return () => { eye.disconnect(); document.removeEventListener("visibilitychange", rest); };
  }, [ready, reduced]);

  return <div className="stage" ref={host} data-live={ready || undefined} aria-hidden><canvas ref={canvas} /></div>;
}
