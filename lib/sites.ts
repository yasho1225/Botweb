/** The five example sites, in the order the home page opens them. */
export const sites = [
  { slug: "wild-signal", name: "Wild Signal", href: "/wild-signal", how: true, kind: "Wildlife group", line: "Turn the dial, hear the animals, and find out what we’re drowning out.", alt: "A humpback whale just under the surface of deep blue water." },
  { slug: "pantry", name: "Elm Street Pantry", href: "/examples/elm-street-pantry", how: false, kind: "Food pantry", line: "Opening hours, a visit planner and what the shelves need, in English and Spanish.", alt: "Grains of rice laid in circles and spirals on dark green, with the headline written in them." },
  { slug: "afterlight", name: "Afterlight", href: "/afterlight", how: true, kind: "Night museum", line: "The lights are off when you arrive. Your cursor carries the lamp.", alt: "A visitor in a long coat in front of a glowing sphere made of threads." },
  { slug: "outpace", name: "Outpace", href: "/outpace", how: true, kind: "Running brand", line: "The headline is painted on the road, and scrolling runs you over it.", alt: "Someone running down a wet road at first light." },
  { slug: "form-field", name: "Form / Field", href: "/form-field", how: true, kind: "Architecture studio", line: "One long drawing you walk along sideways, with the earth cut open below.", alt: "A long, low earth house in tall grass." },
] as const;
