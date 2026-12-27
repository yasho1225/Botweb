"""Grades the pictures from scenes.sh, cuts them for the page, and writes down where things are in them (lib/scenes.json)."""
import sys, os, json; sys.path.insert(0,os.getcwd())
from film_grade import *
OUT='../../public/botweb/town/'; os.makedirs(OUT,exist_ok=True); SRC='work/draft/' if os.environ.get('DRAFT') else 'work/s/'
im=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'))
EXP={'who':1.9,'get':1.35}; NAME={2:'school',3:'foodbank',4:'shelter',5:'garden'}
places=json.load(open('../../lib/scenes.json')) if os.path.exists('../../lib/scenes.json') else {}
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.exr') or (sys.argv[1:] and not f.startswith(tuple(sys.argv[1:]))): continue
    n=f[:-4]; scene,cam=n.split('-')[:2]; part=n.split('-')[2:]; exp=EXP.get(scene,1.2); a=load(SRC+f); here=places.setdefault(scene,{}).setdefault(cam,{})
    if scene=='who' and part:
        base=load(SRC+f'who-{cam}.exr'); d,box=added(base,a,json.load(open(SRC+n+'.json')),exp); im(d).save(OUT+f'who-{cam}-{NAME[int(part[0])]}.webp',quality=80,method=6); here.setdefault('lights',{})[NAME[int(part[0])]]=box; continue
    h,w=a.shape[:2]; b=im(film(a,exp)+np.random.default_rng(3).normal(0,.006,(h,w,1)).astype('f4')); b.save(OUT+n+'.webp',quality=84,method=6)
    k=1280/1920 if w>h else 720/w; b.resize((round(w*k),round(h*k)),Image.LANCZOS).save(OUT+n+'-s.webp',quality=82,method=6)
    s=json.load(open(SRC+n+'.spots.json'))
    if s: here.setdefault('spots',{}).update({k:([round(q,4) for q in v] if isinstance(v[0],float) else [[round(q,4) for q in c] for c in v]) for k,v in s.items()})
json.dump(places,open('../../lib/scenes.json','w'),indent=1); print(sorted(os.listdir(OUT)))
