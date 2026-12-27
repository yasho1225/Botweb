/** The kinds of groups we put on the map, each in a house of its own. `x`, `y`: the top of its roof in the photo. */
export const groups = [
  { house: "yours", name: "food banks", text: "What’s open today, and what you need donated.", x: 0.735, y: 0.815 },
  { house: "left", name: "school clubs", text: "Meetings, tryouts and trips, all in one place.", x: 0.31, y: 0.69 },
  { house: "mid", name: "shelters", text: "How to get help, and how to give it.", x: 0.473, y: 0.797 },
  { house: "back", name: "community groups", text: "The garden, the choir, the Saturday repair table.", x: 0.49, y: 0.69 },
] as const;
