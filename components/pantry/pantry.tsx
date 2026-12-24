"use client";

import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReduced } from "@/components/shared/use-media";
import { ArtImage } from "@/components/shared/art-image";
import { grain, type Field, type Say } from "./field";
import { lamp, type Lamp } from "./lamp";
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
  const day = (offset: number, style: "long" | "short" = "long") => saturday(offset).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { weekday: style === "long" ? "long" : undefined, month: style, day: "numeric" });

  const [week, setWeek] = useState(0);
  const [wanted, setSlot] = useState(3);
  const [people, setPeople] = useState(3);
  const [needs, setNeeds] = useState<number[]>([]);
  const [bringing, setBringing] = useState<ItemId[]>([]);
  // Times that have already gone by today can't be planned, and once the last one has, planning starts next week.
  const clock = useSyncExternalStore(never, halfHour, () => 0);
  const from = first === 0 && START + LAST / 2 <= clock ? 7 : first;
  const gone = (i: number) => from === 0 && week === 0 && START + i / 2 <= clock;
  const slot = gone(wanted) ? t.slots.findIndex((_, i) => !gone(i)) : wanted;
  /** The shift whose two hours are on the clock. */
  const [job, setJob] = useState(0);
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), field = useRef<Field | null>(null);
  const still = useReduced();
  const stage = useRef<HTMLElement>(null), set = useRef<HTMLCanvasElement>(null), slide = useRef<HTMLInputElement>(null), light = useRef<Lamp | null>(null);
  // Spanish has its own type sizes, so the page says its language before anything is measured.
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === "es" ? "Elm Street Pantry (ejemplo de BotWeb)" : "Elm Street Pantry (example by BotWeb)"; }, [lang]);
  // The lamp over the bag. The still picture stays underneath, for windows that can't light the set live.
  useEffect(() => {
    const el = stage.current!, l = lamp(set.current!, el, still, () => { el.dataset.lit = ""; }, (x) => { slide.current!.value = String(Math.round(x * 100)); });
    light.current = l;
    return () => l?.stop();
  }, [still]);
  useEffect(() => { light.current?.paint(); }, [lang]);
  const told = useRef<Say>({ people, bringing: [], hours: [16, 18] });
  // The field goes first, so it is there when the page has something new to say.
  useEffect(() => {
    const el = root.current!, f = grain(canvas.current!, el, still, () => { el.dataset.grain = ""; });
    f?.measure(told.current); field.current = f;
    return () => f?.stop();
  }, [still]);
  useEffect(() => {
    told.current = { people, bringing: low.map((id) => bringing.includes(id)), hours: [shifts[job][1], shifts[job][2]] };
    field.current?.measure(told.current);
  }, [lang, slot, people, bringing, job]);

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
  // The step-free door is somewhere else, so nobody who needs it is sent to the front to ask.
  const stepFree = needs.includes(0), asks = needs.filter((i) => i > 0).map((i) => t.options[i]);
  const list = low.filter((id) => bringing.includes(id)).map((id) => t.items[id]).join(", ");
  // Food is dropped off the day before an opening. Once Friday’s drop-off has started, that means next week.
  const friday = first === null ? null : first > 1 || (first === 1 && new Date().getHours() < 16) ? first - 1 : first + 6;

  return (
    <div ref={root} className="ground">
      <canvas ref={canvas} aria-hidden />
      <a className="skip" href="#main">{t.skip}</a>
      <aside className="notice" aria-label="BotWeb">
        <p><strong>{t.made}</strong> {t.real} <a href="tel:211">{t.call}</a> {t.or} <a href="https://www.211.org" rel="noopener">211.org</a>.</p>
        <a href="/#process">{t.back}</a>
      </aside>
      <header className="head">
        <p className="name">Elm Street Pantry</p>
        <nav aria-label={t.menu}>{t.nav.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</nav>
        <div className="lang" role="group" aria-label="Language / Idioma">
          {(["en", "es"] as const).map((l) => <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "en" ? "English" : "Español"}</button>)}
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section ref={stage} className="top">
          <ArtImage src="/pantry/first.webp" tall="/pantry/first-tall.webp" alt={t.scene} priority />
          <canvas ref={set} aria-hidden />
          <i data-bag aria-hidden />
          <h1>{t.title.map((line) => <span key={line}><span data-line>{line}</span>{" "}</span>)}</h1>
          <div className="top-say">
            <p className="top-lede">{t.lede}</p>
            <dl>
              <div className="top-day"><dt>{t.nextOpen}</dt><dd>{first === null ? t.soon : day(first)}<span>, {t.hours}</span></dd></div>
              <div><dt>{t.where}</dt><dd><a href="#find">12 Elm Street</a></dd></div>
            </dl>
            <a href="#visit" className="go">{t.plan}</a>
          </div>
          <label className="top-lamp" data-lamp><span>{t.lamp}</span><input ref={slide} type="range" min="0" max="100" step="1" defaultValue="80" onInput={(e) => light.current?.hold(e.currentTarget.valueAsNumber / 100)} /></label>
        </section>

        <section id="visit" className="visit" aria-labelledby="visit-t">
          <div className="visit-form">
            <h2 id="visit-t">{t.visitTitle}</h2>
            <p className="lede needs-js">{t.visitLede}</p>
            <noscript><p>{t.noScript}</p></noscript>
            <fieldset><legend>{t.day}</legend><div className="picks">{[0, 1, 2].map((w) => <label key={w}><input type="radio" name="week" checked={week === w} onChange={() => setWeek(w)} /><span>{from === null ? t.weeks[w] : day(from + w * 7, "short")}</span></label>)}</div></fieldset>
            <fieldset><legend>{t.people}</legend><div className="count"><button type="button" aria-label={t.fewer} aria-disabled={people === 1} onClick={() => setPeople(Math.max(1, people - 1))}>−</button><output aria-live="polite">{people}</output><button type="button" aria-label={t.more} aria-disabled={people === 12} onClick={() => setPeople(Math.min(12, people + 1))}>+</button></div></fieldset>
            <fieldset className="full"><legend>{t.time}</legend><div className="picks">{t.slots.map((s, i) => <label key={s}><input type="radio" name="slot" checked={slot === i} disabled={gone(i)} onChange={() => setSlot(i)} /><span>{s}</span></label>)}</div><p className="hint">{t.quiet}</p></fieldset>
            <fieldset className="full needs"><legend>{t.needs}</legend><div className="picks">{t.options.map((o, i) => <label key={o}><input type="checkbox" checked={needs.includes(i)} onChange={() => setNeeds((n) => (n.includes(i) ? n.filter((x) => x !== i) : [...n, i].sort()))} /><span>{o}</span></label>)}</div></fieldset>
          </div>
          <div className="card">
            {/* The time in grain, with one round of lentils for each person at home. The card below says the same in words. */}
            <div className="card-time" data-pour="time" aria-hidden><span data-line>{t.slots[slot]}</span><div data-people /></div>
            <div role="status">
              <h3>{t.card}</h3>
              <p className="card-when"><span>{from === null ? t.weeks[week] : day(from + week * 7)},</span> <span>{t.at} {t.slots[slot]}</span></p>
              <p>12 Elm Street, {t.forN(people)}. {t.bags(Math.ceil(people / 2))}</p>
              {stepFree && <p>{t.stepFree}</p>}
              {asks.length > 0 && <p>{t.ask}: <strong>{asks.join(", ")}.</strong></p>}
              <p>{t.bring}</p>
            </div>
            <button type="button" className="go" onClick={() => from !== null && save(from + week * 7, visit, visit + 0.5, t.event, `${stepFree ? `${t.stepFree} ` : ""}${t.bring}${asks.length ? ` ${t.ask}: ${asks.join(", ")}.` : ""}`)}>{t.calendar}</button>
            <p className="hint">{t.stays}</p>
          </div>
        </section>

        <section id="give" className="give" aria-labelledby="give-t">
          <div className="give-say"><h2 id="give-t">{t.giveTitle}</h2><p className="lede needs-js">{t.giveLede}</p></div>
          <div className="plates" data-pour="plates">
            {low.map((id) => {
              const on = bringing.includes(id);
              return (
                <button key={id} type="button" aria-pressed={on} onClick={() => setBringing((b) => (on ? b.filter((x) => x !== id) : [...b, id]))}>
                  <i data-plate aria-hidden /><strong>{t.items[id]}</strong><span>{on ? t.onList : t.canBring}</span>
                </button>
              );
            })}
          </div>
          <div className="drop">
            <p className="drop-when">{t.drop(friday === null ? t.friday : t.on(day(friday)))}</p>
            <p role="status">{list ? <><strong>{t.list}:</strong> {list}.</> : t.empty} {t.door}</p>
            <p className="hint">{t.plenty}</p>
            <button type="button" className="go" onClick={() => friday !== null && save(friday, 16, 19, t.dropEvent, `${list ? `${t.list}: ${list}. ` : ""}${t.door}`)}>{t.remind}</button>
          </div>
        </section>

        <section id="help" className="help" aria-labelledby="help-t">
          <div className="clock" data-pour="clock" style={{ "--from": `${shifts[job][1] * 30}deg` } as CSSProperties} aria-hidden />
          <div className="help-say">
            <h2 id="help-t">{t.helpTitle}</h2>
            <p className="lede needs-js">{t.helpLede}</p>
            <ul>{t.jobs.map(([time, name, text], i) => <li key={name} data-on={i === job || undefined} onPointerEnter={() => setJob(i)} onFocus={() => setJob(i)}><h3>{name}</h3><p className="time">{time}</p><p>{text}</p><button type="button" className="go line" aria-label={`${t.pick}: ${name}`} onClick={() => first !== null && save(first + shifts[i][0], shifts[i][1], shifts[i][2], `${name}, ${t.event}`, text)}>{t.pick}</button></li>)}</ul>
          </div>
        </section>

        <section id="find" className="find" aria-labelledby="find-t">
          <h2 id="find-t"><span className="find-at">{t.findTitle}</span> <span className="sign" data-pour="sign"><span data-line>12</span> <span data-line>Elm Street</span></span></h2>
          <dl>{t.find.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </main>
      <footer className="foot">
        <p>{t.foot}</p>
        <p className="acts"><a href="/#contact" className="go">{t.start}</a><a href="/#process">{t.back}</a><a href="/credits">{t.credits}</a></p>
      </footer>
    </div>
  );
}
