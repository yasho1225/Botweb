/** The kinds of groups we put on the map, each with the building whose light is theirs. `x`, `y`: where its flag stands in the picture. */
export const groups = [
  { house: ["3"], name: "food banks", text: "What’s open today, and what you need donated.", x: 0.78, y: 0.69 },
  { house: ["2"], name: "school clubs", text: "Meetings, tryouts and trips, all in one place.", x: 0.3, y: 0.672 },
  { house: ["49", "27"], name: "shelters", text: "How to get help, and how to give it.", x: 0.487, y: 0.69 },
  { house: ["77"], name: "community groups", text: "The garden, the choir, the Saturday repair table.", x: 0.452, y: 0.638 },
] as const;
