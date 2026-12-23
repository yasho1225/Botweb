export type Exhibition = {
  slug: string; room: string; title: string; artist: string; medium: string; image: string; detail: string; alt: string; detailAlt: string; opens: number; closes: number; lead: string; text: string[]; note: string;
};

/** Times are hours after noon, so 21 is 9 pm and 26 is 2 am. */
export const exhibitions: Exhibition[] = [
  {
    slug: "absent-sun", room: "Room 1", title: "Absent Sun", artist: "Orla Quennelby", medium: "Hung thread, light",
    image: "/afterlight/threads.webp", detail: "/afterlight/threads-b.webp",
    alt: "A visitor in a long coat stands before a glowing sphere drawn in thousands of hanging threads.",
    detailAlt: "Looking straight up into the threads as they converge on a point.",
    opens: 18, closes: 26,
    lead: "There is no sphere in this room. There are only threads, and the part of each one that remembers it.",
    text: ["Quennelby hung every thread in the dark and lit only the length that would have passed through a sun sixteen feet wide. Walk around it and the edge stays perfect. Walk under it and there is nothing there.", "Visitors are asked to go in alone, or with someone they can be quiet with."],
    note: "Please keep long hair tied back.",
  },
  {
    slug: "slow-orbit", room: "Room 2", title: "Slow Orbit", artist: "Bertil Ashgrove-Lind", medium: "Glass tube, water, black floor",
    image: "/afterlight/halo.webp", detail: "/afterlight/halo-b.webp",
    alt: "Two figures stand in silhouette before nested rings of white light, mirrored in a wet floor.",
    detailAlt: "The rings seen from the side, revealing that each one hangs at a different depth.",
    opens: 19, closes: 27,
    lead: "Nine broken rings line up from one spot on the floor. From everywhere else they come apart.",
    text: ["Each ring turns once in the time it takes the moon to cross the roof. Most people never see them move. Some come back at two in the morning and are sure that something has changed.", "The floor is under a finger’s depth of water. It is colder than it looks."],
    note: "Boots are at the door in all sizes.",
  },
  {
    slug: "the-sheet", room: "Room 3", title: "The Sheet", artist: "Junia Farrowmere", medium: "Linen, plaster, one lamp",
    image: "/afterlight/cloth.webp", detail: "/afterlight/cloth-b.webp",
    alt: "A monumental pale cloth hangs in a dark hall, dwarfing the person looking up at it.",
    detailAlt: "Deep folds in the cloth, lit hard from the left.",
    opens: 20, closes: 26,
    lead: "Farrowmere wanted to know how large a bedsheet has to be before it stops being comforting.",
    text: ["The linen was dipped in plaster and left to fall. It took one night, and could not be corrected afterwards. The lamp is the only thing that has moved since.", "It smells faintly of rain. We have not been able to find out why."],
    note: "This room is kept at 55°F. Coats stay on.",
  },
  {
    slug: "low-tide", room: "Room 4", title: "Low Tide", artist: "Tamsin Okonedo-Vale", medium: "Basalt cast, black water",
    image: "/afterlight/moon.webp", detail: "/afterlight/moon-b.webp",
    alt: "A cratered sphere rests half sunk in still black water, lit from one side.",
    detailAlt: "Craters along the edge between the lit half and the dark half.",
    opens: 21, closes: 27,
    lead: "Something has come to rest in the basement, and the water has decided to leave it alone.",
    text: ["The work was too large for the doors, so the room was finished around it. Its surface is cast from the bed of a drained harbor, turned inside out and wrapped into a ball.", "A pier lets one person at a time stand close enough to hear it drip."],
    note: "One visitor on the pier at a time.",
  },
  {
    slug: "all-the-way-down", room: "Room 5", title: "All the Way Down", artist: "Studio Nacht & Daughters", medium: "Cast concrete, sky",
    image: "/afterlight/stair.webp", detail: "/afterlight/stair-b.webp",
    alt: "Looking up through a spiral concrete stair to a small disc of light.",
    detailAlt: "Looking down the same stair into darkness.",
    opens: 18, closes: 27,
    lead: "Nine turns, one hundred and fifty steps, and a hole in the roof where the light gets in.",
    text: ["The stair was here before the museum. The studio’s only change was to take away the handrail lights and cut the roof open.", "At the bottom, lie down. There is a mat. The disc above you is the actual sky."],
    note: "An elevator reaches the lower landing.",
  },
];

export const clock = (h: number) => {
  const x = ((h + 11) % 12) + 1;
  return `${x} ${h % 24 < 12 ? "am" : "pm"}`;
};
