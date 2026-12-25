"use client";

import Link from "next/link";
import { useReduced } from "@/components/shared/use-media";
import { Kite } from "@/components/worlds/kite";
import s from "./long-tail.module.css";

export function Sky() {
  const reduced = useReduced();
  return (
    <section className={s.sky}>
      <Kite name="Long Tail" live reduced={reduced} />
      <h1 className="sr">Long Tail</h1>
      <div>
        <p>A kite club for people who used to love this and forgot. Sundays at two, on the hill behind the water tower.</p>
        <Link href="/long-tail/wind">How windy is it?</Link>
      </div>
    </section>
  );
}
