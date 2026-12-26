# Design direction

## BotWeb: on the map

**In one sentence:** a small town in one color, where a building turns red once people can find it.

**The fact it stands on:** the groups BotWeb works for already do the work. What they lack is being found. So the town is there from the start, and what BotWeb changes is the color.

**Starting point:** the MotionSites skill, reference "Alpine Tower Ride": one continuous camera move through a real place, with one value driving everything, flat where people read. **Weighed and set aside:** one long pull back from a lit window to the whole town (beautiful once, nothing to hold), and a shelf of small models you take down (a prop, not a place).

- **Color:** four, and no others on BotWeb's own pages. Blue `#b9d6fb`, night blue `#1c3886` with ink `#0b1c4d`, red `#e8352c`, white. Red means "you can find this" or "press this". Lit windows are the only yellow, and only at night. The example sites bring their own colors, on their boards and case studies.
- **Ground:** the sunlit ground and the page background are the same blue, so the town has no edge and words can stand on open land. Keep that true if either color changes (`DAY` in `town-scene.ts`, `--blue` in the CSS).
- **Type:** Tilt Warp, drawn from shop-sign lettering, very large. It is also the lettering on the buildings. Wix Madefor Text for reading.
- **Simple:** one idea per screen, one big line and one short one. Three links and a button in the bar.

| Stop | What moves | What it tells you |
| --- | --- | --- |
| Opening | The camera comes in, the hall turns red. Any building does the same under your pointer | What BotWeb does, before you read it |
| You close at five | Day turns to night. One building stays lit. A slider holds the clock (ElasticSlider, React Bits) | Why a website matters to a small group |
| Who we help | School, food bank, shelter and garden light up as they are named | It could be you |
| Four sites | The camera flies round the edge of town, past four outdoor screens | Four complete sites, each unlike the last |
| How it works | A house goes up on an empty plot, one stage per step | What happens after you write to us |
| Request | The house takes the name you type | It is yours |

What you get, the team and the questions stand still on purpose.

- **How it is made:** the town is modeled and lit in Blender (`tools/town`). Light for day, night and lamps is baked once into three pictures. The browser only adds the color, so it stays cheap to draw. It draws only when something changes, and stops when a solid section covers it.
- **Nothing tears.** Deva asked for that. No ripped edges, peeling or paper.
- **Still version:** with reduced motion the camera cuts between stops instead of flying. Without WebGL the same sections stand on flat color and the four sites are pictures.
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
