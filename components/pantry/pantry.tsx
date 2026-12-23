"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArtImage } from "@/components/shared/art-image";
import { low, words, type ItemId, type Lang } from "./words";

const never = () => () => {};
/** Each job's day (counted from Saturday), start and end, in the order they are listed. */
const shifts = [[-1, 16, 18], [0, 8.5, 10.5], [0, 10.5, 12.5]] as const;
const pad = (n: number) => String(n).padStart(2, "0");
/** Days until the next Saturday opening. Today counts until noon. */
function daysToSaturday() {
  const now = new Date();
  const d = (6 - now.getDay() + 7) % 7;
  return d === 0 && now.getHours() >= 12 ? 7 : d;
}
function saturday(offset: number) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

export function Pantry() {
  const [lang, setLang] = useState<Lang>("en");
  const t = words[lang];
  // The page is built ahead of time, so real dates only appear once it is open in a browser.
  const first = useSyncExternalStore(never, daysToSaturday, () => null);
  const day = (offset: number, style: "long" | "short" = "long") => saturday(offset).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { weekday: style === "long" ? "long" : undefined, month: style, day: "numeric" });

  const [week, setWeek] = useState(0);
  const [slot, setSlot] = useState(3);
  const [people, setPeople] = useState(3);
  const [needs, setNeeds] = useState<number[]>([]);
  const [bringing, setBringing] = useState<ItemId[]>([]);
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === "es" ? "Elm Street Pantry (ejemplo de BotWeb)" : "Elm Street Pantry (example by BotWeb)"; }, [lang]);

  /** Saves a calendar file for one opening or shift. `add` moves off Saturday; hours are decimal. */
  const save = (add: number, from: number, to: number, what: string, note: string) => {
    if (first === null) return;
    const now = new Date();
    const d = saturday(first + add);
    d.setHours(Math.floor(from), (from % 1) * 60);
    if (d < now) d.setDate(d.getDate() + 7);
    const stamp = (at: number) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(Math.floor(at))}${pad((at % 1) * 60)}00`;
    const clean = (text: string) => text.replace(/([,;])/g, "\\$1");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BotWeb//Example//EN", "BEGIN:VEVENT", `UID:${Date.now()}@example`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${stamp(from)}`, `DTEND:${stamp(to)}`, `SUMMARY:${clean(what)}`, `LOCATION:${clean(t.place)}`, `DESCRIPTION:${clean(`${note} ${t.made}`)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "elm-street-pantry-example.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const visit = 9 + slot / 2;
  const asks = needs.map((i) => t.options[i]);
  const list = low.filter((s) => bringing.includes(s.id)).map((s) => t.items[s.id]).join(", ");
  // Food is dropped off the day before an opening. Once Friday’s drop-off has started, that means next week.
  const friday = first === null ? null : first > 1 || (first === 1 && new Date().getHours() < 16) ? first - 1 : first + 6;

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <aside className="notice" aria-label="BotWeb">
        <p><strong>{t.made}</strong> {t.real} <a href="tel:211">{t.call}</a> {t.or} <a href="https://www.211.org" rel="noopener">211.org</a>.</p>
        <a href="/#process">{t.back}</a>
      </aside>

      <div className="site">
        <header className="head">
          <p className="name">Elm Street Pantry</p>
          <nav aria-label="Main">{t.nav.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</nav>
          <div className="lang" role="group" aria-label="Language / Idioma">
            {(["en", "es"] as const).map((l) => <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "en" ? "English" : "Español"}</button>)}
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <section className="top">
            <div className="top-photo"><ArtImage src="/pantry/handover-wide.webp" tall="/pantry/handover-tall.webp" alt={t.photoHero} priority /></div>
            <div className="top-say">
              <h1>{t.title.map(([a, b]) => <span key={a}><span>{a}</span> <span>{b}</span>{" "}</span>)}</h1>
              <p className="top-lede">{t.lede}</p>
              <dl className="facts">
                <div className="facts-day"><dt>{t.nextOpen}</dt><dd>{first === null ? t.soon : day(first)}</dd></div>
                <div><dt>{t.hoursLabel}</dt><dd>{t.hours}</dd></div>
                <div><dt>{t.where}</dt><dd><a href="#find">12 Elm Street</a></dd></div>
              </dl>
              <a href="#visit" className="go">{t.plan}</a>
            </div>
          </section>

          <section id="visit" className="visit" aria-labelledby="visit-t">
            <div className="visit-form">
              <h2 id="visit-t">{t.visitTitle}</h2>
              <p className="lede">{t.visitLede}</p>
              <fieldset><legend>{t.day}</legend><div className="picks">{[0, 1, 2].map((w) => <label key={w}><input type="radio" name="week" checked={week === w} onChange={() => setWeek(w)} /><span>{first === null ? `+${w}` : day(first + w * 7, "short")}</span></label>)}</div></fieldset>
              <fieldset><legend>{t.people}</legend><div className="count"><button type="button" aria-label={t.fewer} disabled={people === 1} onClick={() => setPeople(people - 1)}>−</button><output aria-live="polite">{people}</output><button type="button" aria-label={t.more} disabled={people === 12} onClick={() => setPeople(people + 1)}>+</button></div></fieldset>
              <fieldset className="full"><legend>{t.time}</legend><div className="picks">{t.slots.map((s, i) => <label key={s}><input type="radio" name="slot" checked={slot === i} onChange={() => setSlot(i)} /><span>{s}</span></label>)}</div><p className="hint">{t.quiet}</p></fieldset>
              <fieldset className="full needs"><legend>{t.needs}</legend><div className="picks">{t.options.map((o, i) => <label key={o}><input type="checkbox" checked={needs.includes(i)} onChange={() => setNeeds((n) => (n.includes(i) ? n.filter((x) => x !== i) : [...n, i].sort()))} /><span>{o}</span></label>)}</div></fieldset>
            </div>
            <div className="card">
              <div className="card-photo"><Image src="/pantry/packing-crate.webp" alt={t.photoCrate} fill sizes="(max-width: 900px) 100vw, 42vw" /></div>
              <div className="card-say">
                <div role="status">
                  <h3>{t.card}</h3>
                  <p className="card-when"><span>{first === null ? t.soon : day(first + week * 7)},</span> <span>{t.at} {t.slots[slot]}</span></p>
                  <p>12 Elm Street, {t.forN(people)}. {t.bags(Math.ceil(people / 2))}</p>
                  {asks.length > 0 && <p>{t.ask}: <strong>{asks.join(", ")}.</strong></p>}
                  <p>{t.bring}</p>
                </div>
                <button type="button" className="go" onClick={() => save(week * 7, visit, visit + 0.5, t.event, `${t.bring}${asks.length ? ` ${t.ask}: ${asks.join(", ")}.` : ""}`)}>{t.calendar}</button>
                <p className="hint">{t.stays}</p>
              </div>
            </div>
          </section>

          <section id="give" className="give" aria-labelledby="give-t">
            <h2 id="give-t">{t.giveTitle}</h2>
            <p className="lede">{t.giveLede}</p>
            <div className="shelf">
              {low.map(({ id, src }) => {
                const on = bringing.includes(id);
                return (
                  <button key={id} type="button" aria-pressed={on} onClick={() => setBringing((b) => (on ? b.filter((x) => x !== id) : [...b, id]))}>
                    <Image src={src} alt="" fill sizes="(max-width: 900px) 50vw, 25vw" />
                    <strong>{t.items[id]}</strong><span>{on ? t.onList : t.canBring}</span>
                  </button>
                );
              })}
            </div>
            <div className="drop">
              <p className="drop-when">{t.drop(friday === null ? t.friday : t.on(day(friday)))}</p>
              <p role="status">{list ? <><strong>{t.list}:</strong> {list}.</> : t.empty} {t.door}</p>
              <button type="button" className="go" onClick={() => friday !== null && first !== null && save(friday - first, 16, 19, t.dropEvent, `${list ? `${t.list}: ${list}. ` : ""}${t.door}`)}>{t.remind}</button>
            </div>
            <p className="hint">{t.plenty}</p>
          </section>

          <section id="help" className="help" aria-labelledby="help-t">
            <div className="help-photo"><Image src="/pantry/market-table.webp" alt={t.photoTable} fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
            <div className="help-say">
              <h2 id="help-t">{t.helpTitle}</h2>
              <p className="lede">{t.helpLede}</p>
              <ul>{t.jobs.map(([time, job, text], i) => <li key={job}><h3>{job}</h3><p className="time">{time}</p><p>{text}</p><button type="button" className="go line" aria-label={`${t.pick}: ${job}`} onClick={() => save(shifts[i][0], shifts[i][1], shifts[i][2], `${job}, ${t.event}`, text)}>{t.pick}</button></li>)}</ul>
            </div>
          </section>

          <section id="find" className="find" aria-labelledby="find-t">
            <h2 id="find-t"><span>{t.findTitle}</span> 12 Elm Street</h2>
            <dl>{t.find.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </section>
        </main>
      </div>

      <footer className="foot">
        <p>{t.foot}</p>
        <p className="acts"><a href="/#contact" className="go">{t.start}</a><a href="/#process">{t.back}</a><a href="/credits">{t.credits}</a></p>
      </footer>
    </>
  );
}
