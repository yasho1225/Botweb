/** Three stamps, drawn for the job. The holes are a mask, so whatever is behind shows through. */
export const stamps = [["bird", "Bird"], ["cup", "Tea"], ["sun", "Sun"]] as const;
export type StampKind = (typeof stamps)[number][0];

const art: Record<StampKind, React.ReactNode> = {
  bird: <><rect width="100" height="124" fill="#1a35c9" /><circle cx="70" cy="34" r="15" fill="#ffd23f" /><path d="M18 84c4-26 24-40 44-34l22-7-13 17c2 26-14 42-34 42-10 0-18-6-19-18z" fill="#fff" /><path d="M36 74c10-6 22-4 28 5-7 12-22 14-32 9z" fill="#e5332a" /><circle cx="62" cy="59" r="2.6" fill="#1a35c9" /><path d="M42 101v14m9-15v15" stroke="#fff" strokeWidth="3" /></>,
  cup: <><rect width="100" height="124" fill="#e5332a" /><path d="M20 58h50v18c0 16-10 26-25 26S20 92 20 76z" fill="#fff" /><path d="M70 64h6c8 0 11 5 11 10s-4 12-18 12" fill="none" stroke="#fff" strokeWidth="6" /><path d="M34 48c-7-9 7-13 0-24m16 24c-7-9 7-13 0-24" fill="none" stroke="#ffd23f" strokeWidth="5" strokeLinecap="round" /><path d="M14 108h64" stroke="#fff" strokeWidth="5" /></>,
  sun: <><rect width="100" height="124" fill="#0f7a5a" /><circle cx="50" cy="76" r="24" fill="#ffd23f" />{Array.from({ length: 9 }, (_, i) => <path key={i} d="M50 42V22" stroke="#ffd23f" strokeWidth="6" strokeLinecap="round" transform={`rotate(${-88 + i * 22} 50 76)`} />)}<path d="M0 78h100v46H0z" fill="#fff" /><path d="M12 92h30m8 0h38M24 106h52" stroke="#1a35c9" strokeWidth="4" strokeLinecap="round" /></>,
};

export function Stamp({ kind, className }: { kind: StampKind; className?: string }) {
  return (
    <svg className={`stamp ${className ?? ""}`} viewBox="-10 -10 120 144" aria-hidden="true">
      <defs><mask id={`perf-${kind}`}><rect x="-10" y="-10" width="120" height="144" fill="#fff" />{Array.from({ length: 13 }, (_, i) => <g key={i} fill="#000"><circle cx={-10 + i * 10} cy="-10" r="3.2" /><circle cx={-10 + i * 10} cy="134" r="3.2" /></g>)}{Array.from({ length: 16 }, (_, i) => <g key={i} fill="#000"><circle cx="-10" cy={-10 + i * 9.6} r="3.2" /><circle cx="110" cy={-10 + i * 9.6} r="3.2" /></g>)}</mask></defs>
      <g mask={`url(#perf-${kind})`}><rect x="-10" y="-10" width="120" height="144" fill="#fff" />{art[kind]}</g>
      <text x="6" y="118" fontSize="0">Slowpost</text>
    </svg>
  );
}
