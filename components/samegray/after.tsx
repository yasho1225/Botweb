"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const HOLD = 20;
/** Twenty seconds of wrong colors, then a picture with none. */
export function After() {
  const [left, setLeft] = useState<number | null>(null);
  const gray = left === 0;
  useEffect(() => {
    if (!left) return;
    const id = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  return (
    <div className="demo after">
      <div className="after-pic" data-gray={gray}>
        <Image src="/samegray/room-opposite.webp" alt="The tiled room with its colors swapped: a blue wall on the left and an orange one on the right." width={1600} height={1000} sizes="100vw" loading="eager" />
        <Image src="/samegray/room-gray.webp" alt="The same room as a gray photograph." width={1600} height={1000} sizes="100vw" loading="eager" aria-hidden={!gray} />
        <i className="fix" aria-hidden="true" />
      </div>
      <div className="demo-do">
        <p role="status">{left === null ? "Look at the dot and keep still for twenty seconds." : gray ? "Keep looking at the dot. This photograph is gray." : `Stay on the dot. About ${Math.ceil(left / 5) * 5} seconds.`}</p>
        <button className="act" onClick={() => setLeft(HOLD)}>{left === null ? "Start" : "Start again"}</button>
      </div>
    </div>
  );
}
