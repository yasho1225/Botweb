/** The four concept sites, in the order the opening shows them. */
export const sites = [
  {
    slug: "dimmer", name: "Dimmer", kind: "Dark sky group",
    line: "A town learns to turn its lights down. The page starts at dusk and ends under the Milky Way.",
    alt: "A lakeside town at dusk. Its lights go out and the Milky Way appears.",
  },
  {
    slug: "backlot", name: "Backlot", kind: "Community garden",
    line: "A garden behind a laundromat. Find a free bed, see what’s ready to pick, take some home.",
    alt: "Two people in a community garden, with the name painted on the brick wall behind them.",
  },
  {
    slug: "long-tail", name: "Long Tail", kind: "Kite club",
    line: "Sundays on the hill. Check the wind, build a kite, and fly the one on the screen while you wait.",
    alt: "A red kite over a grassy hill, its tail spelling the name.",
  },
  {
    slug: "basement", name: "Basement", kind: "Free practice room",
    line: "A room under the library with a drum kit and no neighbors. Book an hour and make some noise.",
    alt: "A dim practice room with guitars and drums, lit through the letters of the name.",
  },
] as const;
export type Site = (typeof sites)[number];
