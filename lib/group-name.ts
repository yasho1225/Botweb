import { useSyncExternalStore } from "react";

/** The name a visitor tried on in the opening, so the request form can start with it. Kept in memory only. */
let name = "";
const listeners = new Set<() => void>();

export function setGroupName(next: string) {
  name = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const useGroupName = () => useSyncExternalStore(subscribe, () => name, () => "");
