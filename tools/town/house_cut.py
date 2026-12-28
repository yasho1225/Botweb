"""Grades the pictures from house.sh and cuts them for the page: public/botweb/house for the form, public/botweb/town/get-* for "What's yours". Writes down where the two boards hang."""
import os, sys, json, subprocess
from color import *
ROOT=os.environ.get('ROOT','../../'); H_=ROOT+'public/botweb/house/'; T_=ROOT+'public/botweb/town/'; os.makedirs(H_,exist_ok=True); CUT=.64
rng=np.random.default_rng(3)
def grade(p,k=1.12):
    a=load(p)[...,:3]; h,w=a.shape[:2]; return np.clip(film(a,k,h=h)+rng.normal(0,.0045,(h,w,1)),0,1)   # a little grain, as a camera has
def save(a,p,s,q=82): i=Image.fromarray((a*255+.5).astype('u1')); i.save(p+'.webp',quality=q,method=6); i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS).save(p+'-s.webp',quality=q-2,method=6)
def where(v): return json.loads(subprocess.run([sys.executable,'house.py','--view',v,'--where'],capture_output=True,text=True).stdout.strip().split('\n')[-1])
if 'form' in sys.argv[1:] or not sys.argv[1:]:
    base=grade('work/form-0.exr'); save(base,H_+'0',2/3)
    for n in range(1,18):
        t='5' if n==17 else ('%g'%(n/4)).replace('0.','.') if n<4 else '%g'%(n/4); a=grade(f'work/form-{t}.exr'); strip=f'work/strip-{t}.exr'
        if os.path.exists(strip) and a.shape[1]<base.shape[1]*.6:   # the timber beside the house was rendered later than the rest
            g=grade(strip); H,W=base.shape[:2]; w=round(CUT*W); x0=w-g.shape[1]; y0=H-g.shape[0]; f=base[:,:w].copy(); k=a.shape[1]; e=np.clip((k-1-np.arange(k))/25,0,1)[None,:,None]; f[:,:k]=a*e+f[:,:k]*(1-e); m=np.clip((np.arange(g.shape[1])-2)/22,0,1)[None,:,None]*np.clip(np.arange(g.shape[0])/60,0,1)[:,None,None]; f[y0:,x0:]=g*m+f[y0:,x0:]*(1-m); a=f
        if n<17: w=a.shape[1]; e=np.clip((w-1-np.arange(w))/70,0,1)[None,:,None]; e=e*e*(3-2*e); a=a*e+base[:,:w]*(1-e)   # the edge is the empty plot again, so the cut cannot be seen
        save(a,H_+str(n),2/3)
    json.dump(dict(cut=CUT,**where('form')),open(ROOT+'lib/house.json','w'),indent=1)
if 'get' in sys.argv[1:] or not sys.argv[1:]:
    # What house.sh rendered of the whole view (0..1, from the top left): 5:4 for wide windows. Tall ones get a square of it.
    P=json.load(open(ROOT+'lib/scenes.json')); w_=where('get'); X0,Y0,WW,HH=.3,.2889,.5,.7111; A0,S=.1,.8
    for i,t in enumerate((0,1,3,5)):
        im=Image.fromarray((grade(f'work/get-{t}.exr')*255+.5).astype('u1')); W,H=im.size
        for n,w in(('',1920),('-s',1280)): im.resize((w,round(w*.8)),Image.LANCZOS).save(T_+f'get-wide-{i}{n}.webp',quality=82,method=6)
        c=im.crop((round(A0*W),0,round((A0+S)*W),H))
        for n,w in(('',1080),('-s',720)): c.resize((w,w),Image.LANCZOS).save(T_+f'get-tall-{i}{n}.webp',quality=82,method=6)
    q=lambda f:{k:[[round(z,4) for z in f((x-X0)/WW,(y-Y0)/HH)] for x,y in v] for k,v in w_.items()}
    P['get']=dict(wide=dict(spots=q(lambda x,y:(x,y))),tall=dict(spots=q(lambda x,y:((x-A0)/S,y)))); json.dump(P,open(ROOT+'lib/scenes.json','w'),indent=1)
def night(h,w,hor,seed=5):   # the same night as over the hill, with its stars
    y=np.clip(np.arange(h)/h/hor,0,1); C=np.array([[11,18,54],[26,39,102],[51,66,140]])/255.; g=np.stack([np.interp(y,[0,.55,1],C[:,c]) for c in range(3)],-1)[:,None].repeat(w,1); r=np.random.default_rng(seed)
    for _ in range(int(h*w/6500)):
        x,v=r.integers(1,w-1),int(r.random()**1.2*hor*h*.92)+1; b=r.random()**2.4*(1-v/h/hor*.8); g[v,x]+=b*.8; b>.4 and (g.__setitem__((slice(v-1,v+2),x),g[v-1:v+2,x]+b*.22),g.__setitem__((v,slice(x-1,x+2)),g[v,x-1:x+2]+b*.22))
    return g
if 'team' in sys.argv[1:] or not sys.argv[1:]:   # the desk, from desk.py: daylight, so a softer curve, a little falloff to the corners and the grain of a small camera
    for s,r in(('wide',1/1.1),('tall',1.1)):
        a=load(f'work/desk-{s}.exr')[...,:3]; h,w=a.shape[:2]; y,x=np.mgrid[-1:1:h*1j,-1:1:w*1j].astype('f4'); a=film(a*(1-.13*(x*x+y*y))[...,None],1.7,glow=.4,h=h); g=blur(rng.normal(0,1,(h,w,1)).astype('f4'),1)*.6+rng.normal(0,.5,(h,w,3)); a=np.clip(a+g*.011,0,1)
        im=Image.fromarray((a*255+.5).astype('u1'))
        for n,w in(('',im.width),('-s',1280 if s=='wide' else 720)): im.resize((w,round(w*r)),Image.LANCZOS).save(T_+f'team-{s}{n}.webp',quality=84,method=6)
if 'board' in sys.argv[1:] or not sys.argv[1:]:   # the hill we came down from stands behind the trees, with its lights on
    P=json.load(open(ROOT+'lib/scenes.json')); town=Image.open(ROOT+'public/botweb/hill/town-night.webp').convert('RGBA'); lights=json.load(open(ROOT+'lib/hill.json'))['lights']; t=np.asarray(town).astype('f4')/255
    for i,(x,y,w,h) in enumerate(lights): l=Image.open(ROOT+f'public/botweb/hill/light-{i}.webp').convert('RGBA'); l=np.asarray(l).astype('f4')/255; q,p=round(y*town.height),round(x*town.width); hh,ww=min(l.shape[0],town.height-q),min(l.shape[1],town.width-p); t[q:q+hh,p:p+ww,:3]+=(l[...,:3]*l[...,3:])[:hh,:ww]
    town=Image.fromarray((t.clip(0,1)*255).astype('u1'),'RGBA')
    for s,(cx,wide,base) in dict(wide=(.31,.34,.745),tall=(.5,.86,.70)).items():
        b=load(f'work/board-{s}.exr'); h,w=b.shape[:2]; al=b[...,3:]; g=night(h,w,.82 if s=='wide' else .73); W=round(wide*w); T=np.asarray(town.resize((W,round(W/1.6)),Image.LANCZOS)).astype('f4')/255; Hh=T.shape[0]; fade=np.clip((.60-np.arange(Hh)/Hh)/.16,0,1)[:,None,None]; x=round(cx*w-W/2); y=round(base*h-Hh*.62); m=T[...,3:]*fade; hz=np.array([51,66,140])/255.; x0,x1=max(0,x),min(w,x+W); m=m[:,x0-x:x1-x]; C=(T[...,:3]*.86+hz*.14)[:,x0-x:x1-x]; g[y:y+Hh,x0:x1]=g[y:y+Hh,x0:x1]*(1-m)+C*m
        c=film(b[...,:3]/np.maximum(al,.02),1.1,h=h); a=np.clip(c*al+g*(1-al)+rng.normal(0,.0045,(h,w,1)),0,1); im=Image.fromarray((a*255+.5).astype('u1')); im.save(T_+f'board-{s}.webp',quality=84,method=6); k=1280 if s=='wide' else 720; im.resize((k,round(k*h/w)),Image.LANCZOS).save(T_+f'board-{s}-s.webp',quality=82,method=6)
    P['board']=dict(wide=dict(spots=dict(screen=[[.4643,.2732],[.9535,.2732],[.9535,.8167],[.4643,.8167]])),tall=dict(spots=dict(screen=[[.042,.3549],[.958,.3549],[.958,.7327],[.042,.7327]]))); json.dump(P,open(ROOT+'lib/scenes.json','w'),indent=1)
