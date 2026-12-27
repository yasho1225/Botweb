# The town behind BotWeb

Every picture of the town on the home page is path traced from one model. Run these in this folder with Blender's Python module (`pip install bpy==5.2.6 numpy pillow scipy numba`, Python 3.13).

```bash
mkdir -p work
python model.py            # builds the town
bash hill.sh               # the first three screens: the hill by day and by night, its lights and its clouds, about 20 minutes on four cores. Writes public/botweb/hill/ and lib/hill.json
bash scenes.sh             # every other place, about an hour and a half
python scene_cut.py        # grades those and writes public/botweb/town/ and lib/scenes.json
```

`W=900 SPP=20 K=.6 bash hill.sh`, `DRAFT=1 bash scenes.sh` and `DRAFT=1 python scene_cut.py` make small rough ones in five minutes, to try the page with. Set `PYTHON` if Blender's Python is not the one called `python`.

- **`film.py`** holds the materials, the light, the weather and the cameras (`SHOT`). `--night 0` is five in the evening and `--night 1` is late.
- **`film_near.py`** adds what only close pictures need: grass, the picture on the billboard. It also writes down where things ended up (clock faces, the billboard, the four places on the map, the shop sign), so the page can lay its own hands, labels and letters over them. Move a camera and those numbers move with it.
- **`summit.py`** puts the same buildings on one hill above the clouds and renders them on nothing, so sky, words and clouds can lie behind and in front. **`clouds.py`** builds the clouds from round puffs and lets the same sun shine through them. **`hill_cut.py`** grades both and cuts them for `town.tsx`.
- **Lights** are rendered on their own and added to the picture by the page, so windows, walls and the ground come on together. The numbers in the shell scripts are the buildings.
