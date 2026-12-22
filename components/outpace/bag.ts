"use client";

import { useSyncExternalStore } from "react";

export type Item = { slug: string; size: string; qty: number };
const KEY = "outpace-bag";
const EMPTY: Item[] = [];
let cache: Item[] | null = null;
const subs = new Set<() => void>();

const valid = (x: unknown): x is Item => !!x && typeof x === "object" && typeof (x as Item).slug === "string" && typeof (x as Item).size === "string" && Number.isInteger((x as Item).qty) && (x as Item).qty > 0;
function read(): Item[] {
  if (cache) return cache;
  try { const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); cache = Array.isArray(raw) ? raw.filter(valid) : EMPTY; } catch { cache = EMPTY; }
  return cache;
}
function write(next: Item[]) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: the bag lasts for this visit */ }
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  const other = (e: StorageEvent) => { if (e.key === KEY) { cache = null; f(); } };
  subs.add(f);
  window.addEventListener("storage", other);
  return () => { subs.delete(f); window.removeEventListener("storage", other); };
}

export const useBag = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export function changeQty(slug: string, size: string, by: number) {
  const now = read();
  const has = now.some((i) => i.slug === slug && i.size === size);
  write((has ? now.map((i) => (i.slug === slug && i.size === size ? { ...i, qty: Math.min(9, i.qty + by) } : i)) : [...now, { slug, size, qty: by }]).filter((i) => i.qty > 0));
}
export const emptyBag = () => write(EMPTY);
export const openBag = () => window.dispatchEvent(new Event("outpace:bag"));
