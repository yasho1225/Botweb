"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { beans, LIMIT } from "./data";
import { setPocket, usePocket } from "./pocket";

/** The reservation. It behaves like the real thing and goes nowhere, which it says. */
export function Reserve() {
  const picked = usePocket().map((s) => beans.find((b) => b.slug === s)!), [done, setDone] = useState(""), [name, setName] = useState(""), [day, setDay] = useState("Saturday morning"), [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!name.trim()) { setErr("Tell us a name to write on the pocket."); document.getElementById("pname")?.focus(); return; } setDone(name.trim()); };
  return (
    <div className="mine">
      <div className="mine-pocket">
        <div className="mine-beans">{picked.map((b, i) => <Image key={b.slug} src={`/pocketful/${b.slug}.webp`} alt={b.name} width={b.w} height={b.h} sizes="30vw" style={{ "--i": i } as React.CSSProperties} />)}</div>
        <svg viewBox="0 0 600 560" aria-hidden><path d="M20 20h560v300c0 140-150 200-280 226C170 520 20 460 20 320Z" /><path className="stitch" d="M40 72h520M40 40h520M42 40v280c0 124 138 180 258 204c120-24 258-80 258-204V40" />{(done || name) && <text x="300" y="330" textAnchor="middle" textLength={(done || name).length > 11 ? 440 : undefined} lengthAdjust="spacingAndGlyphs">{(done || name).slice(0, 18)}</text>}</svg>
      </div>
      <div className="mine-form">
        {done ? (
          <div role="status" tabIndex={-1}><h1>All set, {done}.</h1><p>If this were a real library, {picked.map((p) => p.name).join(" and ")} would be waiting for you on {day}. It isn’t, so nothing was sent or saved. Pocketful is a concept by <a href="/#work">BotWeb</a>.</p><button className="btn" type="button" onClick={() => { setPocket([]); setDone(""); setName(""); }}>Empty my pocket</button></div>
        ) : picked.length === 0 ? (
          <><h1>Nothing in here yet</h1><p>Your pocket holds up to three kinds of bean.</p><Link className="btn" href="/pocketful#beans">Pick some beans</Link></>
        ) : (
          <><h1>Your pocket</h1>
            <ul>{picked.map((b) => <li key={b.slug}><Link href={`/pocketful/${b.slug}`}>{b.name}</Link><button type="button" onClick={() => setPocket(picked.filter((p) => p !== b).map((p) => p.slug))} aria-label={`Take out ${b.name}`}>Take out</button></li>)}</ul>
            {picked.length < LIMIT && <p><Link href="/pocketful#beans">Room for {LIMIT - picked.length} more</Link></p>}
            <form onSubmit={submit} noValidate>
              <label htmlFor="pname">Name on the pocket</label><input id="pname" value={name} maxLength={18} autoComplete="off" onChange={(e) => { setName(e.target.value); setErr(""); }} aria-invalid={!!err} aria-describedby="perr" /><p id="perr" role="alert" className="err">{err}</p>
              <label htmlFor="pday">I’ll come by</label><select id="pday" value={day} onChange={(e) => setDay(e.target.value)}><option>Saturday morning</option><option>Sunday afternoon</option><option>Wednesday after school</option></select>
              <button className="btn">Set it aside for me</button>
            </form></>
        )}
      </div>
    </div>
  );
}
