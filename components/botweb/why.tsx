const promises = [
  { word: "Found", text: "A clear website that says who you are, what you do and how to join in." },
  { word: "Easy", text: "Simple to read and use, on a phone or a laptop, for every kind of reader." },
  { word: "Yours", text: "At launch we hand over the files, accounts and documents, and train your team to run the site. We also cover hosting and domain costs to get you launched." },
];

export function Why() {
  return (
    <section id="mission" className="why" aria-labelledby="why-title">
      <h2 id="why-title" className="statement">Someone nearby is searching for exactly what your group does. We build the website they find.</h2>
      <dl>
        {promises.map((p) => <div key={p.word}><dt>{p.word}</dt><dd>{p.text}</dd></div>)}
      </dl>
    </section>
  );
}
