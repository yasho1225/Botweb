import Link from "next/link";
import { sources } from "@/components/crossways/data";
import { Land, Paint } from "@/components/crossways/land";

export const metadata = { title: "About", description: "How Crossways chooses a place, what happens when it gets there, and the research behind it. A concept site.", alternates: { canonical: "/crossways/about" } };

export default function Page() {
  return (
    <Land className="about" label="About Crossways" share={0.5}>
      <Paint at="3%">MERGE</Paint>
      <div className="l"><h1>We are road people who work for the forest.</h1></div>
      <div className="r lead"><p>Crossways plans, pays for and looks after places where wild animals can get past a highway. We work with the people who own the road, the people who own the land, and the people who drive past both every day.</p><p>We do not ask anyone to close a road. We ask for a way through it.</p></div>
      <div className="l"><h2>First we follow the prints.</h2><p>After fresh snow, we walk both verges and write down every track that reaches the road. Snow does not guess. Add a winter of reports from drivers, and the same few places come up again and again.</p><p><Link className="text" href="/crossways/report">Add what you have seen</Link></p></div>
      <div className="r"><h2>Then we choose over, under or up.</h2><p>The animals decide the kind, the ground decides the spot. A cutting wants a bridge. A bank wants a tunnel. Trees that nearly touch want a rope.</p><p><Link className="text" href="/crossways#up">See the three</Link></p></div>
      <div className="l"><h2>Then we wait.</h2><p>Some animals use a new bridge soon. The most wary animals can take up to five years. We leave cameras running and the area closed to people, dogs included.</p></div>
      <div className="r" id="sources"><h2>What this rests on</h2><ul>{sources.map((s) => <li key={s.href}><a href={s.href}>{s.text}</a></li>)}</ul></div>
    </Land>
  );
}
