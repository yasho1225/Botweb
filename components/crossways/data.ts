import type { Species } from "./world";

export type Way = { slug: "over" | "under" | "up"; name: string; short: string; users: string; line: string; body: string[]; facts: { label: string; value: string }[]; alt: string; source: { text: string; href: string }; camera?: { src: string; alt: string; caption: string; href: string; w: number; h: number } };

const parks = { text: "Parks Canada, wildlife crossings in Banff", href: "https://parks.canada.ca/pn-np/ab/banff/nature/conservation/transport/tch-rtc/passages-crossings" };

export const ways: Way[] = [
  {
    slug: "up", name: "Up", short: "The rope walk", users: "Squirrels and martens",
    line: "Some animals never meant to touch the ground.",
    body: [
      "A squirrel can live its whole life in the tops of trees. A road takes the branches away and leaves a gap no jump will cover. So we string a rope ladder between two poles and tie the ends into the trees on both sides.",
      "It is the smallest thing we build. It hangs well above the tallest truck, and two people can check every knot in a morning.",
    ],
    facts: [{ label: "Made for", value: "Animals that travel through the branches" }, { label: "Hangs from", value: "Two poles, tied into living trees" }, { label: "Closed road needed", value: "Only while the ropes go across" }],
    alt: "A rope ladder bridge hangs high over a four lane highway between snowy spruce trees, seen from above.",
    source: { text: "US Federal Highway Administration, Wildlife Crossing Structure Handbook, chapter 4", href: "https://www.fhwa.dot.gov/clas/ctip/wildlife_crossing_structures/ch_4.aspx" },
  },
  {
    slug: "over", name: "Over", short: "The green bridge", users: "Deer, elk, moose and wolves",
    line: "It should not feel like a bridge.",
    body: [
      "Deer and elk like to see where they are going. They choose crossings that are high, wide and short, so a green bridge is really a piece of hillside with a road tunnel under it. There is earth on top, then grass, shrubs and young trees.",
      "Tall timber sides hide the headlights and soften the noise. If we have done it well, an animal walks across without ever knowing it left the forest.",
    ],
    facts: [{ label: "Made for", value: "Large animals that want an open view" }, { label: "On top", value: "Earth deep enough for trees to root" }, { label: "Time to trust it", value: "Up to five years for the most wary animals" }],
    alt: "A wide bridge covered in snow and young trees carries the forest over a four lane highway, seen from above.",
    source: parks,
    camera: { src: "/crossways/cam-deer.webp", href: "https://commons.wikimedia.org/wiki/File:Black-tailed_buck_by_night_(7000602924).jpg", w: 1280, h: 960, alt: "A black-tailed buck walks past a trail camera at night.", caption: "Trail cameras tell you who really comes. This buck passed one at the Sacramento River refuge in California in 2011. Photo: U.S. Fish and Wildlife Service, public domain. It is not at a crossing of ours." },
  },
  {
    slug: "under", name: "Under", short: "The quiet tunnel", users: "Cougars and black bears",
    line: "Some would rather not be seen.",
    body: [
      "Cougars and black bears pick the opposite of what a deer wants: long, low and narrow, with cover right up to the door. For them we dig beneath the road.",
      "The floor is bare earth, never concrete, because feet can tell. A fence on both sides brings animals to the opening, and logs and brush give small ones somewhere to hide on the way.",
    ],
    facts: [{ label: "Made for", value: "Animals that travel under cover" }, { label: "Floor", value: "Natural earth, end to end" }, { label: "The road above", value: "Stays exactly where it is" }],
    alt: "Two walled earth paths dip down on either side of a highway and meet beneath it, seen from above in snow.",
    source: parks,
    camera: { src: "/crossways/cam-bear.webp", href: "https://commons.wikimedia.org/wiki/File:Carnivore_camera-_Wildlife_photos_from_the_Wild_Rogue_Wilderness_(19729825291).jpg", w: 1280, h: 856, alt: "A black bear beside a leaning tree, caught by a trail camera at night.", caption: "A black bear at a survey camera in the Wild Rogue Wilderness, Oregon. Photo: Bureau of Land Management, public domain. It is not at a crossing of ours." },
  },
];

export const animals: { species: Species; name: string; way: Way["slug"]; why: string }[] = [
  { species: "deer", name: "Deer", way: "over", why: "Wants a wide open view, so it goes over." },
  { species: "elk", name: "Elk", way: "over", why: "Needs height and width, so it goes over." },
  { species: "wolf", name: "Wolf", way: "over", why: "Prefers high, wide and short, so it goes over." },
  { species: "cougar", name: "Cougar", way: "under", why: "Likes it narrow and hidden, so it goes under." },
  { species: "squirrel", name: "Squirrel", way: "up", why: "Stays in the trees, so it goes up." },
];

/** Four bands of traffic from the Wildlife and Traffic handbook. The twelve animals are a drawing of those bands, not a count. */
export const bands = [
  { below: 1000, cross: 10, hit: 1, says: "Most mammals still get across. Smaller ones already pay for it." },
  { below: 4000, cross: 6, hit: 3, says: "Fewer get through, and more of them die trying." },
  { below: 10000, cross: 2, hit: 4, says: "Little gets through. The risk of dying is high." },
  { below: Infinity, cross: 0, hit: 2, says: "For most species this is the edge of the world." },
];

export const sources = [
  { text: "Traffic and barriers: Wildlife and Traffic, the European handbook (Iuell and others, 2003), as updated by IENE", href: "https://www.biodiversityinfrastructure.org/handbook/1-infrastructure-effects/1-3-primary-effects/1-3-3-barrier-effect" },
  { text: "83 percent, and why a fence matters: Rytwinski and others, PLOS ONE, 2016", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5117745/" },
  { text: "Five kilometers of fence: Huijser and others, Biological Conservation, 2016", href: "https://umimpact.umt.edu/en/publications/effectiveness-of-short-sections-of-wildlife-fencing-and-crossing-/" },
  { ...parks, text: "Who uses which crossing, and the five years: Parks Canada, Banff" },
  { text: "Rope walks: US Federal Highway Administration, Wildlife Crossing Structure Handbook", href: "https://www.fhwa.dot.gov/clas/ctip/wildlife_crossing_structures/ch_4.aspx" },
  { text: "Reading tracks in snow: USDA Forest Service, 1995", href: "https://www.fs.usda.gov/psw/publications/documents/psw_gtr157/psw_gtr157_chapter5.pdf" },
];
