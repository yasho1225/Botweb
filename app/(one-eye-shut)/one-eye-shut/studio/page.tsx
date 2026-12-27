import type { Metadata } from "next";
import Link from "next/link";
import { Making } from "@/components/one-eye-shut/windows";

export const metadata: Metadata = { title: "Studio", description: "How One Eye Shut, a fictional studio made by BotWeb, paints pictures that only work from one spot.", alternates: { canonical: "/one-eye-shut/studio" } };

const asked = [
  ["Do I have to shut one eye?", "It helps. With both eyes open you can feel how far away things are, and the picture goes soft at the edges. Cameras only have one eye, so photographs always work."],
  ["What about tall people?", "The spot has a height too. We set it at 1.65 metres and nobody within a hand of that will notice. For schools we go down to 1.20."],
  ["Can two pictures share a room?", "Up to three can. Each needs its own spot, and from there the others look like loose paint."],
  ["How long does it take?", "One night to chalk and about a week to paint a court this size. Hanging pieces take longer, because every one has to be cut."],
  ["Does it wash off?", "It can. Chalk paint comes off walls with water. Tell us at the start and we’ll use it."],
] as const;

export default function Page() {
  return (
    <>
      <div className="panel white intro">
        <h1>Four people and a very steady tripod</h1>
        <p className="big">One Eye Shut is a sign painter, a carpenter, a surveyor and somebody who used to build stage sets. We share a workshop and the five courts behind it.</p>
      </div>
      <Making />
      <section className="panel white asked" aria-labelledby="asked-t">
        <h2 id="asked-t">People ask</h2>
        <dl>{asked.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
        <Link className="btn" href="/one-eye-shut/start">Start a picture</Link>
      </section>
    </>
  );
}
