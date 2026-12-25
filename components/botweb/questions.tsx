const answers = [
  { q: "What’s the catch?", a: "There isn’t one. We’re student volunteers and we don’t charge for our work. We also cover hosting and the domain to get your site launched. Before we start, we tell you how long that lasts and what running the site could cost afterward." },
  { q: "Who can ask?", a: "Nonprofits, school clubs, shelters, food banks and other local groups doing something for other people. We’re students, so we take a limited number of projects each semester. A business that sells for profit should hire someone." },
  { q: "How long does it take?", a: "Once we’ve agreed on the plan, we aim to have a small site live in one to two weeks. You get a specific timeline after our first call." },
  { q: "Who owns it?", a: "You do. At launch we hand over the files, accounts and instructions. Fonts, photos and code made by other people keep their own licenses." },
  { q: "And after launch?", a: "We show your team how to make everyday changes, and we stay on to help for a period we agree on before we start." },
];

export function Questions() {
  return (
    <section className="ask" id="answers" aria-labelledby="ask-title" data-tone="light-solid">
      <h2 id="ask-title" className="sr">Questions</h2>
      <dl>{answers.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: answers.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </section>
  );
}
