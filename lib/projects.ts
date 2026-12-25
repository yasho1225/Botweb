export type ProjectSlug = "afterlight" | "form-field" | "wild-signal" | "outpace" | "pantry";

export type Project = {
  slug: ProjectSlug;
  name: string;
  href: string;
  kind: string;
  line: string;
  /** What the same craft would do for a real nonprofit or club. */
  proves: string;
  /** Sheet color shared by the preview, the case study and the site's own entrance. */
  color: string;
  ink: string;
  cover: { src: string; alt: string };
  concept: string[];
  palette: { name: string; hex: string }[];
  type: { family: string; role: string; cssVar: string; sample: string; weight?: number }[];
  moves: { title: string; text: string }[];
};

export const projects: Project[] = [
  {
    slug: "afterlight",
    name: "Afterlight",
    href: "/afterlight",
    kind: "Night museum",
    line: "A museum that only opens after dark, on a website you explore by lamplight.",
    proves: "For a real group, the same planning tool could show when to visit and what’s open.",
    color: "#000000",
    ink: "#f1f1ef",
    cover: { src: "/afterlight/threads.webp", alt: "A visitor in a long coat stands before a glowing sphere drawn in thousands of hanging threads." },
    concept: [
      "Most museum websites are calendars. We wanted this one to feel like being inside the building once everyone else has gone home, so the lights are off when you arrive and your cursor carries the lamp.",
      "Nothing in the museum has any color. Every room was modeled and lit from scratch, then set against blackletter at a size that behaves more like architecture than text.",
    ],
    palette: [
      { name: "Unlit", hex: "#000000" },
      { name: "Plinth", hex: "#2b2b2a" },
      { name: "Dust", hex: "#a3a3a0" },
      { name: "Lamp", hex: "#f1f1ef" },
    ],
    type: [
      { family: "Grenze Gotisch", role: "Titles", cssVar: "--font-gotisch", sample: "The Weight of a Room", weight: 500 },
      { family: "Hanken Grotesk", role: "Wall text", cssVar: "--font-hanken", sample: "Doors open at sunset. Bring a coat.", weight: 400 },
    ],
    moves: [
      { title: "A lamp for a cursor", text: "The first room stays dark until you move. On a phone the lamp drifts by itself and follows your finger, and one button turns every light on." },
      { title: "Images that burn through", text: "A small shader dissolves one exhibition into the next, starting from its brightest points." },
      { title: "A floor plan you can use", text: "Rooms light up on the building plan as you point to them, and each one is a way in." },
    ],
  },
  {
    slug: "form-field",
    name: "Form / Field",
    href: "/form-field",
    kind: "Architecture studio",
    line: "Buildings made from the ground they stand on, read sideways like a site drawing.",
    proves: "For a real group, this is a way to show donors the places they helped build.",
    color: "#dbe6ea",
    ink: "#2a2016",
    cover: { src: "/form-field/marsh.webp", alt: "A curving timber boardwalk crosses a salt marsh toward a slatted lookout tower at dusk." },
    concept: [
      "Architects draw a long section to show how a building meets the land. This site is one: you walk along it from left to right, and a single ground line runs under all four projects.",
      "The palette comes from the site itself. Dry sky above the line, red earth below it, and nothing glossy, so the buildings stay the first thing you see.",
    ],
    palette: [
      { name: "Dry sky", hex: "#dbe6ea" },
      { name: "Red earth", hex: "#8a4122" },
      { name: "Lichen", hex: "#79805a" },
      { name: "Iron", hex: "#7a3b22" },
      { name: "Peat", hex: "#2a2016" },
    ],
    type: [{ family: "Ysabeau", role: "Everything", cssVar: "--font-ysabeau", sample: "Rammed earth, reed and light", weight: 300 }],
    moves: [
      { title: "A section you walk", text: "Scrolling moves you sideways along the land, with the earth cut open below. On a phone it becomes a swipe, with the same ground line." },
      { title: "Drawings that draw", text: "Each building's section is drawn in line as you reach it, then gives way to the finished place." },
      { title: "Walls up close", text: "Four materials you can bring right to your eye, with plain notes on why each was chosen." },
    ],
  },
  {
    slug: "wild-signal",
    name: "Wild Signal",
    href: "/wild-signal",
    kind: "Wildlife group",
    line: "Conservation told through sound. Turn the dial and meet the animals we are drowning out.",
    proves: "For a real group, this is how a cause gets heard, felt and acted on.",
    color: "#0b1f8f",
    ink: "#eef3ff",
    cover: { src: "/wild-signal/whale.webp", alt: "A humpback whale calf hangs just below the surface in deep blue water." },
    concept: [
      "Conservation sites often lead with loss. We started with listening: every animal here has its own place on the dial, and human noise is crowding all of them.",
      "The colors are borrowed from a red-eyed treefrog, an animal that startles predators by suddenly showing its brightest parts. The photographs are real and in the public domain. The calls are synthesized in your browser.",
    ],
    palette: [
      { name: "Deep water", hex: "#0b1f8f" },
      { name: "Night leaf", hex: "#050b33" },
      { name: "Toe orange", hex: "#ff6a13" },
      { name: "Leaf", hex: "#b9ec3a" },
      { name: "Foam", hex: "#eef3ff" },
    ],
    type: [
      { family: "Caprasimo", role: "Headlines", cssVar: "--font-caprasimo", sample: "The wild is still talking", weight: 400 },
      { family: "Albert Sans", role: "Reading", cssVar: "--font-albert", sample: "Elephants speak below the limit of our hearing.", weight: 450 },
    ],
    moves: [
      { title: "A dial, not a carousel", text: "Six species sit at their own frequency. Drag it or use the arrow keys to tune between them, with sound if you want it." },
      { title: "Noise you can feel", text: "As you scroll, engine noise rises over a single call until you can no longer pick it out." },
      { title: "A pledge you keep", text: "Choose the quiet things you will do and take them away as a list. Nothing is stored or sent." },
    ],
  },
  {
    slug: "pantry",
    name: "Elm Street Pantry",
    href: "/examples/elm-street-pantry",
    kind: "Food pantry",
    line: "Everything a family or a new volunteer needs to know, with the biggest words spelled in grains of rice.",
    proves: "Most groups need just this: when, where, what to bring and who to call, kept up to date by their own team.",
    color: "#082517",
    ink: "#fbf4dd",
    cover: { src: "/sites/pantry-field.webp", alt: "Hundreds of green grains laid in one curving field." },
    concept: [
      "People come to a pantry’s website with one question: can I get food, and when? So the first screen answers it. It’s free, it’s Saturday, and you don’t need ID.",
      "Pantries deal in small things that add up, so the page is made of them. The same grains spell the biggest words, then regroup to spell the next ones as you move down the page.",
    ],
    palette: [
      { name: "Field", hex: "#082517" },
      { name: "Rice", hex: "#fbf4dd" },
      { name: "Yolk", hex: "#ffcb3d" },
    ],
    type: [
      { family: "Fredoka", role: "Headlines", cssVar: "--font-fredoka", sample: "Free groceries, every Saturday", weight: 700 },
      { family: "Figtree", role: "Reading", cssVar: "--font-figtree", sample: "Come in and choose what your household likes.", weight: 500 },
    ],
    moves: [
      { title: "Plan a visit", text: "Pick a day and how many people are at home, and the page tells you when to come and what to bring." },
      { title: "Switch to Spanish", text: "The whole page changes language in place, headline included." },
      { title: "What the shelves need", text: "People who want to give can see what to bring instead of guessing." },
    ],
  },
  {
    slug: "outpace",
    name: "Outpace",
    href: "/outpace",
    kind: "Running brand",
    line: "Set your pace, see your finish times and find the shoe that fits the run.",
    proves: "For a real group, the same shop could sell team shirts or raffle tickets.",
    color: "#0b1015",
    ink: "#f4efe7",
    cover: { src: "/outpace/dawn-road.webp", alt: "Someone running alone down a wet road at first light." },
    concept: [
      "Most running sites start with the shoe. We started with the run: a wet road, first light, and someone already ahead of you.",
      "The photographs are real. The headline is painted on the road, and scrolling runs you over it. One dark, one chalk, one orange, all taken from that first picture.",
    ],
    palette: [
      { name: "Asphalt", hex: "#0b1015" },
      { name: "Road paint", hex: "#f4efe7" },
      { name: "First light", hex: "#ff5f1f" },
    ],
    type: [
      { family: "Anybody", role: "Headlines", cssVar: "--font-anybody", sample: "Go before you’re ready", weight: 900 },
      { family: "Archivo", role: "Reading", cssVar: "--font-archivo", sample: "At this pace, run in Easy Day.", weight: 500 },
    ],
    moves: [
      { title: "Paint on the road", text: "The headline lies in the photograph’s perspective and moves toward you as you scroll." },
      { title: "Your pace changes the place", text: "Set how fast you run and land on the hill, the beach or race day, with finish times for four distances." },
      { title: "A working bag", text: "Sizes, quantities and an honest checkout that says nothing here is for sale." },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
