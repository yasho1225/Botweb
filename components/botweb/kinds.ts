import town from "@/lib/town.json";

/** What a building turns out to be, once somebody puts it on the map. Kinds of groups, not clients. */
const kinds = ["Chess club", "Animal rescue", "Youth choir", "Tool library", "Reading program", "Community kitchen", "Debate team", "Bike repair club", "Senior center", "Robotics club", "Little league", "Clothing closet"];
const own: Record<string, string> = { school: "School club", foodbank: "Food bank", shelter: "Shelter", garden: "Community garden" };
export const kindOf = (id: number) => own[town.buildings.find((b) => b[0] === id)![1] as string] ?? kinds[id % kinds.length];
