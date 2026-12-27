# Design direction

## BotWeb: on the map

**In one sentence:** one photograph of a village at blue hour, where a lit house is a group people can find.

**The fact it stands on:** the groups BotWeb works for already do the work. What they lack is being found. So the village is there from the start, and what BotWeb changes is the light.

- **The picture:** one real photo (see `/credits`), split into moonlight and lamplight. `tools/village` makes a dark village and one layer of light per house; the page adds them back together, so a house can go dark and be lit again (`village.tsx`). It fills the window at the top and comes back at the request. No second hero picture, no live 3D, no rendered models.
- **Color:** black, white, gold `#ffc629` and sky blue `#74c0ff`, flat and edge to edge. The four steps and the questions stand on gold, what you get on blue, About on black. Each project sheet takes the color of its own site. Nothing else gets a new color.
- **Type:** Dela Gothic One for headings, set large and tight. Atkinson Hyperlegible Next for everything you read. Both come from the first botweb.dev.
- **Logo:** the lowercase name in a white box, as on the first botweb.dev, and very large in blue at the foot of the page. The icon is a black b on blue.
- **Controls:** solid and square. One gold button in view on dark ground, a black one on light ground. No hairlines, no thin gray text, no rows held apart by thin rules.
- **The bar** is a set of white slips that read on any ground. They step aside while somebody reads down and come back on the way up.

| Stop | What moves | What it tells you |
| --- | --- | --- |
| First screen | Nothing until you scroll. A village in the evening, every house lit | What BotWeb does, in one sentence and one button |
| You close at five | The camera walks up to one house while the clock runs from five to eleven. The others go dark one by one. That one does not | Why a website matters to a small group |
| Who we put on the map | The camera steps back. Four places light up again and get their name on a flag | It could be you |
| Work | It gets late in the whole village, and the projects are named in front of it. Then Afterlight, and four sites, each whole in a BotWeb frame on its own color. Each does what its website does: a road runs on, a lamp comes on, paint lines up, color drains out | Five sites, each unlike the last |
| From a flyer to a website | The section of the first botweb.dev, unchanged on phones and laptops (`process.tsx`) | What happens after you write to us |
| What’s yours when we’re done | Nothing. Four words | You end up owning it |
| About, questions | Nothing | Plain reading, on purpose |
| Request | The lit house again. The flag takes the name you type | It is yours |

- **The first three stops are one move.** They lie on top of each other by one window, so the photo never leaves in between. Never put a cut or an empty screen there.
- **Words are there or they are not** (`data-live`). Never let words hang half faded over the picture.
- **Project sheets hold still** with nothing on top of them long enough to press their buttons, on every size of window.
- **Links go straight there** (`arrive.tsx`). Nearby sections glide, anything further dissolves once.
- **Frames never crop.** A project screenshot is one link to the site, with a bar on top that belongs to BotWeb, so nothing inside it pretends to be a button.
- **Nothing tears.** Deva asked for that. No ripped edges or peeling.
- **Still version:** with reduced motion the camera cuts instead of moving. Without scripts every section is one plain screen.
- **Voice:** plain, warm and a little funny. Groups are partners with a story, never charity cases. Never invent clients, results, numbers or team members. Do not advertise AI chatbots.
- **Team:** `lib/team.ts` is empty until people agree to be named. The section shows them once they are added.
- **Refuses:** three-card rows, badges, fade-ups on every block, a picture that isn’t the subject.

## The new four

| | Idea | Palette | Type |
| --- | --- | --- | --- |
| Small Hours | A watch with no hands that strikes your real time | Oxblood, linen, moonlight | Rosarivo |
| Crossways | A highway cuts every page in two until you build the bridge | Snow, asphalt, highway green, center line yellow | Overpass |
| One Eye Shut | Pictures that only line up from one spot | Sign blue, stair red, ochre | Gasoek One, Familjen Grotesk |
| Samegray | One gray that never looks the same twice | Lamp yellow, lamp blue, the gray | Optician Sans, Radio Canada |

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
