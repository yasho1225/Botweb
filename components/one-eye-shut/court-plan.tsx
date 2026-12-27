import data from "./plan.json";
import { lenses, spots, type CourtId, type Lens } from "./places";

type Data = Record<CourtId, number[][]> & { pieces: number[][]; tri: number[][] };
const plan = data as unknown as Data;
const pts = (a: number[]) => a.reduce((s, v, i) => s + (i % 2 ? `${-v} ` : `${v},`), "");
const LENS: Record<CourtId, Lens> = { A: "sign", B: "sun", C: "swallow", D: "triangle", E: "word" };

/** The court from above, drawn from the same measurements as the scene, with the lines of sight from the spot. */
export function CourtPlan({ court, parts }: { court: CourtId; parts: [string, string][] }) {
  const s = spots[court], l = lenses[LENS[court]], x0 = Math.round(s.x) - 8, y0 = court === "D" || court === "E" ? 16 : -2, far = y0 + 18 - 0.25 - s.y;
  const last = parseFloat(parts[parts.length - 1][1]);
  return (
    <svg className="court-plan" viewBox={`${x0 - 0.6} ${-(y0 + 18.6)} 17.2 19.6`} role="img" aria-label={`Plan of the court. The spot is at the bottom, and the picture is spread over objects up to ${last} metres away.`}>
      <rect x={x0} y={-(y0 + 18)} width="16" height="18" className="floor" />
      <path className="sight" d={`M${s.x} ${-s.y} L${s.x + (l.u - l.hu) * far} ${-(s.y + far)} H${s.x + (l.u + l.hu) * far} Z`} />
      {plan[court].map(([z, ...p], i) => <polygon key={i} points={pts(p)} style={{ opacity: 0.35 + Math.min(0.65, z / 10) }} />)}
      {court === "D" && plan.tri.map((p, i) => <polygon key={`t${i}`} className="hot" points={pts(p)} />)}
      {court === "C" && plan.pieces.map(([x, y], i) => <circle key={`c${i}`} className="hot" cx={x} cy={-y} r="0.13" />)}
      {[5, 10, 15].map((r) => <g key={r} className="ring"><path d={`M${s.x - r * 0.42} ${-(s.y + r * 0.907)} A${r} ${r} 0 0 1 ${s.x + r * 0.42} ${-(s.y + r * 0.907)}`} /><text x={s.x + r * 0.42 + 0.15} y={-(s.y + r * 0.907) + 0.5}>{r} m</text></g>)}
      <circle className="spot" cx={s.x} cy={-s.y} r="0.42" /><text className="spot-t" x={s.x + 0.75} y={-s.y + 0.2}>the spot</text>
    </svg>
  );
}
