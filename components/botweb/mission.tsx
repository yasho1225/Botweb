import { ScrollReveal } from "@/components/react-bits/scroll-reveal";

const promises = [
  { word: "Found.", text: "A clear website that says who you are, what you do and how to join in." },
  { word: "Easy.", text: "Simple to read and use, on a phone or a laptop, for every kind of reader." },
  { word: "Yours.", text: "At launch we hand over the files, accounts and documents, and train your team to run the site. We also cover hosting and domain costs to get you launched." },
];

export function Mission() {
  return (
    <section id="mission" className="mission" aria-labelledby="mission-title">
      <h2 id="mission-title" className="sr-only">What BotWeb does and why</h2>
      <ScrollReveal className="statement">Someone nearby is searching for exactly what your group does. We build the website they find.</ScrollReveal>
      <div className="promises">
        {promises.map((p) => (
          <div className="promise" key={p.word}>
            <h3>{p.word}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
