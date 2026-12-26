/** The one gray. Every page of this site uses it, and nothing on this site ever changes it. */
export const GRAY = "#919191";

export type Finding = {
  slug: string;
  /** The line on the eye chart, and the page title. */
  title: string;
  asks: string;
  ground: string;
  lead: string;
  happens: string[];
  matters: { title: string; text: string };
  /** Something to do away from the screen. */
  offline: string;
  papers: { cite: string; href: string }[];
};

export const findings: Finding[] = [
  {
    slug: "two-lights", title: "Two lights", asks: "Why does gray look blue on one wall and yellow on the other?", ground: "#ffd23f",
    lead: "Your eye never sees a color alone. It works out the light first, then subtracts it.",
    happens: [
      "On the left wall everything is lit yellow, so your visual system expects a yellow cast on whatever is there. A plain gray tile has no yellow in it. The only surface that could look gray under yellow light is a blue one, so blue is what you see.",
      "On the right wall the same reasoning runs backwards, and the same gray becomes yellow. You cannot switch it off by knowing about it, which is how we know it happens before you get a say.",
    ],
    matters: { title: "Matching paint, skin and fabric", text: "Anyone who compares colors under a lamp is comparing guesses about the lamp. It is why a wall is painted from a test patch in its own room, and why a dentist matches a crown by daylight." },
    offline: "Cut two squares from one sheet of gray card. Lay one on yellow paper and one on blue, and ask somebody which is darker.",
    papers: [
      { cite: "Lotto, R. B. and Purves, D. (1999). The effects of color on brightness. Nature Neuroscience 2, 1010–1014.", href: "https://www.nature.com/articles/nn1199_1010" },
      { cite: "Adelson, E. H. (1993). Perceptual organization and the judgment of brightness. Science 262, 2042–2044.", href: "https://persci.mit.edu/pub_abstracts/judgment93_abs.html" },
    ],
  },
  {
    slug: "twelve-balls", title: "Twelve balls", asks: "How many colors are these balls?", ground: "#ff6a3d",
    lead: "One color. The thin stripes in front of each ball lend it theirs.",
    happens: [
      "Every ball is the same picture of the same gray ball. What differs is which stripes run in front of it. Your eye cannot keep fine stripes and the surface between them fully apart, so it mixes a little of one into the other.",
      "Move further away from the screen and the colors get stronger, because the stripes get finer. Come close enough to see each stripe and the gray comes back.",
    ],
    matters: { title: "Maps, charts and small print", text: "A thin line on a map changes color with whatever runs beside it. A legend that is clear at full size can be wrong on a phone, so we test color keys at the size people will use them." },
    offline: "Look at an orange through the red net it was sold in, then take it out of the net.",
    papers: [
      { cite: "White, M. (1979). A new effect of pattern on perceived lightness. Perception 8, 413–416.", href: "https://journals.sagepub.com/doi/10.1068/p080413" },
      { cite: "Novick, D. Confetti spheres. The striped balls used here follow this demonstration.", href: "https://www.utep.edu/engineering/novick/colors/confettispheres/confettispheres.html" },
    ],
  },
  {
    slug: "the-quiet-ring", title: "The quiet ring", asks: "When the ring turns, do the dots stop changing color?", ground: "#12b886",
    lead: "The dots never stop changing. You stop noticing, the moment they move.",
    happens: [
      "Rest your eyes on the middle and the dots shimmer from color to color. Set the ring turning and the shimmer seems to freeze. The colors are still changing at exactly the same speed.",
      "Paying attention does not help, and neither does knowing. Movement and change seem to share machinery in the visual system, and movement wins.",
    ],
    matters: { title: "Brake lights and busy screens", text: "A warning that relies on a color change is easy to miss on something that is already moving. A light that switches on, or a sound, does not have that problem." },
    offline: "Watch the wheels of a passing bicycle and try to see when the valve goes by. Then watch the rider’s knee.",
    papers: [
      { cite: "Suchow, J. W. and Alvarez, G. A. (2011). Motion silences awareness of visual change. Current Biology 21, 140–143.", href: "https://suchow.io/silencing/" },
    ],
  },
  {
    slug: "the-hole", title: "The hole in your sight", asks: "Where is the part of the world you can’t see?", ground: "#5ea2ff",
    lead: "Each eye has a hole in it. You have never noticed, because your brain papers it over.",
    happens: [
      "The nerve that carries the picture to your brain leaves through the back of the eye, and where it leaves there is nothing to catch light. The hole sits about 15 degrees to the side of wherever you look.",
      "When the dot falls into it you do not see a black gap. You see squared paper, because your brain continues whatever surrounds the hole.",
    ],
    matters: { title: "It is also a ruler", text: "The hole sits at nearly the same angle in most people. If we know how far across the screen the dot went before it vanished, we can work out how far away you are sitting. Studies online really do this, and so does ours." },
    offline: "Hold both thumbs up at arm’s length, side by side. Close your left eye, look at the left thumb and move the right one slowly outward. The tip will vanish.",
    papers: [
      { cite: "Li, Q., Joo, S. J., Yeatman, J. D. and Reinecke, K. (2020). Controlling for participants’ viewing distance in large-scale, psychophysical online experiments using a virtual chinrest. Scientific Reports 10, 904.", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6976612/" },
    ],
  },
  {
    slug: "the-colorless-room", title: "The colorless room", asks: "Can you see color in a gray photograph?", ground: "#ff9ec4",
    lead: "Look at the wrong colors for twenty seconds and your eye will paint in the right ones.",
    happens: [
      "The first picture is the room with every color swapped for its opposite. While you hold still, the cells that answer to those colors settle down and stop shouting.",
      "Then the picture turns gray. The cells rebound, and for a few seconds you see the opposite of the opposite: a room with a yellow wall and a blue one. Move your eyes and it is gone.",
    ],
    matters: { title: "Green scrubs", text: "A surgeon who looks up from a red wound sees a green ghost on anything white. On green or blue cloth the ghost disappears, which is one good reason operating rooms wear it." },
    offline: "Stare at a red cup on a white table for twenty seconds, then look at the bare table.",
    papers: [
      { cite: "Zaidi, Q., Ennis, R., Cao, D. and Lee, B. (2012). Neural locus of color afterimages. Current Biology 22, 220–224.", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3562597" },
    ],
  },
  {
    slug: "the-edge", title: "The edge of your sight", asks: "How much of a page can you really read at once?", ground: "#ffffff",
    lead: "About one word. Everything around it is blurred, and nobody told you.",
    happens: [
      "Look at the dot in the middle and leave your eyes there. Every letter on the chart is about as easy to read as every other, even though the outer ones are many times larger.",
      "That is how fast detail falls away from the center of your gaze. The world seems sharp all over because your eyes jump several times a second, and whatever you check is sharp when you get there.",
    ],
    matters: { title: "Road signs and dashboards", text: "If something has to be noticed from the corner of an eye, it has to be big, and it has to be simple. We size signs with this chart, not with a ruler." },
    offline: "Hold a playing card at arm’s length to one side while you look straight ahead. Bring it inward until you can name it. It takes longer than you think.",
    papers: [
      { cite: "Anstis, S. M. (1974). A chart demonstrating variations in acuity with retinal position. Vision Research 14, 589–592.", href: "https://anstislab.ucsd.edu/?p=488" },
    ],
  },
];
