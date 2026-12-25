"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { inks } from "./data";

type Id = (typeof inks)[number]["id"];
const Ctx = createContext<{ a: Id; b: Id; set: (plate: "a" | "b", id: Id) => void } | null>(null);
export const useInk = () => useContext(Ctx)!;
export const hex = (id: Id) => inks.find((i) => i.id === id)!.hex;

/** Holds the two inks for the whole site. Every page and poster prints from these. */
export function Ink({ children }: { children: ReactNode }) {
  const [pair, setPair] = useState<{ a: Id; b: Id }>({ a: "pink", b: "blue" });
  const path = usePathname();
  const value = useMemo(() => ({ ...pair, set: (plate: "a" | "b", id: Id) => setPair((p) => { const other = plate === "a" ? "b" : "a"; return p[other] === id ? { a: p.b, b: p.a } : { ...p, [plate]: id }; }) }), [pair]);
  return (
    <Ctx.Provider value={value}>
      <div className="shop" style={{ "--a": hex(pair.a), "--b": hex(pair.b) } as CSSProperties}>
        <header className="bar">
          <Link href="/ditto-ditto" className="logo" aria-label="Ditto Ditto, all posters"><span>Ditto</span><span aria-hidden>Ditto</span></Link>
          <nav aria-label="Main"><Link href="/ditto-ditto" aria-current={path === "/ditto-ditto" ? "page" : undefined}>Posters</Link><Link href="/ditto-ditto/press" aria-current={path.endsWith("/press") ? "page" : undefined}>Print your own</Link></nav>
        </header>
        {children}
        <div className="wells" role="group" aria-label="Choose the two inks">
          {(["a", "b"] as const).map((plate) => (
            <fieldset key={plate}><legend>{plate === "a" ? "First ink" : "Second ink"}</legend>
              {inks.map((i) => <label key={i.id} title={i.name}><input type="radio" name={`ink-${plate}`} checked={pair[plate] === i.id} onChange={() => value.set(plate, i.id)} /><i style={{ background: i.hex }} /><span className="sr-only">{i.name}</span></label>)}
            </fieldset>
          ))}
        </div>
      </div>
    </Ctx.Provider>
  );
}
