# Design direction

## BotWeb: the photocopied flyer, grown up

Student clubs and small nonprofits already have a design tradition: the flyer on the noticeboard with tear-off tabs. BotWeb is that, taken seriously.

- **Color:** flat copier paper. Blue `#74c0ff` leads, with gold `#ffc629`, pink `#ff8cc3`, green `#5fe08c`, bond `#f3f4f6` and true black. One paper per section. No gradients, blur or glow.
- **Type:** Dela Gothic One for headlines, Atkinson Hyperlegible Next for everything else.
- **Shape:** paper has square corners.
- **Opening:** an owl shouts "Good causes. Loud websites." through a megaphone. The slogan is set on a sheet of pink paper that starts at the rim, and its letters shrink toward the megaphone in true perspective (`components/botweb/slogan.ts`). Each call turns the photocopied owl to color and sends a wave through the letters. Press the owl to repeat it. The line below says plainly what BotWeb does. Tear-off tabs carry the navigation, the email copy strip and the "Back to BotWeb" tab.
- **Voice:** plain, warm and confident. Groups we work with are partners with a story, never charity cases. Say what BotWeb does first. Mention cost once, as a fact. Never lead with "free" and never plead. Never invent clients, results or numbers.
- **Order:** opening, the four concept sites, why we do it and what a group gets (Loud, Clear, Yours), how we build a site, questions, then "Tell us your story". Do not advertise AI chatbots.

## The four concepts

Each must look like a different studio made it. They share no typeface, navigation or motion.

| | Palette | Type | Navigation | Motion |
| --- | --- | --- | --- | --- |
| Afterlight | Black and white only | Grenze Gotisch, Hanken Grotesk | One label in each corner, a floor plan | Slow, lamp-lit, images burn |
| Form / Field | Clay, lime, lichen, iron, peat | Ysabeau | A line along the ground | Steady, sideways, drawn |
| Wild Signal | Deep blue, frog orange, leaf green | Caprasimo, Albert Sans | A radio dial | Swelling, liquid, with sound |
| Outpace | Lilac, night, infrared shoe | Anybody, Archivo | A plain top bar | Calm; the shoe is what moves |

All four are labeled as fictional on every page.

Elm Street Pantry (`/examples/elm-street-pantry`) is the everyday counterpart: one page, cut-paper groceries, Gabarito, big targets, two languages. It says at the top that no pantry exists and points to 211.

## Motion rules

- Motion explains something or responds to someone. If it does neither, remove it.
- Interface feedback stays under 300 ms and eases out. Scenes follow scroll, so the visitor holds the speed.
- Animate transform, opacity and clip-path.
- Anything that moves by itself can be stopped.
- `prefers-reduced-motion` gets a designed still version, not a broken one.
