import type { Cause } from "@/lib/causes";

/** The website that comes out of the pieces. Five layouts, because no two groups should get the same one. */
export function Sketch({ cause, name }: { cause: Cause; name: string }) {
  const s = cause.sketch;
  const title = name || s.name;
  return (
    <div className={`sketch sk-${cause.id}`} data-long={title.length > 20 || undefined}>
      <div className="sk-bar"><b>{title}</b><span>{s.menu.map((m) => <i key={m}>{m}</i>)}</span></div>
      <p className="sk-line">{s.line}</p>
      <span className="sk-btn">{s.action}</span>
      <dl>{s.rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    </div>
  );
}
