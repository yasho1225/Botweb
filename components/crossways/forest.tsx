import Image from "next/image";
import Link from "next/link";
import { Traffic } from "./traffic";
import { Trails } from "./trails";
import { walk } from "./world";

const C = 750;
const everywhere = [
  { species: "deer" as const, prints: walk([[-66, -14], [-44, -21], [-20, -19], [6, -24], [30, -19], [66, -26]], "deer", C) },
  { species: "hare" as const, wait: 300, prints: walk([[66, -14], [44, -29], [18, -32], [-14, -28], [-40, -33], [-66, -30]], "hare", C) },
];

/** The road goes underground, and for the first time the page is one piece. */
export function Forest() {
  return (
    <footer className="forest">
      <div className="pic"><div><Image src="/crossways/end.webp" alt="The highway disappears beneath the snow, and the forest closes over it." width={2400} height={1500} unoptimized /><Trails list={everywhere} height={1500} /></div></div>
      <Traffic end={338} />
      <div className="forest-in">
        <h2>One forest again.</h2>
        <p className="acts"><Link className="plate" href="/crossways/give">Give a length of fence</Link><Link className="text" href="/crossways/report">Report an animal</Link></p>
        <div className="colophon">
          <p>Crossways is a concept project by <a href="/work/crossways" target="_top">BotWeb</a>, a student group that builds websites for nonprofits and clubs. There is no such charity, and nothing on this site is sent or charged.</p>
          <p>The forest, road and crossings were modeled and rendered for this site. The facts are real, and their <Link href="/crossways/about#sources">sources are listed</Link>. Letters: Overpass, drawn from American highway signs.</p>
        </div>
      </div>
      <div className="pic pic-low" aria-hidden="true"><div><Image src="/crossways/end.webp" alt="" width={2400} height={1500} unoptimized loading="lazy" /></div></div>
    </footer>
  );
}
