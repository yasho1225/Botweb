"""Grades the renders and cuts them for the page. Every light is the difference it makes to the finished picture, so adding it back is exact."""
import sys, os, json; sys.path.insert(0,os.getcwd())
import math
from film_grade import *

def place(at,yaw,fov,sy,asp,p):
    dx,dy,dz=p[0]-at[0],p[1]-at[1],p[2]-at[2]; f=(math.sin(yaw),math.cos(yaw)); r=(f[1],-f[0]); d=dx*f[0]+dy*f[1]; x=dx*r[0]+dy*r[1]; k=1/(2*math.tan(math.radians(fov/2))); return round(.5+x/d*k/asp,4),round(.5+sy-dz/d*k,4)

OUT='../../public/botweb/film/'; os.makedirs(OUT,exist_ok=True); EXP=1.15
info=json.load(open('work/info.json')); film_={}
SH={'wide':dict(at=(-9,-52,2.6),to=(-4.8,0,6.0),fov=25.5,asp=16/9),'tall':dict(at=(-6,-58,2.6),to=(1.1,0,7.35),fov=30,asp=.66)}
im=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'))
for n,c in SH.items():
    if not os.path.exists(f'work/{n}.exr'): continue
    base=load(f'work/{n}.exr'); H,W=base.shape[:2]; done=film(base,EXP); g=np.random.default_rng(3).normal(0,.006,done.shape[:2])[...,None].astype('f4'); b=im(done+g)
    b.save(OUT+n+'.webp',quality=86,method=6); b.resize((1600,900) if n=='wide' else (860,1303),Image.LANCZOS).save(OUT+n+'-s.webp',quality=84,method=6)
    dx,dy=c['to'][0]-c['at'][0],c['to'][1]-c['at'][1]; sy=math.atan2(c['to'][2]-c['at'][2],math.hypot(dx,dy))/math.radians(c['fov']); yaw=math.atan2(dx,dy); P=lambda p:place(c['at'],yaw,c['fov'],sy,c['asp'],p)
    L=[]
    for k in {'wide':[3,2,49,23,77,112,27],'tall':[3,49,30,27,63]}[n]:
        f=f'work/{n}-{k}.exr'
        if not os.path.exists(f): continue
        x,y,w,h=json.load(open(f.replace('.exr','.json'))); l=load(f); full=np.zeros_like(base); full[y:y+h,x:x+w]=l[:h,:w]
        p=80; x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(W,x+w+p),min(H,y+h+p); q0,r0=max(0,y0-160),max(0,x0-160); reg=(slice(q0,min(H,y1+160)),slice(r0,min(W,x1+160)))
        d=np.clip(film(base[reg]+full[reg],EXP)-film(base[reg],EXP),0,1)[y0-q0:y1-q0,x0-r0:x1-r0]; hh,ww=d.shape[:2]
        e=np.minimum.outer(np.minimum(np.arange(hh)+ (999 if y0==0 else 0),np.arange(hh)[::-1]+(999 if y1==H else 0)),np.full(ww,9999)); e=np.minimum(e,np.minimum(np.arange(ww)+(999 if x0==0 else 0),np.arange(ww)[::-1]+(999 if x1==W else 0))[None]); d=np.clip(d-.004,0,1)*np.clip(e/60,0,1)[...,None]
        im(d).save(OUT+f'{n}-{k}.webp',quality=80,method=6)
        i=info[str(k)]; X,Y,Z=i['c']; w_,d_,h_=i['size']; a=math.radians(i['r']); hw=(abs(w_*math.cos(a))+abs(d_*math.sin(a)))/2; hd=(abs(d_*math.cos(a))+abs(w_*math.sin(a)))/2
        l_,t_=P((X-hw,Y-hd,Z+h_)); r_,_=P((X+hw,Y-hd,Z)); bt=P((X,Y-hd,Z))[1]
        L.append(dict(id=k,box=[round(v,4) for v in(x0/W,y0/H,ww/W,hh/H)],spot=[round(v,4) for v in(l_,t_,r_-l_,bt-t_)]))
    hx,hb=P((.6,-.25,0)); ht=P((.6,-.25,9.7))[1]
    top=1
    for j in(1,2):
        f=f'work/{n}-water-{j}.exr'
        if os.path.exists(f): a=load(f); wy=H-a.shape[0]; im(film(np.concatenate([base[:wy],a]),EXP)[wy:]+g[wy:]).save(OUT+f'{n}-water-{j}.webp',quality=80,method=6); top=round(wy/H,4)
    film_[n]=dict(aspect=round(W/H,4),horizon=round(.5+sy,4),hall=[hb,ht,hx],water=top,lights=L)
json.dump(film_,open('../../lib/film.json','w'),indent=1)
