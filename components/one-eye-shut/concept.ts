import type { Project } from "@/lib/projects";

/** What BotWeb's own pages say about this site. The slug joins the shared list when the site does. */
export const concept = {
  slug: "one-eye-shut" as unknown as Project["slug"],
  name: "One Eye Shut",
  href: "/one-eye-shut",
  kind: "Creative studio",
  line: "A studio whose pictures only line up from one spot. Step aside and each one falls apart.",
  proves: "For a real group, the same idea could turn a sports hall or a school yard into a welcome sign.",
  color: "#3a49d6",
  ink: "#fff1d6",
  cover: { src: "/one-eye-shut/cover.webp", alt: "The words One Eye Shut in cream paint, flat as a poster, across a blue court with stairs and columns." },
  concept: [
    "Most studio sites show pictures of the work. Here the work is the place you walk through: five coloured courts, each with one spot from which a picture is whole.",
    "The trick is real. The scene knows where you stand, and paint lands only on what can be seen from the spot. Move, and you see the staircase, the columns and the chair it was painted on.",
  ],
  palette: [
    { name: "Sign blue", hex: "#3a49d6" }, { name: "Stair red", hex: "#dc4226" }, { name: "Pale green", hex: "#bfdcb4" }, { name: "Ochre", hex: "#f2ae22" }, { name: "Plaster", hex: "#f0ece2" },
  ],
  type: [
    { family: "Gasoek One", role: "Painted letters", cssVar: "--font-gasoek", sample: "ONE EYE SHUT", weight: 400 },
    { family: "Familjen Grotesk", role: "Reading", cssVar: "--font-familjen", sample: "One step to the side and it is just paint on some stairs.", weight: 500 },
  ],
  moves: [
    { title: "One step to the side", text: "Drag, press a button or use the arrow keys, and a flat picture turns out to be spread over fifteen metres of stairs, columns and scraps." },
    { title: "Scrolling is walking", text: "You leave one spot, watch its picture break, go through a real doorway and see the next one come together." },
    { title: "Your word, painted", text: "Type a word and it is painted across the white court. Walk somewhere else, paint it from there and save the picture." },
  ],
} satisfies Project;
