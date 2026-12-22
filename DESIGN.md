# Design direction

## BotWeb: the photocopied flyer, grown up

Student clubs and small nonprofits already have a design tradition: the flyer on the noticeboard with tear-off tabs. BotWeb is that, taken seriously.

- **Color:** flat copier paper. Pink `#ff8cc3`, gold `#ffc629`, blue `#7fc8ff`, green `#5fe08c`, bond `#f3f4f6`, and true black. One paper per section. No gradients, blur or glow.
- **Type:** Dela Gothic One for headlines, Atkinson Hyperlegible Next for everything else.
- **Shape:** paper has square corners.
- **Signature:** tear-off tabs. They are the navigation, the email copy strip and the "Back to BotWeb" tab on every concept site.
- **Voice:** plain, short, a little dry. Never invent clients, results or numbers.

## The four concepts

Each must look like a different studio made it. They share no color, typeface, navigation or motion.

| | Palette | Type | Navigation | Motion |
| --- | --- | --- | --- | --- |
| Afterlight | Black and white only | Grenze Gotisch, Hanken Grotesk | One label in each corner, a floor plan | Slow, lamp-lit, images burn |
| Form / Field | Clay, lime, lichen, iron, peat | Ysabeau | A line along the ground | Steady, sideways, drawn |
| Wild Signal | Deep blue, frog orange, leaf green | Caprasimo, Albert Sans | A radio dial | Swelling, liquid, with sound |
| Outpace | Red, lilac, hi-vis, night | Anybody, Archivo | A cockpit bar with a pace slider | Fast, elastic, set by the visitor |

All four are labeled as fictional on every page.

## Motion rules

- Motion explains something or responds to someone. If it does neither, remove it.
- Interface feedback stays under 300 ms and eases out. Scenes follow scroll, so the visitor holds the speed.
- Animate transform, opacity and clip-path. The exceptions are the variable font widths in Outpace, which stay inside a fixed box.
- Anything that moves by itself can be stopped.
- `prefers-reduced-motion` gets a designed still version, not a broken one.
