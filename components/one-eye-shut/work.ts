import type { CourtId } from "./places";

export type Work = {
  slug: "sign" | "sun" | "swallow" | "triangle";
  court: Exclude<CourtId, "E">;
  name: string;
  line: string;
  lead: string;
  parts: [thing: string, distance: string][];
  text: string[];
  side: { x: number; y: number; z: number };
  sideNote: string;
  alt: string;
};

export const works: Work[] = [
  {
    slug: "sun", court: "B", name: "Sun on the stairs",
    line: "One disc and eighteen rays, painted over eight steps, a column, a chair and an arch.",
    lead: "From the spot it is a flat yellow sun. From anywhere else it is a staircase somebody has spilled paint on.",
    parts: [["First step", "6.8 m"], ["Block on the stairs", "8.9 m"], ["Column", "9.6 m"], ["Top step", "12.8 m"], ["Wall with the arch", "14 m"], ["Back wall", "16.2 m"]],
    text: [
      "Stairs are the best surface we know. Every step catches one stripe on its front and another on its top, and the two only join at eye level, from below.",
      "The arch was there first. We put the centre of the sun on it, so the disc has a hole in it that you can walk through. The missing paint is on the wall two metres behind.",
    ],
    side: { x: -4.4, y: 2.6, z: 0.6 }, sideNote: "Four metres to the left. The rays bend at every step.",
    alt: "A yellow sun with rays, painted flat across red stairs, a wall and an arch.",
  },
  {
    slug: "swallow", court: "C", name: "Swallow, 81 pieces",
    line: "Eighty-one scraps of painted plywood on wires. The nearest hangs 4.5 metres away, the farthest 15.",
    lead: "Nothing here is shaped like a bird. Each scrap is cut so that its edge meets its neighbour’s edge from one place only.",
    parts: [["Nearest piece", "4.5 m"], ["First beam", "4.6 m"], ["Last beam", "13.6 m"], ["Farthest piece", "15.1 m"]],
    text: [
      "We drew the swallow once, cut the drawing into eighty-one parts and gave each part a distance. A part that hangs three times as far away has to be three times as large, or it leaves a gap.",
      "All the pieces hang from four beams, so the distances come in four groups. The wires are left bare, so you can see that each piece really hangs where it does.",
    ],
    side: { x: 5.6, y: 2.4, z: 0.4 }, sideNote: "Five and a half metres to the right. The nearest pieces are on the left now, and the farthest have barely moved.",
    alt: "A dark blue swallow with a red throat, made of plywood pieces hanging on wires in a pale green court.",
  },
  {
    slug: "triangle", court: "D", name: "The triangle nobody can build",
    line: "Three straight beams that never close. The two ends are five metres apart.",
    lead: "The impossible triangle has been drawn since the 1930s. It can’t exist, but it can be seen, from one place, with one eye.",
    parts: [["Nearest end", "7.7 m"], ["The block it stands on", "9.7 m"], ["Farthest end", "15.3 m"], ["Back wall", "15.4 m"]],
    text: [
      "Three beams run at right angles to each other, one towards you, one across and one away. The end of the last beam is cut on a slant, so that from the spot it seems to pass behind the first.",
      "We painted the shading on. White, red and blue stay white, red and blue whatever the sun does, and that keeps the corners crisp all day.",
    ],
    side: { x: 5.2, y: 3.4, z: 0.6 }, sideNote: "Five metres to the right. Two ends, and a lot of air between them.",
    alt: "An impossible triangle in white, red and blue, standing on a block in an ochre court.",
  },
  {
    slug: "sign", court: "A", name: "Our own sign",
    line: "Ten letters over a staircase, a tower, two columns, a ladder and a chair.",
    lead: "Most studios have a logo on the door. Ours covers a court sixteen metres wide, and it is only right for one person at a time.",
    parts: [["Short column", "6.2 m"], ["Wall with the window", "8 m"], ["The chair", "10.4 m"], ["Stairs", "11.8 m"], ["Back wall", "15.4 m"]],
    text: [
      "Letters are harder than suns. The eye forgives a ray that is a finger too wide, but it sees at once when an E is bent.",
      "We chalked it in one evening and painted for six days. The chair stayed where it was. It is part of the H now.",
    ],
    side: { x: 4.8, y: 4.2, z: 0.8 }, sideNote: "Five metres to the right and four forward. This used to say something.",
    alt: "The words One Eye Shut in cream paint, flat as a poster, across a blue court with stairs and columns.",
  },
];
export const getWork = (slug: string) => works.find((w) => w.slug === slug);
export const COURT_NAMES: Record<CourtId, string> = { A: "Our own sign", B: "Sun on the stairs", C: "Swallow", D: "Triangle", E: "Your word" };
export const COURT_LINK: Record<CourtId, string> = { A: "/one-eye-shut/work/sign", B: "/one-eye-shut/work/sun", C: "/one-eye-shut/work/swallow", D: "/one-eye-shut/work/triangle", E: "/one-eye-shut/start" };
