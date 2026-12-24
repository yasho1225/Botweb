# Design direction

## BotWeb: the photocopied flyer, grown up

Student clubs and small nonprofits already have a design tradition: the flyer on the noticeboard with tear-off tabs. BotWeb is that, taken seriously.

- **Color:** four papers only. Blue `#74c0ff` and gold `#ffc629`, with bond `#f3f4f6` and true black. In order: the dark room, blue, gold, black, gold, blue, black. The concept sites keep their own colors. No gradients, blur or glow outside the dark room.
- **Type:** Dela Gothic One for headlines, Atkinson Hyperlegible Next for everything else.
- **Shape:** paper has square corners.
- **Opening:** the slogan is "Good causes. Loud websites.", and one short scroll acts it out. A microphone stands in front of a dark room with one light per person. Lights answer the pointer. Scroll, and they leave their seats, gather into a real website on the big screen, and the screen lights up the crowd. The lights are drawn in `components/botweb/crowd-lights.ts`; the microphone and audience are our own Blender renders. The website is our own example, Elm Street Pantry: if its opening changes, retake `on-screen` under a new file name, with "This Saturday" in place of the date. With reduced motion the room stays still, and without scripts it is a picture. Effects from React Bits live in `components/react-bits`. Tear-off tabs carry the email copy strip and the "Back to BotWeb" tab.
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

Elm Street Pantry (`/examples/elm-street-pantry`) is the everyday counterpart: one lamp, one grocery bag and its shadow, a table full of people. The visitor moves the lamp. Below it, a field of grain draws the visit time, the foods and the clock. Deep green, rice cream and yolk, Young Serif and Figtree, big targets, two languages. It says at the top that no pantry exists and points to 211.

## Motion rules

- Motion explains something or responds to someone. If it does neither, remove it.
- Interface feedback stays under 300 ms and eases out. Scenes follow scroll, so the visitor holds the speed.
- Animate transform, opacity and clip-path.
- Anything that moves by itself can be stopped.
- `prefers-reduced-motion` gets a designed still version, not a broken one.
