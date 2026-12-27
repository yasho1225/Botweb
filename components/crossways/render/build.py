import sys; sys.path.insert(0,'.'); from lib import *
from PIL import Image
def vn(shape,cells,seed=0,oct=3):
    out=np.zeros(shape); rs=np.random.RandomState(seed)
    for o in range(oct):
        c=(max(2,int(cells*2**o*shape[0]/shape[1])),int(cells*2**o)); im=Image.fromarray(rs.randn(*c).astype('f'))
        out+=np.array(im.resize((shape[1],shape[0]),Image.BICUBIC))*.5**o
    return out
ss=lambda a:np.clip(a,0,1)**2*(3-2*np.clip(a,0,1))
def arch(x,hw=9.6,h=6.2): return h*np.clip(1-(np.abs(x)/hw)**2.6,0,1)**(1/2.6)
def W(x): return 12+(np.maximum(0,np.abs(x)-12)/24)**1.6*9
def mound(x,y,H=7.6):
    ax=np.abs(x); r=1-ss((ax-13)/29); side=1-ss((np.abs(y)-W(x))/10)
    return H*r*side
def ann(objs,tag):
    for o in objs: o['part']=tag
def newobjs(fn):
    a=set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in a]
def headwall(k,y,sgn):
    xs=np.linspace(-12.4,12.4,63); V=[];F=[]
    for x in xs:
        b=float(arch(x)) if abs(x)<9.6 else -.3
        V+=[(x,y-.45,b),(x,y-.45,8.1),(x,y+.45,8.1),(x,y+.45,b)]
    for i in range(len(xs)-1):
        a=4*i;b=a+4
        F+=[(a,b,b+1,a+1),(a+1,b+1,b+2,a+2),(a+2,b+2,b+3,a+3),(a+3,b+3,b,a)]
    F+=[(0,1,2,3),(a+4,a+7,a+6,a+5)]
    put(mesh('hw',V,F,k.conc))
    for s in(-1,1): # wing walls, falling away from the arch
        n=14;V=[];F=[]
        for i in range(n+1):
            yy=y+sgn*i*10/n; t=max(.25,float(mound(12.2,yy))+.5)
            V+=[(s*11.8,yy,-.3),(s*11.8,yy,t),(s*12.5,yy,t),(s*12.5,yy,-.3)]
        for i in range(n):
            a=4*i;b=a+4; F+=[(a,b,b+1,a+1),(a+1,b+1,b+2,a+2),(a+2,b+2,b+3,a+3)]
        F.append((4*n,4*n+1,4*n+2,4*n+3)); put(mesh('ww',V,F,k.conc))
def vault(k):
    xs=np.linspace(-10.4,10.4,49); ys=np.arange(-11.8,11.81,2.36); X,Y=np.meshgrid(xs,ys)
    Zo=7.0*np.clip(1-(np.abs(X)/10.4)**2.6,0,1)**(1/2.6)
    grid('vault',X,Y,Zo,k.conc)
    for y in ys[1:-1]: # ribs between precast segments
        V=[];F=[]
        for i,x in enumerate(xs):
            z=7.0*max(0,1-(abs(x)/10.4)**2.6)**(1/2.6); V+=[(x,y-.09,z+.02),(x,y-.09,z+.16),(x,y+.09,z+.16),(x,y+.09,z+.02)]
        for i in range(len(xs)-1):
            a=4*i;b=a+4; F+=[(a,b,b+1,a+1),(a+1,b+1,b+2,a+2),(a+2,b+2,b+3,a+3)]
        put(mesh('rib',V,F,k.dark))
def footings(k):
    for s in(-1,1):
        box(k.conc,s*10.6-.9,s*10.6+.9,-13,13,-.3,1.3)
        for y in np.arange(-12,12.1,2): box(k.steel,s*10.6-.08,s*10.6+.08,y-.08,y+.08,1.3,3.1)
        X,Y=np.meshgrid(np.arange(11.4,32,.4)*s,np.arange(-24,24.1,.4))
        r=((np.abs(X)-19)/7)**2+(Y/14)**2; r=r+.16*vn(X.shape,5,7); Z=np.where(r<1.1,(1.05-r)*2.4+.22*vn(X.shape,12,3),-.4)
        grid('dirt',X,Y,Z,k.earth,Z>-.3)
def soil(k,m,lift=0):
    xs=np.arange(-44,44.1,.5); ys=np.arange(-34,34.1,.5); X,Y=np.meshgrid(xs,ys); Z=mound(X,Y)
    rough=m is k.earth; Z=Z+vn(X.shape,40 if rough else 9,2)*(.13 if rough else .10)*np.clip(Z/2,0,1)+(.12*vn(X.shape,14,6)*np.exp(-Z*2) if rough else 0)
    keep=(Z>(.22 if rough else .02))&~((np.abs(X)<11.9)&(np.abs(Y)>12)); keep2=keep&np.roll(keep,-1,0)&np.roll(keep,-1,1)&np.roll(np.roll(keep,-1,0),-1,1)
    if not rough: Z=Z+.03-.35*np.exp(-Z*9)
    grid('mound',X,Y,Z,m,keep2)
def fence(k,line,step=1.6,h=1.9,rails=3):
    """line: list of (x,y,z)"""
    for i,(x,y,z) in enumerate(line):
        box(k.wood,x-.11,x+.11,y-.11,y+.11,z-.4,z+h)
        if i+1<len(line):
            a=Vector((x,y,z));b=Vector(line[i+1])
            for r in range(rails):
                zz=.35+(h-.5)*r/(rails-1); p,q=a+Vector((0,0,zz)),b+Vector((0,0,zz)); t=Vector((0,0,.11)); n=(q-p).cross(Vector((0,0,1))).normalized()*.05
                V=[p-t-n,p+t-n,q+t-n,q-t-n,p-t+n,p+t+n,q+t+n,q-t+n]
                put(mesh('rail',V,[(0,1,2,3),(7,6,5,4),(1,5,6,2),(0,3,7,4)],k.wood))
def deckfence(k):
    for s in(-1,1): fence(k,[(float(x),float(s*(W(x)-.5)),float(mound(x,s*(W(x)-.5)))) for x in np.arange(-34,34.1,2)])
def roadfence(k,ranges,off=12.2):
    for s in(-1,1):
        for a,b in ranges: fence(k,[(s*off,float(y),k.h(s*off,y)) for y in np.arange(a,b+.1,3)],h=2.3,rails=4)
def saplings(k,seed=3,n=15,xr=33):
    r=random.Random(seed); P=[]
    while len(P)<n:
        x=r.uniform(-xr,xr); y=r.uniform(-1,1)*(W(x)-2.2)
        if abs(y)<3.6 or any((x-a)**2+(y-b)**2<9 for a,b in P): continue
        P.append((x,y)); put(r.choice(k.con),(x,y,float(mound(x,y))-.2),r.uniform(0,6),r.uniform(.2,.42))
def overpass(k,stage):
    if stage==1: footings(k)
    if stage==2: footings(k); vault(k)
    if stage>=3:
        vault(k); headwall(k,-12,-1); headwall(k,12,1); soil(k,k.earth if stage==3 else k.snow)
    if stage==4: deckfence(k); saplings(k)
def shift(objs,dy):
    for o in objs: o.location.y+=dy
def ropebridge(k,y):
    zz=8.6; xs=np.linspace(-15,15,61)
    for s in(-1,1): 
        for d in(-1,1): box(k.wood,s*15-.22,s*15+.22,y+d*.8-.22,y+d*.8+.22,-.3,10.4)
        box(k.wood,s*15-.15,s*15+.15,y-1.2,y+1.2,zz-.2,zz)
    sag=lambda x:zz-1.1*(1-(x/15)**2)
    def rope(yy,off,r=.075):
        V=[];F=[]
        for i,x in enumerate(xs):
            z=sag(x)+off; V+=[(x,yy-r,z-r),(x,yy-r,z+r),(x,yy+r,z+r),(x,yy+r,z-r)]
            if i: 
                a=4*(i-1);b=4*i; F+=[(a+j,a+(j+1)%4,b+(j+1)%4,b+j) for j in range(4)]
        put(mesh('rope',V,F,k.rope))
    for yy in(-.75,-.25,.25,.75): rope(y+yy,0)
    for yy in(-.85,.85): rope(y+yy,.95)
    for x in np.arange(-14.6,14.7,.55): ann([box(k.rope,x-.07,x+.07,y-.8,y+.8,sag(x)-.07,sag(x)+.09)],1)
def trench(x,y,yc,d=4.6,w=4.6):
    ax=np.abs(x); run=1-ss((ax-15)/24); wall=1-ss((np.abs(y-yc)-w)/ (1.2+3.5*ss((ax-11)/20)))
    return d*run*wall*(ax>9.4)
def culvert(k,yc,w=4.6):
    for s in(-1,1):
        X,Y=np.meshgrid(np.arange(9.1,31,.3)*s,np.arange(yc-w+.2,yc+w-.1,.3)); wid=np.clip((31-np.abs(X))/12,0,1)**.6*(w-.3); Z=-trench(X,Y,yc)+.45+.05*vn(X.shape,14,5); Z=np.where(np.abs(Y-yc+.8*vn(X.shape,5,8)*(np.abs(X)-10)/20)<wid,Z,Z-1.2)
        grid('path',X,Y,Z,k.earth)
    for s in(-1,1):
        x0,x1=sorted((s*9.0,s*10.0)); box(k.dark,min(s*8.9,s*9.3),max(s*8.9,s*9.3),yc-w,yc+w,-5,-.6)
        box(k.conc,x0,x1,yc-w-1.6,yc+w+1.6,-.7,.75)  # lintel over the opening
        for q in(-1,1):
            n=10;V=[];F=[]
            for i in range(n+1):
                xx=s*(9.4+i*1.3); yy=yc+q*(w+.25+i*.12); t=.9-2.2*(i/n)**1.5
                V+=[(xx,yy-.3,-5.5),(xx,yy-.3,t),(xx,yy+.3,t),(xx,yy+.3,-5.5)]
            for i in range(n):
                a=4*i;b=a+4; F+=[(a,b,b+1,a+1),(a+1,b+1,b+2,a+2),(a+2,b+2,b+3,a+3)]
            F.append((4*n,4*n+1,4*n+2,4*n+3)); put(mesh('cw',V,F,k.conc))
