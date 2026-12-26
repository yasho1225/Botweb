# Design direction

## BotWeb: a plain page that lets the work be loud

BotWeb's own page is white, quiet and set in one typeface. The color, the pictures and the odd typefaces all belong to the sites it makes.

- **The idea:** the opening sets the slogan, "Good causes. Loud websites.", in the voices of the five example sites. The words never move. Each site rises over the last one, so its edge passes through the same sentence in another typeface. That is the argument: every group gets a look of its own. Then the page shrinks into a browser window, and visitors put their own group's name on it. The name goes into the request form.
- **Color:** white, near black `#0c0c0b`, and one gold `#ffc629` for the table the flyer lies on, the menu and the request form. No gradients, glow or shadow.
- **Type:** Atkinson Hyperlegible Next for everything, medium weight at large sizes. The example sites' typefaces appear only where a site speaks or is named.
- **Shape:** square corners. Pictures run to the edge.
- **Pictures:** every one is a website we made, or part of one. None is there for mood. `public/work` holds captures of the example sites: if a site changes, take new ones, with "This Saturday" in place of the pantry's date. `form-field/long-sky.webp` is `long.webp` with more sky, so the words have room.
- **Motion:** four pieces. The voices rise with the scroll, the page becomes a window, the flyer rearranges into a website, and scrolling past an example scrolls the site inside its window. The rest of the page stands still.
- **Still version:** with reduced motion or a very short window, the names switch the voices at once, and the picture stays in view while someone types.
- **Voice:** plain, warm and confident. Groups we work with are partners with a story, never charity cases. Say what BotWeb does first. Mention cost once, as a fact. Never lead with "free" and never plead. Never invent clients, results or numbers.
- **Order:** the slogan, why it matters to a nonprofit, how we build a site in four steps, example websites, questions, then "Tell us your story". Do not advertise AI chatbots.

The "Back to BotWeb" tab on the example sites is a tear-off tab from the same flyer.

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
