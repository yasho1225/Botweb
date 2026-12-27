"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { sound } from "./store";
import { hush, play, total, type Minute, type Voice } from "./strike";

/** Strikes a minute and reports how far it has got. Pressing again while it strikes goes straight to the end. */
export function useStrike(voice: Voice) {
  const on = sound.use();
  const [time, setTime] = useState<Minute | null>(null);
  const [lit, setLit] = useState(0);
  const [busy, setBusy] = useState(false);
  const mine = useRef(false);
  useEffect(() => () => { if (mine.current) hush(); }, []);
  const strike = useCallback((t: Minute) => {
    if (mine.current) { hush(); return; }
    setTime(t); setLit(0); setBusy(true);
    play(t, voice, { sound: on, onStrike: setLit, onEnd: () => { mine.current = false; setLit(total(t)); setBusy(false); } });
    mine.current = true;
  }, [voice, on]);
  return { time, lit, busy, strike };
}

export const now = (): Minute => { const d = new Date(); return { h: d.getHours(), m: d.getMinutes() }; };
