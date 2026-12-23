"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { changeQty, emptyBag, useBag } from "./bag";
import { shoes } from "./data";

/** Plain navigation and the bag. */
export function Bar() {
  const bag = useBag();
  const count = bag.reduce((n, i) => n + i.qty, 0);
  const dialog = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const empty = bag.length === 0;
  // The button that was pressed is gone after checkout or removing the last pair, so focus goes to the heading.
  useEffect(() => { if (dialog.current?.open && (done || empty) && !dialog.current.contains(document.activeElement)) title.current?.focus(); }, [done, empty]);

  useEffect(() => {
    const open = () => { setDone(false); if (!dialog.current?.open) dialog.current?.showModal(); };
    window.addEventListener("outpace:bag", open);
    return () => window.removeEventListener("outpace:bag", open);
  }, []);

  return (
    <>
      <header className="bar">
        <Link href="/outpace" className="bar-logo">Outpace</Link>
        <a target="_top" href="/work/outpace" className="bar-by">Concept by BotWeb</a>
        <nav aria-label="Main"><Link href="/outpace#shoes">Shoes</Link><Link href="/outpace#pace"><span className="bar-wide">Your pace</span><span className="bar-thin">Pace</span></Link><button type="button" onClick={() => { setDone(false); dialog.current?.showModal(); }}>Bag<b key={count} data-n={count}>{count}<span className="sr"> items</span></b></button></nav>
      </header>
      <dialog ref={dialog} className="bag" aria-labelledby="bag-t" data-lenis-prevent onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="bag-in">
          <div className="bag-top"><h2 id="bag-t" ref={title} tabIndex={-1}>{done ? "That’s the finish." : "Bag"}</h2><button type="button" onClick={() => dialog.current?.close()}>Close</button></div>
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
              <button type="button" className="kick" onClick={() => { emptyBag(); setDone(true); }}>Check out</button>
              <p className="bag-note">Concept shop. Nothing is for sale. Your bag is kept in this browser only.</p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
