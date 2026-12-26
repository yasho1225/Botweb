const faqs = [
  { q: "What does it cost?", a: "We are student volunteers and we don’t charge for our work. We also cover hosting and domain costs to get your site launched. Before we start, we’ll tell you how long that lasts and what running the site could cost afterward." },
  { q: "How can we check you out first?", a: "Meet us on the intro call before you agree to anything. You can also open the example sites above, and find us on Instagram and LinkedIn. The links are at the bottom of this page." },
  { q: "Why do you do this?", a: "We’re students who like building things, and we want that work to help our communities. The only thing we ask is that you keep talking to us during the project, so we can build something that fits." },
  { q: "How long does it take?", a: "Once we’ve agreed on the plan, we aim to have a small site live in one to two weeks. You’ll get a specific timeline after our intro call, based on what you need and how busy we are." },
  { q: "Who owns the website?", a: "You own what we make for you. At launch we hand over the files, accounts and documentation, so your team is in control. Fonts, photos and code made by other people keep their own licenses." },
  { q: "What if we need changes later?", a: "We train your team to make routine updates, and we stay on to help after launch. We’ll agree on how long before we start. For bigger changes, reach out and we’ll do our best to help based on availability." },
  { q: "Who do you work with?", a: "Nonprofits, school clubs, shelters, food banks and other local community organizations. We take a limited number of projects each semester so every one gets real attention." },
];

export function Questions() {
  return (
    <section id="questions" className="questions paper" data-cover data-tone="light" data-ground aria-labelledby="questions-title">
      <h2 id="questions-title">Questions people ask us</h2>
      <div className="faq">
        {faqs.map((f, i) => (
          <details key={f.q} name="faq" open={i === 0}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }),
        }}
      />
    </section>
  );
}
