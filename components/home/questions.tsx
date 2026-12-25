import s from "./questions.module.css";

const faqs = [
  { q: "What does it cost?", a: "We’re student volunteers and we don’t charge for our work. We also cover hosting and domain costs to get your site launched. Before we start, we’ll tell you how long that lasts and what running the site could cost afterward." },
  { q: "How can we check you out first?", a: "Meet us on the first call before you agree to anything. The five sites above are for groups we made up, so take them as proof of what we can build, not as past clients. You can also find us on Instagram and LinkedIn. The links are at the bottom of this page." },
  { q: "How long does it take?", a: "Once we’ve agreed on the plan, we aim to have a small site live in one to two weeks. You’ll get a specific date after our first call, based on what you need and how busy we are." },
  { q: "Who owns the website?", a: "You own what we make for you. At launch we hand over the files, accounts and documentation, so your team is in control. Fonts, photos and code made by other people keep their own licenses." },
  { q: "What if we need changes later?", a: "We show your team how to make routine updates, and we stay on to help after launch. We’ll agree on how long before we start. For bigger changes, write to us and we’ll help when we have room." },
  { q: "Who do you work with?", a: "Nonprofits, school clubs, shelters, food banks and other local groups. If you’re not sure you fit, ask." },
];

export function Questions() {
  return (
    <section id="questions" className={s.q} data-tone="dark" aria-labelledby="q-title">
      <h2 id="q-title">Fair questions</h2>
      <div>
        {faqs.map((f) => (
          <details key={f.q} name="faq">
            <summary>{f.q}<i aria-hidden /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </section>
  );
}
