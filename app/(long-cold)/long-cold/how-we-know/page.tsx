import type { Metadata } from "next";

export const metadata: Metadata = { title: "How we know", description: "How air gets trapped in Antarctic ice, and how scientists count its years and measure its carbon dioxide.", alternates: { canonical: "/long-cold/how-we-know" } };

const s = { fill: "none", stroke: "#0d2a4a", strokeWidth: 3, strokeLinecap: "round" as const };
const steps = [
  { t: "Snow buries snow", p: "So little snow falls in the middle of Antarctica that a year’s worth is only a few centimeters. It never melts. After a few thousand years there is a hundred meters on top of it.", d: <svg viewBox="0 0 300 180" aria-hidden><g {...s}><path d="M10 40q70-22 140 0t140 0M10 74q70-16 140 0t140 0M10 102q70-11 140 0t140 0M10 124q70-7 140 0t140 0M10 141h280M10 153h280M10 162h280M10 169h280" /></g></svg> },
  { t: "The air gets shut in", p: "Under that weight the snow packs into ice, and the gaps between the flakes close into bubbles. The air inside is a little younger than the ice around it, and scientists correct for that.", d: <svg viewBox="0 0 300 180" aria-hidden><g {...s}><path d="M40 90l18-30 32 4 8 30-22 24-30-6zM110 50l26-16 28 14-2 30-28 12-24-14zM180 96l20-26 32 6 10 28-22 22-32-6zM112 122l26-10 24 16-6 26-30 6-18-16z" /></g><g fill="#d1303a"><circle cx="100" cy="100" r="9" /><circle cx="168" cy="92" r="11" /><circle cx="176" cy="132" r="8" /></g></svg> },
  { t: "Drill, slowly", p: "At Dome C, a European team drilled more than three kilometers down over several seasons and brought the ice up a few meters at a time.", d: <svg viewBox="0 0 300 180" aria-hidden><g {...s}><path d="M10 40h110M180 40h110M120 40v130M180 40v130M136 10v116M164 10v116M136 126l14 26 14-26M136 40l28 16M136 66l28 16M136 92l28 16" /></g></svg> },
  { t: "Crush it and count", p: "A piece of ice is crushed in a vacuum so the old air escapes, and an instrument measures how much of it is carbon dioxide. The line on the front page joins 1,901 of these readings from several cores.", d: <svg viewBox="0 0 300 180" aria-hidden><g {...s}><path d="M10 150h280M10 150V20" /><path stroke="#d1303a" strokeWidth={5} d="M14 120l30-40 24 34 32-60 26 72 34-50 30 42 28-66 24 48 20-76" /></g></svg> },
];

export default function Page() {
  return (
    <div className="how">
      <h1>How we know</h1>
      <ol className="steps">{steps.map((x) => <li key={x.t}><h2>{x.t}</h2><p>{x.p}</p>{x.d}</li>)}</ol>
      <div className="how-src">
        <h2>Sources</h2>
        <p>Bereiter, B. and others (2015). <a href="https://doi.org/10.1002/2014GL061957" rel="noopener">Revision of the EPICA Dome C CO₂ record from 800 to 600 kyr before present.</a> Geophysical Research Letters. We show about 900 of its 1,901 readings.</p>
        <p><a href="https://gml.noaa.gov/ccgg/trends/" rel="noopener">NOAA Global Monitoring Laboratory</a>, Mauna Loa annual mean for 2025, 427.35 parts per million.</p>
        <p>The archive itself is fictional, designed and built by <a href="/#work">BotWeb</a> as a concept project.</p>
      </div>
    </div>
  );
}
