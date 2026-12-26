# Design direction

## BotWeb: on the map

**In one sentence:** an architect's model of a town in low evening light, where a building turns gold once people can find it.

**The fact it stands on:** the groups BotWeb works for already do the work. What they lack is being found. So the town is there from the start, and what BotWeb changes is the light.

- **Color:** stone, slate and grey-green air, with one color that has a job. Marigold `#dc9626` means "you can find this" by day, and it is the color of a lit window by night, so the idea survives when the sun goes down. Paper `#f1f2ea`, ink `#12302e`, night `#0c2221`. Marigold is for buildings, buttons and small marks, never for words on paper. The example sites bring their own colors inside their own sheets.
- **Material:** clapboard, slate courses, slim windows, trees like sponge on wire, hills in contour sheets. A shallow depth of field makes it read as a model on a table. No thick outlines, no toy proportions, no flat bright color.
- **Type:** Commissioner. Headings use its flare, like letters cut in stone. Reading text doesn't. Headings are moderate: the picture carries the size.
- **Edges:** square, or 2px. No pills, cards or floating bars. The navigation is letters on a breath of haze over the town. Over a section with its own ground (`--nav`) it takes that ground.

| Stop | What moves | What it tells you |
| --- | --- | --- |
| First screen | The camera comes in, the hall turns gold. Any building does the same under your pointer | What BotWeb does, before you read it |
| You close at five | Scrolling lets the evening fall while the camera comes down to the door. The slider holds the clock (ElasticSlider, React Bits) | Why a website matters to a small group |
| Who we put on the map | The town from above, like a map. Four places light up and get their label | It could be you |
| Work | The camera drives up to a billboard until its picture fills the window and becomes Afterlight. Then four full-screen sheets. Each does what its website does: a road runs on, a lamp comes on, paint lines up, color drains out. What you see inside them are screens of the real sites | Five sites, each unlike the last |
| From a story to a front door | One field, one house, four steps on one screen | What happens after you write to us |
| What’s yours when we’re done | The finished house is labelled like a drawing: a line runs from each thing you get to the part of the house that does the same job | Four things, seen in one picture |
| About | Night over the whole town, everyone found so far with their lights on | Who does this, and why |
| Questions | Nothing | Plain reading, on purpose |
| Request | Dusk. The house takes the name you type | It is yours |

- **How it is made:** the town is modeled and lit in Blender (`tools/town`). Sun, sky and window light are baked once into three pictures. The browser mixes them, adds color, haze and lens blur, draws only when something changes, and stops when a solid section covers it. If a computer can't keep up it lowers the sharpness by itself (`pace` in `town-scene.ts`).
- **Tall windows** have their own cameras and compositions (the second half of each stop in `town.tsx`): words in the sky or on a solid sheet, the town in the other half.
- **Nothing tears.** Deva asked for that. No ripped edges, peeling or paper.
- **Still version:** with reduced motion the camera cuts between stops instead of moving. Without WebGL the same sections stand on flat color and the projects stay pictures.
- **Voice:** plain, warm and a little funny. Groups are partners with a story, never charity cases. Never invent clients, results, numbers or team members. Do not advertise AI chatbots.
- **Team:** `lib/team.ts` is empty until people agree to be named. The section shows them once they are added.
- **Refuses:** three-card rows, badges, fade-ups on every block, a picture that isn't the subject.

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
