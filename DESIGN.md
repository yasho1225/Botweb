# Design direction

## BotWeb: on the map

**In one sentence:** a small town that looks photographed, in low evening light, where a building turns gold once people can find it.

**The fact it stands on:** the groups BotWeb works for already do the work. What they lack is being found. So the town is there from the start, and what BotWeb changes is the light.

- **Color:** four grounds, edge to edge: night `#0b1228`, gold `#ffbf3f`, sky blue `#a9bbff` and white, with ink `#0f1730` for words. Gold also has a job in town: it means "you can find this", in the windows and on the main button. On white and gold, buttons are ink; on a project sheet they take the colors of that sheet. The town is painted in quiet historical colors (`film.py`) and always stands in evening light.
- **Material:** a model somebody spent a winter on. Painted boards that lie on each other, brick, slates that are never two the same color, moss on the shaded side, leaves and grass in loose tufts, a street with lamps, fences and small people. Volunteers wear marigold jackets. A shallow depth of field keeps it a miniature. Not photorealism, and not a game: no outlines, no flat bright color, no toy proportions.
- **Type:** Mona Sans for everything. Headings in its wide, heavy cut (720, 112% width), large and set tight (-0.045em); reading text at 400 to 500. So is the sign over your shop front. Two things keep the lettering of the first botweb.dev, Dela Gothic One: the logo, and the whole section "From a flyer to a website".
- **Logo:** the one of the first botweb.dev: the lowercase name in a white box, very large at the foot of the page. The icon is a black b on blue. Deva asked for it back.
- **The pictures:** film stills, path traced in physical light (`tools/town`), with worn paint, sagging roofs, moss and single leaves, so they read as photographs. Never use real ones. One subject, a lot of sky, a headline, one sentence, one button. Each building's light is its own picture, added to the first (`town.tsx`). Keep words on the sky and on the clouds, never on the houses. No photographs: Deva doesn't want them here.
- **Controls:** solid and square. Big buttons, filled form fields with a 3 px foot. One gold button in view; a second action gets an outline. No hairlines, no thin gray text.
- **Edges:** crisp everywhere. No pills, cards or floating bars.
- **The bar** is drawn twice. Where two sections meet, each copy keeps the colors of its own section and is cut at the edge between them (`header.tsx`), so its letters can't stand on the wrong ground.

| Stop | What moves | What it tells you |
| --- | --- | --- |
| First screen | The town on one hill above the clouds at five in the evening, everybody home. "Free websites" stands in the sky, across the whole window, and the spire stands in front of it. Scrolling walks up to the hall | What BotWeb does, before you read it |
| You close at five | The same picture, the same move. The clock runs from five to eleven, on the tower too, and the buildings go dark one by one. The hall does not | Why a website matters to a small group |
| We put them on the map | The camera steps back. Four kinds of groups light up again on their own, one after the other, each with its flag. No scrolling needed for it | It could be you |
| Work | A billboard shows Afterlight's own opening screen, live and with the lights off (`dark-hero.tsx`). The camera drives up to it until it fills the window, and there the visitor carries the lamp, about a third as wide as on the site itself. Then four sites, each whole in a BotWeb frame on its own color. Each does what its website does: a road runs on, a lamp comes on, paint lines up, color drains out | Five sites, each unlike the last |
| From a flyer to a website | The section of the first botweb.dev, unchanged on laptops and phones (`process.tsx`) | What happens after you write to us |
| What’s yours when we’re done | Four things and what they mean on solid night: the design, the hosting, the help, the files. Beside them, whole and never under the words, a place goes up: a sign, a frame, walls, and at last the light | You end up on the map |
| About | Nothing. The desk we work at, in plain window light and not tidied up: a page of sketches and the website it became (Small Hours). The picture stands beside the words with a hard edge, nothing is laid over it | Who does this |
| Questions | Nothing | Plain reading, on purpose |
| Request | Dusk. Every answer builds the next part of your house, and it takes the name you type | It is yours |

- **How it is made:** the town is modeled in Blender and every place in it is a path traced picture (`tools/town`), one for wide windows and one for tall ones. The page only dissolves one into the next (`town.tsx`) and adds what the visitor can change: the hour, the clock hands, the lights on the map, the name on the sign. There was a live 3D town before. It ran at 15 frames a second on an ordinary laptop and looked like a game next to the first picture. Don't bring it back.
- **Links go straight there** (`arrive.tsx`). Nearby sections glide, anything further dissolves once. No scene is played on the way, and the town is shown as it is at that place.
- **The first three stops are one hill and one move** (`town.tsx`): sky, far clouds, the two big words, the hill and the near clouds are layers, and what is farther away moves less. Its lights are added up on a canvas, only when a light or the hour changes; the camera moves the finished picture. Never put a cut or an empty screen between them. From the hill the page goes down through the clouds to the billboard; never show two towns at once.
- **Every project stands in the same night blue.** Only its own picture brings color.
- **Project sheets hold still** with nothing on top of them long enough to press their buttons.
- **Words are there or they are not.** They leave before the picture changes and come once it has (`data-live`). Never let words hang half faded over a picture.
- **Frames never crop.** A project screenshot is one link to the site, with a bar on top that belongs to BotWeb, so nothing inside it pretends to be a button.
- **Tall windows** have their own pictures and compositions: words in the sky or on solid night, the town in the other half. What you get, About and the request show their picture as a block of its own.
- **The form builds the house** (`house.tsx`). Four answers, four parts: frame, walls, roof, shop. Each part is four pictures, so it goes up instead of fading in, and an emptied field takes it down again. Sending turns the lights on. The board on the plot, and later the sign, carry the name as it is typed. On phones the picture stays under the bar while the fields scroll, and gets lower while somebody types.
- **Nothing tears.** Deva asked for that. No ripped edges or peeling; the tabs on the flyer travel whole.
- **Still version:** with reduced motion the pictures change without moving. Without scripts every section is one plain screen.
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
