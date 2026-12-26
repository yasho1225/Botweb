import { counts, type Kind, type Minute } from "./strike";

/** The strikes of one minute, written down: long strokes for hours, pairs for quarters, short strokes for minutes. */
export function Score({ time, lit = 99, only, className = "" }: { time: Minute; lit?: number; only?: Kind[]; className?: string }) {
  const c = counts(time);
  const before = { hour: 0, quarter: c.hour, minute: c.hour + c.quarter };
  return (
    <span className={`score ${className}`} aria-hidden="true">
      {(only ?? (["hour", "quarter", "minute"] as Kind[])).map((k) => c[k] > 0 && (
        <span key={k} className={`score-${k}`}>{Array.from({ length: c[k] }, (_, i) => <i key={i} data-lit={before[k] + i < lit || undefined} />)}</span>
      ))}
    </span>
  );
}

/** The same strikes cut into the steel back, as a ring that starts at the top. */
export function Engraving({ time, lit = 99 }: { time: Minute; lit?: number }) {
  const c = counts(time);
  const GAP = 1.6;
  const marks: { at: number; kind: Kind }[] = [];
  let at = 0;
  for (const kind of ["hour", "quarter", "minute"] as const) {
    for (let i = 0; i < c[kind]; i++) { marks.push({ at, kind }); at += kind === "quarter" ? 1.35 : 1; }
    if (c[kind]) at += GAP;
  }
  const stepDeg = 360 / at;
  const line = (deg: number, r0: number, r1: number, key: string, on: boolean) => {
    const a = ((deg - 90) * Math.PI) / 180, p = (r: number) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
    return <path key={key} d={`M${p(r0)}L${p(r1)}`} data-lit={on || undefined} />;
  };
  return (
    <svg className="engraving" viewBox="-100 -100 200 200" aria-hidden="true">
      {marks.flatMap(({ at: a, kind }, i) => {
        const d = a * stepDeg, on = i < lit, key = `${kind}${i}`;
        if (kind === "hour") return [line(d, 52, 88, key, on)];
        if (kind === "minute") return [line(d, 74, 88, key, on)];
        return [line(d - 1.9, 74, 88, `${key}a`, on), line(d + 1.9, 62, 88, `${key}b`, on)];
      })}
    </svg>
  );
}
