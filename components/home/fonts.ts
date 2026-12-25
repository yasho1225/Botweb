import { Imbue, Instrument_Sans } from "next/font/google";

/** BotWeb's own two: a tall light serif for the big words, a plain sans for everything else. */
export const sans = Instrument_Sans({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
export const tall = Imbue({ subsets: ["latin"], axes: ["opsz"], variable: "--f-tall", display: "swap" });
export const fonts = [sans, tall].map((f) => f.variable).join(" ");
