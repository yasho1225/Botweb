/** Small, standard astronomy: enough to point at the right stars and know when the moon is out of the way. */
const D = Math.PI / 180;
/** A town at 44 degrees north, as far east or west as the visitor’s own clock says. */
export const PLACE = { lat: 44.2, get lon() { return -new Date().getTimezoneOffset() / 4; } };

const julian = (t: number) => t / 86400000 + 2440587.5;

/** Local sidereal time, in radians. */
export const sidereal = (t: number, lon = PLACE.lon) => (((280.46061837 + 360.98564736629 * (julian(t) - 2451545) + lon) % 360) * D);

/** Rotates a direction on the celestial sphere to north, east, up. Rows, for use on both sides. */
export function toHorizon(t: number, lat = PLACE.lat) {
  const s = sidereal(t), c = Math.cos(s), n = Math.sin(s), p = Math.sin(lat * D), q = Math.cos(lat * D);
  return [[-p * c, -p * n, q], [-n, c, 0], [q * c, q * n, p]] as const;
}

/** 22:00 tonight where the visitor is, or now if it is already later than that. */
export function tonight() {
  const d = new Date();
  if (d.getHours() >= 22 || d.getHours() < 4) return d.getTime();
  d.setHours(22, 0, 0, 0);
  return d.getTime();
}

const SYNODIC = 29.530588853, NEW = 2451550.1; // a new moon in January 2000

/** 0 is new, 0.5 is full. */
export const moonAge = (t: number) => ((((julian(t) - NEW) / SYNODIC) % 1) + 1) % 1;
export const moonLit = (t: number) => (1 - Math.cos(moonAge(t) * 2 * Math.PI)) / 2;

/** The Saturday closest to each coming new moon. */
export function darkSaturdays(from: number, count: number) {
  const out: Date[] = [];
  let k = Math.ceil((julian(from) - NEW) / SYNODIC);
  while (out.length < count) {
    const d = new Date((NEW + k++ * SYNODIC - 2440587.5) * 86400000);
    const shift = ((6 - d.getDay() + 10) % 7) - 3;
    d.setDate(d.getDate() + shift);
    d.setHours(21, 0, 0, 0);
    if (d.getTime() > from) out.push(d);
  }
  return out;
}

/** How faint a star you can still see. Level 1 is the middle of a town with every light on. */
export const faintest = (level: number) => 6.1 - 4 * level ** 0.62;
