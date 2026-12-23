import type { CallName } from "./calls";

export type Species = {
  slug: string; name: string; latin: string; tune: string; call: CallName; image: string; alt: string; pos: string; second: { src: string; alt: string }; credit: string; short: string; story: string[]; drowned: string; helps: string; source: { label: string; href: string };
};

/** Ordered from lowest voice to highest. Figures come from the linked sources. */
export const species: Species[] = [
  {
    slug: "elephant", name: "African elephant", latin: "Loxodonta africana", tune: "12 to 20 Hz", call: "elephant",
    image: "/wild-signal/elephant.webp", alt: "Close portrait of an elephant’s lined face, its ear and trunk dusted with pale mud.", pos: "40% 40%",
    second: { src: "/wild-signal/elephant-c.webp", alt: "An elephant and her calf standing together on an open plain." }, credit: "Photographs by Jean-Paul Boerekamps, public domain (CC0)",
    short: "Most of what elephants say to each other is too low for you to hear.",
    story: ["An adult’s rumble sits around 12 to 20 hertz, at or below the edge of human hearing. You might feel it in your chest before you notice a sound.", "By day a strong rumble can be picked up two to four kilometers away. On a still evening, when cool air traps sound near the ground, that can stretch to ten. Families that look scattered may be in the middle of a conversation."],
    drowned: "Engines, generators and mining put out the same low notes, and low notes travel.", helps: "Keeping large quiet spaces joined together, so a call has somewhere to go.",
    source: { label: "ElephantVoices, Acoustic communication", href: "https://www.elephantvoices.org/elephant-communication/acoustic-communication.html" },
  },
  {
    slug: "humpback", name: "Humpback whale", latin: "Megaptera novaeangliae", tune: "Low moans and whoops", call: "whale",
    image: "/wild-signal/whale.webp", alt: "A humpback whale calf hangs just below the surface in deep blue water.", pos: "50% 45%",
    second: { src: "/wild-signal/fluke.webp", alt: "The dark tail of a humpback lifts clear of a calm gray sea." }, credit: "Photographs by n_armstrong and Andy Wilson, public domain (CC0)",
    short: "A singer in the dark, in a sea that is getting louder.",
    story: ["Water carries sound far better than light, so whales live by listening. Humpbacks moan, whoop and sing long, patterned songs.", "Ships, airguns and pile driving fill the same low range. Scientists call it masking: the call is still made, but nobody can pick it out."],
    drowned: "Ship propellers, which never fully stop.", helps: "Slower ships. Slowing down usually makes a vessel quieter as well as safer for whales.",
    source: { label: "NOAA Fisheries, Marine mammal acoustics", href: "https://www.fisheries.noaa.gov/new-england-mid-atlantic/science-data/marine-mammal-acoustics" },
  },
  {
    slug: "bittern", name: "American bittern", latin: "Botaurus lentiginosus", tune: "A deep gulp", call: "bittern",
    image: "/wild-signal/bittern.webp", alt: "A streaked brown bittern stands tall among broad green leaves.", pos: "45% 35%",
    second: { src: "/wild-signal/bittern-b.webp", alt: "A bittern’s head and long bill in dry reeds." }, credit: "Photographs by Anna Stalcup and Braden J. Judson, public domain (CC0)",
    short: "You will hear one long before you see it, if there is still a marsh.",
    story: ["The bittern swallows air and gives it back as a pounding gulp, something like bloonk-adoonk, up to ten times in a row. It can carry half a mile.", "Then it points its bill at the sky, lines its stripes up with the reeds, and is gone."],
    drowned: "Silence, mostly. The large, shallow wetlands it needs keep being drained.", helps: "Protecting big marshes whole. Small leftover patches are rarely enough.",
    source: { label: "Michigan Natural Features Inventory", href: "https://mnfi.anr.msu.edu/species/description/10876/Botaurus-lentiginosus" },
  },
  {
    slug: "owl", name: "Great gray owl", latin: "Strix nebulosa", tune: "Mostly listening", call: "owl",
    image: "/wild-signal/owl.webp", alt: "A great gray owl with bright yellow eyes and a ringed face looks past the camera.", pos: "70% 35%",
    second: { src: "/wild-signal/owl-b.webp", alt: "The same owl turned to face forward in front of a pine." }, credit: "Photographs by Alexey Yabs, public domain (CC0)",
    short: "Its whole face is an ear.",
    story: ["No owl has a larger facial disc. It gathers tiny sounds and funnels them to two ears set at different heights, which is how the owl works out exactly where a sound is coming from.", "It can catch a vole under almost 18 inches of snow without ever seeing it. Snow muffles high notes more than low ones, so the owl listens low."],
    drowned: "Any steady low hum covers the footsteps of a vole.", helps: "Quiet winters. Keeping traffic out of forest clearings while the snow is down.",
    source: { label: "Cornell Lab, All About Birds", href: "https://www.allaboutbirds.org/news/?p=61361" },
  },
  {
    slug: "treefrog", name: "Red-eyed treefrog", latin: "Agalychnis callidryas", tune: "A short chack", call: "frog",
    image: "/wild-signal/frog.webp", alt: "A bright green treefrog with red eyes, orange feet and blue sides on a leaf at night.", pos: "40% 40%",
    second: { src: "/wild-signal/frog-b.webp", alt: "A red-eyed treefrog gripping a mossy branch." }, credit: "Photographs by Mark Spangler, public domain (CC0)",
    short: "Half of what it says goes through the branch.",
    story: ["Males call to females over the pond at night. With each other they are more direct: they grip a branch and shake it, and a rival on the same plant feels the message through its feet.", "When something large gets close, the frog opens its eyes and unfolds its colors all at once. A moment of surprise is often all it needs."],
    drowned: "Night traffic and light at the water’s edge.", helps: "Dark, planted banks around ponds, with branches that hang over the water.",
    source: { label: "Caldwell and others, vibrational signalling in treefrogs", href: "https://repository.si.edu/items/4edd4d26-0e86-4fcd-bf5a-2b388277633d" },
  },
  {
    slug: "elk", name: "Elk", latin: "Cervus canadensis", tune: "Up to 4,000 Hz", call: "elk",
    image: "/wild-signal/elk.webp", alt: "A bull elk with wide velvet antlers stands at the edge of a dark spruce forest.", pos: "70% 35%",
    second: { src: "/wild-signal/elk-b.webp", alt: "An elk resting in bright meadow grass below a pine wood." }, credit: "Photographs by myarobilliard and Sheila, public domain (CC0)",
    short: "Two voices at once, from an animal the size of a piano.",
    story: ["A bugling elk roars at about 150 hertz and whistles at up to 4,000 in the same breath. The roar tells rivals how big he is. The whistle carries.", "For something that can weigh over 700 pounds, it is an oddly delicate sound. In autumn it is how a valley knows what is happening on the next ridge."],
    drowned: "Roads. A call has to cross them to reach anyone.", helps: "Seasonal road closures during the rut, and crossings the rest of the year.",
    source: { label: "National Geographic on elk bugles", href: "https://nationalgeographic.com/animals/article/160420-elk-animals-science-sounds-wildlife" },
  },
];

/** Lower case for the middle of a sentence, except names that come from a place. */
export const midSentence = (name: string) => (/^(African|American)/.test(name) ? name : name.toLowerCase());
