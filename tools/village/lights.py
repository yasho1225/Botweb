import numpy as np, cv2, json
a=np.load('work/a.npy').astype(np.float32)/65535
H,W=a.shape[:2]
# leftovers: hotel lettering, a speck in the sky
def wash(q,k=31):
    x0,x1,y0,y1=int(q[0]*W),int(q[1]*W),int(q[2]*H),int(q[3]*H);r=a[y0:y1,x0:x1]
    o=cv2.GaussianBlur(cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((k,k))),(0,0),7);m=np.zeros(r.shape[:2],np.float32);m[8:-8,8:-8]=1;m=cv2.GaussianBlur(m,(0,0),4)[...,None]
    a[y0:y1,x0:x1]=r*(1-m)+o*m
wash((.038,.054,.196,.222),61)
wash((.460,.518,.7035,.7135),27)
a=a[int(.03*H):int(.95*H)];a=cv2.resize(a,(3840,int(round(3840*a.shape[0]/W))),interpolation=cv2.INTER_AREA);H,W=a.shape[:2];print(W,H)
np.save('work/s.npy',a)
lin=a**2.2;B,G,R=lin[...,0],lin[...,1],lin[...,2]
# every pixel is moonlight (blue) plus lamplight (warm). Solve for the lamplight, then take it away.
moon=np.array([1,.47,.26],np.float32);lamp=np.array([.10,.42,1],np.float32) # BGR
det=moon[0]*lamp[2]-moon[2]*lamp[0]
l=np.clip((moon[0]*R-moon[2]*B)/det,0,None);m=np.clip((lamp[2]*B-lamp[0]*R)/det,0,None)
yy=np.arange(H)[:,None]/H
keep=np.clip((yy-.56)/.06,0,1)          # only in the town, not in the sky or on the mountain
snow=np.zeros((H,W),np.float32);cv2.fillPoly(snow,[np.array([[int(x*W),int(y*H)] for x,y in [(0,.80),(.15,.80),(.19,.90),(.23,.93),(.36,.945),(.5,.958),(.62,.966),(.708,.966),(.725,.94),(.80,.937),(.83,.937),(1,.91),(1,1),(0,1)]],np.int32)],1.0)
hot=np.clip((G-.40)/.14,0,1)*(1-snow)*np.clip((yy-.60)/.02,0,1);hot=cv2.dilate(hot.astype(np.float32),np.ones((7,7)))            # windows and lamps themselves
base=m[...,None]*moon
alb=np.minimum(l,.16)*(1-.75*hot)       # the wall is still there when its lamp is off
hot=cv2.GaussianBlur(hot.astype(np.float32),(0,0),1.2)
glow=np.array([1,.58,.33],np.float32)
U=(m/(1+1.2*m)*(1-hot))[...,None]*moon+((l/(1+3.2*l)*(1-hot)*.26)+hot*.006)[...,None]*glow
# where a window or a lamp was, the tone of what is around it, a little darker
Z=(m/(1+1.2*m))[...,None]*moon+(l/(1+3.2*l)*.26)[...,None]*glow;w=(1-np.clip(hot*1.6,0,1))[...,None]
near=cv2.GaussianBlur(Z*w,(0,0),16)/(cv2.GaussianBlur(w[...,0],(0,0),16)[...,None]+1e-3)
U=Z*w+near*(1-w)*.55
U=lin*(1-keep[...,None])+U*keep[...,None]
U=np.clip(np.minimum(U,np.maximum(lin,lin.max(2,keepdims=True)*glow*.5)),0,1)
u=U**(1/2.2)
# the street lamp blinds the camera and leaves a star; behind it goes the hedge from beside it, and a small unlit lamp
cx,cy,r=1111,1996,118;ty,tx=np.mgrid[-r:r,-r:r].astype(np.float32);q=np.hypot(tx,ty)
al=np.clip((r-6-q)/46,0,1)[...,None]*np.clip((52-ty)/30,0,1)[...,None];src=u[cy-r+66:cy+r+66,cx-r-128:cx+r-128].copy()
patch=u[cy-r:cy+r,cx-r:cx+r]*(1-al)+src*.7*al
g=np.clip(15-np.hypot(tx,ty+2),0,1)[...,None];pole=(np.clip(3.2-np.abs(tx+4),0,1)*(ty>10)*np.clip((70-ty)/20,0,1))[...,None]
patch=patch*(1-g)+np.array([.30,.24,.21],np.float32)*g;patch=patch*(1-pole)+np.array([.27,.22,.19],np.float32)*pole
u[cy-r:cy+r,cx-r:cx+r]=patch
D=np.clip(a-u,0,1)


yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/W;Y=yy/H
def soft(pts,f):
    m=np.zeros((H,W),np.float32);cv2.fillPoly(m,[np.array([[int(x*W),int(y*H)] for x,y in pts],np.int32)],1.0);return cv2.GaussianBlur(m,(0,0),f)
parts={ # who each light belongs to; edges follow the houses
 'left':([(.165,.66),(.375,.66),(.375,.82),(.345,.885),(.355,.97),(.10,.97),(.17,.90)],14),
 'mid':([(.345,.88),(.375,.82),(.42,.785),(.53,.80),(.536,.99),(.345,.99)],7),
 'back':([(.368,.66),(.54,.66),(.535,.795),(.42,.78),(.375,.80)],7),
 'yours':([(.60,.80),(.66,.79),(.74,.79),(.795,.80),(.83,.88),(.80,.95),(.735,.99),(.565,.99),(.585,.90)],9),
}
wide=cv2.GaussianBlur(snow,(0,0),10)
ws={k:soft(*v)*(1-wide)+soft(v[0],95)*wide for k,v in parts.items()}
# the hard edges between neighbours: the front house covers the one behind it
tot=sum(ws.values());rest=np.clip(1-tot,0,1);tot=np.maximum(tot,1)
info={}
crop=lambda k:np.clip(a-u*(.72 if k=='yours' else .85),0,1)*(ws[k]/tot)[...,None]*keep[...,None]
def save(name,im,q=84):
    cv2.imwrite(f'work/{name}.png',(np.clip(im,0,1)*255+.5).astype(np.uint8))
save('dark',u)
for k in list(ws)+['rest']:
    im=D*rest[...,None] if k=='rest' else crop(k)
    on=im.max(2)>.02;ys=np.where(on.sum(1)>4)[0];xs=np.where(on.sum(0)>4)[0]
    x0,x1,y0,y1=xs[0]//8*8,min(W,xs[-1]//8*8+8),ys[0]//8*8,min(H,ys[-1]+8)
    info[k]=[round(float(v),5) for v in (x0/W,y0/H,(x1-x0)/W,(y1-y0)/H)];save(k,im[y0:y1,x0:x1]);print(k,info[k])
json.dump(info,open('work/info.json','w'))

from PIL import Image
OUT='../../public/botweb/village/';import os,shutil;shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
def webp(im,name,w,q):
    b=(np.clip(im,0,1)[...,::-1]*255+.5).astype(np.uint8);p=Image.fromarray(b);p=p.resize((w,round(p.height*w/p.width)),Image.LANCZOS) if w!=p.width else p;p.save(OUT+name+'.webp',quality=q,method=6)
for w,sfx in ((3200,''),(1920,'-s')):
    webp(a,'lit'+sfx,w,80);webp(u,'dark'+sfx,w,76)
for k,(x,y,ww,hh) in info.items():
    im=(D*rest[...,None] if k=='rest' else crop(k))[round(y*H):round((y+hh)*H),round(x*W):round((x+ww)*W)]
    webp(im,k,round(ww*(3840 if k=='yours' else 2560)),80)
one=np.clip(u*.72+crop('yours'),0,1);off=u*.72
def cut(im,x0,x1,y0,y1): return im[round(y0*H):round(y1*H),round(x0*W):round(x1*W)]
for n,b in (('house',(.565,1,.6185,1)),('house-tall',(.575,.84,.66,1))):
    r=cut(one,*b);print(n,r.shape,[ (v-b[0])/(b[1]-b[0]) for v in (.70,)]);webp(r,n,r.shape[1],82);webp(cut(off,*b),n+'-off',r.shape[1],80)
json.dump({'ratio':W/H,'lights':info},open('../../lib/village.json','w'))
