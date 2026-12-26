const parts = [
  { part: "window", name: "A website", text: "Designed for your group alone, and simple to read and use on a phone or a laptop." },
  { part: "sign", name: "Hosting and a domain", text: "We pay to get you launched. Before we start, we tell you how long that lasts and what it could cost afterward." },
  { part: "light", name: "Help afterward", text: "We stay on after launch, for as long as we agreed at the start." },
  { part: "door", name: "The keys", text: "It’s yours. We hand over the files, accounts and documents, and show your team how to update it." },
];

/** The finished house, labelled like a drawing. Each thing a group receives points at the part of the house that does the same job. */
export function Get() {
  return (
    <section id="get" className="stop get" data-stop="get" aria-labelledby="get-title">
      <div className="pin">
        <h2 id="get-title">What’s yours when we’re done</h2>
        <ul data-tone="light" data-tall>{parts.map((s) => <li key={s.part} data-part={s.part}><h3>{s.name}</h3><p>{s.text}</p></li>)}</ul>
        <svg className="lines" aria-hidden>{parts.map((s) => <g key={s.part}><polyline pathLength={1} /><circle r={4} /></g>)}</svg>
      </div>
    </section>
  );
}
