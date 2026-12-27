# The town behind BotWeb

Every picture of the town on the home page is path traced from one model. Run these in this folder with Blender's Python module (`pip install bpy==5.2.6 numpy pillow opencv-python-headless`, Python 3.13).

```bash
mkdir -p work
python model.py            # builds the town
bash first.sh              # the first view and its lights, about 25 minutes on four cores. Writes film/, public/botweb/film/ and lib/town.json
bash scenes.sh             # every other place, about an hour and a half
python scene_cut.py        # grades those and writes public/botweb/town/ and lib/scenes.json
```

`DRAFT=1 bash scenes.sh` and `DRAFT=1 python scene_cut.py` make small rough ones in five minutes, to try the page with. Set `PYTHON` if Blender's Python is not the one called `python`.

- **`film.py`** holds the materials, the light, the weather and the cameras (`SHOT`). `--night 0` is five in the evening and `--night 1` is late.
- **`film_near.py`** adds what only close pictures need: grass, the picture on the billboard. It also writes down where things ended up (clock faces, the billboard, the four places on the map, the shop sign), so the page can lay its own hands, labels and letters over them. Move a camera and those numbers move with it.
- **`evening.py`** turns the wide first view into what the page needs to let the evening fall: more sky for tall windows, the clock without hands, the hall cut out so it keeps its light.
- **Lights** are rendered on their own and added to the picture by the page, so windows, walls and the ground come on together. The numbers in the shell scripts are the buildings.
