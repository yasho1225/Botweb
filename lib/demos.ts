import { projects, type ProjectSlug } from "./projects";

/** The four demonstration sites shown on the boards at the edge of town, in the order the page flies past them. */
const order: ProjectSlug[] = ["small-hours", "crossways", "one-eye-shut", "samegray"];
export const demos = order.flatMap((slug) => projects.filter((p) => p.slug === slug)).map((p) => ({ ...p, cover: p.cover.src, alt: p.cover.alt }));

/** Concept sites from before this set. They keep working, and stay listed below them. */
export const earlier = [
  { name: "Afterlight", href: "/work/afterlight", line: "a museum that opens after dark" },
  { name: "Form / Field", href: "/work/form-field", line: "an architecture studio" },
  { name: "Wild Signal", href: "/work/wild-signal", line: "a wildlife group you listen to" },
  { name: "Outpace", href: "/work/outpace", line: "a running shop" },
  { name: "Elm Street Pantry", href: "/examples/elm-street-pantry", line: "a food pantry" },
];
