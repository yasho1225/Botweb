import Link from "next/link";
import { demos, earlier } from "@/lib/demos";
import { EnterLink } from "./enter-link";

export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      {demos.map((d, i) => (
        <article className="stop site" data-stop={`site${i}`} key={d.slug} aria-labelledby={`site-${d.slug}`}>
          <div className="pin">
            <div className="site-say">
              {i === 0 && <h2 id="work-title" className="small">Four sites we made to show what yours could be</h2>}
              <h3 id={`site-${d.slug}`}>{d.name}</h3>
              <p>{d.line}</p>
              <div className="site-go"><EnterLink href={d.href} color={d.color} className="btn">Open the website</EnterLink><Link href={`/work/${d.slug}`}>How we made it</Link></div>
              <p className="fine">Concept project. This {d.kind.toLowerCase()} doesn’t exist.</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- only shown where the town can't be drawn */}
            <img src={d.cover} alt={`The first screen of ${d.name}.`} loading="lazy" width={1600} height={1000} />
          </div>
        </article>
      ))}
      <div className="earlier white" data-cover>
        <h3>Older example sites</h3>
        <ul>{earlier.map((p) => <li key={p.name}><a href={p.href}>{p.name}</a><span>{p.line}</span></li>)}</ul>
      </div>
    </section>
  );
}
