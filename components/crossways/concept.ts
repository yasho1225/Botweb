import type { Project } from "@/lib/projects";

export const concept = {
  slug: "crossways",
  name: "Crossways",
  href: "/crossways",
  kind: "Environmental nonprofit",
  line: "A highway cuts the whole website in two. Footprints in the snow stop at it, until you build the bridge.",
  proves: "For a real group, this is how a donor sees what a gift builds before they give it.",
  color: "#0a6b4f",
  ink: "#ffffff",
  cover: { src: "/crossways/cover.webp", alt: "A snowy forest from above, split by a highway. The headline is split too: Why did the deer cross the road?" },
  concept: [
    "Road ecology is hard to picture, so we made the problem the layout. One highway runs down the middle of every page. Headlines break at it, sections sit on either bank, and tracks in the snow turn back at the edge.",
    "The forest, the road, the cars and each stage of the bridge were modeled and rendered for this site. The charity is made up. The findings are real and link to their studies.",
  ],
  palette: [
    { name: "Snow", hex: "#e9e7ef" },
    { name: "Snow in shade", hex: "#a5b3d6" },
    { name: "Highway sign", hex: "#0a6b4f" },
    { name: "Center line", hex: "#ffc21c" },
    { name: "Asphalt", hex: "#1a2133" },
  ],
  type: [{ family: "Overpass", role: "Everything, from road paint to small print", cssVar: "--font-overpass", sample: "Why did the deer cross the road?", weight: 800 }],
  moves: [
    { title: "Build the bridge", text: "Footings, arch, earth, planting. Then deer, a wolf and a hare walk over it, one print at a time." },
    { title: "Traffic as a wall", text: "Set how many cars pass in a day, and watch twelve animals cross, die or turn back." },
    { title: "Stop the traffic", text: "One button brings every car on the site to a halt, on every page." },
  ],
} satisfies Omit<Project, "slug"> & { slug: string };
