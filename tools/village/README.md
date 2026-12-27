# The village on the home page

One photograph: https://unsplash.com/photos/0gCf-D3JULA by Mark (@mprage), Unsplash License. It is credited on /credits.

1. Save the photo, 6000 pixels wide, as `work/photo.jpg` (the folder is not in git).
2. `python3 retouch.py` paints out the notice board in the foreground and the lettering on the bakery.
3. `python3 lights.py` splits every pixel into moonlight and lamplight, makes the dark village, and writes one picture of
   light per house. The page adds those back on top (`plus-lighter`), so a house can go dark and be lit again. It writes
   `public/botweb/village/*` and `lib/village.json`.

Needs numpy, opencv-python-headless and Pillow. The areas each light belongs to are the `parts` in `lights.py`.
