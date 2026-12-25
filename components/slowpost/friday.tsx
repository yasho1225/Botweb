"use client";

import { useSyncExternalStore } from "react";

const next = () => { const d = new Date(); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); return d.toLocaleDateString("en-US", { month: "long", day: "numeric" }); };
/** The date the next bundle would go out. */
export function Friday() {
  const day = useSyncExternalStore(() => () => {}, next, () => "");
  return <>Friday{day && <>, {day}</>}</>;
}
