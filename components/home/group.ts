"use client";

import { useSyncExternalStore } from "react";

/** The name typed in the opening. It follows the visitor to the design pages and the form, and is gone when the tab closes. */
const KEY = "botweb-group";
let group: string | null = null;
const heard = new Set<() => void>();
function read() {
  if (group === null) { try { group = sessionStorage.getItem(KEY) ?? ""; } catch { group = ""; } }
  return group;
}
export function setGroup(v: string) {
  group = v;
  try { sessionStorage.setItem(KEY, v); } catch { /* Storage can be switched off. The name still works on this page. */ }
  heard.forEach((f) => f());
}
export const useGroup = () => useSyncExternalStore((f) => { heard.add(f); return () => { heard.delete(f); }; }, read, () => "");
