const LETTERS = "CDHKNORSVZ";
const RINGS = [34, 56, 92, 151, 248, 407, 668];

/** Letters grow with their distance from the dot, at the rate that sharpness falls away from the middle of your gaze. */
export function Edge() {
  const all = RINGS.flatMap((r, k) => Array.from({ length: 8 }, (_, i) => {
    const a = ((i + (k % 2) / 2) / 8) * Math.PI * 2;
    return { r, x: Math.cos(a) * r, y: Math.sin(a) * r, l: LETTERS[(k * 3 + i * 7) % 10] };
  }));
  return (
    <svg className="edge" viewBox="-720 -450 1440 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="An eye chart. Around a small gray dot are rings of letters, each ring much larger than the one inside it.">
      <circle r="6" fill="#919191" />
      {all.map((c) => <text key={`${c.r}-${c.x}`} x={c.x} y={c.y} fontSize={c.r * 0.5} dy={c.r * 0.175} textAnchor="middle">{c.l}</text>)}
    </svg>
  );
}
