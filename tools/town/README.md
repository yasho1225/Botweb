# The town behind BotWeb

Every picture on the home page is path traced with Cycles, in physical light, and developed with AgX. No photographs. Run these in this folder with Blender's Python module (`pip install bpy==5.2.6 numpy pillow scipy numba`, Python 3.13).

```bash
bash hill.sh     # the town on the hill, by day and by night, its lights and its clouds. Writes public/botweb/hill/ and lib/hill.json
bash house.sh    # the house beside the form, stage by stage, and the pictures for the other sections. Writes public/botweb/house/, public/botweb/town/, lib/house.json and lib/scenes.json. Run it second: the hill stands in one of them.
```

Each takes about an hour on four cores. `W=960 SPP=16` in front makes rough ones in minutes. Set `PYTHON` if Blender's Python is not the one called `python`.

- **`kit.py`** is what every picture is made with: a shorthand for shaders, trees and grass made of single leaves and blades, the sky. **`color.py`** turns light into a picture.
- **`hilltown.py`** builds the hill. `PUT` says where the buildings stand and `LOOK` what they are made of. Roofs sag, paint wears and stone has moss, because clean surfaces are what makes a render look like one.
- **`house.py`** builds the house in metres, board by board. `--t` is the day: 0 the staked plot, 1 the frame, 2 the walls, 3 the roof, 4 the finished shop, 5 the lights. `at(t0, t1)` says when a part is there. `--view` picks the camera: `form`, `get` or `board` (the billboard).
- **`desk.py`** builds the desk for "Built by students": a first sketch crossed out, the page that followed and the website it became, in window light. The page, the screen and the letters on the keys lie in `desk/`.
- **`clouds.py`** builds the clouds from folded noise and lets the same sun shine through them.
- **`hill_cut.py`** and **`house_cut.py`** grade the renders, cut them for the page and write down where the clock, the lights and the signs are, so the page can lay its own hands and letters over them. Move a camera and those numbers move with it.
- **Lights** on the hill are rendered on their own and added by the page, so a window, its wall and the ground come on together. The numbers in the shell script are the buildings.
