import Link from "next/link";
import { ViewTransition } from "react";
import { findings } from "./data";

/** Findings set the way an eye chart sets letters: big at the top, smaller on every line. */
export function Chart({ heading: H = "h2" }: { heading?: "h2" | "h3" }) {
  return (
    <ol className="eye">
      {findings.map((f, i) => (
        <li key={f.slug} style={{ "--row": i, "--g": f.ground } as React.CSSProperties}>
          <Link href={`/samegray/findings/${f.slug}`}>
            <ViewTransition name={`f-${f.slug}`} share="settle" default="none"><H>{f.title}</H></ViewTransition>
            <span>{f.asks}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
