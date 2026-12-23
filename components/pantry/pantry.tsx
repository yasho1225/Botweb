"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Food } from "./food";
import { stock, words, type ItemId, type Lang } from "./words";

const never = () => () => {};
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
  const day = (offset: number, style: "long" | "short" = "long") => saturday(offset).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { weekday: style === "long" ? "long" : undefined, month: "long", day: "numeric" });

  const [week, setWeek] = useState(0);
  const [slot, setSlot] = useState(3);
  const [people, setPeople] = useState(3);
  const [needs, setNeeds] = useState<number[]>([]);
  const [item, setItem] = useState<ItemId>("rice");
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === "es" ? "Elm Street Pantry (ejemplo de BotWeb)" : "Elm Street Pantry (example by BotWeb)"; }, [lang]);

  const picked = stock.find((s) => s.id === item)!;
  const low = picked.level < 3;
  const when = first === null ? t.soon : day(first + week * 7);

  const download = () => {
    if (first === null) return;
    const d = saturday(first + week * 7);
    const [h, m] = t.slots[slot].split(":").map(Number);
    const stamp = (hour: number, min: number) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hour)}${pad(min)}00`;
    const end = h * 60 + m + 30;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BotWeb//Example//EN", "BEGIN:VEVENT", `UID:${Date.now()}@example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${stamp(h, m)}`, `DTEND:${stamp(Math.floor(end / 60), end % 60)}`, `SUMMARY:${t.event}`, "LOCATION:12 Elm Street (made up)", `DESCRIPTION:${t.bring} ${t.made}`.replace(/([,;])/g, "\\$1"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "elm-street-pantry-example.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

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
            <fieldset><legend>{t.day}</legend><div className="picks">{[0, 1, 2].map((w) => <label key={w}><input type="radio" name="week" checked={week === w} onChange={() => setWeek(w)} /><span>{first === null ? `+${w}` : day(first + w * 7, "short")}</span></label>)}</div></fieldset>
            <fieldset><legend>{t.time}</legend><div className="picks">{t.slots.map((s, i) => <label key={s}><input type="radio" name="slot" checked={slot === i} onChange={() => setSlot(i)} /><span>{s}</span></label>)}</div><p className="hint">11:30: {t.quiet}.</p></fieldset>
            <fieldset><legend>{t.people}</legend><div className="count"><button type="button" aria-label={t.fewer} disabled={people === 1} onClick={() => setPeople(people - 1)}>−</button><output aria-live="polite">{people}</output><button type="button" aria-label={t.more} disabled={people === 12} onClick={() => setPeople(people + 1)}>+</button></div></fieldset>
            <fieldset><legend>{t.needs}</legend><div className="picks">{t.options.map((o, i) => <label key={o}><input type="checkbox" checked={needs.includes(i)} onChange={() => setNeeds((n) => (n.includes(i) ? n.filter((x) => x !== i) : [...n, i].sort()))} /><span>{o}</span></label>)}</div></fieldset>
          </div>
          <div className="card" role="status">
            <h3>{t.card}</h3>
            <p className="card-when">{when} {t.at} {t.slots[slot]}</p>
            <p>12 Elm Street, {t.forN(people)}. {t.bags(Math.ceil(people / 2))}</p>
            {needs.length > 0 && <ul>{needs.map((i) => <li key={i}>{t.options[i]}</li>)}</ul>}
            <p>{t.bring}</p>
            <button type="button" className="go" onClick={download}>{t.calendar}</button>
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
          <ul>{t.jobs.map(([time, job, text]) => <li key={job}><h3>{job}</h3><p>{time}</p><p>{text}</p></li>)}</ul>
        </section>
      </main>

      <footer className="foot">
        <p>{t.foot}</p>
        <p className="acts"><a href="/#contact" className="go">{t.start}</a><a href="/#process">{t.back}</a></p>
      </footer>
    </>
  );
}
