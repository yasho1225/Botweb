const parts = [
  { word: "Free.", text: "Your own design, simple to read and use on a phone or a laptop. We don’t charge for our work." },
  { word: "Online.", text: "We pay for hosting and a domain to get you launched. Before we start, we tell you how long that lasts and what it could cost afterward." },
  { word: "Helped.", text: "We stay on to help once you’re live, for as long as we agreed at the start." },
  { word: "Yours.", text: "At launch we hand over the files, accounts and documents, and show your team how to update the site." },
];

/** What a group has at the end, in four words. */
export function Get() {
  return (
    <section id="get" className="get" aria-labelledby="get-title">
      <h2 id="get-title">What’s yours when we’re done</h2>
      <ul>{parts.map((p) => <li key={p.word}><h3>{p.word}</h3><p>{p.text}</p></li>)}</ul>
    </section>
  );
}
