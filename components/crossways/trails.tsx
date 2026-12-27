import { WIDTH, type Print, type Species } from "./world";

/** The feet, drawn heading up. Shapes follow winter tracking guides; sizes are far larger than life. */
const feet: Record<Species, React.ReactNode> = {
  deer: <><path d="M-.6 5C-3.8 4.6-4.4.8-3.2-2.4-2.6-4.2-1.5-5.6-.7-6-.3-3.400-.3 2-.6 5Z" /><path d="M.6 5C3.8 4.600 4.4.8 3.2-2.4 2.6-4.2 1.5-5.6.7-6 .3-3.4.3 2 .6 5Z" /></>,
  elk: <g transform="scale(1.3)"><path d="M-.6 5C-4.600 4.6-5 .4-3.800-2.6-3-4.500-1.700-5.200-.8-5.400-.3-3-.3 2-.6 5Z" /><path d="M.6 5C4.6 4.6 5 .4 3.8-2.6 3-4.500 1.7-5.2.8-5.4.3-3 .3 2 .6 5Z" /></g>,
  wolf: <g transform="scale(1.25)"><path d="M0 .4C2 .4 3.4 2.400 3 4.200 2.500 5.600 1 4.800 0 4.800S-2.500 5.600-3 4.200C-3.400 2.400-2 .4 0 .4Z" /><ellipse cx="-1.500" cy="-3" rx="1.200" ry="2" /><ellipse cx="1.500" cy="-3" rx="1.200" ry="2" /><ellipse cx="-3.700" cy="-.4" rx="1.100" ry="1.800" transform="rotate(-18 -3.7 -.4)" /><ellipse cx="3.700" cy="-.4" rx="1.100" ry="1.800" transform="rotate(18 3.7 -.4)" /></g>,
  cougar: <g transform="scale(1.3)"><path d="M0 .2C2.400.2 3.900 2 3.500 3.900 3 5.200 1.700 4.600.900 5.100.300 5.400-.300 5.400-.900 5.100-1.700 4.600-3 5.200-3.500 3.900-3.900 2-2.400.2 0 .2Z" /><circle cx="-1.500" cy="-2.900" r="1.450" /><circle cx="1.700" cy="-3.100" r="1.450" /><circle cx="-4" cy="-.700" r="1.350" /><circle cx="4.100" cy="-.900" r="1.350" /></g>,
  squirrel: <><ellipse cx="-3.500" cy="-3" rx="1.200" ry="2.600" transform="rotate(-10 -3.500 -3)" /><ellipse cx="3.500" cy="-3" rx="1.200" ry="2.600" transform="rotate(10 3.500 -3)" /><circle cx="-1.500" cy="2.800" r="1.200" /><circle cx="1.500" cy="2.800" r="1.200" /></>,
  hare: <><ellipse cx="-3" cy="-4" rx="1.900" ry="4.400" /><ellipse cx="3" cy="-4" rx="1.900" ry="4.400" /><circle cx="-.6" cy="4" r="1.400" /><circle cx=".8" cy="8" r="1.400" /></>,
};

export type Trail = { species: Species; prints: Print[]; wait?: number; pace?: number };

/** Footprints in the snow, laid one after another in the order the animal walked. `go` lets them start. */
export function Trails({ list, height, go = true }: { list: Trail[]; height: number; go?: boolean }) {
  return (
    <svg className="trails" data-go={go || undefined} viewBox={`0 0 ${WIDTH} ${height}`} style={{ height: `calc(${height}px * var(--k))` }} aria-hidden="true">
      {list.map((t) => t.prints.map((p, i) => (
        <g key={`${t.species} ${t.prints[0].y} ${t.prints.length} ${i}`} transform={`translate(${p.x} ${p.y}) rotate(${p.a})`}><g className="foot" style={{ animationDelay: `${Math.round((t.wait ?? 0) + i * (t.pace ?? 70))}ms` }}>{feet[t.species]}</g></g>
      )))}
    </svg>
  );
}

export const Foot = ({ species }: { species: Species }) => <svg viewBox="-9 -10 18 20" aria-hidden="true" className="foot-icon">{feet[species]}</svg>;
