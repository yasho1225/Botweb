/** The buildings, as heights. One unit is one pin wide. Every form is centered on 0, 0 and stands on a field at height 0. */
export type Form = { height: (x: number, z: number) => number; /** Where to look from, in degrees. */ from: number; /** How far it reaches from the middle. */ reach: number; /** Pins across its widest view, so a narrow screen can fit it. */ wide: number; wind?: boolean };

/** A square stair. It climbs all four sides and ends above the step it started from. */
const round: Form = {
  from: 45, reach: 25, wide: 66,
  height(x, z) {
    const out = Math.max(Math.abs(x), Math.abs(z));
    if (out > 25) return 0;
    if (out < 13) return -6;
    // Distance walked, starting from the left corner and going past the viewer first.
    const side = z >= Math.abs(x) ? 0 : x > Math.abs(z) ? 1 : z <= -Math.abs(x) ? 2 : 3;
    const along = [x, -z, -x, z][side] / 25;
    const steps = Math.floor((side + (Math.min(1, Math.max(-1, along)) + 1) / 2) * 8);
    return 1.5 + steps * 0.92;
  },
};

/** A tower on its back, windows to the sky. */
const tired: Form = {
  from: 28, reach: 34, wide: 72,
  height(x, z) {
    const w = Math.abs(z), base = x < -26 ? 15 : x < -20 ? 12.5 : x < 14 ? 10.5 : x < 19 ? 8.5 : x < 23 ? 6.5 : x < 26 ? 4.5 : 0;
    if (x < -32) return 0;
    if (x >= 26) return x < 34 && w <= 2.2 - (x - 26) * 0.2 ? 8 : 0;
    if (w > base) return 0;
    if (x < -26) return w < 2.6 && x < -28 ? 3 : 13;
    if (w > base - 1.2 || x < -20) return 11;
    if (x >= 14) return 11 - (x < 19 ? 0 : 1);
    const a = Math.floor(x + 20) % 5, b = Math.floor(z + 40.5) % 5;
    return a > 1 && b > 1 ? 4 : 11;
  },
};

/** Walls inside walls. Each is taller, and each door is on another side. */
const shy: Form = {
  from: 45, reach: 27, wide: 70,
  height(x, z) {
    const out = Math.max(Math.abs(x), Math.abs(z));
    const walls: [number, number, boolean][] = [[27, 5, true], [20, 10, false], [13, 15.5, true], [6.5, 22, false]];
    for (const [at, tall, east] of walls) {
      if (out > at || out <= at - 2.6) continue;
      const door = east ? x > 0 && Math.abs(z) < 2.6 : z > 0 && Math.abs(x) < 2.6;
      return door ? 0 : tall;
    }
    return out <= 4 ? -8 : 0;
  },
};

/** A pitched roof made of slats, with a gap after every one. */
const wind: Form = {
  from: 52, reach: 24, wide: 58, wind: true,
  height(x, z) {
    if (Math.abs(x) > 18 || Math.abs(z) > 24) return 0;
    if (((Math.floor(z + 24) % 6) + 6) % 6 > 2) return -1.5;
    if (Math.abs(x) < 3 && z > 18) return 0;
    return 7 + (1 - Math.abs(x) / 18) * 17;
  },
};

/** The studio itself: one long leaning wall, the slash in Form / Field. */
const slash: Form = {
  from: 45, reach: 34, wide: 54,
  height(x, z) {
    const along = (x - z) / Math.SQRT2, across = (x + z) / Math.SQRT2;
    const lean = Math.abs(across + along * 0.62);
    return Math.abs(along) < 24 && lean < 4 ? 15 + Math.floor((along + 24) / 6) * 0.8 : 0;
  },
};

export const forms = [round, tired, shy, wind, slash];
