import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";

export const metadata: Metadata = { title: "Credits and licenses", description: "Who made the photographs, typefaces and code that BotWeb builds on, with links to every source and license.", alternates: { canonical: "/credits" } };

const photos = [
  ["Elephants", "Jean-Paul Boerekamps", [110771402, 110763108]],
  ["Humpback whale calf", "n_armstrong", [120911115]],
  ["Humpback fluke", "Andy Wilson", [43860315]],
  ["American bitterns", "Anna Stalcup and Braden J. Judson", [123057216, 112159649]],
  ["Great gray owl", "Alexey Yabs", [128587904, 128587901]],
  ["Red-eyed treefrogs", "Mark Spangler", [586577, 211184]],
  ["Elk", "myarobilliard and Sheila", [145275782, 82437997]],
  ["Cranes", "Reuven Martin", [12610739]],
] as const;

/** Photographs from Unsplash: who took them, and the ids of their pages. */
const pantry = [["Virginie-Sankara", "Sl0pgu_6-Pk"], ["Anna Voss", "KcjpfldHobc"], ["Brooke Balentine", "_Af6Uw_oSAY"], ["Helena Pfisterer", "hFuDKU4LTwk"], ["Giorgio Trovato", "4Jbj6AShGoo"], ["Luis Quintero", "7IO2SZYWbp4"], ["Zoshua Colah", "kyqlZ8EayU8"]] as const;
const outpace = [["Lucas Favre", "JnoNcfFwrNA"], ["Felix Yu", "ZlwCocz11D8", "9orpQvNujSM"], ["Rhys Wang", "44srkTfQraQ"], ["Lucas Canino", "MFCzJQoFXzc"], ["Daniel Dan", "viDUB-6Kbpo"], ["Lucas van Oort", "26tHAncRbsU"]] as const;

function By({ people }: { people: readonly (readonly [string, ...string[]])[] }) {
  return people.map(([who, ...ids], n) => (
    <Fragment key={who}>
      {n > 0 && (n === people.length - 1 ? " and " : ", ")}
      {ids.map((id, i) => <Fragment key={id}>{i > 0 && " "}<a href={`https://unsplash.com/photos/${id}`} rel="noopener">{i ? `(${i + 1})` : who}</a></Fragment>)}
    </Fragment>
  ));
}

const fonts = ["Dela Gothic One", "Atkinson Hyperlegible Next", "Grenze Gotisch", "Hanken Grotesk", "Ysabeau", "Caprasimo", "Albert Sans", "Anybody", "Archivo", "Sofia Sans", "Sofia Sans Extra Condensed"];

const code = [
  ["Next.js", "MIT", "https://github.com/vercel/next.js"],
  ["React", "MIT", "https://github.com/facebook/react"],
  ["Tailwind CSS", "MIT", "https://github.com/tailwindlabs/tailwindcss"],
  ["Lenis", "MIT", "https://github.com/darkroomengineering/lenis"],
  ["React Bits (Scroll Reveal and Magnet, adapted)", "MIT + Commons Clause", "https://reactbits.dev"],
  ["Motion", "MIT", "https://github.com/motiondivision/motion"],
  ["GSAP", "GSAP standard license", "https://gsap.com/standard-license"],
] as const;

export default function Credits() {
  return (
    <div className="plain paper-blue">
      <h1 className="big">Borrowed, with thanks.</h1>
      <div className="prose">
        <p className="lede">Everything here is either made by us, in the public domain, or used under a license that allows it.</p>
        <h2>Photographs</h2>
        <p>The opening of our home page is two real photographs, both free to use under the <a href="https://unsplash.com/license" rel="noopener">Unsplash License</a>: a lake at sunrise by <a href="https://unsplash.com/photos/w-EAWnIgoM0" rel="noopener">Alexandre Grégoire</a> and five people watching the sky by <a href="https://unsplash.com/photos/eDSU70iywuA" rel="noopener">Annie Williams</a>. We put the people beside the lake, turned the morning into night and hung our own example websites between the trees. The people in it don’t work with BotWeb.</p>
        <p>Three of the example sites use Unsplash photographs under the same license. The people, places and shoes in them have nothing to do with BotWeb or with the made-up organizations.</p>
        <p>Elm Street Pantry’s are by <By people={pantry} />. We cropped them, darkened two a little and extended the dark edge of the first to make room for the words.</p>
        <p>Outpace’s are by <By people={outpace} />. We cropped and graded them, painted out two small marks and added soil above the muddy shoe.</p>
        <p>Form / Field’s show real places that the made-up studio did not build. Its opening joins two photographs. Everyone who took them is named <a href="/form-field/studio#photographs">on its studio page</a>.</p>
        <p>All of Wild Signal’s animals were photographed by people who gave their pictures away. They were shared on <a href="https://www.inaturalist.org" rel="noopener">iNaturalist</a> under <a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener">CC0</a>, which asks for no credit. They deserve it anyway. We cropped and color-corrected them, and added more sky above the cranes for phone screens.</p>
        <ul className="rows">{photos.map(([what, who, ids]) => <li key={what}><strong>{what}</strong><span>{who}</span><span>{ids.map((id, i) => <a key={id} href={`https://www.inaturalist.org/photos/${id}`} rel="noopener">{ids.length > 1 ? `Photo ${i + 1}` : "Photo"}</a>)}</span></li>)}</ul>
        <h2>Images we made</h2>
        <p>Every room in Afterlight was modeled and rendered for this site in Blender. None of them is a real place. The animal calls in Wild Signal are synthesized in your browser, not recordings.</p>
        <h2>Typefaces</h2>
        <p>{fonts.join(", ")}. All are available from Google Fonts under the <a href="https://openfontlicense.org" rel="noopener">SIL Open Font License</a>.</p>
        <h2>Code</h2>
        <ul className="rows">{code.map(([n, l, h]) => <li key={n}><strong>{n}</strong><span>{l}</span><span><a href={h} rel="noopener">Source</a></span></li>)}</ul>
        <p>The full notices for the fonts and code are in <a href="/third-party-notices.txt">one plain text file</a>.</p>
        <h2>The concept projects</h2>
        <p>Elm Street Pantry, Afterlight, Form / Field, Wild Signal and Outpace are fictional. They are not connected to, or endorsed by, any real organization or product with the same or a similar name. If you think something here belongs to you, <Link href="/#contact">tell us</Link> and we will fix it.</p>
      </div>
    </div>
  );
}
