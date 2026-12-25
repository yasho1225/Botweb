"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { Moon } from "./moon";
import { clock, isWalk, nights, say } from "./sky";
import s from "./dimmer.module.css";

const never = () => () => {};

/** Worked out from where the sun and moon will really be. */
export function NextNight() {
  const live = useSyncExternalStore(never, () => true, () => false);
  const n = useMemo(() => (live ? nights(Date.now(), 45).find(isWalk) : undefined), [live]);
  return (
    <section className={s.next}>
      <div className={s.orb}>{n && <Moon lit={Math.max(n.lit, 0.035)} waxing={n.waxing} size={900} />}</div>
      <div>
        <h2 className="big">{n ? <>The next dark Saturday is {say(n.noon, { month: "long", day: "numeric" })}</> : <>The next dark Saturday</>}</h2>
        <p>{n && <>The moon is out of the way from {clock(n.from!)} to {clock(n.to!)}. We meet at the boat ramp and walk up to the meadow without flashlights.</>}</p>
        <Link href="/dimmer/nights">See every night this month</Link>
      </div>
    </section>
  );
}
