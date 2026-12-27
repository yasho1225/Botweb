import { projects, type ProjectSlug } from "./projects";

/** The demonstration sites in the work section, in order. The first is the one on the billboard at the edge of town. */
const order: ProjectSlug[] = ["afterlight", "crossways", "small-hours", "one-eye-shut", "samegray"];
export const demos = order.flatMap((slug) => projects.filter((p) => p.slug === slug)).map((p) => ({ ...p, cover: p.cover.src, alt: p.cover.alt }));

/** Concept sites from before this set. They keep working, and stay listed at the end. */
export const earlier = [
  { name: "Form / Field", href: "/work/form-field", line: "an architecture studio", cover: "/form-field/marsh.webp" },
  { name: "Wild Signal", href: "/work/wild-signal", line: "a wildlife group you listen to", cover: "/wild-signal/whale.webp" },
  { name: "Outpace", href: "/work/outpace", line: "a running shop", cover: "/outpace/dawn-road.webp" },
  { name: "Elm Street Pantry", href: "/examples/elm-street-pantry", line: "a food pantry", cover: "/examples/elm.webp" },
];
