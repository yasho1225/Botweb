"use client";

import type { Project } from "@/lib/projects";
import { setGroup, useGroup } from "./group";

/** The site's typefaces, set in whatever name was typed on the home page. */
export function Specimen({ type }: { type: Project["type"] }) {
  const text = useGroup();
  return (
    <>
      <label><span>Your group’s name, in this typeface</span><input value={text} maxLength={60} onChange={(e) => setGroup(e.target.value)} placeholder="Type it here" autoComplete="organization" /></label>
      {type.map((t) => (
        <figure key={t.family}>
          <p style={{ fontFamily: `var(${t.cssVar})`, fontWeight: t.weight }}>{text.trim() || t.sample}</p>
          <figcaption>{t.family}</figcaption>
        </figure>
      ))}
    </>
  );
}
