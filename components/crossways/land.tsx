import Image from "next/image";
import { Trails, type Trail } from "./trails";
import { Traffic, type Cover } from "./traffic";
import { WIDTH } from "./world";

type Props = {
  children?: React.ReactNode; className?: string; id?: string; label?: string;
  /** A render, its full height, and the slice of it to show. */
  picture?: { src: string; tall: number; from?: number; to?: number; alt?: string; first?: boolean };
  trails?: Trail[]; go?: boolean; covers?: Cover[]; end?: number; share?: number; over?: React.ReactNode;
};

/** One stretch of the road. Every section of the site is one of these, so the highway runs unbroken from top to bottom. */
export function Land({ children, className = "", id, label, picture: p, trails, go, covers, end, share, over }: Props) {
  const from = p?.from ?? 0, to = p?.to ?? p?.tall ?? 0;
  return (
    <section className={`land ${className}`} id={id} aria-label={label} style={p && ({ "--tall": to - from } as React.CSSProperties)}>
      {p && (
        <div className="pic">
          <div style={{ top: `calc(${-from}px * var(--k))` }}>
            <Image src={p.src} alt={p.alt ?? ""} width={WIDTH} height={p.tall} unoptimized priority={p.first} />
            {over}
          </div>
        </div>
      )}
      <Traffic share={share} covers={covers} end={end} />
      {p && trails && <div className="pic pic-top"><div style={{ top: `calc(${-from}px * var(--k))` }}><Trails list={trails} height={p.tall} go={go} /></div></div>}
      {children}
    </section>
  );
}

/** A word painted on the asphalt, stretched the way road markings are so a driver reads it in time. */
export const Paint = ({ children, at }: { children: string; at: string }) => <p className="paint" aria-hidden="true" style={{ top: at, "--n": children.length } as React.CSSProperties}><span>{children}</span></p>;
