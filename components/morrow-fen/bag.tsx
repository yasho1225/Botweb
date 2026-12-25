"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { picture, pieces, tints, type Tint } from "./data";

type Line = { slug: string; tint: Tint; n: number };
const KEY = "morrow-fen", listeners = new Set<() => void>();
let raw = "[]";
const read = () => { try { raw = sessionStorage.getItem(KEY) ?? "[]"; } catch {} return raw; };
const parse = (s: string): Line[] => { try { return (JSON.parse(s) as Line[]).filter((l) => pieces.some((p) => p.slug === l.slug) && tints.some((t) => t.id === l.tint) && l.n > 0); } catch { return []; } };
const write = (l: Line[]) => { raw = JSON.stringify(l); try { sessionStorage.setItem(KEY, raw); } catch {} listeners.forEach((f) => f()); };
const useBag = () => parse(useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, read, () => "[]"));
const change = (slug: string, tint: Tint, by: number) => { const l = parse(read()), hit = l.find((x) => x.slug === slug && x.tint === tint); if (hit) hit.n = Math.min(12, hit.n + by); else if (by > 0) l.push({ slug, tint, n: by }); write(l.filter((x) => x.n > 0)); };

export function Nav() {
  const n = useBag().reduce((s, l) => s + l.n, 0), path = usePathname();
  return (
    <header className="nav"><Link href="/morrow-fen" className="nav-home" data-hide={path === "/morrow-fen"}>Morrow &amp; Fen</Link>
      <nav aria-label="Main"><Link href="/morrow-fen#pieces">Pieces</Link><Link href="/morrow-fen#color">Color</Link><Link href="/morrow-fen/bag" aria-current={path.endsWith("/bag") ? "page" : undefined}>Bag{n > 0 && ` (${n})`}</Link></nav>
    </header>
  );
}

/** Swatches that swap the photograph and warm the whole page with the glass's own color. */
export function PieceView({ slug }: { slug: string }) {
  const p = pieces.find((x) => x.slug === slug)!, [tint, setTint] = useState<Tint>(p.tint), [added, setAdded] = useState(false), t = tints.find((x) => x.id === tint)!;
  return (
    <div className="piece" style={{ "--wash": t.wash, "--glass": t.glass } as React.CSSProperties}>
      <div className="piece-pics">{tints.map((x) => <Image key={x.id} src={picture(slug, x.id)} alt={x.id === tint ? `${p.name} in ${x.name.toLowerCase()} glass, with the light coming through it` : ""} aria-hidden={x.id !== tint} width={960} height={1120} sizes="(max-width: 800px) 100vw, 62vw" preload={x.id === p.tint} loading={x.id === p.tint ? undefined : "lazy"} data-on={x.id === tint} />)}</div>
      <h1>{p.name}</h1>
      <div className="piece-say">
        <p className="piece-line">{p.line}</p><p>{p.more}</p><p>{p.size}</p>
        <fieldset><legend>{t.name}</legend><div className="swatches">{tints.map((x) => <label key={x.id} style={{ "--c": x.glass } as React.CSSProperties}><input type="radio" name="tint" value={x.id} checked={x.id === tint} onChange={() => { setTint(x.id); setAdded(false); }} /><span className="sr-only">{x.name}</span></label>)}</div></fieldset>
        <button type="button" onClick={() => { change(slug, tint, 1); setAdded(true); }}>Add to bag, ${p.price}</button>
        <p role="status" className="piece-note">{added && <>It’s in your bag. <Link href="/morrow-fen/bag">Take a look</Link></>}</p>
      </div>
    </div>
  );
}

export function Bag() {
  const bag = useBag(), dialog = useRef<HTMLDialogElement>(null), total = bag.reduce((s, l) => s + l.n * pieces.find((p) => p.slug === l.slug)!.price, 0);
  return (
    <div className="bag">
      <h1>{bag.length ? "Your bag" : "An empty table"}</h1>
      {bag.length === 0 ? <p className="bag-none"><Link href="/morrow-fen#pieces">Put something on it</Link></p> : (
        <>
          <ul>{bag.map((l) => { const p = pieces.find((x) => x.slug === l.slug)!, t = tints.find((x) => x.id === l.tint)!; return (
            <li key={l.slug + l.tint}><Image src={picture(l.slug, l.tint)} alt="" width={960} height={1120} sizes="(max-width: 800px) 45vw, 24vw" /><div><h2><Link href={`/morrow-fen/${l.slug}`}>{p.name}</Link></h2><p>{t.name}, ${p.price * l.n}</p><div className="count"><button type="button" onClick={() => change(l.slug, l.tint, -1)} aria-label={`One fewer ${p.name} in ${t.name}`}>−</button><span aria-live="polite">{l.n}</span><button type="button" onClick={() => change(l.slug, l.tint, 1)} aria-label={`One more ${p.name} in ${t.name}`}>+</button></div></div></li>); })}</ul>
          <div className="bag-end"><p>${total}</p><button type="button" onClick={() => dialog.current?.showModal()}>Check out</button></div>
        </>
      )}
      <dialog ref={dialog} aria-labelledby="no-sale"><h2 id="no-sale">Nothing here is for sale</h2><p>Morrow &amp; Fen is a concept website by <a href="/#work">BotWeb</a>. The glass only exists as a computer model, so there’s no checkout, no payment and nothing to post. A real shop’s would open here.</p><form method="dialog"><button>Back to the bag</button></form></dialog>
    </div>
  );
}

/** Four sheets of glass you can slide over each other. */
export function Panes() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, panes = [...el.children] as HTMLElement[];
    let held: HTMLElement | null = null, sx = 0, from = 0;
    const down = (e: PointerEvent) => { held = (e.target as HTMLElement).closest(".sheet"); if (!held) return; sx = e.clientX; from = parseFloat(held.style.getPropertyValue("--x") || "0"); held.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (held) held.style.setProperty("--x", String(from + ((e.clientX - sx) / el.clientWidth) * 100)); };
    const up = () => { held = null; };
    const key = (e: KeyboardEvent) => { const p = (e.target as HTMLElement).closest<HTMLElement>(".sheet"), d = e.key === "ArrowLeft" ? -3 : e.key === "ArrowRight" ? 3 : 0; if (p && d) { e.preventDefault(); p.style.setProperty("--x", String(parseFloat(p.style.getPropertyValue("--x") || "0") + d)); } };
    panes[0].parentElement!.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("keydown", key);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("keydown", key); };
  }, []);
  return <div className="sheets" ref={root}>{tints.map((t, i) => <button type="button" className="sheet" key={t.id} aria-label={`${t.name} glass. Use the left and right arrow keys to slide it.`} style={{ "--c": t.glass, "--i": i } as React.CSSProperties}><span>{t.name}</span></button>)}</div>;
}
