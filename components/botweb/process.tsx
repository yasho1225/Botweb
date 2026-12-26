const steps = [
  { name: "Tell us the story", text: "What you do, who it’s for and what you wish people knew. There’s no application and no commitment. We aim to reply within two business days." },
  { name: "Plan it together", text: "On a short intro call we agree on goals, scope and what success looks like. You get a timeline that fits." },
  { name: "Watch it take shape", text: "We design and build with your feedback along the way, so nothing at launch is a surprise." },
  { name: "Take the keys", text: "Your site goes live. We aim for one to two weeks once the plan is agreed. Then we hand everything over, and stay on to help for a period we set with you at the start." },
];

export function Process() {
  return (
    <section id="process" aria-labelledby="process-title">
      {steps.map((s, i) => (
        <div className="stop step" data-stop={`step${i}`} key={s.name}>
          <div className="pin">
            {i === 0 && <h2 id="process-title" className="small">How it works</h2>}
            <h3><span>{i + 1}</span> {s.name}</h3>
            <p>{s.text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
