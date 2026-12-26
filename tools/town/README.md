# The town behind BotWeb

Run these in this folder with Blender's Python module (`pip install bpy==5.2.6 numpy pillow`, Python 3.13). The lettering on the signs is not modeled: the scripts store where each sign hangs, and `town-scene.ts` paints it.

```bash
mkdir -p work
python 1_model.py                # builds the town
python 2_unwrap.py               # gives every surface its place in the light pictures
python 3_light.py sun 4096 32    # low sun and its long shadows
python 3_light.py sky 2048 160   # soft light from the sky
python 3_light.py spill 2048 448 # light falling out of the windows at night
python 4_export.py               # public/botweb/town.bin and lib/town.json
python 5_pictures.py             # public/botweb/light-*.webp
```

The last light takes about 20 minutes on four cores. For a quick look use a quarter of the samples and 2048 for the sun. Changing the model means running all of it again: the light only fits the shape it was made for. Colors, haze and the time of day are not in the light. They live in `PALETTE` in `components/botweb/town-scene.ts` and can be changed without Blender.

## The first view

The page opens on a picture, not on the live town: `film.py` puts the same model behind still water and renders it with real light. `film.sh` renders everything (about 25 minutes on four cores, after `1_model.py`), and `film_cut.py` grades it and writes `public/botweb/film/` and `lib/film.json`.

Each building that can be put on the map is rendered once more with nothing but its own light. The page adds that picture to the first one, so windows, walls and reflections come on together. The numbers in `film.sh` are the buildings. The camera of the live town (`across` in `town.tsx`) stands where this one stood. Move one and you have to move the other.
