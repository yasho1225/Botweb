export type ProjectSlug = "elm-street-pantry" | "afterlight" | "form-field" | "wild-signal" | "outpace";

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
  /** Each move has a picture at /work/<slug>-<number>.webp, and one for phones at -<number>-phone.webp, taken from the site itself. */
  moves: { title: string; text: string; alt: string }[];
  pages: string[];
};

export const projects: Project[] = [
  {
    slug: "elm-street-pantry",
    name: "Elm Street Pantry",
    href: "/examples/elm-street-pantry",
    kind: "Food pantry",
    line: "One page that tells people when to come, what to bring and what the shelves need.",
    proves: "For a real group, this could be the whole website.",
    color: "#ffc629",
    ink: "#12351f",
    cover: { src: "/work/elm-street-pantry.webp", alt: "The pantry’s website. The next opening day sits beside a large headline, above a shelf of groceries." },
    concept: [
      "People looking for food are often on a phone, in a hurry, and not reading in their first language. So the next opening day comes first, the page works in English and Spanish, and nobody has to fill in a form.",
      "Volunteers have to keep a site like this up to date. It is one page, the dates work themselves out, and the pictures are simple shapes that never need a photo shoot.",
    ],
    palette: [
      { name: "Squash", hex: "#ffc629" },
      { name: "Leaf", hex: "#12351f" },
      { name: "Oat", hex: "#fff6df" },
      { name: "Kale", hex: "#2f7d4f" },
      { name: "Milk carton", hex: "#7fc8ff" },
    ],
    type: [{ family: "Gabarito", role: "Everything", cssVar: "--font-gabarito", sample: "Free groceries, every Saturday", weight: 800 }],
    moves: [
      { title: "A visit without a form", text: "Pick a Saturday, a time and how many people are at home. The card fills in as you go and saves to your calendar. Nothing is sent anywhere.", alt: "Large buttons for the day, time and household size, beside a blue card that sums up the visit." },
      { title: "Shelves that show what’s missing", text: "Every item has a level, so donors can see at a glance that rice is low and carrots are fine.", alt: "Cut-paper groceries standing on a shelf, each with five dots showing how full it is." },
      { title: "Two languages, one button", text: "The whole page switches between English and Spanish, including the dates and the calendar file.", alt: "The same page in Spanish, with the headline Comida gratis, todos los sábados." },
    ],
    pages: ["One page"],
  },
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
      "There is no color anywhere on the site. Every room was modeled and lit from scratch, then set against blackletter at a size that behaves more like architecture than text.",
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
      { title: "A lamp for a cursor", text: "The first room stays dark until you move. On a phone the lamp drifts by itself and follows your finger, and one button turns every light on.", alt: "The dark room with a pool of light around the visitor." },
      { title: "Images that burn through", text: "A small shader dissolves one exhibition into the next, starting from its brightest points.", alt: "A list of exhibition titles over a glowing ring sculpture." },
      { title: "A floor plan you can use", text: "Rooms light up on the building plan as you point to them, and each one is a way in.", alt: "The museum’s floor plan with one room lit." },
    ],
    pages: ["The dark room", "Five exhibitions", "Plan a night"],
  },
  {
    slug: "form-field",
    name: "Form / Field",
    href: "/form-field",
    kind: "Architecture studio",
    line: "Buildings made from the ground they stand on, read sideways like a site drawing.",
    proves: "For a real group, this is a way to show donors the places they helped build.",
    color: "#c6b392",
    ink: "#2a2016",
    cover: { src: "/form-field/marsh.webp", alt: "A curving timber boardwalk crosses a salt marsh toward a slatted lookout tower at dusk." },
    concept: [
      "Architects draw a long section to show how a building meets the land. This site is one: you walk along it from left to right, and a single ground line runs under all four projects.",
      "The palette comes from the walls themselves. Clay, lichen, iron and lime, with no pure white and nothing glossy, so the buildings stay the brightest thing on the page.",
    ],
    palette: [
      { name: "Raw clay", hex: "#c6b392" },
      { name: "Lime", hex: "#e3dac6" },
      { name: "Lichen", hex: "#79805a" },
      { name: "Iron", hex: "#7a3b22" },
      { name: "Peat", hex: "#2a2016" },
    ],
    type: [{ family: "Ysabeau", role: "Everything", cssVar: "--font-ysabeau", sample: "Rammed earth, reed and light", weight: 300 }],
    moves: [
      { title: "A section you walk", text: "Vertical scrolling moves you along the land. On a phone it becomes a swipe, with the same ground line.", alt: "Photographs of buildings hanging from one long ground line." },
      { title: "Drawings that draw", text: "Each building's section is drawn in line as you reach it, then gives way to the finished place.", alt: "A line drawing of seven arches on the ground line." },
      { title: "Walls up close", text: "Four materials you can bring right to your eye, with plain notes on why each was chosen.", alt: "Four wall materials side by side, with banded earth opened up." },
    ],
    pages: ["The long section", "Four projects", "Studio"],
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
      { title: "A dial, not a carousel", text: "Six species sit at their own frequency. Drag it or use arrow keys to tune between them, with sound if you want it.", alt: "An elephant beside a radio dial marked with animal names." },
      { title: "Noise you can feel", text: "As you scroll, engine noise rises over a single call until you can no longer pick it out.", alt: "A whale call drawn as a wave, crowded by engine noise." },
      { title: "A pledge you keep", text: "Choose the quiet things you will do and take them away as a list. Nothing is stored or sent.", alt: "A list of quiet promises with two ticked, under a calmer wave." },
    ],
    pages: ["The dial", "Six species", "Get quieter"],
  },
  {
    slug: "outpace",
    name: "Outpace",
    href: "/outpace",
    kind: "Running brand",
    line: "Three running shoes you can turn, take apart and match to your own pace.",
    proves: "For a real group, the same shop could sell team shirts or raffle tickets.",
    color: "#cfc6ff",
    ink: "#0c0618",
    cover: { src: "/outpace/racer-hero.webp", alt: "An orange running shoe with a white and lilac sculpted sole, tilted as if mid-stride." },
    concept: [
      "You can’t pick up a shoe on a website, so most stores show six photos and hope. We wanted you to hold it. Turn it round, look underneath, pull the layers apart.",
      "Everything else stays out of the way. One soft background, one heavy typeface, and an orange shoe that is always the brightest thing on the screen. The shoes are ours too, modeled layer by layer, which is why they can come apart.",
    ],
    palette: [
      { name: "Lilac", hex: "#cfc6ff" },
      { name: "Night", hex: "#0c0618" },
      { name: "Infrared", hex: "#ff4310" },
      { name: "Chalk", hex: "#ffffff" },
    ],
    type: [
      { family: "Anybody", role: "Headlines", cssVar: "--font-anybody", sample: "Go before you’re ready", weight: 900 },
      { family: "Archivo", role: "Reading", cssVar: "--font-archivo", sample: "Drag it. Turn it. Take it apart.", weight: 500 },
    ],
    moves: [
      { title: "A shoe in your hands", text: "Drag to turn it through 36 angles, or use the buttons.", alt: "An orange running shoe mid-turn, with buttons to rotate it." },
      { title: "Taken apart", text: "Scroll to separate the shoe into its five layers, with a plain note on what each one does.", alt: "The shoe pulled apart into floating layers." },
      { title: "Your pace", text: "Set how fast you run and get finish times for four distances, a lap in real time and the shoe that suits you.", alt: "A lap time in large numerals inside a running track." },
    ],
    pages: ["The shoe", "Three models", "A working bag"],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
