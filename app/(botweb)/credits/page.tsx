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
const outpace = [["Lucas Favre", "JnoNcfFwrNA"], ["Felix Yu", "ZlwCocz11D8", "9orpQvNujSM"], ["Rhys Wang", "44srkTfQraQ"], ["Lucas Canino", "MFCzJQoFXzc"], ["Daniel Dan", "viDUB-6Kbpo"], ["Lucas van Oort", "26tHAncRbsU"]] as const;

function By({ people }: { people: readonly (readonly [string, ...string[]])[] }) {
  return people.map(([who, ...ids], n) => (
    <Fragment key={who}>
      {n > 0 && (n === people.length - 1 ? " and " : ", ")}
      {ids.map((id, i) => <Fragment key={id}>{i > 0 && " "}<a href={`https://unsplash.com/photos/${id}`} rel="noopener">{i ? `(${i + 1})` : who}</a></Fragment>)}
    </Fragment>
  ));
}

const fonts = ["Dela Gothic One", "Atkinson Hyperlegible Next", "Grenze Gotisch", "Hanken Grotesk", "Ysabeau", "Caprasimo", "Albert Sans", "Anybody", "Archivo", "Young Serif", "Figtree", "Radio Canada", "Optician Sans", "Rosarivo", "Overpass", "Gasoek One", "Familjen Grotesk"];

const code = [
  ["Next.js", "MIT", "https://github.com/vercel/next.js"],
  ["React", "MIT", "https://github.com/facebook/react"],
  ["Tailwind CSS", "MIT", "https://github.com/tailwindlabs/tailwindcss"],
  ["Lenis", "MIT", "https://github.com/darkroomengineering/lenis"],
  ["Motion", "MIT", "https://github.com/motiondivision/motion"],
  ["three.js", "MIT", "https://github.com/mrdoob/three.js"],
  ["GSAP", "GSAP standard license", "https://gsap.com/standard-license"],
] as const;

export default function Credits() {
  return (
    <div className="plain">
      <h1>Borrowed, with thanks.</h1>
      <div className="prose">
        <p className="lede">Everything here is either made by us, in the public domain, or used under a license that allows it.</p>
        <h2>Photographs</h2>
        <p>The village on our home page is <a href="https://unsplash.com/photos/0gCf-D3JULA" rel="noopener">a photograph by Mark (@mprage)</a> on Unsplash, free to use under the <a href="https://unsplash.com/license" rel="noopener">Unsplash License</a>. We painted out a notice board and the lettering on two walls, and separated the lamplight from each house so that it can go dark and be lit again. The names on the houses are ours. The village and the people who live there have nothing to do with BotWeb.</p>
        <p>Outpace uses photographs from Unsplash, free to use under the <a href="https://unsplash.com/license" rel="noopener">Unsplash License</a>, by <By people={outpace} />. We cropped and graded them, painted out two small marks and added soil above the muddy shoe. The people and shoes in them have nothing to do with BotWeb or the made-up brand.</p>
        <p>All of Wild Signal’s animals were photographed by people who gave their pictures away. They were shared on <a href="https://www.inaturalist.org" rel="noopener">iNaturalist</a> under <a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener">CC0</a>, which asks for no credit. They deserve it anyway. We cropped and color-corrected them, and added more sky above the cranes for phone screens.</p>
        <ul className="rows">{photos.map(([what, who, ids]) => <li key={what}><strong>{what}</strong><span>{who}</span><span>{ids.map((id, i) => <Fragment key={id}>{i > 0 && ", "}<a href={`https://www.inaturalist.org/photos/${id}`} rel="noopener">{ids.length > 1 ? `Photo ${i + 1}` : "Photo"}</a></Fragment>)}</span></li>)}</ul>
        <p>The two trail camera pictures in Crossways are in the public domain: the <a href="https://commons.wikimedia.org/wiki/File:Black-tailed_buck_by_night_(7000602924).jpg" rel="noopener">buck</a> is by the U.S. Fish and Wildlife Service, and the <a href="https://commons.wikimedia.org/wiki/File:Carnivore_camera-_Wildlife_photos_from_the_Wild_Rogue_Wilderness_(19729825291).jpg" rel="noopener">bear</a> is by the Bureau of Land Management.</p>
        <h2>Images we made</h2>
        <p>The watches in Small Hours, the forest and highway in Crossways, the courts of One Eye Shut, the tiled room in Samegray, every room in Afterlight, every building in Form / Field and the bag in Elm Street Pantry were modeled and rendered for this site in Blender. The gongs in Small Hours are synthesized in your browser. None of these show real places, events or products. The people at the pantry’s table are shadows posed from <a href="https://static.makehumancommunity.org" rel="noopener">MakeHuman</a> figures, which are in the public domain (CC0). The grains further down that site are drawn by your browser. The animal calls in Wild Signal are synthesized in your browser, not recordings.</p>
        <h2>Typefaces</h2>
        <p>{fonts.join(", ")}. All are under the <a href="https://openfontlicense.org" rel="noopener">SIL Open Font License</a>. Optician Sans is by ANTI Hamar and Fábio Duarte Martins. The rest are from Google Fonts.</p>
        <h2>Code</h2>
        <ul className="rows">{code.map(([n, l, h]) => <li key={n}><strong>{n}</strong><span>{l}</span><span><a href={h} rel="noopener">Source</a></span></li>)}</ul>
        <p>The full notices for the fonts and code are in <a href="/third-party-notices.txt">one plain text file</a>.</p>
        <h2>The concept projects</h2>
        <p>Small Hours, Crossways, One Eye Shut, Samegray, Afterlight, Form / Field, Wild Signal, Outpace and Elm Street Pantry are fictional. They are not connected to, or endorsed by, any real organization or product with the same or a similar name. If you think something here belongs to you, <Link href="/#contact">tell us</Link> and we will fix it.</p>
      </div>
    </div>
  );
}
