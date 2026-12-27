import { Anybody, Caprasimo, Figtree, Gasoek_One, Grenze_Gotisch, Overpass, Rosarivo, Young_Serif, Ysabeau } from "next/font/google";
import localFont from "next/font/local";

/** Title faces borrowed from each showcase, used where BotWeb introduces them. Not preloaded. */
const gotisch = Grenze_Gotisch({ subsets: ["latin"], variable: "--font-gotisch", preload: false, display: "swap" });
const ysabeau = Ysabeau({ subsets: ["latin"], variable: "--font-ysabeau", preload: false, display: "swap" });
const caprasimo = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-caprasimo", preload: false, display: "swap" });
const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody", preload: false, display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", preload: false, display: "swap" });
export const youngSerif = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-young-serif", preload: false, display: "swap" });
const rosarivo = Rosarivo({ subsets: ["latin"], weight: "400", variable: "--font-rosarivo", preload: false, display: "swap" });
const gasoek = Gasoek_One({ subsets: ["latin"], weight: "400", variable: "--font-gasoek", preload: false, display: "swap" });
const overpass = Overpass({ subsets: ["latin"], variable: "--font-overpass", preload: false, display: "swap" });
const optician = localFont({ src: "../components/samegray/optician-sans.woff2", variable: "--font-optician", preload: false, display: "swap" });

export const showcaseFonts = [rosarivo, overpass, gasoek, optician, gotisch, ysabeau, caprasimo, anybody, figtree, youngSerif].map((f) => f.variable).join(" ");
