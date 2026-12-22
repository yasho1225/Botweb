export type Shoe = {
  slug: "too-soon" | "scree" | "easy-day"; name: string; job: string; line: string; img: "racer" | "trail" | "daily"; bg: string; ink: string; accent: string;
  /** Pace window in seconds per kilometer, fastest first. */
  from: number; to: number;
  story: string; facts: { label: string; value: string }[]; under: string; sole: boolean;
};

export const shoes: Shoe[] = [
  {
    slug: "too-soon", name: "Too Soon", job: "Race day", line: "For everyone who has ever gone out too fast.", img: "racer", bg: "#cfc6ff", ink: "#0c0618", accent: "#ff4310", from: 170, to: 300,
    story: "A stiff plate sandwiched in two soft foams. It rolls you forward whether or not you had a plan, which is either the best or the worst thing about it.",
    facts: [{ label: "Feels like", value: "Falling, on purpose" }, { label: "Best at", value: "The first mile" }, { label: "Worst at", value: "Standing around" }],
    under: "Low, close-set rubber tiles. Lots of contact, very little weight.", sole: true,
  },
  {
    slug: "scree", name: "Scree", job: "Trail", line: "Grip first, questions later.", img: "trail", bg: "#dfe8d2", ink: "#0c0618", accent: "#ff4310", from: 330, to: 560,
    story: "Deep blocks underneath and a flexible plate that keeps sharp stones off your feet. It likes mud, roots and any path that looks like a bad idea.",
    facts: [{ label: "Feels like", value: "A small tractor" }, { label: "Best at", value: "Down" }, { label: "Worst at", value: "Hotel lobbies" }],
    under: "Tall lugs with room between them, so mud can fall out again.", sole: true,
  },
  {
    slug: "easy-day", name: "Easy Day", job: "Everyday", line: "Slow is a pace too.", img: "daily", bg: "#ffd8c7", ink: "#0c0618", accent: "#ffffff", from: 300, to: 420,
    story: "No plate, just a deep bed of foam and a roomy knit. This is the shoe for the runs nobody posts about, which is most of them.",
    facts: [{ label: "Feels like", value: "A good excuse" }, { label: "Best at", value: "Talking while running" }, { label: "Worst at", value: "Being in a hurry" }],
    under: "Broad and flat, for curbs, crossings and the long way home.", sole: false,
  },
];

export const sizes = ["6", "7", "8", "9", "10", "11", "12"];

export const layers = [
  { id: "upper", name: "Knit", text: "One piece, tight at the heel and open over the toes. Nothing to rub." },
  { id: "foam", name: "Top foam", text: "The soft one. It takes the landing so you don’t have to." },
  { id: "plate", name: "Plate", text: "A thin, curved spoon. It bends a little and wants to be flat again." },
  { id: "lower", name: "Bottom foam", text: "The bouncy one. It gives back most of what you put in." },
  { id: "outsole", name: "Tiles", text: "Rubber only where you touch the road. The gaps save weight." },
] as const;

/** Which shoe suits a pace: the first whose window holds it, starting from the fastest. */
export const shoeFor = (secPerKm: number) => (secPerKm < 300 ? shoes[0] : secPerKm < 420 ? shoes[2] : shoes[1]);

export const KM_PER_MILE = 1.609344;
export const clock = (s: number) => {
  const t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
