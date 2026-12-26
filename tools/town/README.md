# The town behind BotWeb

Run these in this folder with Blender's Python module (`pip install bpy==5.2.6 numpy pillow`, Python 3.13). Put `TiltWarp.ttf` from Google Fonts in `work/` as `tilt.ttf` first.

```bash
mkdir -p work
python 1_model.py               # builds the town
python 2_unwrap.py              # gives every wall its place in the light pictures
python 3_light.py day 4096 88   # about 7 minutes each on four cores
python 3_light.py night 2048 80
python 3_light.py spill 2048 160
python 4_export.py              # public/botweb/town.bin and lib/town.json
python 5_pictures.py            # public/botweb/light-*.webp
```

Changing the model means running all of it again: the light only fits the shape it was made for.
