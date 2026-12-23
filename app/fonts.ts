import { Anybody, Caprasimo, Gabarito, Grenze_Gotisch, Ysabeau } from "next/font/google";

/** Title faces borrowed from each showcase, used where BotWeb introduces them. Not preloaded. */
const gotisch = Grenze_Gotisch({ subsets: ["latin"], variable: "--font-gotisch", preload: false, display: "swap" });
const ysabeau = Ysabeau({ subsets: ["latin"], variable: "--font-ysabeau", preload: false, display: "swap" });
const caprasimo = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-caprasimo", preload: false, display: "swap" });
const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody", preload: false, display: "swap" });
export const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito", preload: false, display: "swap" });

export const showcaseFonts = [gotisch, ysabeau, caprasimo, anybody, gabarito].map((f) => f.variable).join(" ");
