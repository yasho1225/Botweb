# Design direction

## BotWeb: a town at night

A good group that nobody can find online is a dark window. BotWeb's home page is a town after sunset: the street lights go out, the stars come out, and five windows stay lit. Those windows are the example sites.

- **Opening:** the words are "Be easy to find". Typing a group's name puts it in the sky instead, and the name follows the visitor to the end of the page, where the form already has it. Scrolling lifts the five windows out of the valley into a row, each takes its turn in full, and opening one lets it fill the window and become the real site (`components/home/stage.tsx`). Where the browser supports it, the open picture stays up until the site behind it has started (`components/shared/arrive.css`).
- **Color:** night `#0b0e14`, paper `#f3f4f2`, ink `#12151a`, and lamplight `#ffd9a0` for hover and selection only. All other color comes from photographs and from the example sites.
- **Type:** Imbue at a light weight, large and tight, for anything said out loud. Instrument Sans for everything that has to be read. No third face.
- **Shape:** full windows, square corners, one thin rule. No cards, badges, glows, glass or numbered labels.
- **Motion:** scrolling is what moves things, and each move explains something: windows become sites, a message becomes a sketch becomes a page, two words part to show who they mean. Ease out, nothing bounces, nothing loops. With reduced motion every scene shows its final state.
- **Pictures:** real photographs, a little desaturated. People in them are never presented as clients, and the page says they are stock.
- **Voice:** plain and warm. Say what BotWeb does first. Mention cost once, as a fact. Never lead with "free", never plead, and never invent clients, results or numbers. Do not advertise AI chatbots.
- **Start a site:** the button in the corner never leaves, except while a site is being drawn full screen in "How it goes".

## The example sites

Each of the first four must look like a different studio made it. They share no typeface, navigation or motion.

| | Palette | Type | Navigation | Motion |
| --- | --- | --- | --- | --- |
| Afterlight | Black and white only | Grenze Gotisch, Hanken Grotesk | One label in each corner, a floor plan | Slow, lamp-lit, images burn |
| Form / Field | Dry sky above the line, red earth below it, peat | Ysabeau | A line along the ground | Steady, sideways, drawn |
| Wild Signal | Deep blue, frog orange, leaf green | Caprasimo, Albert Sans | A radio dial | Swelling, liquid, with sound |
| Outpace | Asphalt, road paint, first-light orange | Anybody, Archivo | A plain top bar | Scroll runs you down the road; your pace changes the place |

All four are labeled as fictional on every page.

Elm Street Pantry (`/examples/elm-street-pantry`) is the everyday counterpart: one field of grain in deep green, rice cream and yolk that spells whatever the page is saying, Fredoka and Figtree, big targets, two languages. Only one word or drawing holds the grains at a time; the others show a still version until it is their turn. It says at the top that no pantry exists and points to 211.

## Motion rules

- Motion explains something or responds to someone. If it does neither, remove it.
- Interface feedback stays under 300 ms and eases out. Scenes follow scroll, so the visitor holds the speed.
- Animate transform, opacity and clip-path.
- Anything that moves by itself can be stopped.
- `prefers-reduced-motion` gets a designed still version, not a broken one.
