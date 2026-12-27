import numpy as np, cv2
a=cv2.imread('work/photo.jpg').astype(np.float32)/255
H,W=a.shape[:2]
P=lambda pts:np.array([[int(x*W),int(y*H)] for x,y in pts],np.int32)
def mask(pts,f=0):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[P(pts)],255);return m
def smooth_fill(img,m,s=16):
    small=cv2.resize(img,(W//s,H//s),interpolation=cv2.INTER_AREA);ms=cv2.dilate(cv2.resize(m,(W//s,H//s),interpolation=cv2.INTER_AREA),np.ones((3,3)))>0
    # membrane: diffuse surroundings inwards
    x=small.copy();x[ms]=small[~ms].mean(0)
    ys,xs=np.where(ms);
    y0,y1,x0,x1=max(ys.min()-3,0),min(ys.max()+4,x.shape[0]),max(xs.min()-3,0),min(xs.max()+4,x.shape[1])
    sub=x[y0:y1,x0:x1];mm=ms[y0:y1,x0:x1]
    for _ in range(3000):
        b=cv2.blur(sub,(3,3),borderType=cv2.BORDER_REPLICATE);sub[mm]=b[mm]
    x[y0:y1,x0:x1]=sub
    return cv2.resize(x,(W,H),interpolation=cv2.INTER_CUBIC)
def fill(img,m,dx,dy=0,flip=None,feather=9,gain=1,lr=None):
    (l0,l1,r0,r1,top,bot)=lr
    L=img[:,int(l0*W):int(l1*W)].mean(1);R=img[:,int(r0*W):int(r1*W)].mean(1)
    L,R=[cv2.GaussianBlur(np.stack([q[min(max(y,int(top*H)),int(bot*H))] for y in range(H)])[:,None],(1,0),0,sigmaY=40)[:,0] for q in (L,R)]
    t=np.clip((np.arange(W)/W-l1)/(r0-l1),0,1)[None,:,None].astype(np.float32);t=t*t*(3-2*t)
    low=(L[:,None]*(1-t)+R[:,None]*t).astype(np.float32)
    if flip is not None: # mirror around column flip
        xs=np.clip(2*int(flip*W)-np.arange(W),0,W-1);src=img[:,xs]
    else: src=np.roll(img,(int(dy*H),int(dx*W)),(0,1))
    bl=cv2.resize(cv2.GaussianBlur(cv2.resize(src,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),7),(W,H))
    det=np.clip((src+.01)/(bl+.01),0.2,3)**gain
    new=np.clip(low*det,0,1)
    al=cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),feather).astype(np.float32)[...,None]/255
    return img*(1-al)+new*al
line=[(.80,.8995),(.83,.8995),(.86,.8985),(.9,.8975),(.945,.8955)]
m=mask([(.832,.80),(.935,.80),(.952,.84),(.955,.899),(.832,.905)])
a=fill(a,m,0,dy=.115,gain=.8,lr=(.812,.829,.965,.99,.80,.885))
m2=mask([(.711,.9175),(.717,.9035),(.7265,.8955),(.742,.8965),(.77,.8965)]+line+[(.952,.93),(.965,1),(.70,1),(.711,.93)])
a=fill(a,m2,.27,dy=-.035,feather=4,lr=(.64,.70,.966,.985,.925,.943))
# 3. the old shop lettering
for q in ([(.7445,.8885),(.7985,.8842),(.7985,.8975),(.7445,.8995)],[(.665,.8825),(.6785,.8825),(.6785,.8905),(.665,.8905)]):
    m=mask(q);x0,x1=int(.65*W),int(.81*W);y0,y1=int(.85*H),int(.91*H)
    r=a[y0:y1,x0:x1];o=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((31,31)));o=cv2.GaussianBlur(o,(0,0),9)+np.random.default_rng(1).normal(0,.012,r.shape[:2])[...,None].astype(np.float32)
    al=cv2.GaussianBlur(m[y0:y1,x0:x1],(0,0),4).astype(np.float32)[...,None]/255
    a[y0:y1,x0:x1]=np.clip(r*(1-al)+o*al,0,1)
np.save('work/a.npy',(a*65535).astype(np.uint16))

