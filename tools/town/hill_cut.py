"""Grades the renders of the first screens and cuts them for the page: town, clouds, stars, and what each building's light adds."""
import sys, json, math, subprocess
from PIL import ImageDraw
from film_grade import *
import color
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
        if k=='night':   # moonlight: silver along the crests, and the body of the cloud goes back into the night
            from scipy.ndimage import gaussian_filter
            L=c.mean(-1); L=gaussian_filter(L,.8); L=np.clip(L/np.percentile(L[a[...,3]>.9],96),0,1.15); H_,W_=L.shape; top=np.where((a[...,3]>.5).any(0),(a[...,3]>.5).argmax(0),H_).astype('f4'); top=gaussian_filter(top,W_*.008); d=np.clip((np.arange(H_)[:,None]-top)/H_,0,1)
            m=np.clip(L**1.7*(.24+.76*np.exp(-d/.13)),0,1); c=np.stack([np.interp(m,[0,.12,.34,.7,1],q) for q in np.array([[11,17,44],[25,34,74],[54,68,122],[124,140,190],[196,206,232]]).T/255.],-1)
        save(c,a[...,3],f'{n}-{k}',w,80)
grade=lambda a,exp=1.:color.film(a,EXP*exp,h=H)
EXP=float(os.environ.get('EXP','1.15'))
where=json.loads(subprocess.run([sys.executable,'hilltown.py','--where'],capture_output=True,text=True).stdout.strip().split('\n')[-1])
day,night=rgba('work/town-day.exr'),rgba('work/town-night.exr'); al=day[...,3]; H,W=al.shape
x,y,w,h=json.load(open('work/light-hall.json')); hall=np.zeros((H,W,3),'f4'); hall[y:y+h,x:x+w]=(lambda l:bare(l)*l[...,3:])(rgba('work/light-hall.exr'))   # the hall is always lit
for k,a in(('day',day),('night',night)): save(grade(bare(a)+(hall*.6 if k=='day' else 0),1. if k=='day' else 1.4),al,'town-'+k)
lit=grade(bare(day)+hall*.6); L=[]
for i in range(7):
    x,y,w,h=json.load(open(f'work/light-{i}.json')); l=rgba(f'work/light-{i}.exr'); d,box=added(bare(night),bare(l)*l[...,3:],(x,y,w,h),1.4,40,grade); x0,y0=round(box[0]*W),round(box[1]*H); hh,ww=d.shape[:2]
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
