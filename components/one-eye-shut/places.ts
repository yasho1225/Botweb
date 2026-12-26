/** Metres in the yard: x is east, y is north, z is up. Angles in degrees: yaw to the east, pitch up. */
export type CourtId = "A" | "B" | "C" | "D" | "E";
export type Lens = "sign" | "sun" | "swallow" | "triangle" | "word" | "top";
export type Pose = { x: number; y: number; z: number; yaw: number; pitch: number; lens: Lens; reach?: number };
/** Where a picture sits as seen from its spot (centre and half size, as tangents), and which part of the window it may fill (left, right, top, bottom). */
type Frame = { u: number; v: number; hu: number; hv: number };
export type LensSpec = Frame & { safe: [number, number, number, number]; safeTall: [number, number, number, number]; tall?: Partial<Frame> };

export const lenses: Record<Lens, LensSpec> = {
  sign: { u: 0, v: 0.18, hu: 0.5, hv: 0.244, safe: [0.04, 0.96, 0.045, 0.665], safeTall: [0.04, 0.96, 0.07, 0.56], tall: { hu: 0.27, hv: 0.29, v: 0.17 } },
  sun: { u: 0, v: 0.2, hu: 0.27, hv: 0.27, safe: [0.34, 0.96, 0.05, 0.8], safeTall: [0.03, 0.97, 0.06, 0.56] },
  swallow: { u: 0.075, v: 0.2, hu: 0.36, hv: 0.31, safe: [0.26, 0.97, 0.05, 0.78], safeTall: [0.03, 0.97, 0.05, 0.55] },
  triangle: { u: 0, v: 0.29, hu: 0.19, hv: 0.218, safe: [0.4, 0.92, 0.08, 0.7], safeTall: [0.1, 0.9, 0.08, 0.5] },
  word: { u: 0, v: 0.2, hu: 0.48, hv: 0.2, safe: [0.05, 0.95, 0.07, 0.6], safeTall: [0.04, 0.96, 0.1, 0.46], tall: { hu: 0.3, hv: 0.2, v: 0.2 } },
  top: { u: 0, v: 0.02, hu: 0.52, hv: 0.36, safe: [0.24, 0.99, 0.03, 0.9], safeTall: [0.0, 1, 0.24, 0.84] },
};

const p = (x: number, y: number, z: number, yaw: number, pitch: number, lens: Lens): Pose => ({ x, y, z, yaw, pitch, lens });

export const spots: Record<CourtId | "top", Pose> = {
  A: p(0, 0.4, 1.65, 0, 0, "sign"),
  B: p(16, -0.4, 1.65, 0, 0, "sun"),
  C: p(32, -0.4, 1.65, 0, 0, "swallow"),
  D: p(32, 18.4, 1.65, 0, 0, "triangle"),
  E: p(16, 17.6, 1.65, 0, 0, "word"),
  top: p(16, -17, 50, 0, -56, "top"),
};

/** The ways between the spots. Each goes through a real doorway. */
export const legs: Pose[][] = [
  [spots.A, p(4.4, 1.8, 1.7, -8, 0, "sign"), p(7.6, 3.1, 1.7, 62, 0, "sign"), p(11.6, 2, 1.7, 26, 0, "sun"), spots.B],
  [spots.B, p(20.4, 1.8, 1.7, -8, 0, "sun"), p(23.6, 3.1, 1.7, 62, 0, "sun"), p(27.6, 2, 1.7, 26, 0, "swallow"), spots.C],
  [spots.C, p(35.4, 4.2, 1.7, -14, 0, "swallow"), p(36.9, 10.5, 1.7, -10, 0, "swallow"), p(36.9, 16, 1.7, -4, 0, "triangle"), p(35.2, 18.6, 1.65, -12, 0, "triangle"), spots.D],
  [spots.D, p(31.4, 18.7, 9.5, -4, -8, "triangle"), p(26, 6, 27, -4, -36, "top"), p(19, -9, 42, -1, -50, "top"), spots.top],
  [spots.top, p(16, 1, 30, 0, -50, "top"), p(16, 16.9, 9.6, 0, -20, "word"), spots.E],
];
