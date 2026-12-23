import { Anybody, Caprasimo, Grenze_Gotisch, Sofia_Sans, Sofia_Sans_Extra_Condensed, Ysabeau } from "next/font/google";

/** Title faces borrowed from each showcase, used where BotWeb introduces them. Not preloaded. */
const gotisch = Grenze_Gotisch({ subsets: ["latin"], variable: "--font-gotisch", preload: false, display: "swap" });
const ysabeau = Ysabeau({ subsets: ["latin"], variable: "--font-ysabeau", preload: false, display: "swap" });
const caprasimo = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-caprasimo", preload: false, display: "swap" });
const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody", preload: false, display: "swap" });
const sofia = Sofia_Sans({ subsets: ["latin"], variable: "--font-sofia", preload: false, display: "swap" });
const sign = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-sign", preload: false, display: "swap" });

export const showcaseFonts = [gotisch, ysabeau, caprasimo, anybody, sofia, sign].map((f) => f.variable).join(" ");
