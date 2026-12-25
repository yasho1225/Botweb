import { useId, type ReactNode } from "react";
import type { Poster } from "./data";

/** Each poster is two plates. Plate A prints in the first ink, plate B in the second, and the paper does the mixing. */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const horn = "M60 330C180 330 250 300 300 200C330 140 380 110 470 90V610C380 590 330 560 300 500C250 400 180 370 60 370Z";
const line = (y: number, amp: number, t: number) => { const p = range(49).map((i) => `${i * 11 - 14} ${(y + Math.sin(i / 5.2 + t) * amp).toFixed(1)}`); return `M${p.join("L")}`; };

const art: Record<Poster["art"], [ReactNode, ReactNode]> = {
  suns: [<circle key="a" cx="190" cy="250" r="170" />, <circle key="b" cx="320" cy="430" r="170" />],
  wave: [<g key="a" className="stroke">{range(9).map((i) => <path key={i} d={line(100 + i * 58, 34, i * 0.55)} strokeWidth={34 - i * 1.5} />)}</g>, <g key="b" className="stroke">{range(9).map((i) => <path key={i} d={line(126 + i * 58, 34, i * 0.55 + 1.7)} strokeWidth={10 + i * 2.4} />)}</g>],
  steps: [<path key="a" d={`M0 640V560${range(7).map((i) => `H${(i + 1) * 72}V${560 - (i + 1) * 72}`).join("")}H500V640Z`} />, <path key="b" d={`M500 60V140${range(7).map((i) => `H${500 - (i + 1) * 72}V${140 + (i + 1) * 72}`).join("")}H0V60Z`} />],
  eye: [<g key="a">{range(17).flatMap((y) => range(15).map((x) => { const X = 20 + x * 33, Y = 80 + y * 33, d = Math.hypot((X - 250) / 1.05, Y - 345); const lid = Math.abs(Y - 345) < 205 * (1 - ((X - 250) / 275) ** 2); return <circle key={`${x}-${y}`} cx={X} cy={Y} r={lid ? 4 + 12 * Math.max(0, 1 - Math.abs(d - 120) / 130) : 3} />; }))}</g>, <g key="b"><path d="M-10 345Q250 20 510 345Q250 670-10 345Z" opacity="0.92" fillRule="evenodd" /><circle className="paper" cx="250" cy="345" r="118" /><circle cx="250" cy="345" r="66" /><circle className="paper" cx="276" cy="320" r="18" /></g>],
  bird: [<g key="a">{[[110, 150, 1], [330, 110, 0.8], [210, 300, 1.25], [390, 330, 0.7], [90, 460, 0.8], [300, 510, 1.05]].map(([x, y, s], i) => <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M-90-10A90 90 0 0 0 90-10Z" />)}</g>, <g key="b">{[[110, 150, 1], [330, 110, 0.8], [210, 300, 1.25], [390, 330, 0.7], [90, 460, 0.8], [300, 510, 1.05]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><circle cx="70" cy="-22" r="34" /><path d="M100-30l34 14-34 10z" /><path d="M-60-10A60 60 0 0 1 30-70V-10Z" /></g>)}</g>],
  grid: [<g key="a">{range(48).filter((i) => (i % 6 + Math.floor(i / 6)) % 2 === 0).map((i) => <path key={i} d={`M${(i % 6) * 84 - 2} ${Math.floor(i / 6) * 84 + 10}h84v84h-84z`} />)}</g>, <g key="b">{range(48).filter((i) => (i * 7) % 11 < 4).map((i) => <circle key={i} cx={(i % 6) * 84 + 40} cy={Math.floor(i / 6) * 84 + 52} r="42" />)}</g>],
  horn: [<path key="a" d={horn} />, <path key="b" d={horn} transform="rotate(90 262 350)" />],
  moon: [<g key="a">{range(12).map((i) => <circle key={i} cx={90 + (i % 3) * 160} cy={120 + Math.floor(i / 3) * 150} r="66" />)}</g>, <g key="b">{range(12).map((i) => { const cx = 90 + (i % 3) * 160 + (i - 5.5) * 11.5; return <circle key={i} cx={cx} cy={120 + Math.floor(i / 3) * 150} r="66" />; })}</g>],
  knot: [<g key="a" className="stroke"><path strokeWidth="56" d="M60 560C60 300 440 420 440 220S120 60 120 240 420 380 420 560" /></g>, <g key="b" className="stroke"><path strokeWidth="20" d="M92 590C92 330 472 450 472 250S152 90 152 270 452 410 452 590" /></g>],
};

export function PosterArt({ kind, words, foot, title }: { kind: Poster["art"]; words: string[]; foot?: string; title?: string }) {
  const [a, b] = art[kind], longest = Math.max(...words.map((w) => w.length), 1), size = Math.min(150, (longest > 9 ? 650 : 760) / longest, 330 / words.length + 40);
  const y0 = 676 - (words.length - 1) * size * 0.84;
  const id = `cut${useId().replace(/\W/g, "")}`;
  const say = words.map((w, i) => <text key={i} x="18" y={y0 + i * size * 0.84} fontSize={size} className="loud">{w}</text>);
  return (
    <svg className="sheet" viewBox="0 0 500 720" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {/* The words are cut out of the second plate before they are printed on it, so they never sink into the picture. */}
      <mask id={id} maskUnits="userSpaceOnUse" x="-40" y="-40" width="580" height="800"><rect x="-40" y="-40" width="580" height="800" fill="#fff" /><g fill="#000" stroke="#000" strokeWidth="20" strokeLinejoin="round">{say}</g></mask>
      <g className="plate a">{a}</g>
      <g className="plate b"><g mask={`url(#${id})`}>{b}</g>{foot && <text x="24" y="44" className="small">{foot}</text>}{say}</g>
    </svg>
  );
}
