import Image from "next/image";
import Link from "next/link";
import { specimenFonts } from "@/app/specimens";
import { demos, earlier } from "@/lib/demos";
import { EnterLink } from "./enter-link";
import { Sheets } from "./sheets";

const byName = (slug: string) => demos.find((d) => d.slug === slug)!;

/** What a project is, and the way in. The name is set in the site's own typeface. */
function Say({ slug }: { slug: string }) {
  const d = byName(slug);
  return (
    <div className="say">
      <h3 id={`site-${slug}`} style={{ fontFamily: `var(${d.type[0].cssVar})`, fontWeight: d.type[0].weight }}>{d.name}</h3>
      <div className="say-more">
        <p>{d.line}</p>
        <p className="say-go"><EnterLink href={d.href} color={d.color} from=".sheet-pin">Open the website</EnterLink><Link href={`/work/${slug}`}>How we made it</Link></p>
        <p className="fine">Concept project. This {d.kind.toLowerCase()} doesn’t exist.</p>
      </div>
    </div>
  );
}

const count = ["", "One", "Two", "Three", "Four", "Five", "Six"][demos.length];

/* eslint-disable @next/next/no-img-element -- these pictures are layers that scrolling moves, at sizes chosen by hand */
export function Work() {
  return (
    <section id="work" className={`work ${specimenFonts}`} aria-labelledby="work-title">
      {/* The camera drives up to the billboard until its picture fills the window. From there the picture is part of the page. */}
      <article className="stop board" data-stop="board" aria-labelledby="site-afterlight">
        <div className="pin sheet-pin">
          <h2 id="work-title">{count} websites we made to show what yours could be</h2>
          <div className="lit" data-lamp data-tone="dark">
            <div className="lit-run">
              <div className="lit-room">
                <picture><source media="(max-aspect-ratio: 95/100)" srcSet="/afterlight/threads-tall.webp" /><img src="/afterlight/threads.webp" alt={byName("afterlight").alt} width={1760} height={1120} loading="lazy" /></picture>
              </div>
              <picture className="lit-next"><source media="(max-aspect-ratio: 95/100)" srcSet="/afterlight/page-room-tall.webp" /><img src="/afterlight/page-room.webp" alt="Further down the Afterlight page: the fifth room, a spiral stair seen from above, with its name across it." width={1600} height={1000} loading="lazy" /></picture>
            </div>
            <Say slug="afterlight" />
          </div>
        </div>
      </article>

      <Sheets>
        <article className="sheet s-road" data-sheet aria-labelledby="site-crossways">
          <div className="sheet-pin" data-tone="light">
            <Say slug="crossways" />
            <div className="sheet-pic"><picture><source media="(max-aspect-ratio: 95/100)" srcSet="/crossways/page-tall.webp" /><img className="run" src="/crossways/tall.webp" alt="The Crossways page: a road seen from above runs the whole way down it, past the crossings that take animals over and under." width={1280} height={5000} loading="lazy" /></picture></div>
          </div>
        </article>
        <article className="sheet s-watch" data-sheet aria-labelledby="site-small-hours">
          <div className="sheet-pin" data-tone="dark">
            <div className="sheet-pic">
              <picture><source media="(max-aspect-ratio: 95/100)" srcSet="/small-hours/page-dark-tall.webp" /><img src="/small-hours/page-dark.webp" alt={byName("small-hours").alt} width={1600} height={780} loading="lazy" /></picture>
              <picture><source media="(max-aspect-ratio: 95/100)" srcSet="/small-hours/page-lit-tall.webp" /><img className="on" src="/small-hours/page-lit.webp" alt="" width={1600} height={780} loading="lazy" /></picture>
            </div>
            <Say slug="small-hours" />
          </div>
        </article>
        <article className="sheet s-eye" data-sheet data-frames="11" aria-labelledby="site-one-eye-shut">
          <div className="sheet-pin" data-tone="dark">
            <div className="sheet-pic" role="img" aria-label="Scraps of white paint on blue columns, stairs and a ladder. From one spot they line up and read One Eye Shut.">
              {Array.from({ length: 11 }, (_, i) => <img key={i} src={`/one-eye-shut/step/${10 - i}.webp`} alt="" width={1440} height={900} loading="lazy" data-now={i === 0 || undefined} />)}
            </div>
            <Say slug="one-eye-shut" />
          </div>
        </article>
        <article className="sheet s-gray" data-sheet aria-labelledby="site-samegray">
          <div className="sheet-pin" data-tone="light">
            <div className="sheet-pic">
              <picture><source media="(max-aspect-ratio: 95/100)" srcSet="/samegray/page-on-tall.webp" /><img src="/samegray/page-on.webp" alt={byName("samegray").alt} width={1404} height={1066} loading="lazy" /></picture>
              <picture><source media="(max-aspect-ratio: 95/100)" srcSet="/samegray/page-off-tall.webp" /><img className="wipe" src="/samegray/page-off.webp" alt="" width={1404} height={1066} loading="lazy" /></picture>
            </div>
            <Say slug="samegray" />
          </div>
        </article>
      </Sheets>

      <div className="earlier paper" data-cover data-tone="light" data-ground>
        <h3>Earlier concepts</h3>
        <ul>{earlier.map((p) => <li key={p.name}><a href={p.href}><Image src={p.cover} alt="" width={640} height={400} sizes="(max-width: 800px) 44vw, 22vw" /><b>{p.name}</b><span>{p.line}</span></a></li>)}</ul>
      </div>
    </section>
  );
}
