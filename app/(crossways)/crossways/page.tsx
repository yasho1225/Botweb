import Link from "next/link";
import { Busy } from "@/components/crossways/busy";
import { Hero } from "@/components/crossways/hero";
import { Land, Paint } from "@/components/crossways/land";
import { Ways } from "@/components/crossways/ways";

export const metadata = { alternates: { canonical: "/crossways" } };

export default function Page() {
  return (
    <>
      <Hero />
      <Busy />
      <Ways />
      <Land className="proof" label="Why a crossing needs a fence" share={0.8}>
        <div className="fence" aria-hidden="true"><div /></div>
        <Paint at="52%">FENCE</Paint>
        <h2 className="l">On its own, a crossing changes almost nothing.</h2>
        <h2 className="r">Add a fence, and 83 percent fewer large animals are killed.</h2>
        <p className="l">A review of fifty studies found no measurable drop in deaths from crossings built without fences.</p>
        <div className="r"><p>A fence brings them to the door. It has to be long, too. Below five kilometers, results ran from no change at all to 94 percent.</p><p className="acts"><Link className="plate" href="/crossways/give">Give a length of fence</Link><Link className="text" href="/crossways/about#sources">The studies</Link></p></div>
      </Land>
    </>
  );
}
