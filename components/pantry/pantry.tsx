"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Food } from "./food";
import { StreetMap } from "./street-map";
import { stock, words, type ItemId, type Lang } from "./words";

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
/** The time now in half hours, rounded down, so 9:45 is 9.5. */
const halfHour = () => { const now = new Date(); return now.getHours() + (now.getMinutes() < 30 ? 0 : 0.5); };
const START = 9, LAST = 5;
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
  const day = (offset: number, style: "long" | "short" = "long") => saturday(offset).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { weekday: style === "long" ? "long" : undefined, month: "long", day: "numeric" });

  const [week, setWeek] = useState(0);
  const [wanted, setSlot] = useState(3);
  const [people, setPeople] = useState(3);
  const [needs, setNeeds] = useState<number[]>([]);
  const [item, setItem] = useState<ItemId>("rice");
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === "es" ? "Elm Street Pantry (ejemplo de BotWeb)" : "Elm Street Pantry (example by BotWeb)"; }, [lang]);

  const picked = stock.find((s) => s.id === item)!;
  const low = picked.level < 3;
  // Times that have already gone by today can't be planned, and once the last one has, planning starts next week.
  const clock = useSyncExternalStore(never, halfHour, () => 0);
  const from = first === 0 && START + LAST / 2 <= clock ? 7 : first;
  const gone = (i: number) => from === 0 && week === 0 && START + i / 2 <= clock;
  const slot = gone(wanted) ? t.slots.findIndex((_, i) => !gone(i)) : wanted;
  const when = from === null ? t.weeks[week] : day(from + week * 7);

  /** Saves a calendar file for one opening or shift. `day` is counted from today; hours are decimal. */
  const save = (day: number, start: number, end: number, what: string, note: string) => {
    const now = new Date();
    const d = saturday(day);
    d.setHours(Math.floor(start), (start % 1) * 60);
    if (d < now) d.setDate(d.getDate() + 7);
    const stamp = (at: number) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(Math.floor(at))}${pad((at % 1) * 60)}00`;
    const clean = (text: string) => text.replace(/([,;])/g, "\\$1");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BotWeb//Example//EN", "BEGIN:VEVENT", `UID:${Date.now()}@example`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${clean(what)}`, `LOCATION:${clean(t.place)}`, `DESCRIPTION:${clean(`${note} ${t.made}`)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "elm-street-pantry-example.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const visit = START + slot / 2;
  const asks = needs.map((i) => t.options[i]);

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <aside className="notice" aria-label="BotWeb">
        <p><strong>{t.made}</strong> {t.real} <a href="https://www.211.org" rel="noopener">211.org</a>.</p>
        <a href="/#process">{t.back}</a>
      </aside>
      <header className="head">
        <p className="name">Elm Street Pantry</p>
        <nav aria-label="Main">{t.nav.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</nav>
        <div className="lang" role="group" aria-label="Language / Idioma">
          {(["en", "es"] as const).map((l) => <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "en" ? "English" : "Español"}</button>)}
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="top">
          <h1>{t.title}</h1>
          <div className="top-say">
            <p className="open"><span>{t.nextOpen}</span><strong>{first === null ? t.soon : day(first)}</strong><span>{t.hours}</span></p>
            <p className="lede">{t.lede}</p>
            <p className="acts"><a href="#visit" className="go">{t.plan}</a><a href="#give">{t.giveCta}</a></p>
          </div>
          <div className="top-shelf" aria-hidden>{(["bread", "milk", "carrots", "beans", "apples", "cereal", "jam"] as const).map((id) => <Food key={id} id={id} />)}</div>
        </section>

        <section id="visit" className="visit" aria-labelledby="visit-t">
          <div>
            <h2 id="visit-t">{t.visitTitle}</h2>
            <p className="lede">{t.visitLede}</p>
            <fieldset><legend>{t.day}</legend><div className="picks">{[0, 1, 2].map((w) => <label key={w}><input type="radio" name="week" checked={week === w} onChange={() => setWeek(w)} /><span>{from === null ? t.weeks[w] : day(from + w * 7, "short")}</span></label>)}</div></fieldset>
            <fieldset><legend>{t.time}</legend><div className="picks">{t.slots.map((s, i) => <label key={s}><input type="radio" name="slot" checked={slot === i} disabled={gone(i)} onChange={() => setSlot(i)} /><span>{s}</span></label>)}</div><p className="hint">11:30: {t.quiet}.</p></fieldset>
            <fieldset><legend>{t.people}</legend><div className="count"><button type="button" aria-label={t.fewer} aria-disabled={people === 1} onClick={() => setPeople(Math.max(1, people - 1))}>−</button><output aria-live="polite">{people}</output><button type="button" aria-label={t.more} aria-disabled={people === 12} onClick={() => setPeople(Math.min(12, people + 1))}>+</button></div></fieldset>
            <fieldset><legend>{t.needs}</legend><div className="picks">{t.options.map((o, i) => <label key={o}><input type="checkbox" checked={needs.includes(i)} onChange={() => setNeeds((n) => (n.includes(i) ? n.filter((x) => x !== i) : [...n, i].sort()))} /><span>{o}</span></label>)}</div></fieldset>
          </div>
          <div className="card" role="status">
            <h3>{t.card}</h3>
            <p className="card-when">{when} {t.at} {t.slots[slot]}</p>
            <p>12 Elm Street, {t.forN(people)}. {t.bags(Math.ceil(people / 2))}</p>
            {asks.length > 0 && <div><p>{t.ask}</p><ul>{asks.map((a) => <li key={a}>{a}</li>)}</ul></div>}
            <p>{t.bring}</p>
            <button type="button" className="go" onClick={() => from !== null && save(from + week * 7, visit, visit + 0.5, t.event, `${t.bring}${asks.length ? ` ${t.ask} ${asks.join(", ")}.` : ""}`)}>{t.calendar}</button>
            <p className="small">{t.stays}</p>
          </div>
        </section>

        <section id="give" className="give" aria-labelledby="give-t">
          <h2 id="give-t">{t.giveTitle}</h2>
          <p className="lede">{t.giveLede}</p>
          <div className="shelf">
            {stock.map((s) => (
              <button key={s.id} type="button" aria-pressed={item === s.id} onClick={() => setItem(s.id)}>
                <Food id={s.id} /><span>{t.items[s.id]}</span>
                <span className="level" aria-hidden>{[1, 2, 3, 4, 5].map((n) => <i key={n} data-on={n <= s.level || undefined} data-low={s.level < 3 || undefined} />)}</span>
                <span className="sr">, {s.level < 3 ? t.low : t.ok}</span>
              </button>
            ))}
          </div>
          <p className="shelf-say" role="status"><strong>{t.items[item]}. {low ? t.low : t.ok}.</strong> {low ? t.lowHint : t.okHint}</p>
        </section>

        <section id="help" className="help" aria-labelledby="help-t">
          <h2 id="help-t">{t.helpTitle}</h2>
          <p className="lede">{t.helpLede}</p>
          <ul>{t.jobs.map(([time, job, text], i) => <li key={job}><h3>{job}</h3><p>{time}</p><p>{text}</p><button type="button" className="go" aria-label={`${t.pick}: ${job}`} onClick={() => first !== null && save(first + shifts[i][0], shifts[i][1], shifts[i][2], `${job}, ${t.event}`, text)}>{t.pick}</button></li>)}</ul>
        </section>

        <section id="find" className="find" aria-labelledby="find-t">
          <div>
            <h2 id="find-t">{t.findTitle}</h2>
            <dl>{t.find.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          <StreetMap names={t.streets} label={t.map} />
        </section>
      </main>

      <footer className="foot">
        <p>{t.foot}</p>
        <p className="acts"><a href="/#contact" className="go">{t.start}</a><a href="/#process">{t.back}</a></p>
      </footer>
    </>
  );
}
