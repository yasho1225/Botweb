"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useReduced } from "@/components/shared/use-media";
import type { CourtId } from "./places";
import { Yard, type YardState } from "./yard";

const YardContext = createContext<Yard | null>(null);
export const useYard = () => useContext(YardContext);

const START: YardState = { ready: false, failed: false, near: "A", aside: false, moved: false, walking: false };
const nothing = () => () => {};
export function useYardState() {
  const yard = useYard();
  return useSyncExternalStore(yard?.subscribe ?? nothing, () => yard?.state ?? START, () => START);
}

const COURT_OF: Record<string, CourtId> = { sign: "A", sun: "B", swallow: "C", triangle: "D" };
const firstCourt = (path: string): CourtId => COURT_OF[path.split("/work/")[1] ?? ""] ?? (path.endsWith("/start") ? "E" : "A");

/** One yard behind every page. The pages only say where to stand in it. */
export function YardView({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [yard, setYard] = useState<Yard | null>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReduced();
  const path = usePathname();
  const start = useRef(path);

  useEffect(() => {
    let y: Yard;
    try { y = new Yard(canvas.current!, reduced); } catch { queueMicrotask(() => setFailed(true)); return; }
    y.resize();
    const ro = new ResizeObserver(() => y.resize());
    ro.observe(canvas.current!);
    y.load(firstCourt(start.current)).catch(() => setFailed(true));
    queueMicrotask(() => setYard(y));
    return () => { ro.disconnect(); setYard(null); y.dispose(); };
  }, [reduced]);

  return (
    <YardContext.Provider value={yard}>
      <Backdrop failed={failed} home={path === "/one-eye-shut"} court={firstCourt(path)}>
        <canvas key={String(reduced)} ref={canvas} aria-hidden="true" />
      </Backdrop>
      {children}
    </YardContext.Provider>
  );
}

function Backdrop({ failed, home, court, children }: { failed: boolean; home: boolean; court: CourtId; children: React.ReactNode }) {
  const { ready, near, walking } = useYardState();
  return (
    <div className="yard" data-ready={ready || undefined} data-failed={failed || undefined} data-near={near} data-walking={walking || undefined} data-court={court}>
      {(home || failed) && (
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet="/one-eye-shut/first-tall.webp" />
          <img src="/one-eye-shut/first.webp" alt="" fetchPriority="high" />
        </picture>
      )}
      {children}
    </div>
  );
}

/** Drag anywhere on the scene to step off the spot. Let go and you walk back, unless `stay` is set. */
export function useGrab(stay = false) {
  const yard = useYard();
  const reduced = useReduced();
  return useMemo(() => grabber(yard, stay, reduced), [yard, stay, reduced]);
}

function grabber(yard: Yard | null, stay: boolean, reduced: boolean) {
  let start: { x: number; y: number; ox: number; oy: number } | null = null, rest = 0;
  const clamp = (v: number, a: number) => Math.min(a, Math.max(-a, v));
  return {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      if (!yard || e.button || (e.target as Element).closest("a, button, input, label, form, p, h1, h2")) return;
      const o = yard.offset;
      start = { x: e.clientX, y: e.clientY, ox: o.x, oy: o.y };
      e.currentTarget.dataset.held = "";
      if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      if (!yard) return;
      const w = window.innerWidth;
      if (start) {
        const x = clamp(start.ox - ((e.clientX - start.x) / w) * 7, 4.2), y = e.pointerType === "mouse" ? clamp(start.oy + ((e.clientY - start.y) / w) * 5, 1.6) : 0;
        yard.step({ x, y, z: 0 }, { aside: stay });
      } else if (e.pointerType === "mouse" && !reduced && !yard.state.aside && !stay) {
        // a small lean while the pointer moves; hold still and the picture is whole again
        yard.step({ x: (e.clientX / w - 0.5) * 0.55, y: 0, z: 0 }, { soft: true });
        window.clearTimeout(rest);
        rest = window.setTimeout(() => { if (!start && !yard.state.aside) yard.step({ x: 0, y: 0, z: 0 }, { soft: true }); }, 350);
      }
    },
    onPointerUp: end, onPointerCancel: end, onPointerLeave: (e: React.PointerEvent<HTMLElement>) => { if (!start) window.clearTimeout(rest); if (!start && yard && !yard.state.aside && !stay) yard.step({ x: 0, y: 0, z: 0 }, { soft: true }); else if (e.pointerType !== "mouse") end(e); },
  };
  function end(e: React.PointerEvent<HTMLElement>) {
    if (!start) return;
    start = null;
    delete e.currentTarget.dataset.held;
    if (!stay) yard?.step({ x: 0, y: 0, z: 0 });
  }
}

const ASIDE: Record<CourtId, [number, number, number]> = { A: [3.6, 0.9, 0.3], B: [3.4, 1.2, 0.5], C: [3.4, 0, 0], D: [3.9, 0, 0.2], E: [-3.4, 1, 0.2] };
/** The same move without a mouse: one button that walks you off the spot and back. */
export function StepAside({ court }: { court: CourtId }) {
  const yard = useYard();
  const { aside, near, ready } = useYardState();
  const on = aside && near === court;
  const [x, y, z] = ASIDE[court];
  return (
    <button type="button" className="btn" disabled={!ready} aria-pressed={on} onClick={() => yard?.step(on ? { x: 0, y: 0, z: 0 } : { x, y, z }, { aside: !on, soft: true })}>
      <span className="swap"><span data-on={!on || undefined}>Step aside</span><span data-on={on || undefined}>Stand on the spot</span></span>
    </button>
  );
}
