"use client";

import { useSyncExternalStore } from "react";

/** The name typed in the opening. The form at the end starts with it, so nobody types it twice. */
let group = "";
const heard = new Set<() => void>();
export function setGroup(v: string) { group = v; heard.forEach((f) => f()); }
export const useGroup = () => useSyncExternalStore((f) => { heard.add(f); return () => { heard.delete(f); }; }, () => group, () => "");
