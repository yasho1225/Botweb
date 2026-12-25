# Design direction

## BotWeb: the photocopied flyer, grown up

Student clubs and small nonprofits already have a design tradition: the flyer on the noticeboard with tear-off tabs. BotWeb is that, taken seriously.

- **Color:** four papers only. Blue `#62b6ff` and gold `#ffc629`, with bond `#f3f4f6` and true black. In order: the gold food drive, bond, blue, black, bond, gold, black. The concept sites keep their own colors. No gradients, blur or glow in the interface; depth comes from dots of ink.
- **Type:** Dela Gothic One for headlines, Atkinson Hyperlegible Next for everything else.
- **Pictures:** everything BotWeb shows is a three-ink screen print: gold, blue and black dots on paper. `components/botweb/press.ts` prints in the browser, so the dots stay sharp at every size, and `scripts/print.py` makes the still versions. Use `<Print>` for new pictures and never show an unprinted photo or render outside the examples. Real photographs come first; people in them are never presented as clients.
- **Hand:** Reenie Beanie is only for the pen notes on the flyer.
- **Shape:** paper has square corners.
- **Opening:** the slogan is "Good causes. Loud websites.", and one short scroll acts it out. "Good causes." is the label on a soup can at a food drive. The can is a string telephone: scroll, and the camera follows the string to a wall of speakers and screens as they switch on, and "Loud websites." lands. The black bar with the offer and the button never leaves. The scene is our own Blender render in the four papers' colors, 60 pictures printed on a canvas by `components/botweb/can-film.ts`, in a wide and a tall version. The screens show our own example sites and say so. With reduced motion or without scripts it is the last picture, with the whole slogan. Pictures are cached by address, so a new render needs a new folder name. The structure follows "Freight Scroll Hero" by MotionSites. Effects from React Bits live in `components/react-bits`. The other end of the string is the open can beside the contact form, which is one long flyer with tear-off tabs. The tabs carry the email copy strip and the "Back to BotWeb" tab.
- **Voice:** plain, warm and confident. Groups we work with are partners with a story, never charity cases. Say what BotWeb does first. Mention cost once, as a fact. Never lead with "free" and never plead. Never invent clients, results or numbers.
- **Order:** the slogan, why it matters to a nonprofit, how we build a site in four steps, example websites, questions, then "Tell us your story". Do not advertise AI chatbots.

## The four concepts

Each must look like a different studio made it. They share no typeface, navigation or motion.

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
