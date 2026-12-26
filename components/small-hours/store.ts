import { useSyncExternalStore } from "react";
import type { Watch } from "./data";
import type { Minute } from "./strike";

/** Small values that stay the same while you walk between pages. Nothing is saved or sent. */
function box<T>(first: T) {
  let now = first;
  const hear = new Set<() => void>();
  const set = (v: T) => { now = v; hear.forEach((f) => f()); };
  const subscribe = (f: () => void) => { hear.add(f); return () => { hear.delete(f); }; };
  return { set, use: () => useSyncExternalStore(subscribe, () => now, () => first) };
}

export const sound = box(true);
export const chosenMinute = box<Minute>({ h: 3, m: 47 });
export const chosenWatch = box<Watch["slug"]>("first-sleep");
