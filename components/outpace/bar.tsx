"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { changeQty, emptyBag, useBag } from "./bag";
import { clock, KM_PER_MILE, shoes } from "./data";
import { FAST, SLOW, usePace } from "./pace";

export function PaceSlider({ id, big = false }: { id: string; big?: boolean }) {
  const { pace, setPace, unit } = usePace();
  const shown = clock(unit === "mi" ? pace * KM_PER_MILE : pace);
  return (
    <span className={big ? "pace pace-big" : "pace"} style={{ "--p": (SLOW - pace) / (SLOW - FAST) } as React.CSSProperties}>
      <label htmlFor={id} className="sr">Your pace, slow to fast</label>
      {/* Reversed so that dragging right always means faster. */}
      <input id={id} type="range" min={-SLOW} max={-FAST} step={5} value={-pace} aria-valuetext={`${shown} per ${unit === "mi" ? "mile" : "kilometer"}`} onChange={(e) => setPace(-Number(e.target.value))} />
      {!big && <output htmlFor={id}>{shown}<small>/{unit}</small></output>}
    </span>
  );
}

/** The navigation is a cockpit: pace on the left, places on the right, always in reach of a thumb. */
export function Bar() {
  const { moving, setMoving } = usePace();
  const bag = useBag();
  const count = bag.reduce((n, i) => n + i.qty, 0);
  const dialog = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const open = () => { setDone(false); if (!dialog.current?.open) dialog.current?.showModal(); };
    window.addEventListener("outpace:bag", open);
    return () => window.removeEventListener("outpace:bag", open);
  }, []);

  return (
    <>
      <header className="bar">
        <Link href="/outpace" className="bar-logo">OUTPACE</Link>
        <button type="button" className="bar-go" aria-pressed={!moving} onClick={() => setMoving(!moving)}>
          <svg viewBox="0 0 20 20" aria-hidden>{moving ? <path d="M3 2h5v16H3zM12 2h5v16h-5z" /> : <path d="M4 1l14 9-14 9z" />}</svg>
          <span>{moving ? "Stand still" : "Run"}</span>
        </button>
        <PaceSlider id="pace-bar" />
        <nav aria-label="Main"><Link href="/outpace#shoes">Shoes</Link><button type="button" onClick={() => { setDone(false); dialog.current?.showModal(); }}>Bag<b key={count} data-n={count}>{count}<span className="sr"> items</span></b></button></nav>
      </header>
      <dialog ref={dialog} className="bag" aria-labelledby="bag-t" data-lenis-prevent onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="bag-in">
          <div className="bag-top"><h2 id="bag-t">{done ? "Finish line." : "Bag"}</h2><button type="button" onClick={() => dialog.current?.close()}>Close</button></div>
          {done ? (
            <div className="bag-done"><p>This is as far as the course goes. Outpace is a concept, so nothing was ordered, charged or sent. Good run, though.</p><a className="kick" target="_top" href="/work/outpace">How BotWeb made this</a></div>
          ) : bag.length === 0 ? (
            <div className="bag-done"><p>Nothing in here yet. Lightest bag you’ll ever run with.</p></div>
          ) : (
            <>
              <ul>
                {bag.map((i) => {
                  const s = shoes.find((x) => x.slug === i.slug);
                  if (!s) return null;
                  return (
                    <li key={i.slug + i.size}>
                      <span className="bag-img" style={{ background: s.bg }}><Image src={`/outpace/${s.img}-side.webp`} alt="" width={1400} height={803} sizes="160px" /></span>
                      <span><strong>{s.name}</strong>US {i.size}</span>
                      <span className="bag-q"><button type="button" aria-label={`One less ${s.name}, size ${i.size}`} onClick={() => changeQty(i.slug, i.size, -1)}>−</button><span aria-live="polite">{i.qty}</span><button type="button" disabled={i.qty >= 9} aria-label={`One more ${s.name}, size ${i.size}`} onClick={() => changeQty(i.slug, i.size, 1)}>+</button></span>
                    </li>
                  );
                })}
              </ul>
              <button type="button" className="kick" onClick={() => { emptyBag(); setDone(true); }}>Cross the line</button>
              <p className="bag-note">Concept shop. Nothing is for sale. Your bag is kept in this browser only.</p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
