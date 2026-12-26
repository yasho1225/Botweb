const services = [
  { name: "A website", text: "Designed for your group alone, and simple to read and use on a phone or a laptop." },
  { name: "Hosting and a domain", text: "We cover the costs to get you launched. Before we start, we tell you how long that lasts and what running it could cost afterward." },
  { name: "The keys", text: "It’s yours. We hand over the files, accounts and documents, and show your team how to update it." },
  { name: "Help afterward", text: "We stay on after launch, for as long as we agreed at the start." },
];

export function Get() {
  return (
    <section id="get" className="get paper" data-cover data-tone="light" data-ground aria-labelledby="get-title">
      <h2 id="get-title">What you get, for nothing</h2>
      <dl>{services.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.text}</dd></div>)}</dl>
    </section>
  );
}
