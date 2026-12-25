import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Credits and licenses", description: "Who made the data, typefaces and code that BotWeb builds on, with links to every source and license.", alternates: { canonical: "/credits" } };

const fonts = ["Rakkas", "Atkinson Hyperlegible Next", "Modak", "Rethink Sans", "Antic Didone", "Figtree", "Dela Gothic One", "Familjen Grotesk", "Sofia Sans Extra Condensed", "Newsreader", "Grenze Gotisch", "Hanken Grotesk"];

const code = [
  ["Next.js", "MIT", "https://github.com/vercel/next.js"],
  ["React", "MIT", "https://github.com/facebook/react"],
  ["Lenis", "MIT", "https://github.com/darkroomengineering/lenis"],
  ["React Bits (Scroll Reveal and Magnet, adapted)", "MIT + Commons Clause", "https://reactbits.dev"],
  ["GSAP", "GSAP standard license", "https://gsap.com/standard-license"],
] as const;

export default function Credits() {
  return (
    <div className="doc" data-tone="dark-on-light">
      <h1>Borrowed, with thanks.</h1>
      <div className="doc-body">
        <p>Everything here is either made by us, in the public domain, or used under a license that allows it.</p>
        <h2>Images</h2>
        <p>There are no stock photographs on this site. The beans in Pocketful, the glass in Morrow &amp; Fen and every room in Afterlight were modeled and rendered by us in Blender. The sunlight, posters, vines and ice are drawn by your browser as you look at them.</p>
        <h2>Data</h2>
        <p>The Long Cold uses real measurements of Antarctic ice, compiled by B. Bereiter and others in <a href="https://doi.org/10.1002/2014GL061957" rel="noopener">Geophysical Research Letters, 2015</a>, and the 2025 average from <a href="https://gml.noaa.gov/ccgg/trends/" rel="noopener">NOAA’s Global Monitoring Laboratory</a>. Neither is connected with BotWeb.</p>
        <h2>Typefaces</h2>
        <p>{fonts.join(", ")}. All are available from Google Fonts under the <a href="https://openfontlicense.org" rel="noopener">SIL Open Font License</a>.</p>
        <h2>Code</h2>
        <ul>{code.map(([n, l, h]) => <li key={n}><strong>{n}</strong><span>{l}</span><span><a href={h} rel="noopener">Source</a></span></li>)}</ul>
        <p>The full notices for the fonts and code are in <a href="/third-party-notices.txt">one plain text file</a>.</p>
        <h2>The concept projects</h2>
        <p>Pocketful, Morrow &amp; Fen, Ditto Ditto, The Long Cold and Afterlight are fictional. They are not connected to, or endorsed by, any real organization or product with the same or a similar name. If you think something here belongs to you, <Link href="/#request">tell us</Link> and we will fix it.</p>
      </div>
    </div>
  );
}
