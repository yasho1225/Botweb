import type { Voice } from "./strike";

export type Watch = {
  slug: "first-sleep" | "the-waking" | "second-sleep";
  name: string;
  file: "first" | "waking" | "second";
  voice: Voice;
  sounds: string;
  price: string;
  line: string;
  about: string;
  enamel: string;
  cut: string;
  strap: string;
  alt: string;
};

export const watches: Watch[] = [
  {
    slug: "first-sleep", name: "First Sleep", file: "first", voice: { low: 466, high: 698 }, sounds: "Warm and round", price: "£46,000",
    line: "For the hour you went to bed.",
    about: "People used to sleep in two halves. The first began soon after dark, when the fire was still red. Its gongs are tuned a fifth apart, so the pair at each quarter sounds settled.",
    enamel: "Oxblood, five firings over silver", cut: "Rings pushed into waves", strap: "Dark brown calf, linen thread",
    alt: "A steel watch with a blank face of deep red enamel over engraved waves. It has no hands and no numbers.",
  },
  {
    slug: "the-waking", name: "The Waking", file: "waking", voice: { low: 554, high: 831 }, sounds: "Clear and close", price: "£44,000",
    line: "For the hour in between.",
    about: "Between the two sleeps came an hour or so awake. People talked, prayed, wrote things down, went to see a neighbor. This is the brightest voice of the three, and the easiest to count.",
    enamel: "Milk white, seven firings over silver", cut: "Rays that swing from side to side", strap: "Tan calf, linen thread",
    alt: "A steel watch with a blank face of milk white enamel over fine swinging rays. It has no hands and no numbers.",
  },
  {
    slug: "second-sleep", name: "Second Sleep", file: "second", voice: { low: 392, high: 622 }, sounds: "Low and far away", price: "£48,000",
    line: "For the hour before light.",
    about: "The second sleep ran until morning, and dreams were said to be truer in it. The gongs are longer here, wound almost twice around the movement, so each note goes on under the next.",
    enamel: "Deep sea green, six firings over silver", cut: "Two spirals crossing", strap: "Blue black calf, linen thread",
    alt: "A steel watch with a blank face of deep green enamel over crossing spirals. It has no hands and no numbers.",
  },
];
export const watchBy = (slug: string) => watches.find((w) => w.slug === slug);
export const price = "£44,000";
