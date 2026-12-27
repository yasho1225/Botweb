"use client";

import { useSyncExternalStore } from "react";
import { watches } from "./data";
import { Score } from "./score";
import { now, useStrike } from "./use-strike";

const never = () => () => {};
/** On phones that can buzz, the strikes can be felt. Elsewhere the same button shows them. */
export function FeelIt() {
  const can = useSyncExternalStore(never, () => "vibrate" in navigator && window.matchMedia("(pointer: coarse)").matches, () => false);
  const { time, lit, busy, strike } = useStrike(watches[0].voice);
  return <div className="feel-it"><button type="button" className="press" onClick={() => strike(now())}>{busy ? "Stop" : can ? "Feel the time on this phone" : "See the strikes"}</button><div>{time && <Score time={time} lit={lit} />}</div></div>;
}
