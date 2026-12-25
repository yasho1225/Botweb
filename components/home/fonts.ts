import { Hanken_Grotesk, Imbue, Instrument_Sans, Mona_Sans } from "next/font/google";

/** BotWeb's own two: a tall light serif for the big words, a plain sans for everything else. */
export const sans = Instrument_Sans({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
export const tall = Imbue({ subsets: ["latin"], axes: ["opsz"], variable: "--f-tall", display: "swap" });
/** What the names are set in, one per world. The night borrows the tall serif. */
export const wall = Mona_Sans({ subsets: ["latin"], variable: "--f-wall", display: "swap" });
export const kite = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-kite", display: "swap" });
export const fonts = [sans, tall, wall, kite].map((f) => f.variable).join(" ");
