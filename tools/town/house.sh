# The new house: 18 days of building for the form, four of them again for "What's yours", the table at night for the team, and the billboard.
set -e
P=${PYTHON:-python}; W=${W:-1920}; SPP=${SPP:-32}; mkdir -p work
for t in 0 .25 .5 .75 1 1.25 1.5 1.75 2 2.25 2.5 2.75 3 3.25 3.5 3.75 4 5; do c=; case $t in 0|5) ;; *) c="--crop 0,.64,0,1";; esac; $P house.py --t $t --w $W --spp $SPP $c --out work/form-$t.exr; done
for t in 0 1 3 5; do $P house.py --view get --t $t --w $((W*25/12)) --crop .3,.8,0,.7111 --spp $SPP --out work/get-$t.exr; done
$P desk.py --view wide --w $W --spp $((SPP*9/4)) --out work/desk-wide.exr
$P desk.py --view tall --w $((W*9/16)) --spp $((SPP*9/4)) --out work/desk-tall.exr
$P house.py --t 5 --view board --w $W --spp $SPP --out work/board-wide.exr
$P house.py --t 5 --view boardtall --w $((W*11/20)) --spp $SPP --out work/board-tall.exr
$P house_cut.py
