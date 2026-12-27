import { Albert_Sans, Archivo, Familjen_Grotesk, Hanken_Grotesk, Radio_Canada } from "next/font/google";
import { showcaseFonts } from "./fonts";

/** Reading faces from the showcases, only needed for the type specimens in the case studies. */
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", preload: false, display: "swap" });
const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert", preload: false, display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", preload: false, display: "swap" });
const radio = Radio_Canada({ subsets: ["latin"], variable: "--font-radio", preload: false, display: "swap" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen", preload: false, display: "swap" });

export const specimenFonts = [showcaseFonts, hanken.variable, albert.variable, archivo.variable, radio.variable, familjen.variable].join(" ");
