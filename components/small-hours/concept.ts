import type { Project } from "@/lib/projects";

/** For BotWeb's portfolio. The slug union in lib/projects.ts does not know this site yet. */
export const concept = {
  slug: "small-hours" as Project["slug"],
  name: "Small Hours",
  href: "/small-hours",
  kind: "Watchmaker",
  line: "A watch with no hands. Ask it, and it chimes your real time.",
  proves: "For a real group, the same thinking puts the one thing people come for in their hands on the first screen.",
  color: "#2a060d",
  ink: "#efe9e6",
  cover: { src: "/small-hours/cover.webp", alt: "A steel watch with a blank red enamel face lies on linen in lamplight, with the words “No hands” and “Just ask” on either side." },
  concept: [
    "Luxury watch websites show you a dial. The oldest luxury in watchmaking is not having to look at one: a minute repeater strikes the time on two gongs, and was invented so people could know it in the dark. So we took the hands off.",
    "The headline stands where the hands would be, at nine and at three. Ask, and it counts up with the gongs until it says your own time. The same strikes become the control for the mechanism, a listening lesson and an engraving of one minute that matters to you.",
  ],
  palette: [
    { name: "Oxblood", hex: "#2a060d" },
    { name: "Enamel", hex: "#8a1420" },
    { name: "Linen", hex: "#d9d2cf" },
    { name: "Moonlight", hex: "#8c9ab5" },
    { name: "Sea glass", hex: "#0f4a4c" },
  ],
  type: [{ family: "Rosarivo", role: "Everything", cssVar: "--font-rosarivo", sample: "Twelve fifty-six", weight: 400 }],
  moves: [
    { title: "It tells your time", text: "Press the slide and two synthesized gongs strike the hours, quarters and minutes of the moment you are in, while the words count along." },
    { title: "The lamp goes out", text: "Scrolling darkens the room. The watch still answers, which is the reason it exists." },
    { title: "A mechanism you can turn", text: "Twelve renders show a steel finger dropping on to a stepped wheel. Drag along the teeth and see how the watch feels for the hour." },
    { title: "A minute, engraved", text: "Pick a minute and its strikes are cut into the steel back, one line for each." },
  ],
} satisfies Project;
