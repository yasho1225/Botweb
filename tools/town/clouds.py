"""Clouds, grown from a few large heaps in a box and lit by the same low sun as the town. Each bank is one picture by day and one by night.
clouds.py NAME WIDTH HEIGHT DEPTH: writes work/NAME-day.npy and work/NAME-night.npy (RGBA, light, premultiplied)."""
import numpy as np, sys, math, time
from numba import njit, prange
@njit(parallel=True,fastmath=True)
def body(shape,P,step,k):
    # how deep a point lies in the heaps, all heaps melted into one (in voxels, below 0 is outside)
    nx,ny,nz=shape; out=np.empty((nx,ny,nz),np.float32)
    for i in prange(nx):
        for j in range(ny):
            for q in range(nz):
                s=0.
                for p in range(P.shape[0]):
                    x,y,z,r=P[p]; e=(r-math.sqrt((i*step-x)**2+(j*step-y)**2+(q*step-z)**2))/k
                    if e>-9: s+=math.exp(min(e,60.))
                out[i,j,q]=k*math.log(s) if s>0 else -9*k
    return out
@njit(fastmath=True)
def noise(x,y,z,G):
    a=int(math.floor(x)); b=int(math.floor(y)); c=int(math.floor(z)); x-=a; y-=b; z-=c
    u=x*x*x*(x*(x*6-15)+10); v=y*y*y*(y*(y*6-15)+10); w=z*z*z*(z*(z*6-15)+10); s=0.
    for i in range(2):
        for j in range(2):
            for k in range(2):
                g=G[(a+i)&63,(b+j)&63,(c+k)&63]
                s+=(u if i else 1-u)*(v if j else 1-v)*(w if k else 1-w)*(g[0]*(x-i)+g[1]*(y-j)+g[2]*(z-k))
    return s
@njit(parallel=True,fastmath=True)
def carve(low,step,shape,u,G,soft):
    # every heap swells into smaller ones, and those into smaller ones again: folded noise, five sizes
    nx,ny,nz=shape; den=np.zeros((nx,ny,nz),np.float32)
    for i in prange(nx):
        for j in range(ny):
            for q in range(nz):
                a=i/step; b=j/step; c=q/step; a0=int(a); b0=int(b); c0=int(c); a-=a0; b-=b0; c-=c0; d=0.
                for l in range(8):
                    m,n,o=l&1,l>>1&1,l>>2; d+=(a if m else 1-a)*(b if n else 1-b)*(c if o else 1-c)*low[a0+m,b0+n,c0+o]
                if d<-u*.2 : continue
                if d>u*.9: den[i,j,q]=1; continue
                X=i/u; Y=j/u; Z=q/u; w=.22*noise(X*1.1+9,Y*1.1,Z*1.1,G); X+=w; Y+=w*.6; Z-=w
                f=1.35; am=.46; s=0.
                for o in range(5):
                    s+=am*(abs(noise(X*f,Y*f,Z*f+o*7.3,G))*2.1-.40); f*=2.1; am*=.47
                e=d+u*s; t=noise(X*2.6+31,Y*2.6,Z*2.6,G)
                den[i,j,q]=min(1.,max(0.,e/(soft*(1.+3.*max(0.,t+.15)))))
    return den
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
    """floor: how full the bottom is (0 to 1 of the height). peaks: list of (x, height, spread) for the tall heaps, in shares of the width and height. size: heap radius in shares of the height."""
    t=time.time(); g=np.random.default_rng(seed); big=[]
    n=int(nx/(size*nz)*4.5)
    for i in range(n): r=size*nz*g.uniform(.6,1.3); q=g.random(); big.append((g.uniform(-r,nx+r),r*1.75+q*(ny-r*3.2),floor*nz*(-.2+.85*q+g.uniform(-.14,.14))-.35*r,r))
    for x,h,s in peaks:
        for i in range(int(26*s/size*.16)+6):
            a=g.normal(0,.5); k=i/(int(26*s/size*.16)+5); r=size*nz*g.uniform(.75,1.35)*(1.3-.5*k); big.append((x*nx+a*s*nx*(1.9-1.5*k),ny*.6+g.normal(0,.08)*ny,(floor*.5+(h-floor*.5)*k)*nz-r*.8,r))
    u=size*nz; step=4; P=np.array(big,'f4'); low=body((nx//step+2,ny//step+2,nz//step+2),P,float(step),u*.10)
    G=g.normal(size=(64,64,64,3)).astype('f4'); G/=np.linalg.norm(G,axis=3,keepdims=True)
    den=carve(low,float(step),(nx,ny,nz),u,G,u*.075); print(name,len(P),'heaps',round(time.time()-t,1),flush=True)
    ks=7.5/u; T=np.zeros_like(den); sweep(den,T,.42/.86,-.42/.86,ks)
    Am=np.exp(-np.cumsum(den[:,:,::-1],axis=2)[:,:,::-1]*ks*.5).astype('f4'); print('lit',round(time.time()-t,1),flush=True)
    for k,(sun,sky,low) in look.items(): np.save(f'work/{name}-{k}.npy',march(den,T,Am,22./u,np.array(sun,'f4'),np.array(sky,'f4'),np.array(low,'f4'),0.))
    print(name,'done',round(time.time()-t,1),flush=True)
LOOK=dict(day=((.92,.52,.34),(.27,.25,.52),(.20,.13,.30)),night=((.075,.11,.30),(.018,.028,.10),(.010,.014,.05)))
if __name__=='__main__':
    k=float(sys.argv[2]) if len(sys.argv)>2 else 1; S=lambda *a:[int(v*k) for v in a]
    if sys.argv[1]=='front': x,z,y=S(1500,560,340); bank('front',x,z,y,5,.54,[(.03,.84,.08),(.17,.74,.09),(.31,.58,.06),(.7,.6,.06),(.82,.74,.09),(.97,.86,.08)],.17,LOOK)
    if sys.argv[1]=='back': x,z,y=S(1500,420,280); bank('back',x,z,y,12,.4,[(.05,.6,.06),(.17,.84,.07),(.31,.6,.06),(.72,.7,.06),(.86,.84,.08),(.98,.6,.05)],.17,LOOK)
    if sys.argv[1]=='far': x,z,y=S(1500,200,150); bank('far',x,z,y,31,.42,[(.1,.8,.05),(.3,.6,.05),(.5,.75,.06),(.63,.6,.05),(.92,.85,.05)],.17,LOOK)
