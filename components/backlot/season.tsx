"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import s from "./backlot.module.css";

const months = ["March", "April", "May", "June", "July", "August", "September", "October", "November", "December", "January", "February"];
// Each crop, the months it's picked (1 is January), and its photograph if we have one.
const crops: [string, number[], string?][] = [
  ["Kale", [1, 2, 3, 4, 10, 11, 12]], ["radishes", [4, 5, 6, 9, 10]], ["peas", [5, 6]], ["tomatoes", [7, 8, 9, 10], "tomatoes"], ["leeks", [1, 2, 3, 10, 11, 12]],
  ["strawberries", [5, 6]], ["beans", [7, 8, 9]], ["corn", [7, 8], "corn"], ["mint", [4, 5, 6, 7, 8, 9, 10], "herbs"], ["beets", [6, 7, 9, 10, 11], "beets"],
  ["spinach", [3, 4, 5, 10, 11]], ["peppers", [7, 8, 9, 10], "corn"], ["cabbage", [1, 5, 6, 10, 11, 12], "cabbage"], ["eggplant", [7, 8, 9], "eggplant"], ["garlic", [6, 7]],
  ["carrots", [1, 2, 6, 7, 9, 10, 11, 12]], ["squash", [7, 8, 9]], ["basil", [6, 7, 8, 9], "herbs"],
];
const shots = [["tomatoes", "Two people passing a bowl of cherry tomatoes"], ["beets", "Beets, just pulled"], ["eggplant", "A hand reaching for a small eggplant"], ["cabbage", "A cabbage in brown paper"], ["corn", "Corn, peppers and tomatoes in a bowl"], ["herbs", "A basket of cut herbs on the wood chips"]] as const;
const first: Record<number, string> = { 3: "cabbage", 4: "herbs", 5: "cabbage", 6: "beets", 7: "tomatoes", 8: "corn", 9: "eggplant", 10: "tomatoes", 11: "beets", 12: "cabbage", 1: "cabbage", 2: "cabbage" };
const never = () => () => {};

/** A year of picking. Scrolling turns the months and the words that are ripe light up. */
export function Season() {
  const wrap = useRef<HTMLElement>(null);
  const [at, setAt] = useState(4);
  const [over, setOver] = useState<string | null>(null);
  const now = useSyncExternalStore(never, () => new Date().getMonth(), () => -1);
  useEffect(() => {
    const read = () => { const r = wrap.current!.getBoundingClientRect(), p = -r.top / (r.height - window.innerHeight); setAt(Math.min(11, Math.max(0, Math.floor(p * 12)))); };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  const go = (i: number) => { const el = wrap.current!; window.scrollTo({ top: el.offsetTop + ((i + 0.5) / 12) * (el.offsetHeight - window.innerHeight), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const month = ((at + 2) % 12) + 1, shot = over ?? first[month];
  const ready = crops.filter((c) => c[1].includes(month)).map((c) => c[0].toLowerCase());
  return (
    <section ref={wrap} className={s.season} aria-labelledby="season">
      <div>
        <h2 id="season">Ready to pick in {months[at]}</h2>
        <p className="sr" aria-live="polite">{ready.join(", ")}</p>
        <p className={s.crops} aria-hidden>
          {crops.map(([c, m, img], i) => <span key={c} data-ripe={m.includes(month) || undefined} onPointerEnter={() => setOver(img && m.includes(month) ? img : null)} onPointerLeave={() => setOver(null)}>{c}{i < crops.length - 1 ? ", " : "."}</span>)}
        </p>
        <div className={s.shot}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {shots.map(([n, alt]) => <img key={n} src={`/backlot/${n}-900.webp`} srcSet={`/backlot/${n}-450.webp 450w, /backlot/${n}-900.webp 900w`} sizes="(max-width: 899px) 40vw, 26vw" alt={shot === n ? alt : ""} data-on={shot === n || undefined} loading="lazy" />)}
        </div>
        <div className={s.months} role="group" aria-label="Month">
          {months.map((m, i) => <button key={m} type="button" aria-pressed={i === at} onClick={() => go(i)} aria-label={m}>{m.slice(0, 3)}{(i + 2) % 12 === now && <i>now</i>}</button>)}
        </div>
      </div>
    </section>
  );
}
