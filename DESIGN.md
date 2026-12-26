# Design direction

## BotWeb: on the map

**In one sentence:** a handmade model of a town in low evening light, where a building turns gold once people can find it.

**The fact it stands on:** the groups BotWeb works for already do the work. What they lack is being found. So the town is there from the start, and what BotWeb changes is the light.

- **Color:** a dusk sky from deep blue over lilac to rose, ink blue, cream and lamplight. Gold (`#dda044`, buttons `#f1b75f`) has a job: it means "you can find this", on the walls and in the windows. The first button is gold too, because a button is a lit window. On paper, buttons are ink blue, and on a project sheet they take the colors of that sheet. Signs are deep green with cream letters. Paper `#f4f1e6`, ink `#10302b`, night `#0b2326`. The town itself is painted in quiet historical colors (`walls` and `roofs` in `PALETTE`), so the found building needs no outline to stand out.
- **Material:** a model somebody spent a winter on. Painted boards that lie on each other, brick, slates that are never two the same color, moss on the shaded side, leaves and grass in loose tufts, a street with lamps, fences and small people. Volunteers wear marigold jackets. A shallow depth of field keeps it a miniature. Not photorealism, and not a game: no outlines, no flat bright color, no toy proportions.
- **Type:** headings in Newsreader at its display cut, light (420) and large, tight. Reading text and controls in Hanken Grotesk, 500 at most. The signs in town are painted in the same Newsreader, in pale gold inside a fine rule (`write` in `town-scene.ts`), and the wordmark is cut from it with the light on in its first window, the counter of the "o". Nothing is heavy: size and space do the work, not weight. (An earlier heavy sans looked cheap to the client.)
- **The first picture:** a film still, path traced from the same model (`tools/town/film.py`), because real light is what makes a small thing look precious. One subject, a lot of sky, a headline, one sentence, one button. Each building's light is its own picture, added to the first (`film.tsx`). Keep words on the sky and controls on the water, never on the houses.
- **Controls:** hairlines, 2 px corners at most, one gold button in view. The button in the bar is an outline at night and ink by day, so it never competes with the one on the page. The form is written on lines, not into boxes.
- **Edges:** crisp everywhere. No pills, cards or floating bars.
- **The bar** is drawn twice. Where two sections meet, each copy keeps the colors of its own section and is cut at the edge between them (`header.tsx`), so its letters can't stand on the wrong ground.

| Stop | What moves | What it tells you |
| --- | --- | --- |
| First screen | The town across still water at five in the evening. Only the hall has its lights on, and the water shows it twice. Any building does the same when you press it, and says what kind of group it is. Scrolling walks into the live town | What BotWeb does, before you read it |
| You close at five | Scrolling lets the evening fall, and the clock on the tower tells the hour. The slider holds the clock (ElasticSlider, React Bits) | Why a website matters to a small group |
| Who we put on the map | The town from above, like a map. Four places light up and get their label | It could be you |
| Work | The camera drives up to a billboard until its picture fills the window and becomes Afterlight. Then four sites, each whole in a BotWeb frame on its own color. Each does what its website does: a road runs on, a lamp comes on, paint lines up, color drains out | Five sites, each unlike the last |
| From a story to a front door | One field, one house, four steps on one screen. The parts rise out of the ground | What happens after you write to us |
| What’s yours when we’re done | The finished house stands whole under the four things that come with it | Four things, seen in one picture |
| About | Night over the whole town, then down to the volunteers at work in front of the hall | Who does this |
| Questions | Nothing | Plain reading, on purpose |
| Request | Dusk. The house takes the name you type | It is yours |

- **How it is made:** the town is modeled and lit in Blender (`tools/town`). Sun, sky and window light are baked once into three pictures. The browser mixes them and adds everything finer than a hand's width: boards, slates, bricks, moss, leaves, grass, haze and lens blur (`town-scene.ts`). It draws only when something changes, and stops when a solid section covers it. If a computer can't keep up it lowers the sharpness by itself (`pace`).
- **Links go straight there** (`arrive.tsx`). Nearby sections glide, anything further dissolves once. No scene is played on the way, and the town is shown as it is at that place.
- **A step has one source.** The house, the words and the number all follow `townLink.onStep`; a click holds the step until the page has caught up.
- **Pictures stay on their piece of the page.** Where two sections show two places at once, the town is drawn twice, cut at the edge between them (`draw`).
- **Frames never crop.** A project screenshot is one link to the site, with a bar on top that belongs to BotWeb, so nothing inside it pretends to be a button.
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
