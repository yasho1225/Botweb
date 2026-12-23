export type Shoe = {
  slug: "too-soon" | "scree" | "easy-day"; name: string; job: string; line: string; story: string; facts: { label: string; value: string }[];
  /** A real photograph of the kind of run this shoe is for. The runners and their shoes have nothing to do with Outpace. */
  photo: string; alt: string; w: number; h: number; pos: string;
  /** The place you see when the pace slider lands on this shoe. */
  scene: string; scenePos: string;
};

export const shoes: Shoe[] = [
  {
    slug: "too-soon", name: "Too Soon", job: "Race day", line: "For everyone who has ever gone out too fast.",
    photo: "race-stride", alt: "A runner’s legs at full stride on a road, blurred by speed.", w: 2200, h: 1172, pos: "58% 100%", scene: "race-pace", scenePos: "84% 60%",
    story: "A stiff plate sandwiched in two soft foams. It rolls you forward whether or not you had a plan, which is either the best or the worst thing about it.",
    facts: [{ label: "Feels like", value: "Falling, on purpose" }, { label: "Best at", value: "The first mile" }, { label: "Worst at", value: "Standing around" }, { label: "Underneath", value: "Low, close-set rubber tiles. Lots of contact, very little weight." }],
  },
  {
    slug: "easy-day", name: "Easy Day", job: "Everyday", line: "Slow is a pace too.",
    photo: "puddle-splash", alt: "An orange running shoe lands in a puddle and throws up a ring of water.", w: 2200, h: 1467, pos: "56% 100%", scene: "beach-morning", scenePos: "64% 60%",
    story: "No plate, just a deep bed of foam and a roomy knit. This is the shoe for the runs nobody posts about, which is most of them.",
    facts: [{ label: "Feels like", value: "A good excuse" }, { label: "Best at", value: "Talking while running" }, { label: "Worst at", value: "Being in a hurry" }, { label: "Underneath", value: "Broad and flat, for curbs, crossings and the long way home." }],
  },
  {
    slug: "scree", name: "Scree", job: "Trail", line: "Grip first, questions later.",
    photo: "muddy-shoe", alt: "A muddy trail shoe standing on dark, wet soil.", w: 2200, h: 1798, pos: "42% 80%", scene: "hill-in-fog", scenePos: "68% 60%",
    story: "Deep blocks underneath and a flexible plate that keeps sharp stones off your feet. It likes mud, roots and any path that looks like a bad idea.",
    facts: [{ label: "Feels like", value: "A small tractor" }, { label: "Best at", value: "Down" }, { label: "Worst at", value: "Hotel lobbies" }, { label: "Underneath", value: "Tall lugs with room between them, so mud can fall out again." }],
  },
];

export const sizes = ["6", "7", "8", "9", "10", "11", "12"];

/** Which shoe suits a pace, in seconds per kilometer. */
export const shoeFor = (secPerKm: number) => (secPerKm < 300 ? shoes[0] : secPerKm < 420 ? shoes[1] : shoes[2]);

export const KM_PER_MILE = 1.609344;
export const clock = (s: number) => {
  const t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
