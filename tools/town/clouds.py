"""Clouds, made from round puffs in a box and lit by the same low sun as the town. Each bank is one picture by day and one by night.
clouds.py NAME WIDTH HEIGHT DEPTH: writes work/NAME-day.npy and work/NAME-night.npy (RGBA, light, premultiplied)."""
import numpy as np, sys, math, time
from numba import njit, prange
from scipy.ndimage import zoom, gaussian_filter
def lattice(shape,cell,rng):
    n=[max(2,int(math.ceil(s/cell))+3) for s in shape]; a=rng.random(n).astype('f4'); z=zoom(a,[s/(k-3) for s,k in zip(shape,n)],order=1)  # soft enough, puffs carry the shape
    return z[:shape[0],:shape[1],:shape[2]]
@njit(parallel=True,fastmath=True)
def stamp(den,P):
    nx,ny,nz=den.shape
    for i in prange(nx):
        for p in range(P.shape[0]):
            x,y,z,r=P[p]; dx=i-x
            if dx*dx>=r*r: continue
            for j in range(max(0,int(y-r)),min(ny,int(y+r)+1)):
                a=dx*dx+(j-y)**2
                if a>=r*r: continue
                q=math.sqrt(r*r-a)
                for k in range(max(0,int(z-q)),min(nz,int(z+q)+1)):
                    d=1-math.sqrt(a+(k-z)**2)/r
                    if d>den[i,j,k]: den[i,j,k]=d
@njit(parallel=True,fastmath=True)
def sweep(den,T,sy,sz,k):
    # sunlight travelling in +x, stepping sy in y and sz in z for each voxel
    nx,ny,nz=den.shape
    T[0]=1
    for i in range(1,nx):
        for j in prange(ny):
            for q in range(nz):
                b=j-sy; c=q-sz; j0=int(math.floor(b)); q0=int(math.floor(c)); fj=b-j0; fq=c-q0; s=0.
                for u in range(2):
                    for v in range(2):
                        a=j0+u; e=q0+v; w=(fj if u else 1-fj)*(fq if v else 1-fq)
                        s+=w*(1. if a<0 or e>=nz or a>=ny else T[i-1,a,max(0,e)])
                T[i,j,q]=s*math.exp(-k*den[i-1,j,q])
@njit(parallel=True,fastmath=True)
def march(den,T,Am,sig,sun,sky,low,fade):
    nx,ny,nz=den.shape; out=np.zeros((nz,nx,4),np.float32)
    for q in prange(nz):
        h=q/nz
        for i in range(nx):
            tr=1.; r=g=b=0.
            for j in range(ny):
                d=den[i,j,q]
                if d<=0: continue
                a=1-math.exp(-sig*d); t=T[i,j,q]; L=.66*t+.24*t**.4+.05*t**.12; A=Am[i,j,q]; w=tr*a
                for c in range(3):
                    v=sun[c]*L+sky[c]*(.12+.88*A)+low[c]*(1-A)
                    if c==0: r+=w*v
                    elif c==1: g+=w*v
                    else: b+=w*v
                tr*=1-a
                if tr<.004: break
            y=nz-1-q; out[y,i,0]=r; out[y,i,1]=g; out[y,i,2]=b; out[y,i,3]=1-tr
    return out
def bank(name,nx,nz,ny,seed,floor,peaks,size,look):
    """floor: how full the bottom is (0 to 1 of the height). peaks: list of (x, height, spread) for the tall heaps, in shares of the width and height. size: puff radius in shares of the height."""
    t=time.time(); g=np.random.default_rng(seed); P=[]; big=[]
    n=int(nx/(size*nz)*9)
    for i in range(n): r=size*nz*g.uniform(.6,1.3); q=g.random(); big.append((g.uniform(-r,nx+r),r*1.5+q*(ny-r*2.6),floor*nz*(-.12+.8*q+g.uniform(-.12,.2)),r))
    for x,h,s in peaks:
        for i in range(int(26*s/size*.12)+7):
            a=g.normal(0,.5); k=i/(int(26*s/size*.12)+6); r=size*nz*g.uniform(.75,1.35)*(1.15-.45*k); big.append((x*nx+a*s*nx*(1.2-.8*k),ny*.55+g.normal(0,.12)*ny,(floor*.5+(h-floor*.5)*k)*nz-r*.8,r))
    for x,y,z,r in big:
        P.append((x,y,z,r))
        for i in range(26):
            v=g.normal(size=3); v/=np.linalg.norm(v); v[2]=abs(v[2])*.9+.05*v[2]; q=r*g.uniform(.26,.5); c=np.array((x,y,z))+v*r*g.uniform(.72,.95); P.append((*c,q))
            for j in range(4):
                u=g.normal(size=3); u/=np.linalg.norm(u); u[2]=abs(u[2]); P.append((*(c+u*q*g.uniform(.6,.85)),q*g.uniform(.35,.6)))
    P=np.array(P,'f4'); den=np.zeros((nx,ny,nz),'f4'); stamp(den,P); print(name,len(P),'puffs',round(time.time()-t,1),flush=True)
    u=size*nz; no=.55*lattice(den.shape,u*.30,g)+.30*lattice(den.shape,u*.13,g)+.15*lattice(den.shape,max(2.2,u*.06),g)
    den=np.clip((den*1.5-np.clip(no-.2,0,1)*.95)*(den>0)*4.5,0,1).astype('f4')
    ks=7.5/u; T=np.zeros_like(den); sweep(den,T,.42/.86,-.42/.86,ks)
    Am=np.exp(-np.cumsum(den[:,:,::-1],axis=2)[:,:,::-1]*ks*.5).astype('f4'); print('lit',round(time.time()-t,1),flush=True)
    for k,(sun,sky,low) in look.items(): np.save(f'work/{name}-{k}.npy',march(den,T,Am,22./u,np.array(sun,'f4'),np.array(sky,'f4'),np.array(low,'f4'),0.))
    print(name,'done',round(time.time()-t,1),flush=True)
LOOK=dict(day=((.92,.52,.34),(.27,.25,.52),(.20,.13,.30)),night=((.075,.11,.30),(.018,.028,.10),(.010,.014,.05)))
if __name__=='__main__':
    k=float(sys.argv[2]) if len(sys.argv)>2 else 1; S=lambda *a:[int(v*k) for v in a]
    if sys.argv[1]=='front': x,z,y=S(1500,560,240); bank('front',x,z,y,5,.54,[(.05,.86,.07),(.19,.76,.07),(.3,.62,.05),(.7,.62,.05),(.82,.78,.07),(.95,.85,.08)],.12,LOOK)
    if sys.argv[1]=='back': x,z,y=S(1500,420,200); bank('back',x,z,y,12,.4,[(.05,.6,.06),(.17,.84,.07),(.31,.6,.06),(.72,.7,.06),(.86,.84,.08),(.98,.6,.05)],.12,LOOK)
    if sys.argv[1]=='far': x,z,y=S(1500,200,120); bank('far',x,z,y,31,.42,[(.1,.8,.05),(.3,.6,.05),(.5,.75,.06),(.63,.6,.05),(.92,.85,.05)],.13,LOOK)
