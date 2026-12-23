"use client";

import { useState } from "react";
import type { Project } from "@/lib/projects";

/** Type specimens you can write in, because everyone wants to see their own name. */
export function Specimen({ type }: { type: Project["type"] }) {
  const [text, setText] = useState("");
  return (
    <div className="specimen">
      <label>
        <span>Type your group’s name to see it in this voice</span>
        <input value={text} maxLength={40} onChange={(e) => setText(e.target.value)} placeholder="Your name here" autoComplete="off" />
      </label>
      {type.map((t, i) => (
        <figure key={t.family}>
          <p style={{ fontFamily: `var(${t.cssVar})`, fontWeight: t.weight }} data-lead={i === 0 || undefined}>{text.trim() || t.sample}</p>
          <figcaption>{t.family}. {t.role}.</figcaption>
        </figure>
      ))}
    </div>
  );
}
