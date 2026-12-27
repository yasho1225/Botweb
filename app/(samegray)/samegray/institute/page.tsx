import Link from "next/link";

export const metadata = { title: "Institute", description: "What Samegray studies, how it works, and the rules it keeps.", alternates: { canonical: "/samegray/institute" } };

const work = [
  { title: "Color and light", text: "How a surface gets its color from everything around it.", href: "two-lights", see: "Two lights" },
  { title: "Fine pattern", text: "What thin lines do to maps, charts, cloth and small screens.", href: "twelve-balls", see: "Twelve balls" },
  { title: "Movement", text: "Which changes people miss while something is moving.", href: "the-quiet-ring", see: "The quiet ring" },
  { title: "The corner of the eye", text: "What can still be read when you look somewhere else.", href: "the-edge", see: "The edge of your sight" },
];
const rules = [
  { title: "Show it, then say it.", text: "If a finding can happen to a visitor, it comes before the explanation. If it cannot, we say how it was measured." },
  { title: "Your eyes are yours.", text: "Everybody who takes part sees their own result first. We never ask for more than the study needs." },
  { title: "The ones that failed count.", text: "A study that finds nothing is written up at the same length as one that does." },
  { title: "Never the gray.", text: "The square in the corner is #919191 on every page. If you think it changed, that is the finding." },
];
const questions = [
  { q: "Is something wrong with my eyes if I see it differently?", a: "No. People differ, screens differ, and so does the light in your room. If your sight changes suddenly, see a doctor and not a website." },
  { q: "I’m color blind. Can I take part?", a: "Yes. The test only asks about lighter and darker. In the findings, the red and green effects may be weaker for you, and the blue and yellow ones usually are not." },
  { q: "Will the moving parts bother me?", a: "Nothing here flashes. The ring only turns when you ask it to, and if your device is set to reduce motion, everything starts still." },
  { q: "Can a school visit?", a: "Samegray is a concept, so there is no building to visit. The three classroom lessons are real, and they work." },
];

export default function Page() {
  return (
    <div className="inst">
      <h1>We study the difference between what is there and what you see.</h1>
      <p className="lede">Your eyes send your brain a small, blurred picture with a hole in it. What you see is sharp, whole and in color. Samegray works on everything that happens in between, and on what it means for the people who draw maps, light rooms and put up signs.</p>
      <section aria-labelledby="work-h">
        <h2 id="work-h">Four kinds of work</h2>
        <ul className="work">{work.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p><Link href={`/samegray/findings/${w.href}`}>See it: {w.see}</Link></li>)}</ul>
      </section>
      <section className="rules" aria-labelledby="rules-h">
        <h2 id="rules-h">Rules of the house</h2>
        <dl>{rules.map((r) => <div key={r.title}><dt>{r.title}</dt><dd>{r.text}</dd></div>)}</dl>
      </section>
      <section className="ask" aria-labelledby="ask-h">
        <h2 id="ask-h">Before you take part</h2>
        {questions.map((q) => <details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}
        <p className="go"><Link href="/samegray/take-part" className="act">Take the vision test</Link></p>
      </section>
    </div>
  );
}
