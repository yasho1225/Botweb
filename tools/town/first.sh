# Every picture of the first view: the town, the light of each building on its own, and two more moments of the water.
set -e
P=${PYTHON:-python}
$P film.py --spp 60 --w 2560 --h 1440 --cam wide --out work/wide.exr && echo wide $(date +%T)
$P film.py --spp 60 --w 1320 --h 2000 --cam tall --out work/tall.exr && echo tall $(date +%T)
for k in 2 3 49 23 77 112 27; do $P film.py --only --lit $k --spp 32 --w 2560 --h 1440 --cam wide --out work/wide-$k.exr && echo w$k $(date +%T); done
for k in 3 49 30 27 63; do $P film.py --only --lit $k --spp 32 --w 1320 --h 2000 --cam tall --out work/tall-$k.exr && echo t$k $(date +%T); done
for j in 1 2; do $P film.py --spp 40 --wave $((j*3)) --w 2560 --h 1440 --cam wide --out work/wide-water-$j.exr && echo ww$j $(date +%T); $P film.py --spp 40 --wave $((j*3)) --w 1320 --h 2000 --cam tall --out work/tall-water-$j.exr && echo tw$j $(date +%T); done
$P first_cut.py
(cd ../.. && $P tools/town/evening.py) # adds them up for the page: public/botweb/film/ and lib/town.json
