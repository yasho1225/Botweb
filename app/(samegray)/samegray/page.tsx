import Link from "next/link";
import { Chart } from "@/components/samegray/chart";
import { Edge } from "@/components/samegray/edge";
import { Ring } from "@/components/samegray/ring";
import { Room } from "@/components/samegray/room";
import { Twelve } from "@/components/samegray/twelve";

export const metadata = { alternates: { canonical: "/samegray" } };

export default function Page() {
  return (
    <>
      <Room />
      <Twelve />
      <section className="quietring" aria-labelledby="ring-h">
        <Ring>
          <h2 id="ring-h">These dots never stop changing color.</h2>
          <p className="ring-why">Turn the ring, and you’ll stop seeing it. That is why a color change alone makes a poor warning on anything that moves.</p>
        </Ring>
        <Link href="/samegray/findings/the-quiet-ring" className="plain corner">Why it happens</Link>
      </section>
      <section className="edges" aria-labelledby="edge-h">
        <Edge />
        <div className="edge-say">
          <h2 id="edge-h">Look at the dot. You can read every letter.</h2>
          <p>Sharp sight is about one word wide. We size road signs and dashboards with this chart, for eyes that are busy somewhere else.</p>
          <Link href="/samegray/findings/the-edge" className="plain">Why it happens</Link>
        </div>
      </section>
      <section className="reads" aria-labelledby="reads-h">
        <h2 id="reads-h" className="small-head">Six findings. Each one happens in your own eye.</h2>
        <Chart heading="h3" />
      </section>
      <section className="join" aria-labelledby="join-h">
        <h2 id="join-h">We need ordinary eyes. Yours will do.</h2>
        <div>
          <p>Bring a bank card and three minutes. You’ll find your blind spot, measure how far you sit from this screen, and see how many ways you see one gray.</p>
          <p>Nothing you do is sent or saved. The result is yours.</p>
          <p className="go"><Link href="/samegray/take-part" className="act">Take the vision test</Link><Link href="/samegray/classroom" className="plain">Try it with a class</Link></p>
        </div>
      </section>
    </>
  );
}
