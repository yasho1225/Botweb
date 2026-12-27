# Every picture of the first screens. `W=1100 SPP=16 K=.6 bash hill.sh` makes rough ones in a few minutes.
set -e
P=${PYTHON:-python}; W=${W:-2200}; SPP=${SPP:-80}; mkdir -p work
[ -n "$TOWN_ONLY" ] || for n in front back far; do $P clouds.py $n ${K:-1}; done
i=0; for l in 3 2 4 5 16,29,20,18 32,33,34,30 62,92,66,74,109,112,46; do $P hilltown.py --mode light --lit $l --w $W --spp $((SPP/2)) --out work/light-$i.exr; i=$((i+1)); done
$P hilltown.py --mode light --lit 1 --w $W --spp $((SPP/2)) --out work/light-hall.exr
for m in day night; do $P hilltown.py --mode $m --w $W --spp $SPP --out work/town-$m.exr; done
$P hill_cut.py
