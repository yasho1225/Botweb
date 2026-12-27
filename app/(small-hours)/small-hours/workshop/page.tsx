import type { Metadata } from "next";
import { FeelIt } from "@/components/small-hours/feel-it";
import { Tune } from "@/components/small-hours/tune";

const description = "How a Small Hours watch is made, tuned and looked after, and the questions people ask first.";
export const metadata: Metadata = { title: "Workshop", description, alternates: { canonical: "/small-hours/workshop" } };

const year: [string, string][] = [
  ["Steel", "Each gong is one length of steel wire, bent round the movement and hardened. Nobody can say yet what note it will be."],
  ["File", "We tune by taking steel away. A stroke of the file near the foot lowers the note, a stroke at the tip raises it. There is no putting it back."],
  ["Fire", "The face is engraved first. Then powdered glass goes on and into the kiln, five times or more, until the waves lie under a surface as flat as water."],
  ["Night", "The finished watch spends thirty nights on a bedside table. Somebody wakes up, asks, and writes down whether they had to ask twice."],
];
const questions: [string, string][] = [
  ["How do I set it, without hands?", "By ear. Pull the crown and the watch strikes the time it thinks it is. Turn until it agrees with the kitchen clock."],
  ["Will it wake the person next to me?", "It is about as loud as a spoon touching a cup. Under the pillow, only you will hear it."],
  ["I don’t hear well. Is this for me?", "It can be. Hold it closed in your hand and you feel each strike on the case. Repeaters made only to be felt are nearly as old as the ones you hear."],
  ["What if I press it at a bad moment?", "Press again and it stops. It will not strike unless you ask it to, so meetings and theaters are safe."],
  ["How often does it need care?", "Every six years it comes back to the person who made it. We listen before we open it."],
];

export default function Page() {
  return (
    <article className="shop">
      <h1>One person makes each watch, and it takes them most of a year.</h1>
      <ol className="shop-year">{year.map(([t, p]) => <li key={t}><h2>{t}</h2><p>{p}</p></li>)}</ol>
      <Tune />
      <section className="shop-feel" aria-labelledby="feel-it-t">
        <h2 id="feel-it-t">For a quiet room, there is a way to ask without a sound.</h2>
        <FeelIt />
      </section>
      <section className="shop-ask" aria-labelledby="ask-t">
        <h2 id="ask-t">What people ask us</h2>
        <div>{questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
    </article>
  );
}
