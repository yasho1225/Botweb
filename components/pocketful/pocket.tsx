"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { beans, LIMIT } from "./data";

/** The beans a visitor has picked. Kept for the length of the visit, in this browser only. */
const KEY = "pocketful";
const listeners = new Set<() => void>();
let raw = "";
const read = () => { try { raw = sessionStorage.getItem(KEY) ?? ""; } catch {} return raw; };
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export function setPocket(next: string[]) { raw = next.join(","); try { sessionStorage.setItem(KEY, raw); } catch {} listeners.forEach((f) => f()); }
export function usePocket() { return useSyncExternalStore(subscribe, read, () => "").split(",").filter((s) => beans.some((b) => b.slug === s)); }

export function Nav() {
  const picked = usePocket(), path = usePathname();
  return (
    <header className="nav">
      <Link href="/pocketful" className="nav-home" aria-current={path === "/pocketful" ? "page" : undefined}>Pocketful</Link>
      <nav aria-label="Main"><Link href="/pocketful#season">How it works</Link><Link href="/pocketful#beans">Beans</Link></nav>
      <Link href="/pocketful/pocket" className="nav-pocket" aria-label={`Your pocket, ${picked.length} of ${LIMIT}`} aria-current={path.endsWith("/pocket") ? "page" : undefined}>
        <svg viewBox="0 0 60 66" aria-hidden><path d="M4 12h52v30c0 14-14 20-26 22C18 62 4 56 4 42Z" /><path d="M4 22h52" className="stitch" /></svg>
        <span>{picked.length}</span>
      </Link>
    </header>
  );
}

export function PickButton({ slug, name }: { slug: string; name: string }) {
  const picked = usePocket(), has = picked.includes(slug), full = !has && picked.length >= LIMIT;
  return (
    <div className="pick">
      <button type="button" className="btn" disabled={full} aria-pressed={has} onClick={() => setPocket(has ? picked.filter((s) => s !== slug) : [...picked, slug])}>{has ? "Take it out again" : full ? "Your pocket is full" : "Put it in my pocket"}</button>
      <p role="status">{has ? <>{name} is in. <Link href="/pocketful/pocket">See your pocket</Link></> : full ? <Link href="/pocketful/pocket">Swap one out</Link> : null}</p>
    </div>
  );
}
