# The town behind BotWeb

Run these in this folder with Blender's Python module (`pip install bpy==5.2.6 numpy pillow`, Python 3.13). The lettering needs one static cut of Commissioner from Google Fonts in `work/` as `sign.ttf` (`fonttools varLib.instancer Commissioner.ttf wght=600 FLAR=60 VOLM=60 slnt=0`).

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
