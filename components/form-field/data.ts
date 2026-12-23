export type Photo = { src: string; alt: string; note: string; by: string; url: string };
export type Ground = {
  slug: string; name: string;
  /** One line for the layer on the home page, one for the top of its own page. */
  short: string; lead: string;
  ground: Photo; house: Photo; close: Photo;
  notes: { title: string; text: string }[];
};

const u = "https://unsplash.com/photos/";

/** Four things you can dig or cut, and what people make of them. The sitemap reads this list too. */
export const buildings: Ground[] = [
  {
    slug: "clay", name: "Clay",
    short: "Dug from the yard, wetted, stacked by hand and dried in the sun.",
    lead: "An earth wall is the yard, dug up, wetted and stood on end.",
    ground: { src: "/form-field/clay-ground.webp", alt: "Dry clay ground split into a net of cracks.", note: "Cracked earth, Spain", by: "Oleg Mitiukhin", url: `${u}brown-and-black-concrete-floor-VkHqO8-VybU` },
    house: { src: "/form-field/clay-house.webp", alt: "A long mud-walled house in hard sunlight, with a deep ochre doorway and small windows.", note: "A mud-walled house, Morocco", by: "Miguel Martín Ruiz", url: `${u}mud-wall-with-decorated-doorway-jNg8Z5BDgXQ` },
    close: { src: "/form-field/clay-wall.webp", alt: "Sun-dried mud bricks, worn soft and pitted by weather.", note: "Sun-dried brick, Uzbekistan", by: "Bernd Dittrich", url: `${u}weathered-mud-brick-wall-texture-ExXobSHZ51I` },
    notes: [
      { title: "Good at", text: "Holding heat. A thick wall soaks up the day and gives it back at night." },
      { title: "Bad at", text: "Standing in water. It wants stone under its feet and a wide roof." },
      { title: "Afterward", text: "Plain earth can be soaked and used again, or left to be a field." },
    ],
  },
  {
    slug: "reed", name: "Reed",
    short: "Cut in winter, tied in bundles and laid so the rain runs off.",
    lead: "A marsh, cut and dried, can keep a family dry for decades.",
    ground: { src: "/form-field/reed-ground.webp", alt: "Feathery reeds bending together in warm haze.", note: "Lakeside reeds, China", by: "shangchu Constantine", url: `${u}brown-grass-field-during-daytime-V7NDDT7Xe-Y` },
    house: { src: "/form-field/reed-thatchers.webp", alt: "Two thatchers high on a half-finished roof, laying golden bundles of reed.", note: "Thatchers at work, Germany", by: "Robert Katzki", url: `${u}man-in-black-jacket-and-pants-standing-on-brown-concrete-building-during-daytime-Fi_U3jfjpec` },
    close: { src: "/form-field/reed-window.webp", alt: "Thick thatch curving like a hood over a small arched window.", note: "Thatch around a window", by: "Haberdoedas", url: `${u}a-thatched-roof-with-a-window-and-a-sky-background-y7pcFBEvd2c` },
    notes: [
      { title: "Good at", text: "Shedding rain. Drops pass from stem to stem and only the outside gets wet." },
      { title: "Bad at", text: "Lying flat. The roof has to be steep, or the water stays." },
      { title: "Afterward", text: "The old top coat comes off as compost and new reed goes on." },
    ],
  },
  {
    slug: "grass", name: "Grass",
    short: "Lifted in blocks with the roots still in, and left to keep growing.",
    lead: "Cut it with the roots on, and the roof knits itself together.",
    ground: { src: "/form-field/grass-ground.webp", alt: "Long wet grass lying over in one direction, with dry seed heads.", note: "Long grass and dew", by: "Hanna Lazar", url: `${u}green-grass-with-brown-seed-heads-fJCQCcfvSWw` },
    house: { src: "/form-field/turf-mound.webp", alt: "A timber-fronted house with grass growing up its sides and over its roof, under a stormy sunset.", note: "A replica turf house, Iceland", by: "Shadman Sakib", url: `${u}brown-wooden-house-on-green-grass-field-during-sunset-KZlhkc4o1tI` },
    close: { src: "/form-field/grass-roof.webp", alt: "A shaggy red and green living roof hanging over gray boards and a blue window.", note: "A living roof in autumn", by: "Andres Lamartine", url: `${u}brown-and-blue-wooden-house-near-green-trees-during-daytime-dWvOu1TT1Oo` },
    notes: [
      { title: "Good at", text: "Keeping still air in. Soil and roots are a blanket that repairs itself." },
      { title: "Bad at", text: "Being light. Wet turf is heavy, so the frame below must be strong." },
      { title: "Afterward", text: "It settles into the hill, and new turf is cut from next to it." },
    ],
  },
  {
    slug: "wood", name: "Wood",
    short: "Felled close by, notched at the corners and stacked.",
    lead: "A log wall is a piece of forest, laid on its side.",
    ground: { src: "/form-field/wood-ground.webp", alt: "Low sun and mist between tall pine trunks.", note: "Morning in a pine wood", by: "Joran Quinten", url: `${u}a-forest-filled-with-lots-of-tall-trees-pgNexgxy13I` },
    house: { src: "/form-field/wood-house.webp", alt: "A small log cabin at the edge of a dark pine forest, with misty mountains behind.", note: "A log cabin, Rocky Mountains", by: "Zachary Kyra-Derksen", url: `${u}brown-wooden-cabin-near-trees-during-day-ajqDp29Pz7M` },
    close: { src: "/form-field/wood-corner.webp", alt: "The corner of a log wall, where round gray ends lock over each other.", note: "A notched corner", by: "Belov Sergey", url: `${u}rustic-log-cabin-corner-construction-p2KBjpvpaQo` },
    notes: [
      { title: "Good at", text: "Locking together. A well-cut notch holds a corner with its own weight." },
      { title: "Bad at", text: "Staying one size. Logs shrink as they dry, so doors need room above." },
      { title: "Afterward", text: "Pull the wall apart, number the logs and build it somewhere else." },
    ],
  },
];

/** Addresses from the first version of this concept, kept working. */
export const moved: Record<string, string> = { "long-grass": "grass", cistern: "clay", "orchard-school": "wood", saltmarsh: "reed" };

export const opening = {
  house: { src: "/form-field/turf-house.webp", alt: "A small timber hut with a grass roof, standing on green ground below a rocky Icelandic hill.", note: "A turf-roofed hut, Iceland", by: "Kristina Delp", url: `${u}brown-wooden-house-on-green-grass-field-near-mountain-under-white-clouds-during-daytime-292bCjhyG7Y` },
  earth: { src: "/form-field/cut-earth.webp", alt: "", note: "A cut bank of earth and roots", by: "Parker Coffman", url: `${u}brown-tree-trunk-near-bare-trees-during-daytime-TtdJpPQBURc` },
};
export const room: Photo = { src: "/form-field/clay-room.webp", alt: "Inside a dark round earth room, daylight falls through one rough window onto the floor.", note: "Inside an earth hut, Chile", by: "Jonathan Gagnon", url: `${u}interior-of-a-rustic-mud-hut-with-a-window-RHlR-rel4VQ` };

export const photographs: Photo[] = [opening.house, opening.earth, ...buildings.flatMap((b) => [b.ground, b.house, b.close]), room];
