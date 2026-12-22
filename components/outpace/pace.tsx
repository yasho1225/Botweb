"use client";

import { useState } from "react";
import { useReduced } from "@/components/shared/use-media";
import { clock, KM_PER_MILE } from "./data";

export type Unit = "mi" | "km";
const FAST = 170, SLOW = 560;

/** Pace in seconds per kilometer, the unit it is shown in, and whether the lap is running. */
export function usePace() {
  const reduced = useReduced();
  const [pace, setPace] = useState(330);
  const [unit, setUnit] = useState<Unit>("mi");
  const [wanted, setMoving] = useState<boolean | null>(null);
  return { pace, setPace, unit, setUnit, moving: wanted ?? !reduced, setMoving };
}

export function PaceSlider({ id, pace, unit, onChange }: { id: string; pace: number; unit: Unit; onChange: (n: number) => void }) {
  const shown = clock(unit === "mi" ? pace * KM_PER_MILE : pace);
  return (
    <span className="pace">
      <label htmlFor={id} className="sr">Your pace, slow to fast</label>
      <span aria-hidden>Slower</span>
      {/* Reversed so that dragging right always means faster. */}
      <input id={id} type="range" min={-SLOW} max={-FAST} step={5} value={-pace} aria-valuetext={`${shown} per ${unit === "mi" ? "mile" : "kilometer"}`} onChange={(e) => onChange(-Number(e.target.value))} />
      <span aria-hidden>Faster</span>
    </span>
  );
}
