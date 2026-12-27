/**
 * How a repeater tells the time. It strikes the hours on the low gong, the quarters as a pair,
 * high then low, and the minutes since the last quarter on the high gong. 12:56 is 12 + 3 + 11.
 */
export type Kind = "hour" | "quarter" | "minute";
export type Strike = { kind: Kind; /** Seconds from the start. */ at: number };
export type Minute = { h: number; m: number };
/** Low and high gong, in hertz. */
export type Voice = { low: number; high: number };

export const counts = ({ h, m }: Minute) => ({ hour: h % 12 || 12, quarter: Math.floor(m / 15), minute: m % 15 });
export const total = (t: Minute) => { const c = counts(t); return c.hour + c.quarter + c.minute; };

const PACE: Record<Kind, number> = { hour: 0.5, quarter: 0.72, minute: 0.36 };

export function strikes(t: Minute): Strike[] {
  const c = counts(t);
  const out: Strike[] = [];
  let at = 0.35;
  for (const kind of ["hour", "quarter", "minute"] as const) {
    for (let i = 0; i < c[kind]; i++) { out.push({ kind, at }); at += PACE[kind]; }
    if (c[kind]) at += 0.34;
  }
  return out;
}

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty"];
export const word = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
/** The minutes as people say them after the hour. */
export const minuteWord = (m: number) => (m === 0 ? "o’clock" : m < 10 ? `oh ${word(m)}` : word(m));
export const say = ({ h, m }: Minute) => `${word(h % 12 || 12)} ${minuteWord(m)}`;
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* The sound */

let ctx: AudioContext | null = null;
let out: GainNode | null = null;

function studio() {
  if (ctx) return ctx;
  const Ctor = window.AudioContext as typeof AudioContext | undefined;
  if (!Ctor) return null;
  ctx = new Ctor();
  out = ctx.createGain();
  const dry = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver();
  dry.gain.value = 0.8;
  wet.gain.value = 0.32;
  // A small bedroom: a second and a half of soft, darkening echo.
  const len = Math.floor(ctx.sampleRate * 1.5), buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let soft = 0;
    for (let i = 0; i < len; i++) { soft += ((Math.random() * 2 - 1) - soft) * 0.35; d[i] = soft * (1 - i / len) ** 3.2; }
  }
  room.buffer = buf;
  out.connect(dry).connect(ctx.destination);
  out.connect(room).connect(wet).connect(ctx.destination);
  return ctx;
}

// A hammer on a curved steel wire: [ratio to the lowest note, loudness, seconds it rings]. Close pairs beat slowly, as real gongs do.
const PARTIALS = [[1, 1, 2.6], [1.004, 0.45, 2.3], [2.01, 0.3, 1.5], [2.76, 0.42, 1.1], [5.4, 0.2, 0.45], [8.93, 0.09, 0.2]];

function ring(hz: number, when: number, level: number) {
  if (!ctx || !out) return;
  for (const [ratio, loud, secs] of PARTIALS) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = hz * ratio;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(level * loud, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, when + secs);
    o.connect(g).connect(out);
    o.start(when);
    o.stop(when + secs + 0.05);
  }
}

/* One watch strikes at a time */

let timers: number[] = [];
let ended: (() => void) | null = null;

export function hush() {
  timers.forEach((t) => window.clearTimeout(t));
  timers = [];
  if (ctx && out) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, 0.04); }
  const done = ended;
  ended = null;
  done?.();
}

/** Strikes a minute. `onStrike` gets how many strikes have sounded so far. `onEnd` runs once, finished or interrupted. */
export function play(t: Minute, voice: Voice, { sound = true, onStrike, onEnd }: { sound?: boolean; onStrike?: (n: number, kind: Kind) => void; onEnd?: () => void } = {}) {
  hush();
  const list = strikes(t);
  const c = sound ? studio() : null;
  if (c) void c.resume();
  const start = c ? c.currentTime + 0.05 : 0;
  if (c && out) { out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(0.26, start); }
  ended = onEnd ?? null;
  list.forEach((s, i) => timers.push(window.setTimeout(() => {
    if (c) {
      const when = Math.max(c.currentTime, start + s.at);
      if (s.kind === "hour") ring(voice.low, when, 0.8);
      else if (s.kind === "minute") ring(voice.high, when, 0.55);
      else { ring(voice.high, when, 0.6); ring(voice.low, when + 0.26, 0.7); }
    }
    navigator.vibrate?.(s.kind === "hour" ? 55 : s.kind === "minute" ? 20 : [20, 180, 55]);
    onStrike?.(i + 1, s.kind);
  }, s.at * 1000)));
  timers.push(window.setTimeout(() => { const done = ended; ended = null; timers = []; done?.(); }, (list[list.length - 1].at + 0.7) * 1000));
}

/** Both gongs, one after the other and then together, the way a tuner checks them. */
export function compare(voice: Voice, sound: boolean) {
  hush();
  const c = sound ? studio() : null;
  if (!c || !out) return;
  void c.resume();
  const t = c.currentTime + 0.05;
  out.gain.cancelScheduledValues(c.currentTime);
  out.gain.setValueAtTime(0.26, t);
  ring(voice.low, t, 0.7);
  ring(voice.high, t + 0.28, 0.6);
  ring(voice.low, t + 0.95, 0.6);
  ring(voice.high, t + 0.95, 0.5);
}
