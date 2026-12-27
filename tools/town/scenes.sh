# Every picture of the town after the first view. About three minutes each on four cores. DRAFT=1 makes quick small ones to try the page with.
set -e
P=${PYTHON:-python}; S=work/s; Q=28; D=1; if [ -n "$DRAFT" ]; then S=work/draft; Q=10; D=3; fi; H=string,walls,lid,fit; mkdir -p $S
shot(){ n=$1; shift; set -- "$@" --w $((${Z% *}/D)) --h $((${Z#* }/D)); [ -s $S/$n.exr ] || $P film.py --spp $Q --out $S/$n.exr "$@" | tail -1; }
for c in wide tall; do
  [ $c = wide ] && Z="1920 1080" || Z="1056 1600"
  shot open-$c-dusk --scene open --cam $c --parts $H
  shot open-$c-night --scene open --cam $c --night 1 --parts $H
  shot board-$c --scene board --cam $c --night 1 --parts $H
  shot who-$c --scene who --cam $c --night 1 --parts $H
  for k in 2 3 4 5; do shot who-$c-$k --scene who --cam $c --night 1 --only --lit $k --parts $H; done
  [ $c = tall ] && Z="1080 1080"
  shot get-$c-0 --scene get --cam $c --night .55 --parts stake
  shot get-$c-1 --scene get --cam $c --night .55 --parts stake,string,frame
  shot get-$c-2 --scene get --cam $c --night .55 --parts $H
  shot get-$c-3 --scene get --cam $c --night .55 --parts $H --lit 1,12
  shot yours-$c --scene yours --cam $c --night .55 --parts $H --lit 1,12
  [ $c = tall ] && Z="1080 1188"
  shot team-$c --scene team --cam $c --night 1 --parts $H
done
