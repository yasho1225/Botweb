// Where the sun and moon are, to about half a degree. Plenty for "is it dark yet".
const rad = Math.PI / 180, TILT = 23.4397 * rad;
/** The made-up town sits here, in the hills of northern New England. */
const LAT = 44.2 * rad, LON = -72.6 * rad;
export const ZONE = "America/New_York";
const days = (t: number) => t / 86400000 + 2440587.5 - 2451545;

const place = (lon: number, lat: number) => ({
  ra: Math.atan2(Math.sin(lon) * Math.cos(TILT) - Math.tan(lat) * Math.sin(TILT), Math.cos(lon)),
  dec: Math.asin(Math.sin(lat) * Math.cos(TILT) + Math.cos(lat) * Math.sin(TILT) * Math.sin(lon)),
});
function sun(d: number) {
  const m = (357.5291 + 0.98560028 * d) * rad;
  const c = (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m)) * rad;
  return place(m + c + (102.9372 + 180) * rad, 0);
}
function moon(d: number) {
  const l = (218.316 + 13.176396 * d) * rad, m = (134.963 + 13.064993 * d) * rad, f = (93.272 + 13.22935 * d) * rad;
  return { ...place(l + 6.289 * rad * Math.sin(m), 5.128 * rad * Math.sin(f)), dist: 385001 - 20905 * Math.cos(m) };
}
const height = (d: number, p: { ra: number; dec: number }) => {
  const h = (280.16 + 360.9856235 * d) * rad + LON - p.ra;
  return Math.asin(Math.sin(LAT) * Math.sin(p.dec) + Math.cos(LAT) * Math.cos(p.dec) * Math.cos(h)) / rad;
};

/** lit is how much of the moon's face is bright, 0 to 1. waxing means it grows from the right. */
export function moonAt(t: number) {
  const d = days(t), s = sun(d), m = moon(d), far = 149598000;
  const phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
  const inc = Math.atan2(far * Math.sin(phi), m.dist - far * Math.cos(phi));
  const angle = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
  return { lit: (1 + Math.cos(inc)) / 2, waxing: angle < 0 };
}

export type Sky = { noon: number; lit: number; waxing: boolean; from: number | null; to: number | null; hours: number; day: number };

/** Each night from today: its moon, and the longest stretch with neither sun nor moon in the sky. */
export function nights(now: number, count: number): Sky[] {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(now).split("-").map(Number);
  const step = 6 * 60000;
  return Array.from({ length: count }, (_, i) => {
    const noon = Date.UTC(ymd[0], ymd[1] - 1, ymd[2] + i, 17);
    let from = 0, best: [number, number] = [0, 0];
    for (let t = noon; t <= noon + 86400000; t += step) {
      const d = days(t), dark = height(d, sun(d)) < -18 && height(d, moon(d)) < 0;
      if (dark && !from) from = t;
      if (!dark && from) { if (t - from > best[1] - best[0]) best = [from, t]; from = 0; }
    }
    const hours = (best[1] - best[0]) / 3600000, m = moonAt(noon + 10 * 3600000);
    return { noon, ...m, from: hours > 0.4 ? best[0] : null, to: hours > 0.4 ? best[1] : null, hours: hours > 0.4 ? hours : 0, day: new Date(noon).getUTCDay() };
  });
}
export const say = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: ZONE, ...o }).format(t);
export const clock = (t: number) => say(Math.round(t / 900000) * 900000, { hour: "numeric", minute: "2-digit" }).replace(":00", "").toLowerCase();
/** Saturdays with at least three dark hours that start before 11 pm. Those are the walks. */
export const isWalk = (n: Sky) => n.day === 6 && n.hours >= 3 && n.from !== null && n.from - n.noon < 11 * 3600000;
export const moonName = (n: { lit: number; waxing: boolean }) => (n.lit < 0.02 ? "New moon" : n.lit > 0.98 ? "Full moon" : n.lit < 0.4 ? `${n.waxing ? "Waxing" : "Waning"} crescent` : n.lit < 0.6 ? `${n.waxing ? "First" : "Last"} quarter` : `${n.waxing ? "Waxing" : "Waning"} gibbous`);
