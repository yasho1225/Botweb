/** What is inside a two-slice toaster, and what each piece does. The positions are for the laid-out view, wide and tall. */
export const parts = [
  { id: "lid", name: "Lid", what: "Two slots and a lot of fingerprints. Lifts off once the four screws are out.", wide: [-4.7, -2.5], tall: [-1.75, -5.3] },
  { id: "jacket", name: "Jacket", what: "The shiny part. It only keeps your fingers away from the hot part.", wide: [-1.15, -2.5], tall: [1.75, -5.3] },
  { id: "elements", name: "Heating elements", what: "Flat boards wound with wire that glows. If one side of your toast stays white, one of these has snapped.", wide: [2.5, -2.6], tall: [-1.8, -2.55] },
  { id: "cages", name: "Cages", what: "They hold the bread off the wire. Bent ones trap toast. Unplug it, then bend them back.", wide: [2.5, 0.5], tall: [-1.8, 0.1] },
  { id: "bread", name: "Toast", what: "Not a part. We do check that it still pops, though.", wide: [5.6, -2.3], tall: [1.7, -2.6] },
  { id: "tray", name: "Crumb tray", what: "Slides out. Empty it over a sink. Half the toasters that smell like a campfire only need this.", wide: [-4.6, 0.3], tall: [1.75, 0] },
  { id: "carriage", name: "Lever", what: "Lowers the bread and presses the switch at the bottom. Crumbs under it stop it from latching.", wide: [-1.2, 0.35], tall: [-1.75, 2.3] },
  { id: "spring", name: "Spring", what: "The whole pop. It almost never fails.", wide: [0.45, 0.35], tall: [-0.5, 2.3] },
  { id: "magnet", name: "Magnet", what: "Holds the lever down while there’s power. No power, no hold, so a dead toaster won’t stay down either.", wide: [4.85, 0.6], tall: [0.6, 2.2] },
  { id: "timer", name: "Timer", what: "Counts, then lets go of the magnet. Dirty contacts make it count badly.", wide: [6.35, 0.6], tall: [2.05, 2.2] },
  { id: "base", name: "Base", what: "Four feet and a place to stand. Check it for cracks before you put everything back.", wide: [-4.6, 2.85], tall: [-1.7, 4.55] },
  { id: "knob", name: "Knob", what: "The numbers are not minutes. Nobody knows what they are.", wide: [-1.9, 2.7], tall: [0.7, 4.1] },
  { id: "screws", name: "Four screws", what: "Put them in a cup. You will lose one anyway.", wide: [-0.6, 2.7], tall: [2, 4.1] },
  { id: "fuse", name: "Thermal fuse", what: "Smaller than a pea pod and the reason most of these get thrown away. It melts once, to stop a fire, and then nothing works until you swap it.", wide: [1.35, 2.7], tall: [-1.7, 6.35] },
  { id: "cord", name: "Cord", what: "Always unplug it first. Then bend it slowly along its length and feel for a break.", wide: [4.7, 3], tall: [1.3, 6.2] },
] as const;
export type PartId = (typeof parts)[number]["id"];

/** Each step says which parts are off the toaster by then, and which one is in your hand. */
export const faults: { id: string; says: string; part: PartId; cost: string; steps: { do: string; off: PartId[]; hold?: PartId }[] }[] = [
  { id: "dead", says: "Nothing happens at all", part: "fuse", cost: "A thermal fuse costs about as much as a coffee.", steps: [
    { do: "Unplug it. Try something else in the same outlet, in case it’s the outlet.", off: ["cord"], hold: "cord" },
    { do: "Turn it over and take out the four screws. The lid and the jacket lift off.", off: ["cord", "screws", "lid", "jacket"], hold: "screws" },
    { do: "Find the fuse next to the elements. Touch a meter to each end. No beep means it has melted.", off: ["cord", "screws", "lid", "jacket", "fuse"], hold: "fuse" },
    { do: "Fit a new one with the same temperature and current printed on it. Crimp it, don’t solder it: solder heat melts it again.", off: ["cord", "fuse"], hold: "fuse" },
  ] },
  { id: "white", says: "One side stays white", part: "elements", cost: "Boards come in sets. Look up the model number under the base.", steps: [
    { do: "Unplug it and let it cool for half an hour.", off: ["cord"], hold: "cord" },
    { do: "Screws, lid, jacket.", off: ["cord", "screws", "lid", "jacket"], hold: "jacket" },
    { do: "Look along the wire on each board for a gap. That’s the one.", off: ["cord", "screws", "lid", "jacket", "elements"], hold: "elements" },
    { do: "Swap the whole board. Twisting the ends together works for about a day and then burns somewhere else.", off: ["cord", "elements"], hold: "elements" },
  ] },
  { id: "latch", says: "It won’t stay down", part: "carriage", cost: "Usually nothing. It’s crumbs.", steps: [
    { do: "Is it plugged in? The magnet can’t hold without power. If it is, unplug it now.", off: ["cord"], hold: "cord" },
    { do: "Pull the tray, turn the toaster over the sink and tap it.", off: ["cord", "tray"], hold: "tray" },
    { do: "Still loose? Take the lid and jacket off and brush the bottom of the carriage where it meets the magnet.", off: ["cord", "tray", "screws", "lid", "jacket", "carriage"], hold: "carriage" },
    { do: "Press the lever with the plug out. It should slide straight down and spring back.", off: ["cord"], hold: undefined },
  ] },
  { id: "campfire", says: "It smells like a campfire", part: "tray", cost: "Free, and a bit embarrassing.", steps: [
    { do: "Unplug it. If you see flames, leave the lever alone and don’t use water.", off: ["cord"], hold: "cord" },
    { do: "Slide the tray out and empty it. When did you last do that?", off: ["cord", "tray"], hold: "tray" },
    { do: "Look down the slots for a raisin. There is often a raisin.", off: ["cord", "tray", "bread"], hold: "bread" },
    { do: "Run it once with no bread and a window open.", off: [], hold: undefined },
  ] },
];
