import flat from "./co2.json";

/**
 * Real measurements. Bereiter et al. 2015, "Revision of the EPICA Dome C CO2 record from 800 to 600 kyr before present",
 * Geophysical Research Letters, doi:10.1002/2014GL061957, thinned to about 900 points. Ages are years before 1950.
 */
export const samples: [number, number][] = Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]);
/** Mauna Loa annual mean for 2025, NOAA Global Monitoring Laboratory. */
export const NOW = 427.35;
export const OLDEST = samples[samples.length - 1][0];

export function co2At(age: number) {
  let lo = 0, hi = samples.length - 1;
  if (age <= samples[0][0]) return samples[0][1];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (samples[m][0] <= age) lo = m; else hi = m; }
  const [a, x] = samples[lo], [b, y] = samples[hi];
  return x + ((y - x) * (age - a)) / (b - a || 1);
}

export const stops: { age: number; title: string; text: string }[] = [
  { age: -51, title: "Start at the snow", text: "Snow that falls in the middle of Antarctica doesn’t melt. Each year buries the last, and the air between the flakes is sealed in. Scroll down and you are drilling." },
  { age: 36, title: "The air passes 300", text: "Around 1914 the line crosses 300 parts of carbon dioxide per million. From here on down, for the whole length of the core, it never gets there again." },
  { age: 20000, title: "Ice over Chicago", text: "The peak of the last ice age. Oceans stood more than 100 meters lower, and the air held less than half the carbon dioxide it does now." },
  { age: 128000, title: "A warm spell", text: "The last time the planet was about as warm as it is today. Hippos lived in the river that became the Thames." },
  { age: 335000, title: "The old record", text: "298.6 parts per million. For more than 300,000 years afterward, nothing in the ice beats it. People like us are only just appearing in Africa." },
  { age: 410000, title: "The long summer", text: "Most warm periods last ten or fifteen thousand years. This one went on for nearly thirty." },
  { age: 667000, title: "The thinnest air", text: "173.7 parts per million, the lowest reading in the whole core. Much lower, and many plants would struggle to grow." },
  { age: OLDEST, title: "The bottom", text: "Eight ice ages down. The ice here is so squeezed that one meter holds about ten thousand years. Below it is rock." },
];
/** Depth of the page, from 0 at the snow to 1 at the rock, turned into an age. The recent past gets more room than its years. */
export function ageAt(p: number) {
  const f = Math.max(0, Math.min(0.99999, p)) * (stops.length - 1), i = Math.floor(f), t = f - i, a = stops[i].age, b = stops[i + 1].age;
  return a + (b - a) * (i === 1 ? t * t : t);
}
/** Under a thousand years the age reads better as a calendar year. */
export function years(age: number) {
  if (age < 1000) return String(Math.round(1950 - age));
  const step = age < 30000 ? 100 : 1000;
  return (Math.round(age / step) * step).toLocaleString("en-US");
}
