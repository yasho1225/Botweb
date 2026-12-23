# Design direction

## BotWeb: the photocopied flyer, grown up

Student clubs and small nonprofits already have a design tradition: the flyer on the noticeboard with tear-off tabs. BotWeb is that, taken seriously.

- **Color:** four papers only. Blue `#74c0ff` and gold `#ffc629`, with bond `#f3f4f6` and true black. In order: the lake (blue night, gold morning), blue, gold, black, gold, blue, black. The concept sites keep their own colors. No gradients, blur or glow outside the lake.
- **Type:** Dela Gothic One for headlines, Atkinson Hyperlegible Next for everything else.
- **Shape:** paper has square corners.
- **Opening:** the slogan is "We build websites. You build impact.", and the scene acts it out. A website touches a still lake at night, and the ring that leaves it carries the morning, and the neighbors, outward (`components/botweb/lake.ts`). Ripples follow the pointer, scrolling spreads the morning, and the water settles and stops drawing when nobody touches it. Effects from React Bits live in `components/react-bits`. Tear-off tabs carry the email copy strip and the "Back to BotWeb" tab.
- **Voice:** plain, warm and confident. Groups we work with are partners with a story, never charity cases. Say what BotWeb does first. Mention cost once, as a fact. Never lead with "free" and never plead. Never invent clients, results or numbers.
- **Order:** the slogan, why it matters to a nonprofit, how we build a site in four steps, example websites, questions, then "Tell us your story". Do not advertise AI chatbots.

## The four concepts

Each must look like a different studio made it. They share no typeface, navigation or motion.

| | Palette | Type | Navigation | Motion |
| --- | --- | --- | --- | --- |
| Afterlight | Black and white only | Grenze Gotisch, Hanken Grotesk | One label in each corner, a floor plan | Slow, lamp-lit, images burn |
| Form / Field | Dry sky above the line, red earth below it, peat | Ysabeau | A line along the ground | Steady, sideways, drawn |
| Wild Signal | Deep blue, frog orange, leaf green | Caprasimo, Albert Sans | A radio dial | Swelling, liquid, with sound |
| Outpace | Lilac, night, infrared shoe | Anybody, Archivo | A plain top bar | Calm; the shoe is what moves |

All four are labeled as fictional on every page.

Elm Street Pantry (`/examples/elm-street-pantry`) is the everyday counterpart: one page, cut-paper groceries on lettuce green, Gabarito, big targets, two languages. It says at the top that no pantry exists and points to 211.

## Motion rules

- Motion explains something or responds to someone. If it does neither, remove it.
- Interface feedback stays under 300 ms and eases out. Scenes follow scroll, so the visitor holds the speed.
- Animate transform, opacity and clip-path.
- Anything that moves by itself can be stopped.
- `prefers-reduced-motion` gets a designed still version, not a broken one.
