import type { Project, ProjectSlug } from "@/lib/projects";

export const concept: Project = {
  slug: "samegray" as ProjectSlug,
  name: "Samegray",
  href: "/samegray",
  kind: "Vision research institute",
  line: "A research institute for seeing, built around one gray that never looks the same twice.",
  proves: "For a real group, this is a way to let people test your message on themselves in place of reading about it.",
  color: "#ffd23f",
  ink: "#17131c",
  cover: { src: "/samegray/cover.webp", alt: "A tiled room lit yellow on the left and blue on the right. Tiles that look blue on one wall and yellow on the other are the same gray." },
  concept: [
    "Research organizations usually show charts about other people. This one studies seeing, so every finding can happen to the visitor. The tiles you pick up, the balls behind the stripes and the square in the corner are all one gray, and the page never changes it. Your eyes do.",
    "The main action is a working vision test. It uses your bank card as a ruler and your blind spot to work out how far away you sit, then shows how light the same gray looked to you on five grounds. Nothing is sent or saved.",
  ],
  palette: [
    { name: "The gray", hex: "#919191" },
    { name: "Yellow lamp", hex: "#ffd23f" },
    { name: "Blue lamp", hex: "#5ea2ff" },
    { name: "Pupil", hex: "#17131c" },
  ],
  type: [
    { family: "Optician Sans", role: "Eye chart", cssVar: "--font-optician", sample: "Read the smallest line", weight: 400 },
    { family: "Radio Canada", role: "Reading", cssVar: "--font-radio", sample: "Cover your left eye and look at the cross.", weight: 400 },
  ],
  moves: [
    { title: "A tile you can carry", text: "Pick up a blue tile, take it into the other light and put it down beside a yellow one. The seam disappears, because they were always the same." },
    { title: "Lamps that make the color", text: "The room opens gray. One lamp comes on, then the other, and identical tiles turn blue and yellow in front of you." },
    { title: "Movement that hides change", text: "A ring of dots keeps changing color. Turn the ring and the change seems to stop. The motion is the finding." },
  ],
};
