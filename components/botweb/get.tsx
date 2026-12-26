const parts = [
  { part: "window", name: "The work is free", text: "Your own design, simple to read and use on a phone or a laptop. We don’t charge for our work." },
  { part: "sign", name: "Hosting and a domain", text: "We pay to get you launched. Before we start, we tell you how long that lasts and what it could cost afterward." },
  { part: "light", name: "Help after launch", text: "We stay on to help once you’re live, for as long as we agreed at the start." },
  { part: "door", name: "You own it", text: "At launch we hand over the files, accounts and documents, and show your team how to update the site." },
];

/** The finished house, labelled like a drawing. Each thing a group receives points at the part of the house that does the same job. */
export function Get() {
  return (
    <section id="get" className="stop get" data-stop="get" aria-labelledby="get-title">
      <div className="pin">
        <div className="get-sheet" data-tone="light" data-ground>
          <h2 id="get-title" data-tone="light" data-ground>What’s yours when we’re done</h2>
          <ul data-tone="light" data-ground>{parts.map((s) => <li key={s.part} data-part={s.part}><h3>{s.name}</h3><p>{s.text}</p></li>)}</ul>
        </div>
        <svg className="lines" aria-hidden>{parts.map((s) => <g key={s.part}><polyline pathLength={1} /><circle r={4} /></g>)}</svg>
      </div>
    </section>
  );
}
