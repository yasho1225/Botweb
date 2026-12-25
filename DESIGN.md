# Design direction

## BotWeb: the sign on the hill

"A free website for" and then your group's name, standing on a barley hill in letters as tall as a house. Type the name and it goes up. The page is one place and one day: the front of the sign in the morning, the timber behind it at dusk, the letters lit at night above the request form.

It replaced "Daylight" (commit `4dcc4a1`), which had one idea per section and was judged too busy. The rule now is one idea for the whole page. A type-only version, "Fill in the blank", was dropped after review because it was words on a color, not a place.

- **Color:** morning sky, barley gold `#eda92f`, sign red `#c02a12`, cream `#fff3dc` for the letters and anything you can write in, night `#0b1130`. Solid color between the scenes.
- **Type:** Bowlby One for the sign and anything said out loud, Atkinson Hyperlegible Next for anything read.
- **Order:** the sign, how it works, four concept sites at full size, straight answers, the request. No cards, no accordions, no menu to open.
- **Voice:** plain, short, a little dry. Say what is free and what we need. Never invent clients, numbers, names or testimonials.
- **Motion:** letters swing up, the camera walks round, the day passes. Nothing else.

The scene is three.js in `components/botweb/sign`: `layout.ts` breaks a name into rows, `land.ts` is the hill and barley, `sky.ts` the sky, `scene.ts` the letters, timber, light and camera, `stage.tsx` ties it to the page. It rests when covered or in a background tab, and drops resolution, then stalks, on slow machines. Names the typeface can't spell are painted on one board. Without WebGL, `public/hill` holds a still picture. The letter outlines come from `scripts/make-sign-font.py`.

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
