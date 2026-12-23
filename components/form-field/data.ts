export type Building = {
  slug: string; name: string;
  /** Which form the pins make. */
  form: number;
  lead: string;
  notes: { title: string; text: string }[];
};

/** Four buildings for places that don't exist. The sitemap reads this list too. */
export const buildings: Building[] = [
  {
    slug: "long-way-round", name: "The Long Way Round", form: 0,
    lead: "A stair that climbs all day and ends where it began.",
    notes: [
      { title: "Drawn for", text: "A hill with no top." },
      { title: "Good at", text: "Giving you time to change your mind." },
      { title: "Bad at", text: "Upstairs. There isn’t one." },
    ],
  },
  {
    slug: "tired-tower", name: "The Tired Tower", form: 1,
    lead: "Seven floors, lying down. Every window faces the sky.",
    notes: [
      { title: "Drawn for", text: "A city that ran out of sky, then found some." },
      { title: "Good at", text: "Views. You get the weather, and nothing else." },
      { title: "Bad at", text: "Elevators. They only go sideways." },
    ],
  },
  {
    slug: "shy-room", name: "The Shy Room", form: 2,
    lead: "A room inside a room inside a room. Nobody has met the last one.",
    notes: [
      { title: "Drawn for", text: "An island with one visitor a year." },
      { title: "Good at", text: "Secrets, naps and very small meetings." },
      { title: "Bad at", text: "Surprise parties. Everyone arrives one at a time." },
    ],
  },
  {
    slug: "wind-house", name: "The Wind House", form: 3,
    lead: "Mostly gaps. The wind comes and goes as it likes.",
    notes: [
      { title: "Drawn for", text: "A valley that can’t sit still." },
      { title: "Good at", text: "Drying laundry in under a minute." },
      { title: "Bad at", text: "Paperwork." },
    ],
  },
];

/** Addresses from earlier versions of this concept, kept working. */
export const moved: Record<string, string> = {
  "long-grass": "wind-house", cistern: "shy-room", "orchard-school": "tired-tower", saltmarsh: "long-way-round",
  clay: "shy-room", reed: "wind-house", grass: "long-way-round", wood: "tired-tower",
};
