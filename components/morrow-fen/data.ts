export type Tint = "amber" | "rose" | "sea" | "plum";
export const tints: { id: Tint; name: string; glass: string; wash: string }[] = [
  { id: "amber", name: "Amber", glass: "#f79a3c", wash: "#ffe9cf" },
  { id: "rose", name: "Rose", glass: "#f0646c", wash: "#ffe0dc" },
  { id: "sea", name: "Sea", glass: "#5fae93", wash: "#dcefe4" },
  { id: "plum", name: "Plum", glass: "#9c6286", wash: "#efdfeb" },
];
export type Piece = { slug: string; name: string; price: number; tint: Tint; line: string; more: string; size: string };
export const pieces: Piece[] = [
  { slug: "carafe", name: "Carafe", price: 180, tint: "amber", line: "Fills the table with orange before anyone has poured anything.", more: "The neck is narrow enough to hold in one hand and wide enough to get a brush down. The foot is thick, so it doesn’t wobble.", size: "26 cm tall, 1.2 liters" },
  { slug: "tumbler", name: "Tumbler", price: 42, tint: "rose", line: "The one you’ll reach for every day.", more: "Slightly wider at the lip than at the foot. They stack two high. Three if you’re brave.", size: "10 cm tall, 300 milliliters" },
  { slug: "vase", name: "Bud vase", price: 95, tint: "plum", line: "Room for one stem and its shadow.", more: "The belly holds more water than you’d think, so a cut flower lasts the week.", size: "19 cm tall, 6 cm across the neck" },
  { slug: "bottle", name: "Bottle", price: 150, tint: "sea", line: "Water looks colder in it.", more: "Straight shoulders and a small lip that pours without dripping.", size: "25 cm tall, 0.9 liters" },
  { slug: "bowl", name: "Bowl", price: 130, tint: "sea", line: "Put lemons in it. Or nothing.", more: "Wide and low, with walls that go paler toward the rim as the glass thins out.", size: "24 cm across, 9 cm deep" },
  { slug: "coupe", name: "Coupe", price: 68, tint: "amber", line: "For the good stuff, and for ice cream.", more: "The stem is pulled from the same piece of glass as the bowl, so there’s no join.", size: "18 cm tall, 220 milliliters" },
];
export const picture = (slug: string, tint: Tint) => `/morrow-fen/${slug}-${tint}.webp`;
