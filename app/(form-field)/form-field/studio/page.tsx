import type { Metadata } from "next";
import { Look } from "@/components/form-field/world";

export const metadata: Metadata = { title: "Studio", description: "How Form / Field, a fictional architecture studio made by BotWeb, draws buildings for places that don’t exist.", alternates: { canonical: "/form-field/studio" } };

const steps = [
  { name: "Listen", text: "We ask the place what it wants. It doesn’t exist, so this takes a while." },
  { name: "Push", text: "We move the ground around until something stands up." },
  { name: "Leave", text: "We walk around it once, write down what’s wrong with it, and let it sink." },
];

export default function Page() {
  return (
    <>
      <div className="stage studio">
        <Look form={4} />
        <h1><span data-press="lines">We only draw what can’t be built.</span></h1>
        <div className="says"><p className="lead" data-press="">No permits. No budgets. No leaks.</p></div>
      </div>
      <div className="below" data-cover>
        <ol className="notes">{steps.map((s) => <li key={s.name}><h2>{s.name}</h2><p>{s.text}</p></li>)}</ol>
        <section className="real">
          <p>There is no studio behind this page. If you run a nonprofit or a club and want a website made with this much care, that part is real.</p>
          <a href="/#contact">Start a project with BotWeb</a>
        </section>
      </div>
    </>
  );
}
