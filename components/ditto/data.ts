export const inks = [
  { id: "pink", name: "Hot pink", hex: "#ff4f9a" }, { id: "sun", name: "Sunflower", hex: "#ffb511" }, { id: "blue", name: "Reflex blue", hex: "#1f3fd1" },
  { id: "green", name: "Kelly green", hex: "#00975a" }, { id: "red", name: "Tomato", hex: "#ff4a34" }, { id: "teal", name: "Teal", hex: "#008d92" }, { id: "violet", name: "Violet", hex: "#7a49c9" }, { id: "soot", name: "Soot", hex: "#26242b" },
] as const;
export type Poster = { slug: string; title: string; what: string; words: string[]; note: string; art: "suns" | "steps" | "wave" | "eye" | "bird" | "grid" | "horn" | "moon" | "knot" };
/** Every event is made up. */
export const posters: Poster[] = [
  { slug: "brass-in-the-basement", title: "Brass in the Basement", what: "Late concert", words: ["Brass", "in the", "basement"], note: "The horn is one shape printed twice, once per ink, a quarter turn apart. Where the two overlap you get a third color nobody paid for.", art: "horn" },
  { slug: "slow-tide", title: "Slow Tide", what: "Film season", words: ["Slow", "tide"], note: "Nine lines, each a little later than the last. We cut the wave by hand and let the press repeat it.", art: "wave" },
  { slug: "stairs-for-everyone", title: "Stairs for Everyone", what: "Architecture talk", words: ["Stairs", "for", "everyone"], note: "A flight of steps that reads as going up in one ink and down in the other.", art: "steps" },
  { slug: "look-again", title: "Look Again", what: "Photography fair", words: ["Look", "again"], note: "An eye made of dots. Stand close and it falls apart, which was the brief.", art: "eye" },
  { slug: "two-suns", title: "Two Suns", what: "Summer solstice", words: ["Two", "suns"], note: "The simplest poster we have ever sold, and the one that took longest.", art: "suns" },
  { slug: "early-birds", title: "Early Birds", what: "Dawn market", words: ["Early", "birds"], note: "Seven birds from five circles. The market opens before the ink is dry.", art: "bird" },
  { slug: "every-other-tuesday", title: "Every Other Tuesday", what: "Chess club", words: ["Every", "other", "Tuesday"], note: "A board with half its squares gone missing. The other ink knows where they went.", art: "grid" },
  { slug: "small-hours", title: "Small Hours", what: "Radio play", words: ["Small", "hours"], note: "Twelve moons, one for each hour nobody is listening.", art: "moon" },
  { slug: "long-story", title: "Long Story", what: "Reading series", words: ["Long", "story"], note: "One line that never lifts off the paper, printed over its own echo.", art: "knot" },
];
