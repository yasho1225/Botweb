"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useReduced } from "@/components/shared/use-media";

export type Unit = "mi" | "km";
type Pace = { pace: number; setPace: (n: number) => void; unit: Unit; setUnit: (u: Unit) => void; moving: boolean; setMoving: (b: boolean) => void; live: React.RefObject<{ pace: number; moving: boolean }> };

export const FAST = 170, SLOW = 560;
const Ctx = createContext<Pace | null>(null);

/** The one number the whole site runs on, in seconds per kilometer. `live` is for animation loops. */
export function PaceProvider({ children }: { children: React.ReactNode }) {
  const reduced = useReduced();
  const [pace, setPace] = useState(330);
  const [unit, setUnit] = useState<Unit>("mi");
  const [wanted, setMoving] = useState<boolean | null>(null);
  const moving = wanted ?? !reduced;
  const live = useRef({ pace: 330, moving: true });
  useEffect(() => { live.current = { pace, moving }; }, [pace, moving]);
  const value = useMemo(() => ({ pace, setPace, unit, setUnit, moving, setMoving, live }), [pace, unit, moving]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePace() {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePace needs PaceProvider");
  return c;
}
