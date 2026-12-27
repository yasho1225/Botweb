The Blender scripts behind the pictures in `public/crossways`. Not used by the website itself.

They need Python 3.13 with `bpy==5.2.6`, `numpy` and `pillow`. From this folder, with an empty `out/` folder:

    python cars.py                      # the vehicles
    python hero.py <0-4> 1.2 22         # the first view, before and during each stage of the bridge
    python scenes.py <name> 1 22        # tile, tilef, verge, verge2, three, end, over, under, up
    python scenes.py three 1 4 mask     # the outline that cars pass beneath
    python pack.py                      # brightens, sizes and writes the WebP files

`pack.py` also expects the two trail camera photographs in `cams/`. They are in the public domain and linked from the pages that show them.
