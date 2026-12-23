/** `pathLength=1` lets CSS or GSAP draw every stroke with the same dash values. */
export function SectionDrawing({ paths, className }: { paths: string[]; className?: string }) {
  return (
    <svg viewBox="0 0 600 260" className={className ? `sec ${className}` : "sec"} aria-hidden>
      {paths.map((d, i) => <path key={i} d={d} pathLength={1} />)}
    </svg>
  );
}
