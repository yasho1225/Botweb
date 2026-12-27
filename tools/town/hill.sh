# Every picture of the first screens. `W=900 SPP=20 K=.6 bash hill.sh` makes rough ones in three minutes.
set -e
P=${PYTHON:-python}; W=${W:-2200}; SPP=${SPP:-80}
for n in front back far; do $P clouds.py $n ${K:-1}; done
for m in day night; do $P summit.py --mode $m --w $W --spp $SPP --out work/town-$m.exr; done
i=0; for l in 3 2 4 5 16,29,20,18 32,33,34,30 62,92,66,74,109,112,46; do $P summit.py --mode light --lit $l --w $W --spp $((SPP/2)) --out work/light-$i.exr; i=$((i+1)); done
$P hill_cut.py
