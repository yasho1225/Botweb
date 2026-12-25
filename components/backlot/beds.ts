import type { Crop } from "./plants";

export type Bed = { n: number; who: string | null; crops: Crop[]; note: string };
/** Who has which bed. The ones with nobody are free. */
export const beds: Bed[] = [
  { n: 1, who: "Ruth", crops: ["lettuce"], note: "Butterhead. Ruth says to cut from the outside." },
  { n: 2, who: "The Osei family", crops: ["tomatoes"], note: "Cherry tomatoes, tied up with old tights." },
  { n: 3, who: "Ms. Lin’s class", crops: ["carrots", "beets"], note: "Third grade planted these. They check daily." },
  { n: 4, who: null, crops: [], note: "Full sun until four, close to the tap." },
  { n: 5, who: "Dev and Sam", crops: ["squash"], note: "It was supposed to be a small one." },
  { n: 6, who: "Ida", crops: ["herbs", "marigolds"], note: "Mint in a pot in the bed, so it stays put." },
  { n: 7, who: "Everyone", crops: ["cabbage"], note: "Shared. Take one when they’re the size of a head." },
  { n: 8, who: "Mr. Abreu", crops: ["leeks", "leeks"], note: "He measures them." },
  { n: 9, who: null, crops: [], note: "A bit of shade from the bean arch. Good for greens." },
  { n: 10, who: "The laundromat", crops: ["beans", "tomatoes"], note: "Watered between spin cycles." },
  { n: 11, who: "Tomas", crops: ["kale"], note: "Sweeter after a frost." },
  { n: 12, who: "Everyone", crops: ["herbs"], note: "Shared. Snip what you need for tonight." },
  { n: 13, who: "Nell", crops: ["marigolds"], note: "For the bees, and because." },
  { n: 14, who: "The Haddads", crops: ["squash"], note: "Neighbors with bed 5. There’s a rivalry." },
  { n: 15, who: null, crops: [], note: "Knee height, with a wide path all round for a wheelchair." },
  { n: 16, who: "June", crops: ["lettuce", "carrots"], note: "New here this spring." },
  { n: 17, who: "Everyone", crops: ["beets"], note: "Shared. Leave the small ones a week." },
  { n: 18, who: "Omar", crops: ["tomatoes", "herbs"], note: "Basil under tomatoes, like his mother did." },
];
