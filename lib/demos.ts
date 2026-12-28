import { projects, type ProjectSlug } from "./projects";

/** The demonstration sites in the work section, in order. The first is the one on the billboard at the edge of town. */
const order: ProjectSlug[] = ["afterlight", "crossways", "small-hours", "one-eye-shut", "samegray"];
export const demos = order.flatMap((slug) => projects.filter((p) => p.slug === slug)).map((p) => ({ ...p, cover: p.cover.src, alt: p.cover.alt }));

/** Concept sites from before this set. They keep working, and stay listed at the end. */
export const earlier = [
  { name: "Form / Field", href: "/work/form-field", line: "an architecture studio", shot: "/botweb/shots/form-field" },
  { name: "Wild Signal", href: "/work/wild-signal", line: "a wildlife group you listen to", shot: "/botweb/shots/wild-signal" },
  { name: "Outpace", href: "/work/outpace", line: "a running shop", shot: "/botweb/shots/outpace" },
  { name: "Elm Street Pantry", href: "/examples/elm-street-pantry", line: "a food pantry", shot: "/botweb/shots/elm" },
];
