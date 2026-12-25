/** Six made-up shows. The music is written here as patterns and played live by the browser. */
export type Voice = "kick" | "snare" | "hat" | "bass" | "keys";
export type Show = {
  id: string; name: string; host: string; about: string; from: number; to: number; bg: string; fg: string;
  bpm: number; swing: number; root: number; scale: number[]; chords: number[][];
  kick: string; snare: string; hat: string; bass: string; keys: string; tone: "pad" | "pluck" | "organ" | "stab"; wet: number;
};

/* Patterns are two bars of sixteenths. In the bass line the digits are steps of the chord: 1 root, 3 third, 5 fifth, 8 octave. */
export const shows: Show[] = [
  { id: "night-bus", name: "Night Bus", host: "Marguerite and nobody else", about: "Slow records for people who can’t sleep or aren’t allowed to.", from: 0, to: 6, bg: "#2b1140", fg: "#d9b8ff",
    bpm: 68, swing: 0.08, root: 45, scale: [0, 3, 5, 7, 10], chords: [[0, 7, 10, 15], [-4, 3, 8, 15], [-7, 5, 8, 12], [-2, 5, 10, 14]],
    kick: "x.........x.....x...............", snare: "........o...............o.......", hat: "....o.......o.......o.......o.o.", bass: "1.........5.....1.....8.....5...", keys: "x...............x...............", tone: "pad", wet: 0.55 },
  { id: "kettle-club", name: "Kettle Club", host: "Bertrand, who is always up", about: "Quiet guitars, the weather, and one long story about a bus.", from: 6, to: 10, bg: "#ffc83a", fg: "#6e1423",
    bpm: 92, swing: 0.16, root: 50, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 4, 7, 12], [-5, 2, 7, 11]],
    kick: "x.....x...x.....x.....x.........", snare: "....o.......o.......o.......o...", hat: "o.o.o.o.o.o.o.o.o.o.o.o.o.o.o.oo", bass: "1.....5...8.....1.....5...3.....", keys: "x..x..x.x..x..x.x..x..x.x.xx..x.", tone: "pluck", wet: 0.28 },
  { id: "nobodys-uncle", name: "Nobody’s Uncle", host: "Uncle, first name withheld", about: "Dub plates and heavy bass. Hold on to your mug.", from: 10, to: 13, bg: "#b9ecc6", fg: "#0d4a33",
    bpm: 74, swing: 0.12, root: 40, scale: [0, 3, 5, 7, 10], chords: [[12, 15, 19], [12, 15, 19], [10, 14, 17], [8, 12, 15]],
    kick: "........x...............x.......", snare: "........x...............x.....o.", hat: "..o.o.o...o.o.o...o.o.o...o.o.oo", bass: "1..1..5...3.1...1..1..8...5.3...", keys: "....x.......x.......x.......x...", tone: "organ", wet: 0.5 },
  { id: "long-lunch", name: "Long Lunch", host: "Paloma and Dev", about: "Bossa nova, sandwiches, requests we mostly ignore.", from: 13, to: 16, bg: "#ff8552", fg: "#4b0d1c",
    bpm: 128, swing: 0, root: 48, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7, 11, 14], [2, 5, 9, 12, 16], [-5, 2, 5, 9, 11], [-3, 4, 7, 10, 13]],
    kick: "x..x...xx..x...xx..x...xx..x...x", snare: "o..o..o...o..o..o..o..o...o..o..", hat: "oooooooooooooooooooooooooooooooo", bass: "1.....5.5.....1.1.....5.5.....8.", keys: "x..x..x...x.x...x..x..x...x..x..", tone: "pluck", wet: 0.2 },
  { id: "detention", name: "Detention", host: "Whoever got detention", about: "Fast, loud and forty minutes too long. Run by the school across the road.", from: 16, to: 19, bg: "#d0112b", fg: "#ffe0ee",
    bpm: 152, swing: 0, root: 40, scale: [0, 3, 5, 7, 10], chords: [[0, 7, 12], [3, 10, 15], [5, 12, 17], [-2, 5, 10]],
    kick: "x...x..xx...x...x...x..xx...x.x.", snare: "....x.......x.......x.......x.xx", hat: "x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.", bass: "1.1.1.1.1.1.1.5.1.1.1.1.1.8.5.3.", keys: "x..x..x.x..x..x.x..x..x.x..x..xx", tone: "stab", wet: 0.12 },
  { id: "loud-stairs", name: "Loud Stairs", host: "Ola on the fourth step", about: "House music from a stairwell with very good echo.", from: 19, to: 24, bg: "#1b2bd6", fg: "#ffe9a8",
    bpm: 122, swing: 0.1, root: 41, scale: [0, 3, 5, 7, 10], chords: [[12, 15, 19, 22], [12, 15, 19, 22], [8, 12, 15, 19], [10, 14, 17, 20]],
    kick: "x...x...x...x...x...x...x...x...", snare: "....x.......x.......x.......x..o", hat: "..x...x...x...x...x...x...x...xo", bass: "..1...1..81...5...1...1..3.1..5.", keys: "x..x......x..x..x..x......x...x.", tone: "stab", wet: 0.34 },
];

export const onNow = (d = new Date()) => shows.findIndex((s) => d.getHours() >= s.from && d.getHours() < s.to);
export const clock = (h: number) => (h % 24 === 0 ? "midnight" : h === 12 ? "noon" : `${h % 12} ${h < 12 ? "am" : "pm"}`);
