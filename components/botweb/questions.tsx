const faqs = [
  { q: "What’s the catch?", a: "There isn’t one. We’re student volunteers and we don’t charge for our work. We also cover hosting and domain costs to get your site launched. Before we start, we’ll tell you how long that lasts and what running the site could cost afterward." },
  { q: "How long does it take?", a: "Once we’ve agreed on the plan, we aim to have a small site live in one to two weeks. You’ll get a specific timeline after our first call, based on what you need and how busy we are." },
  { q: "Who owns the website?", a: "You do. At launch we hand over the files, accounts and documentation, so your team is in control. Fonts, photos and code made by other people keep their own licenses." },
  { q: "What if we need changes later?", a: "We train your team to make routine updates, and we stay on to help after launch. We’ll agree on how long before we start. For bigger changes, reach out and we’ll do our best based on availability." },
  { q: "Do we need to have everything ready?", a: "No. A sentence about what you do is enough to start. We’ll work out the pages, words and pictures with you on the call." },
];

export function Questions() {
  return (
    <section className="ask" id="questions" aria-labelledby="ask-title" data-tone="light-on-dark">
      <h2 id="ask-title">Fair questions</h2>
      <div className="ask-list">
        {faqs.map((f, i) => (
          <details key={f.q} name="faq" open={i === 0}>
            <summary><span>{f.q}</span><i aria-hidden /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </section>
  );
}
