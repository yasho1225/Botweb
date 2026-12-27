/** The kinds of groups we put on the map, each with the light of its building (`hill.lights`). `x`, `y`: where its flag stands in the picture. */
export const groups = [
  { light: 0, name: "food banks", text: "What’s open today, and what you need donated.", x: 0.736, y: 0.468 },
  { light: 1, name: "school clubs", text: "Meetings, tryouts and trips, all in one place.", x: 0.244, y: 0.439 },
  { light: 2, name: "shelters", text: "How to get help, and how to give it.", x: 0.666, y: 0.345 },
  { light: 3, name: "community groups", text: "The garden, the choir, the repair table.", x: 0.463, y: 0.575 },
] as const;
