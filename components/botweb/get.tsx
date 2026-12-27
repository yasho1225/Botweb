const parts = [
  { name: "The work is free", text: "Your own design, simple to read and use on a phone or a laptop. We don’t charge for our work." },
  { name: "Hosting and a domain", text: "We pay to get you launched. Before we start, we tell you how long that lasts and what it could cost afterward." },
  { name: "Help after launch", text: "We stay on to help once you’re live, for as long as we agreed at the start." },
  { name: "You own it", text: "At launch we hand over the files, accounts and documents, and show your team how to update the site." },
];

/** The four things that come with it, while the place itself goes up on the map and its light comes on. */
export function Get() {
  return (
    <section id="get" className="stop get" data-stop="get" aria-labelledby="get-title">
      <div className="pin">
        <div className="get-sheet" data-tone="dark" data-ground>
          <h2 id="get-title" data-tone="dark" data-ground>What’s yours when we’re done</h2>
          <ul data-tone="dark" data-ground>{parts.map((s) => <li key={s.name}><h3>{s.name}</h3><p>{s.text}</p></li>)}</ul>
        </div>
      </div>
    </section>
  );
}
