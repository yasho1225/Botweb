"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "./data";
import { Credit } from "./credit";

/** Press the picture to bring your eye to the wall. The pointer, a finger or the arrow keys move it. */
export function Closer({ photo }: { photo: Photo }) {
  const [near, setNear] = useState(false);
  const [at, setAt] = useState({ x: 50, y: 50 });
  const aim = (e: React.PointerEvent | React.MouseEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    setAt({ x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 });
  };
  const step = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (!near || !d) return;
    e.preventDefault();
    const hold = (n: number) => Math.min(100, Math.max(0, n));
    setAt((p) => ({ x: hold(p.x + d[0]), y: hold(p.y + d[1]) }));
  };
  return (
    <figure className="closer">
      <button type="button" aria-pressed={near} onKeyDown={step} onPointerMove={(e) => near && aim(e)}
        onClick={(e) => { if (e.detail) aim(e); setNear(!near); }}>
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 900px) 200vw, 100vw" style={{ transformOrigin: `${at.x}% ${at.y}%` }} />
        <span>{near ? "Step back" : "Look closer"}</span>
      </button>
      <figcaption><Credit photo={photo} /></figcaption>
    </figure>
  );
}
