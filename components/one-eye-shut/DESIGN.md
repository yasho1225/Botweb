# One Eye Shut

**In one sentence:** a studio whose pictures only line up from one spot; step aside and each one falls apart into the walls, stairs and scraps it is made of.

**The fact under it:** forced perspective and anamorphic painting only work from one place, with one eye. So the site gives the visitor what a photograph can’t: the step to the side.

- **Approach:** the work, large. The work is a place, and the visitor walks through it. Ideas set aside: a studio that shows every rejected version of one poster, and a tool that answers a brief with a poster.
- **Structure:** one yard behind all pages. Five courts, five spots. Scrolling walks from spot to spot through real doorways. The plan in the bar shows where you stand and is a way in to each court.
- **Color:** each court is one color, floor and walls: blue `#3a49d6`, red `#dc4226`, pale green `#bfdcb4`, ochre `#f2ae22`, white plaster `#f0ece2`. Interface is white and ink `#17161a`. Flat pages take the color of their court.
- **Type:** Gasoek One, because painted letters need mass to survive being broken over stairs. Familjen Grotesk for reading.
- **Motion:** stepping aside is the only effect, and it always means the same thing. The opening does it once, by itself, and any touch takes over. On the studio page the same wall is chalked and painted as the steps are read. A new page opens like an eye. Nothing else moves.
- **Refuses:** loose photographs, invented clients, awards or numbers. Distances on the project pages are measured in the model.
- **Reduced motion:** no walking and no opening. Each section cuts to its spot, and "Step aside" jumps.
- **Without WebGL:** a still of each court takes the scene’s place.

## How the scene is made

`source/build.py` models the yard and calculates its light in Blender (`pip install bpy`, Python 3.13). `source/pack.py` turns that into `public/one-eye-shut/light-*.webp`, `yard.bin` and `yard.json`. In the browser, `yard.ts` draws the courts with that stored light and projects the paint from each spot, so a word can be typed and repainted at once. `plan.json` holds the footprints for the plan drawings (`build.py plan`).
