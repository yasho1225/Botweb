"use client";

import { useRef } from "react";

export type LessonText = { title: string; ages: string; bring: string; steps: string[]; ask: string; picture: "gray" | "hole" | "edge" };

/** One lesson, which prints alone on one sheet. */
export function Lesson({ lesson }: { lesson: LessonText }) {
  const root = useRef<HTMLElement>(null);
  function print() {
    const el = root.current!;
    el.dataset.print = "true";
    window.addEventListener("afterprint", () => { delete el.dataset.print; }, { once: true });
    window.print();
  }
  return (
    <article className="lesson" ref={root}>
      <div className={`sheet ${lesson.picture}`} aria-hidden="true">
        {lesson.picture === "gray" && <><div><i /></div><div><i /></div></>}
        {lesson.picture === "hole" && <><b className="cross" /><i className="dot" /></>}
        {lesson.picture === "edge" && ["80", "60", "40", "20", "0"].map((d) => <span key={d}>{d}°</span>)}
      </div>
      <div className="lesson-say">
        <h2>{lesson.title}</h2>
        <p>{lesson.ages}. Bring {lesson.bring}.</p>
        <ol>{lesson.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <p className="asks">{lesson.ask}</p>
        <button className="act" onClick={print}>Print this sheet</button>
      </div>
    </article>
  );
}
