/** What a building turns out to be, once somebody puts it on the map. Kinds of groups, not clients. Numbers are the buildings of tools/town. */
const kinds = ["Chess club", "Animal rescue", "Youth choir", "Tool library", "Reading program", "Community kitchen", "Debate team", "Bike repair club", "Senior center", "Robotics club", "Little league", "Clothing closet"];
const own: Record<number, string> = { 2: "School club", 3: "Food bank", 4: "Shelter", 5: "Community garden" };
export const kindOf = (id: number) => own[id] ?? kinds[id % kinds.length];
