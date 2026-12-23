"use client";

import Image from "next/image";
import { useState } from "react";
import { materials } from "./data";

export function Materials({ only }: { only?: string[] }) {
  const list = only ? materials.filter((m) => only.includes(m.slug)) : materials;
  const [open, setOpen] = useState(list[0].slug);
  return (
    <div className="mats">
      {list.map((m) => (
        <button key={m.slug} type="button" className="mat" aria-expanded={open === m.slug} onClick={() => setOpen(m.slug)}
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--mx", `${((e.clientX - b.left) / b.width) * 100}%`);
            e.currentTarget.style.setProperty("--my", `${((e.clientY - b.top) / b.height) * 100}%`);
          }}>
          <Image src={`/form-field/tex-${m.slug}.webp`} alt="" fill sizes="(max-width: 900px) 100vw, 55vw" />
          <span className="mat-text"><strong>{m.name}</strong><span>{m.text}</span></span>
        </button>
      ))}
    </div>
  );
}
