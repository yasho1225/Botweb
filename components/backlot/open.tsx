"use client";

import Link from "next/link";
import { useReduced } from "@/components/shared/use-media";
import { Wall } from "@/components/worlds/wall";
import { beds } from "./beds";
import s from "./backlot.module.css";

const words = ["No", "One", "Two", "Three", "Four", "Five"];

export function Open() {
  const reduced = useReduced(), free = beds.filter((b) => !b.who).length;
  return (
    <section className={s.open}>
      <Wall name="Backlot" live reduced={reduced} />
      <h1 className="sr">Backlot</h1>
      <div>
        <p>It was a parking lot. Now it’s eighteen beds, a hose, and people who know each other’s names.</p>
        <Link href="/backlot/beds">{words[free]} beds are free</Link>
      </div>
    </section>
  );
}
