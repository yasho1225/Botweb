"use client";

import { useMemo, useSyncExternalStore } from "react";
import s from "./backlot.module.css";

const never = () => () => {};
const jobs = [
  ["Mend the frames, drink something hot", "Go through the seed catalogs, argue about beans"], ["Sharpen tools, sort the seed box", "Prune the vine"], ["Turn the compost", "Sow the first peas"],
  ["Fill the beds", "Plant out greens"], ["Put up the bean arch", "Sow squash, thin carrots"], ["Weed and mulch", "Eat strawberries, water"], ["Water early, tie up tomatoes", "Pick beans, all of us"],
  ["Pick, and pick again", "Make sauce on the camp stove"], ["Save seeds", "Pull the beans, sow spinach"], ["Plant garlic", "Bring in the squash"], ["Mulch with leaves", "Cover the greens"], ["Wrap the tap", "Cut the last kale"],
];

/** The next four Saturdays, whenever this is read. */
export function Dates() {
  const live = useSyncExternalStore(never, () => true, () => false);
  const list = useMemo(() => {
    if (!live) return [];
    const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
    return Array.from({ length: 4 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i * 7); return x; });
  }, [live]);
  return <ol className={s.dates}>{list.map((d, i) => <li key={d.getTime()}><b>{d.toLocaleDateString("en-US", { month: "long", day: "numeric" })}</b><span>{i === 3 ? "Potluck after. Bring a fork." : jobs[d.getMonth()][i % 2] + "."}</span></li>)}</ol>;
}
