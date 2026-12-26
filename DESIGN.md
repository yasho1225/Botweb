# Design direction

## BotWeb: a flyer you can pull apart

**In one sentence:** it's a flyer with tear-off strips, and whatever you tear off or rip open shows you the next thing.

**The fact it stands on:** the groups BotWeb works for live on paper flyers, and a free student service would put one up too, with strips to take home. The site is that flyer. It isn't a picture of one.

**Weighed and set aside:** a page that starts as raw, unstyled HTML and is designed as you scroll (true, but the first five seconds look broken), and a street of shopfronts with one empty for the visitor (warm, but a prop you have to explain).

- **Ground:** a wall of painted plywood, rendered in Blender, with real staples in it. Everything else is paper on that wall.
- **Color:** four, and no others on BotWeb's own pages. The green wall `#0b3a2b`, green ink `#0b2a1f`, copy-paper pink `#ff9cc2` when BotWeb speaks or asks, white `#f7f5ee` for information. Only the demonstration sites bring other colors, on their posters and case studies. No gradients, glow or rounded cards.
- **Simple:** one idea per screen. Five strips, five notices, three links and a button in the bar. Cut a sentence before adding one.
- **Type:** Londrina Solid Black, drawn from hand-cut street posters, very large. Radio Canada Big for reading.
- **Depth:** one sun from the upper left. Leaf shadows are a separate render multiplied over the page, so paper, wall and letters share the same light.
- **Edges:** a sheet that has been read is torn along the bottom, with the white core showing.

| Scene | What moves | What it tells you |
| --- | --- | --- |
| Flyer | Strips lift in the wind, bend to the pointer, tear off when pulled. The gap stays | These are yours to take: each strip is a way in |
| Flyers come down | Notices lose a staple and fall. The last one becomes a website | Why a group needs more than a flyer |
| Four posters deep | Scroll or pull rips each poster off the next, leaving scraps | Four complete sites, each unlike the last |
| What you get | A price sticker that peels off (StickerPeel, React Bits) | The price is real: free |
| Four steps | One sheet unfolds, panel by panel | The plan grows with each agreement |
| Your flyer | The heading and strips take the group's name as it is typed | You leave with something that is yours |

Who we are and the questions stand still on purpose. The leaf shadows sway slowly, as the wind that moves the strips would make them.

- **Still version:** with reduced motion the flyer is plain HTML, the notices and posters are lists, the sheet is already open. Without WebGL the strips and posters fall back to HTML and pictures.
- **Voice:** plain, warm and a little funny. Groups are partners with a story, never charity cases. The opening says that the websites are free; after that, cost is mentioned as a fact. Never invent clients, results, numbers or team members. Do not advertise AI chatbots.
- **Team:** `lib/team.ts` is empty until people agree to be named. The section shows them once they are added.
- **Refuses:** three-card rows, badges, fade-ups on every block, a picture that isn't the subject.

The "Back to BotWeb" tab on the concept sites is a strip from the same flyer.

## The new four

TODO-NEW

## The earlier concepts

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
