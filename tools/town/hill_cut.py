"""Grades the renders of the first screens and cuts them for the page: town, clouds, stars, and what each building's light adds."""
import sys, json, math, subprocess
from PIL import ImageDraw
from film_grade import *
OUT=os.environ.get('OUT','../../public/botweb/hill/'); os.makedirs(OUT,exist_ok=True); FIN=os.environ.get('SIZE')
def rgba(p):
    i=bpy.data.images.load(os.path.abspath(p)); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,'f4'); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1].copy()
bare=lambda a:a[...,:3]/np.maximum(a[...,3:],.02)
def save(c,al,name,w=None,q=84):
    im=Image.fromarray(np.dstack([np.clip(c,0,1)*255+.5,np.clip(al,0,1)*255+.5]).clip(0,255).astype('u1'),'RGBA')
    if w: im=im.resize((w,round(w*im.height/im.width)),Image.LANCZOS)
    im.save(OUT+name+'.webp',quality=q,alpha_quality=88,method=6); return im
rng=np.random.default_rng(3)
for n,w in(('front',2200),('back',1800)):
    for k in('day','night'):
        a=np.load(f'work/{n}-{k}.npy')
        if n=='back':   # the farthest clouds lie behind these, paler
            f=np.load(f'work/far-{k}.npy'); H,W=a.shape[:2]; f=np.asarray(np.dstack([np.asarray(Image.fromarray(f[...,c]).resize((W,round(W*f.shape[0]/f.shape[1])),Image.LANCZOS)) for c in range(4)])); y=int(H*.50); f=f[:H-y]; z=np.zeros_like(a); z[y:y+f.shape[0]]=f; haze=np.array([.62,.36,.40] if k=='day' else [.045,.065,.19],'f4'); z[...,:3]=z[...,:3]*.55+haze*.45*z[...,3:]; a=a+z*(1-a[...,3:])
        else:   # nothing shines through the foot of the bank, so copies of it can stand on each other
            H=a.shape[0]; t=np.clip((np.arange(H)/H-.6)/.16,0,1); t=(t*t*(3-2*t))[:,None]; foot=bare(a)[a[...,3]>.9].mean(0); g_=t*(1-a[...,3]); a[...,:3]+=foot*g_[...,None]*.8; a[...,3]+=g_
        c=film(bare(a),1.)
        if k=='night': L=c.mean(-1,keepdims=True); c=c*(.42+.66*np.clip(L/np.percentile(L[a[...,3]>.9],92),0,1.25))   # the moon leaves deep shade
        save(c,a[...,3],f'{n}-{k}',w,80)
def sign(a,x=0,y=0):   # the school's sign comes out on the roof. It hangs between the windows instead.
    g=W/2200; q=lambda v,o:round(v*g)-o; t=q(680,y),q(696,y); b=a[t[0]:t[1],q(474,x):q(589,x)].copy(); a[q(679,y):q(696,y),q(473,x):q(608,x)]=a[q(679,y):q(696,y),q(338,x):q(473,x)]; d=q(750,y); a[d:d+b.shape[0],q(474,x):q(474,x)+b.shape[1]]=b
where=json.loads(subprocess.run([sys.executable,'summit.py','--where'],capture_output=True,text=True).stdout.strip().split('\n')[-1])
day,night=rgba('work/town-day.exr'),rgba('work/town-night.exr'); al=day[...,3]; H,W=al.shape; sign(day); sign(night)
for k,a in(('day',day),('night',night)): save(film(bare(a),1.),al,'town-'+k)
lit=film(bare(day),1.); L=[]
for i in range(7):
    x,y,w,h=json.load(open(f'work/light-{i}.json')); l=rgba(f'work/light-{i}.exr'); i==1 and sign(l,x,y); d,box=added(bare(night),bare(l)*l[...,3:],(x,y,w,h),1.,40); x0,y0=round(box[0]*W),round(box[1]*H); hh,ww=d.shape[:2]
    d=d*np.clip(al[y0:y0+hh,x0:x0+ww],0,1)[...,None]; lit[y0:y0+hh,x0:x0+ww]+=d*.5; m=d.max(-1); save(d/np.maximum(m,1e-3)[...,None],m,f'light-{i}',None,80); L.append(box)
m=Image.new('L',(W*2,H*2)); pen=ImageDraw.Draw(m); cx,cy,r=where['clock'][0]*W*2,where['clock'][1]*H*2,where['clock'][2]*W*2
for turn,long,thick in((5/12,.5,.13),(0,.8,.09)):   # the picture people see first is five o'clock. After that the page draws the hands itself.
    t=turn*2*math.pi; pen.line([cx,cy,cx+math.sin(t)*long*r,cy-math.cos(t)*long*r],fill=255,width=max(2,round(thick*r)))
m=(np.asarray(m.resize((W,H),Image.LANCZOS))/255.)[...,None]; lit=lit*(1-m)+np.array([58,43,18])/255*m
save(lit,al,'town-lit'); save(lit,al,'town-lit-s',1200)
s=np.zeros((700,1600),'f4')
for _ in range(420):
    x,y=rng.integers(2,1598),int(rng.random()**1.25*690)+2; b=rng.random()**2.2*(1-y/760); s[y,x]+=b
    if b>.45: s[y-1:y+2,x]+=b*.35; s[y,x-1:x+2]+=b*.35
save(np.ones((700,1600,3))*[.93,.95,1.],s,'stars')
json.dump(dict(ratio=where['ratio'],lights=L,clock=where['clock'],spire=where['spire'],tops=where['tops']),open(os.environ.get('JSON','../../lib/hill.json'),'w'),indent=1)
