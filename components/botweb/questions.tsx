const faqs = [
  { q: "Is it really free?", a: "Yes, completely. BotWeb is a student volunteer organization. There are no setup fees, hosting fees, domain fees or any other costs to your organization, ever. We cover everything." },
  { q: "What’s the catch?", a: "There isn’t one. Our volunteers give their time because they want to create community impact. The only thing we ask is that you keep talking to us during the project, so we can build something that fits." },
  { q: "How long does it take?", a: "Most projects go from first contact to a live site in one to two weeks. You’ll get a specific timeline after our intro call, based on your scope and our current capacity." },
  { q: "Who owns the website?", a: "You do. At launch we hand over all assets, accounts and documentation, so your team has full ownership and control. No strings attached." },
  { q: "What if we need changes later?", a: "We include a support period after launch and train your team to make routine updates. For bigger changes, reach out and we’ll do our best to help based on availability." },
  { q: "Who do you work with?", a: "Mainly registered nonprofits (501c3), school clubs, shelters, food banks and other local community organizations. We take a limited number of projects each semester so every one gets real attention." },
];

export function Questions() {
  return (
    <section id="questions" className="questions" aria-labelledby="questions-title">
      <h2 id="questions-title" className="big">Fair questions.</h2>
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
