export type Building = {
  slug: string; name: string; place: string; use: string; image: string; alt: string; views: { src: string; alt: string; note: string }[]; lead: string; text: string[]; materials: string[];
  /** Section drawing in a 600 by 260 box whose ground line sits at y=200. */
  section: string[];
};

export const buildings: Building[] = [
  {
    slug: "long-grass", name: "House in Long Grass", place: "Dry grassland", use: "A home for two sisters", image: "/form-field/long.webp", alt: "A long, low rammed-earth house half hidden in golden grass.",
    views: [{ src: "/form-field/long-b.webp", alt: "Banded earth walls catching low sun beside a dark window.", note: "The bands are the days of building. Each one is a single batch of soil, tamped by hand." }],
    lead: "The house is dug from the field it sits in, and is only as tall as the grass allows.",
    text: ["Three thick-walled rooms are pulled apart to leave a sheltered gap between them. That gap is the living room: glass to the south, timber to the north, and open at both ends in summer.", "Walls twenty inches deep hold the cool of the night until mid-afternoon. When the house is finished with, it can go back to being a field."],
    materials: ["earth", "wood", "lime"],
    section: ["M60 200V112H215V200", "M215 118H345", "M225 200V124M335 200V124", "M345 200V92H470V200", "M470 200V128H560V200", "M84 200V128H191V200", "M369 200V108H446V200", "M255 200V160H300V200"],
  },
  {
    slug: "cistern", name: "Cistern Library", place: "Old waterworks", use: "A public reading room", image: "/form-field/cistern.webp", alt: "A round pool with a small tree, ringed by earth columns and curving bookshelves.",
    views: [{ src: "/form-field/cistern-c.webp", alt: "The library from directly above, a set of rings around dark water.", note: "Rain from the ring roof falls to the pool, which cools the air before it reaches the shelves." }, { src: "/form-field/cistern-b.webp", alt: "Bookshelves curve away in the shade of the roof.", note: "There are no corners, so there is no quiet corner. The whole room had to be one." }],
    lead: "A disused water tank becomes a library, and keeps the water.",
    text: ["Books line the outer wall, readers sit in the ring of shade, and the middle is left to the sky. One small tree grows from an island in the pool and tells everyone what month it is.", "The old tank wall stays as found. The new wall inside it is made from the soil that was dug out to reach the drain."],
    materials: ["earth", "lime", "wood"],
    section: ["M70 200V84H92V200", "M508 200V84H530V200", "M92 124H196M404 124H508", "M196 200V124M404 200V124", "M214 200Q300 236 386 200", "M118 200V134M140 200V134M162 200V134M438 200V134M460 200V134M482 200V134", "M300 214V150M300 172L276 142M300 164L326 134M300 150L290 122"],
  },
  {
    slug: "orchard-school", name: "Orchard School", place: "Working orchard", use: "Seven open classrooms", image: "/form-field/orchard.webp", alt: "A row of timber vaults on earth piers behind fruit trees and a mown path.",
    views: [{ src: "/form-field/orchard-b.webp", alt: "Under the vaults, benches line up beside a banded earth wall.", note: "One vault is one class. Doors between them are heavy enough to matter and light enough for a six-year-old." }],
    lead: "Seven vaults, set out at the same spacing as the trees they stand among.",
    text: ["The plan borrows the orchard’s own grid, so no healthy tree was drawn over. Each classroom opens to a row, and lessons move outside by walking forward.", "The vaults are thin boards bent and pinned in layers. They were designed to be put up by a small crew with ladders, not a crane."],
    materials: ["wood", "earth", "reed"],
    section: ["M27 200V140M105 200V140M183 200V140M261 200V140M339 200V140M417 200V140M495 200V140M573 200V140", "M27 140A39 39 0 0 1 105 140A39 39 0 0 1 183 140A39 39 0 0 1 261 140A39 39 0 0 1 339 140A39 39 0 0 1 417 140A39 39 0 0 1 495 140A39 39 0 0 1 573 140", "M35 140A31 31 0 0 1 97 140M113 140A31 31 0 0 1 175 140M191 140A31 31 0 0 1 253 140M269 140A31 31 0 0 1 331 140M347 140A31 31 0 0 1 409 140M425 140A31 31 0 0 1 487 140M503 140A31 31 0 0 1 565 140"],
  },
  {
    slug: "saltmarsh", name: "Saltmarsh Walk", place: "Tidal estuary", use: "A path and a lookout", image: "/form-field/marsh.webp", alt: "A curving boardwalk crosses a salt marsh to a slatted timber tower at dusk.",
    views: [{ src: "/form-field/marsh-b.webp", alt: "The lookout tower up close: three drums of vertical timber slats.", note: "Slats turn a little on each floor. From inside, the birds are visible and you are not." }],
    lead: "A way to be in the marsh without the marsh noticing.",
    text: ["The path floats on thin posts that can be pulled out by hand. It bends to miss the creeks, so it takes twice as long as a straight line, which is the point.", "At the end are three stacked drums of timber. Each floor frames a different distance: mud, reeds, horizon."],
    materials: ["wood", "reed"],
    section: ["M20 188H380", "M40 200V188M90 200V188M140 200V188M190 200V188M240 200V188M290 200V188M340 200V188", "M380 188H520M384 188V136H516V188M394 136V84H506V136M404 84V34H496V84M396 34H504", ...Array.from({ length: 12 }, (_, i) => `M${394 + i * 10.2} 188V136`), ...Array.from({ length: 10 }, (_, i) => `M${404 + i * 10.2} 136V84`), ...Array.from({ length: 8 }, (_, i) => `M${414 + i * 10.2} 84V34`), "M0 208Q150 214 300 208T600 208"],
  },
];

export const materials = [
  { slug: "earth", name: "Rammed earth", text: "Soil from the site, damp and packed into forms. It needs a good roof, good boots and patience. It stores heat like stone and can be crushed and used again." },
  { slug: "wood", name: "Thinned timber", text: "Small trees taken out so bigger ones can grow. We bend it, layer it and leave it to go gray." },
  { slug: "lime", name: "Lime plaster", text: "Slower than cement and kinder to old walls. It lets a building breathe, and small cracks close by themselves." },
  { slug: "reed", name: "Reed", text: "Cut in winter when the birds have left. Bundled tightly, it keeps out rain and holds in warmth." },
];
