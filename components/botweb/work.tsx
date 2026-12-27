import Image from "next/image";
import Link from "next/link";
import { specimenFonts } from "@/app/specimens";
import { demos, earlier } from "@/lib/demos";
import { EnterLink } from "./enter-link";
import { Sheets } from "./sheets";

const byName = (slug: string) => demos.find((d) => d.slug === slug)!;

/** What a project is, and the way in. The name is set in the site's own typeface; everything else speaks as BotWeb. */
function Say({ slug }: { slug: string }) {
  const d = byName(slug);
  return (
    <div className="say">
      <h3 id={`site-${slug}`} style={{ fontFamily: `var(${d.type[0].cssVar})`, fontWeight: d.type[0].weight }}>{d.name}</h3>
      <div className="say-more">
        <p>{d.line}</p>
        <p className="say-go"><EnterLink href={d.href} color={d.color} from=".sheet-pin" className="btn">Open the website</EnterLink><Link href={`/work/${slug}`}>How we made it</Link></p>
        <p className="fine">Concept project. This {d.kind.toLowerCase()} doesn’t exist.</p>
      </div>
    </div>
  );
}

/** The site itself, whole, in a plain frame that belongs to BotWeb. The frame is one big link, so nothing inside it pretends to be a button. */
function Frame({ slug, children }: { slug: string; children: React.ReactNode }) {
  const d = byName(slug);
  return (
    <EnterLink href={d.href} color={d.color} from=".frame" className="frame" quiet>
      <span className="frame-bar"><span>Concept website</span><b>Open {d.name}</b></span>
      <span className="frame-pic">{children}</span>
    </EnterLink>
  );
}

/** One screen of a site: how it looks on a laptop, and how it looks on a phone. */
const Shot = ({ src, tall, alt = "", className, now }: { src: string; tall: string; alt?: string; className?: string; now?: boolean }) => (
  <picture><source media="(max-aspect-ratio: 95/100)" srcSet={tall} /><img src={src} alt={alt} className={className} width={1440} height={900} loading="lazy" decoding="async" data-now={now || undefined} /></picture>
);

const count = ["", "One", "Two", "Three", "Four", "Five", "Six"][demos.length];

 
export function Work() {
  return (
    <section id="work" className={`work ${specimenFonts}`} aria-labelledby="work-title">
      <div className="work-top">
        <h2 id="work-title" className="big">{count} websites to show what yours could be.</h2>
        <p className="lede">Open any of them and look around. The groups behind them are made up, and so are their stories.</p>
      </div>
      {/* It is late in the village. The next light is a website for a museum that only opens at night. */}
      <article className="board" aria-labelledby="site-afterlight">
        <div className="hold sheet-pin">
          <div className="lit" data-lamp>
            <div className="lit-run">
              <div className="lit-room">
                <picture><source media="(max-aspect-ratio: 95/100)" srcSet="/afterlight/threads-tall.webp" /><img src="/afterlight/threads.webp" alt={byName("afterlight").alt} width={1760} height={1120} loading="lazy" /></picture>
              </div>
            </div>
            <EnterLink href={byName("afterlight").href} color="#000" from=".lit" className="lit-link" quiet><span className="sr-only">Open Afterlight</span></EnterLink>
            <Say slug="afterlight" />
          </div>
        </div>
      </article>

      <Sheets>
        <article className="sheet s-road" data-sheet aria-labelledby="site-crossways">
          <div className="sheet-pin">
            <Say slug="crossways" />
            <Frame slug="crossways">
              <Shot className="run" src="/crossways/tall.webp" tall="/crossways/page-tall.webp" alt="The Crossways page: a road seen from above runs the whole way down it, past the crossings that take animals over and under." />
            </Frame>
          </div>
        </article>
        <article className="sheet s-watch" data-sheet aria-labelledby="site-small-hours">
          <div className="sheet-pin">
            <Say slug="small-hours" />
            <Frame slug="small-hours">
              <Shot src="/small-hours/shot-dark.webp" tall="/small-hours/shot-dark-tall.webp" alt={byName("small-hours").alt} />
              <Shot className="on" src="/small-hours/shot-lit.webp" tall="/small-hours/shot-lit-tall.webp" />
            </Frame>
          </div>
        </article>
        <article className="sheet s-eye" data-sheet data-frames="11" aria-labelledby="site-one-eye-shut">
          <div className="sheet-pin">
            <Say slug="one-eye-shut" />
            <Frame slug="one-eye-shut">
              {Array.from({ length: 11 }, (_, i) => <Shot key={i} src={`/one-eye-shut/step/${10 - i}.webp`} tall={`/one-eye-shut/step/tall-${Math.floor(i / 2)}.webp`} now={i === 0} alt={i === 10 ? "Scraps of white paint on blue columns, stairs and a ladder. From one spot they line up and read One Eye Shut." : ""} />)}
            </Frame>
          </div>
        </article>
        <article className="sheet s-gray" data-sheet aria-labelledby="site-samegray">
          <div className="sheet-pin">
            <Say slug="samegray" />
            <Frame slug="samegray">
              <Shot src="/samegray/shot-on.webp" tall="/samegray/shot-on-tall.webp" alt={byName("samegray").alt} />
              <Shot className="wipe" src="/samegray/shot-off.webp" tall="/samegray/shot-off-tall.webp" />
            </Frame>
          </div>
        </article>
      </Sheets>

      <div className="earlier">
        <h3>Earlier examples.</h3>
        <ul>{earlier.map((p) => <li key={p.name}><a href={p.href}><Image src={p.cover} alt="" width={640} height={400} sizes="(max-width: 800px) 44vw, 22vw" /><b>{p.name}</b><span>{p.line}</span></a></li>)}</ul>
      </div>
    </section>
  );
}
