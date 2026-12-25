# Design direction

## BotWeb: daylight

"Good causes, in good light." Sunlight falls on a painted wall and spells out what BotWeb does. The page then follows the day, from a green morning wall to a wine-colored evening one, and the last wall writes your group's name in light as you type it.

Two other directions were worked through first. **Paper theater:** cut-paper scenes that slide apart on scroll. Charming, but close to children's publishing and it needed a new illustration for every idea. **The noticeboard:** loud posters pasted over each other. Strong type, but it was the flyer look again, and it shouted over the organizations it was meant to serve. Daylight won because one idea carries everything (the wall, the shadows, the sundial, the openings in the wall) and because it says something true: good work deserves to be seen.

- **Color:** morning olive `#48562c`, butter `#ffdf9a`, bean green, rose `#efb4a2`, noon marigold `#f4a259`, berry `#8c1a35`, evening wine `#5b1430`. Text is ink `#2c0f1f` or cream. Flat color only. Light is the one thing allowed a soft edge.
- **Type:** Rakkas for anything said out loud, Atkinson Hyperlegible Next for anything read.
- **Sections:** each has its own composition. A wall of light, a bill, four walls with openings you walk up to, a flyer that fills in a website, shadows of the things people do, a sundial, a statement with the sun crossing it, a list, a wall you write on. No cards.
- **Voice:** plain, short, a little dry. Say what is free and what we need. Never invent clients, numbers, names or testimonials.

The wall is a WebGL shader in `components/botweb/wall.ts`. It draws text and shapes as light, with a sun that follows the pointer. Without WebGL the same words are ordinary text on a flat wall.

## The concepts

Each must look like a different studio made it. They share no typeface, palette, navigation or motion.

| | Color | Type | Idea | Motion |
| --- | --- | --- | --- | --- |
| Pocketful | Lilac, mustard, maroon, then the color of each bean | Modak, Rethink Sans | Letters full of beans | Beans tumble and can be flicked, a vine grows as you read |
| Morrow & Fen | Pale plaster, oxblood, and light through glass | Antic Didone, Figtree | One table over one day | Scroll moves the sun across 24 renders |
| Ditto Ditto | Two inks you choose | Dela Gothic One, Familjen Grotesk | The whole site prints from two plates | An endless wall of posters you drag, plates that pull apart |
| The Long Cold | Snow to deep ice | Sofia Sans Extra Condensed, Newsreader | Scrolling is drilling | A core and a curve drawn from real measurements |

Afterlight (Grenze Gotisch, Hanken Grotesk, black and white, one lamp) stays from the previous site. All are labeled as fictional on every page.

## Motion rules

- Motion explains something or answers someone. If it does neither, remove it.
- Interface feedback stays under 300 ms and eases out. Scenes follow scroll, so the visitor holds the speed.
- Every page has to look finished with motion off. `prefers-reduced-motion` gets a designed still version.
- Nothing takes over the scroll wheel.
