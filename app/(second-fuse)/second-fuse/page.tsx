import Link from "next/link";
import { Bench } from "@/components/second-fuse/bench";
import { Nights } from "@/components/second-fuse/nights";

export const metadata = { alternates: { canonical: "/second-fuse" } };

export default function Page() {
  return (
    <>
      <Bench />
      <section id="nights" className="f-tape">
        <h2>Second and fourth Tuesdays, six until the coffee runs out</h2>
        <Nights />
      </section>
      <section className="f-bring">
        <div><h2>Bring it</h2><p>Lamps, fans, toasters, kettles, radios, anything with a zipper, a chair that wobbles, a bike that clicks.</p></div>
        <div><h2>Don’t bring it</h2><p>Microwaves, old tube TVs and swollen batteries. They can hurt you even when they’re unplugged. We’ll tell you where to take them.</p></div>
      </section>
      <section className="f-end"><Link href="/second-fuse/fix">Take one apart now</Link></section>
    </>
  );
}
