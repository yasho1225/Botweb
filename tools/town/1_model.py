from lib import *
import json, numpy as np
from mathutils import Matrix
random.seed(11); R=random.uniform
s=reset(960,600,24,False)
parts=[]          # (object, id, stage) : stage 'a' = always there, 'b' = the plot's house, 't' = tile
info={}; nid=[0]
MATS={k:bpy.data.materials.new(k) for k in ['wall','glass','roof','trim','road','water','leaf','screen','land','letter']}  # index = m
KEYS=list(MATS)
BULK={}
def new(name): nid[0]+=1; info[nid[0]]={'name':name}; return nid[0]
def mesh(v,f,m,id=0,M=Matrix(),bev=0,smooth=False,stage='a',seg=1,cut=0):
    if cut:   # pieces that pack well in the light map
        k=len(f)//cut
        for i in range(cut):
            idx=sorted({q for g in f[i*k:(i+1)*k] for q in g}); at={q:j for j,q in enumerate(idx)}; mesh([v[q] for q in idx],[tuple(at[q] for q in g) for g in f[i*k:(i+1)*k]],m,id,M)
        return
    if bev<.02:   # no rounding needed, so it can join the big mesh at once
        B=BULK.setdefault((stage,smooth),[[],[],[],[]]); k=len(B[0]); B[0]+=[tuple(M@Vector(p)) for p in v]; B[1]+=[tuple(k+i for i in q) for q in f]; B[2]+=[(id,KEYS.index(m),{'a':0,'b':1,'t':2}[stage])]*len(v); return
    me=bpy.data.meshes.new('m'); me.from_pydata([M@Vector(p) for p in v],[],f); me.update()
    o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o); me.materials.append(MATS[m])
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6
    if smooth: 
        for p in me.polygons: p.use_smooth=True
    parts.append((o,id,stage)); return o
def box(x0,x1,y0,y1,z0,z1,m,id=0,M=Matrix(),bev=.03,stage='a',bottom=False):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3)]
    if bottom: f.append((0,2,6,4))
    return mesh(v,f,m,id,M,bev,stage=stage)
def T(x,y,z=0,r=0): return Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')
def gable(w,d,h,rh,m,id,M,ov=.13,t=.07,stage='a'):
    # ridge runs along x, slopes face front and back
    for sgn in(-1,1):
        y=sgn*(d/2+ov); k=rh/(d/2); e=h-ov*k
        v=[]
        for x in(-w/2-ov,w/2+ov): v+= [(x,0,h+rh),(x,y,e),(x,0,h+rh+t),(x,y,e+t)]
        f=[(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,2,3,1),(4,5,7,6)]
        if sgn<0: f=[tuple(reversed(q)) for q in f]
        mesh(v,f,m,id,M,.008,stage=stage)
def walls(w,d,h,rh,id,M,base=1.6,stage='a'):
    # gable ends face left and right
    v=[(-w/2,-d/2,-base),(w/2,-d/2,-base),(w/2,d/2,-base),(-w/2,d/2,-base),(-w/2,-d/2,h),(w/2,-d/2,h),(w/2,d/2,h),(-w/2,d/2,h),(-w/2,0,h+rh),(w/2,0,h+rh)]
    f=[(0,1,5,4),(2,3,7,6),(1,2,6,9,5),(3,0,4,8,7)]
    mesh(v,f,'wall',id,M,.012,stage=stage)
def window(cx,cz,w,h,id,M,stage='a',mull=True):
    # M puts the wall's outside face on y=0, looking to -y
    mesh([(cx-w/2,-.01,cz-h/2),(cx+w/2,-.01,cz-h/2),(cx+w/2,-.01,cz+h/2),(cx-w/2,-.01,cz+h/2)],[(0,1,2,3)],'glass',id,M,stage=stage)
    t=.032
    P=[(cx-w/2-t,cx+w/2+t,cz+h/2,cz+h/2+t,.045),(cx-w/2-t*2,cx+w/2+t*2,cz-h/2-t*1.4,cz-h/2,.075),(cx-w/2-t,cx-w/2,cz-h/2,cz+h/2,.04),(cx+w/2,cx+w/2+t,cz-h/2,cz+h/2,.04)]
    if mull: P+=[(cx-.009,cx+.009,cz-h/2,cz+h/2,.025),(cx-w/2,cx+w/2,cz-.009+h*.12,cz+.009+h*.12,.025)]
    for a,b,c,d,o in P: slab(a,b,o,c,d,'trim',id,M,stage)
def slab(a,b,o,c,d,m,id,M,stage='a'):
    # a strip standing out from the wall: front, top and sides
    v=[(a,-o,c),(b,-o,c),(b,-o,d),(a,-o,d),(a,0,c),(b,0,c),(b,0,d),(a,0,d)]
    mesh(v,[(0,1,2,3),(3,2,6,7),(4,0,3,7),(1,5,6,2)]+([(4,5,1,0)] if b-a>.1 else []),m,id,M,stage=stage)
def door(cx,w,h,id,M,stage='a'):
    slab(cx-w/2-.06,cx+w/2+.06,.05,0,h+.06,'trim',id,M,stage); slab(cx-w/2,cx+w/2,.065,.02,h,'roof',id,M,stage)
    slab(cx-w/2+.07,cx+w/2-.07,.07,h*.62,h-.08,'glass',id,M,stage)
    box(cx-w/2-.12,cx+w/2+.12,-.3,0,-.2,.06,'trim',id,M,.01,stage)
def faces(w,d,M): return [(w,M@Matrix.Translation((0,-d/2,0))),(w,M@T(0,d/2,0,180)),(d,M@T(-w/2,0,0,-90)),(d,M@T(w/2,0,0,90))]
def hip(w,d,h,rh,id,M,ov=.14):
    a,b=w/2+ov,d/2+ov; k=max(.05,w/2-d/2*.9); v=[(-a,-b,h),(a,-b,h),(a,b,h),(-a,b,h),(-k,0,h+rh),(k,0,h+rh),(-a,-b,h-.07),(a,-b,h-.07),(a,b,h-.07),(-a,b,h-.07)]
    mesh(v,[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(6,7,1,0),(7,8,2,1),(8,9,3,2),(9,6,0,3)],'roof',id,M)
def dormer(x,y0,z0,id,M,k=1,stage='a',glass=None):
    # a small gabled window standing on the front slope
    w,h=.52,.5; D=M@Matrix.Translation((x,y0,z0))@Matrix.Scale(k,4); L=1.1
    mesh([(-w/2,0,-.2),(w/2,0,-.2),(w/2,L,-.2),(-w/2,L,-.2),(-w/2,0,h),(w/2,0,h),(w/2,L,h),(-w/2,L,h),(0,0,h+.26),(0,L,h+.26)],[(0,1,5,8,4),(1,2,6,5),(3,0,4,7)],'wall',id,D,stage=stage)
    for q in(-1,1):
        f=(0,1,2,3) if q<0 else (3,2,1,0); mesh([(q*(w/2+.07),-.07,h-.07),(0,-.07,h+.29),(0,L,h+.29),(q*(w/2+.07),L,h-.07)],[f],'roof',id,D,stage=stage)
        if stage!='a': bar((q*(w/2+.06),-.075,h-.09),(0,-.075,h+.27),.03,'trim',id,D,stage)
    window(0,.2,.28,.42,glass or id,D,stage)
def porch(w,id,M,fh):
    # posts and a thin roof along the front
    box(-w/2,w/2,-.75,0,-.2,.06,'trim',id,M,.01); z=fh*.92
    mesh([(-w/2-.08,-.85,z),(w/2+.08,-.85,z),(w/2+.08,0,z+.24),(-w/2-.08,0,z+.24),(-w/2-.08,-.85,z-.06),(w/2+.08,-.85,z-.06),(w/2+.08,0,z+.1),(-w/2-.08,0,z+.1)],[(0,1,2,3),(4,5,1,0),(5,6,2,1),(7,4,0,3)],'roof',id,M)
    n=max(2,round(w/.9)); 
    for i in range(n+1): x=-w/2+.05+i*(w-.1)/n; box(x-.025,x+.025,-.74,-.69,.06,z-.02,'trim',id,M,0)
def house(x,y,z,r,w,d,floors,name='house',rh=None,side=False,chim=True,hall=False,nodoor=False,fh=1.3,kind='gable',extra=True):
    id=new(name); M=T(x,y,z,r); h=floors*fh+.12; rh=rh or d*(.5 if kind=='gable' else .36); base=2.4 if z else .05
    if kind=='flat':
        rh=.2; box(-w/2,w/2,-d/2,d/2,-base,h,'wall',id,M,.012); 
        box(-w/2-.1,w/2+.1,-d/2-.1,d/2+.02,h-.22,h-.12,'trim',id,M,.01,bottom=True); box(-w/2-.02,w/2+.02,-d/2-.02,-d/2+.1,h-.05,h+.22,'wall',id,M,.01)
        for q in(-1,1): box(q*(w/2-.04)-.06,q*(w/2-.04)+.06,-d/2+.1,d/2,h-.05,h+.16,'wall',id,M,.01)
        mesh([(-w/2+.1,-d/2+.1,h+.02),(w/2-.1,-d/2+.1,h+.02),(w/2-.1,d/2,h+.02),(-w/2+.1,d/2,h+.02)],[(0,1,2,3)],'roof',id,M)
    elif kind=='hip': box(-w/2,w/2,-d/2,d/2,-base,h,'wall',id,M,.012); hip(w,d,h,rh,id,M)
    else: walls(w,d,h,rh,id,M,base); gable(w,d,h,rh,'roof',id,M)
    por=extra and kind!='flat' and floors<3 and random.random()<.34
    for k,(L,F) in enumerate(faces(w,d,M)):
        n=max(1,round(L/.92)); shop=kind=='flat' and k==0
        for fl in range(floors):
            if shop and fl==0:
                door(-w/2+.45,.42,.95,id,F); m=max(1,int((w-1)/1.0)); q=(w-1.0)/m
                for i in range(m): window(-w/2+.9+q*(i+.5),.62,q-.14,.78,id,F,mull=False)
                slab(-w/2+.05,w/2-.05,.1,1.08,1.2,'trim',id,F); continue
            for i in range(n):
                cx=(i-(n-1)/2)*L/n
                if k==0 and fl==0 and not nodoor and i==n//2: door(cx,.4,.92,id,F); continue
                window(cx,fl*fh+.78,.3,.64,id,F)
        if k>1 and kind=='gable' and rh>1.1: window(0,h+rh*.32,.24,.42,id,F)
        if k==0 and por: porch(w*.8,id,F,fh)
    if extra and kind=='gable' and w>2.7 and random.random()<.55:
        for q in((-.24,.24) if w>3.3 else (0,)): dormer(q*w,-d*.36,h+rh*.2,id,M)
    if chim and kind!='flat': 
        cx=random.choice([-1,1])*w*.3; box(cx-.13,cx+.13,.05,.32,h,h+rh+.32,'wall',id,M,.01); box(cx-.16,cx+.16,.02,.35,h+rh+.32,h+rh+.38,'trim',id,M,0,bottom=True)
    info[id].update(c=[x,y,z],size=[w,d,h+rh],r=r); return id,M,h,rh
FONT=bpy.data.fonts.load(os.getcwd()+'/work/sign.ttf')
def text(t,size,M,id,m='trim',depth=.05,stage='a'):
    cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.font=FONT; cu.size=size; cu.extrude=depth; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.resolution_u=3
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); me=o.to_mesh().copy(); bpy.data.objects.remove(o)
    me.transform(M@Matrix.Rotation(math.radians(90),4,'X')); n=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(n); me.materials.clear(); me.materials.append(MATS['letter']); 
    for p in me.polygons: p.material_index=0
    parts.append((n,id,stage))
def sign(t,w,h,cz,M,id,size,stage='a'):
    box(-w/2,w/2,-.16,0,cz-h/2,cz+h/2,'roof',id,M,.03,stage,True); text(t,size,M@Matrix.Translation((0,-.19,cz-.01)),id,'trim',.006,stage)
def crown(M,rx,rz,z,sub,amp,seed,id=0,stage='a'):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for q in bm.verts:
        p=q.co.copy(); k=1+amp*noise.noise(p*1.7+Vector((seed,seed*.3,0)))*1.6+amp*.7*noise.noise(p*4.1+Vector((0,seed,0)))
        low=max(0,-p.z)*.35; q.co=Vector((p.x*rx*k*(1-low*.3),p.y*rx*k*(1-low*.3),z+p.z*rz*k*(1-low)))
    me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(M); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['leaf'])
    for p in me.polygons: p.use_smooth=True
    parts.append((o,id,stage))
def tree(x,y,z,k=1.0,kind=None):
    kind=kind or random.choice(['r','r','r','r','p','c'])
    M=T(x,y,z,R(0,360))@Matrix.Scale(k,4); e=R(0,99); near=-32<x<46 and -14<y<13; hero=math.hypot(x-31,y-13)<11 or math.hypot(x+4.3,y)<2.5
    mesh([(.045*math.cos(a*1.2566),.045*math.sin(a*1.2566),-.5) for a in range(5)]+[(.03*math.cos(a*1.2566),.03*math.sin(a*1.2566),1.0) for a in range(5)],[(a,(a+1)%5,5+(a+1)%5,5+a) for a in range(5)],'wall',0,M)
    if kind=='c':
        n,V,F=11,[],[]; ring=9
        for i in range(ring):
            t=i/(ring-1); rad=(.52*(1-t)**.85+.015)*(1 if i%2 else .74)
            V+=[(rad*(1+R(-.12,.12))*math.cos(a*2*math.pi/n+i),rad*(1+R(-.12,.12))*math.sin(a*2*math.pi/n+i),.35+2.35*t-(.1 if i%2 else 0)) for a in range(n)]
        for i in range(ring-1): F+=[(i*n+a,i*n+(a+1)%n,(i+1)*n+(a+1)%n,(i+1)*n+a) for a in range(n)]
        F.append(tuple(reversed(range(n)))); mesh(V,F,'leaf',0,M,smooth=True)
    elif kind=='p': crown(M,.3,1.25,1.75,2,.34,e)
    else:
        # several small crowns on one trunk, open underneath, the way sponge is glued to wire
        q=random.choice([4,5]) if near else 4; 
        for i in range(q):
            a=i*2.4+e; t=i/(q-1); ro=.36*(1-t)**.7+.03
            crown(M@Matrix.Translation((ro*math.cos(a),ro*math.sin(a),0)),R(.36,.46)*(1.1-.25*t),R(.34,.44),1.05+.8*t+R(-.06,.06),3 if hero else 2 if near and -30<x<24 else 1,.34,e+i*3.1)
# ---------- land: flat town, and a hill behind it in map contours
def blob(cx,cy,rx,ry,seed,n=96,amp=.16):
    pts=[]
    for i in range(n):
        a=2*math.pi*i/n; q=1+amp*noise.noise(Vector((math.cos(a)*1.3+seed,math.sin(a)*1.3,seed*.7)))*1.8
        pts.append((cx+rx*q*math.cos(a),cy+ry*q*math.sin(a)))
    return pts
layers=[]
STEP=.36; N=15
for i in range(N): layers.append(blob(4-.62*i,31.5+.2*i,34-2.12*i,18.2-1.1*i,3.1+i*.06,128))
def inside(p,poly):
    x,y=p; c=False; n=len(poly)
    for i in range(n):
        x1,y1=poly[i]; x2,y2=poly[(i+1)%n]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
    return c
def ground(x,y):
    z=STEP*sum(inside((x,y),l) for l in layers)
    for L,st in swells: z+=st*sum(inside((x,y),l) for l in L)
    return z
for i,l in enumerate(layers):
    n=len(l); v=[(x,y,i*STEP) for x,y in l]+[(x,y,(i+1)*STEP) for x,y in l]
    mesh(v,[(a,(a+1)%n,n+(a+1)%n,n+a) for a in range(n)]+([tuple(range(n,2*n))] if i==N-1 else []),'land',0)
    if i<N-1: q=layers[i+1]; mesh([(x,y,(i+1)*STEP) for x,y in l]+[(x,y,(i+1)*STEP) for x,y in q],[(a,(a+1)%n,n+(a+1)%n,n+a) for a in range(n)],'land',0,cut=8)
GX,GY=46,42
def swell(cx,cy,rx,ry,seed,k,step,id=0,n=90):
    # a low rise, cut in sheets like the hill; sits on top of the flat land
    L=[blob(cx+.4*i,cy+.3*i,rx*(1-i/(k+.6)),ry*(1-i/(k+.6)),seed+i*.05,n,.2) for i in range(k)]
    for i,l in enumerate(L):
        mesh([(x,y,i*step) for x,y in l]+[(x,y,(i+1)*step) for x,y in l],[(a,(a+1)%n,n+(a+1)%n,n+a) for a in range(n)],'land',id)
        if i<k-1: q=L[i+1]; mesh([(x,y,(i+1)*step) for x,y in l]+[(x,y,(i+1)*step) for x,y in q],[(a,(a+1)%n,n+(a+1)%n,n+a) for a in range(n)],'land',id,cut=6)
        else: mesh([(x,y,(i+1)*step) for x,y in l],[tuple(range(n))],'land',id)
    swells.append((L,step))
swells=[]
swell(-15,-25,13,6.5,5.2,4,.13); swell(2,-37,12,4,8.8,3,.13)
for cx,cy,rx,ry,k,st,e in[(-88,92,60,34,8,1.5,1.1),(20,128,95,38,9,2.0,2.7),(112,84,56,36,7,1.5,4.4),(-120,20,40,44,5,1.3,6.1),(128,6,36,40,5,1.3,7.7)]: 
    n=72; V=[]; F=[]; K=14
    for i in range(K+1):
        t=i/K; q=blob(cx,cy,rx*math.cos(t*1.5),ry*math.cos(t*1.5),e,n,.2); V+=[(x,y,k*st*math.sin(t*1.5708)**1.4) for x,y in q]
    for i in range(K): F+=[(i*n+a,i*n+(a+1)%n,(i+1)*n+(a+1)%n,(i+1)*n+a) for a in range(n)]
    F.append(tuple(range(K*n,K*n+n))); mesh(V,F,'land',-1,smooth=True)
PLOT=(36,8.5); PS=8
# ground with a square hole where the plot's own tile goes
def quad(x0,x1,y0,y1,z,m,stage='a',id=0): mesh([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m,id,stage=stage)
px0,px1,py0,py1=PLOT[0]-PS,PLOT[0]+PS,PLOT[1]-PS,PLOT[1]+PS

CX=[-46,-38,-30]+[-24+3*i for i in range(17)]+[px0,px1,46]; CY=[-42,-30,-18,-6]+[6+3*i for i in range(13)]; CY=sorted(set(CY+[py0,py1])); CX=sorted(set(CX))
for i in range(len(CX)-1):
    run=None
    for j in range(len(CY)-1):
        a=(CX[i],CX[i+1],CY[j],CY[j+1]); q=[(x,y) for x in a[:2] for y in a[2:]]
        under=all(inside(p,layers[0]) for p in q) or (a[0]>=px0 and a[1]<=px1 and a[2]>=py0 and a[3]<=py1)
        if under:
            if run is not None: quad(a[0],a[1],run,a[2],0,'land'); run=None
        elif run is None: run=a[2]
    if run is not None: quad(CX[i],CX[i+1],run,CY[-1],0,'land')
quad(px0,px1,py0,py1,0,'land','t')
# far away nothing casts a shadow, so the outer land needs almost no room in the light map
for q in((-240,-GX,-240,240),(GX,240,-240,240),(-GX,GX,-240,-GY),(-GX,GX,GY,240)): quad(*q,0,'land','a',-1)
# ---------- roads and river, drawn as a map draws them
ROADS=[]
def ribbon(pts,w,z,m,h=.05):
    # smooth line through the points
    P=[Vector((*p,0)) for p in pts]; out=[]
    for i in range(len(P)-1):
        p0=P[max(0,i-1)];p1=P[i];p2=P[i+1];p3=P[min(len(P)-1,i+2)]
        for k in range(12):
            t=k/12; out.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    out.append(P[-1]); L=[];Rr=[]
    for i,p in enumerate(out):
        d=(out[min(i+1,len(out)-1)]-out[max(i-1,0)]).normalized(); n=Vector((-d.y,d.x,0)); L.append(p+n*w/2); Rr.append(p-n*w/2)
    n=len(out); v=[(q.x,q.y,z+h) for q in L]+[(q.x,q.y,z+h) for q in Rr]+[(q.x,q.y,-.03) for q in L]+[(q.x,q.y,-.03) for q in Rr]
    f=[]
    for i in range(n-1): f+=[(n+i,n+i+1,i+1,i),(i,i+1,2*n+i+1,2*n+i),(3*n+i,3*n+i+1,n+i+1,n+i)]
    mesh(v,f,m); ROADS.append((out,w/2)); return out
main=ribbon([(-199,-12),(-90,-11),(-40,-8),(-22,-5.5),(-6,-5),(8,-5),(20,-6),(29,-8),(42,-6),(90,-10),(199,-14)],2.3,0,'road')
ribbon([(-8.5,-5),(-8.3,0),(-7.9,4),(-7,10.2)],1.8,.03,'road'); ribbon([(16,-199),(11,-80),(9,-30),(10,-16),(9.5,-5),(10.6,5),(11,9.8)],1.8,.03,'road')
ribbon([(-21.5,8.6),(-14,9.9),(-6,10.3),(4,10),(13,9.7),(20,10.6),(25.5,12)],1.7,.02,'road')
river=ribbon([(-60,199),(-34,70),(-27,30),(-24,16),(-25.5,4),(-24,-8),(-27,-22),(-23,-50),(-30,-199)],4.4,0,'water',.02)
# bridge
BM=T(-24.2,-5.9,0,8); 
for y in(-1.5,1.5): 
    n=14; v=[]; 
    for k in range(n+1):
        a=k/n; x=-3.4+6.8*a; zt=.55+.55*math.sin(a*math.pi); zb=max(0,.62*math.sin(min(1,max(0,(a-.14)/.72))*math.pi)); v+=[(x,y-.13,zb),(x,y+.13,zb),(x,y+.13,zt),(x,y-.13,zt)]
    f=[]
    for k in range(n): 
        b=4*k; f+=[(b+q,b+4+q,b+4+(q+1)%4,b+(q+1)%4) for q in range(4)]
    f+=[(0,1,2,3),(4*n+3,4*n+2,4*n+1,4*n)]; mesh([p for p in v],[tuple(reversed(q)) for q in f],'trim',0,BM)
v=[]; n=14
for k in range(n+1): a=k/n; x=-3.6+7.2*a; z=.06+.5*math.sin(a*math.pi); v+=[(x,-1.4,z),(x,1.4,z)]
mesh(v,[(2*k,2*k+2,2*k+3,2*k+1) for k in range(n)],'road',0,BM)
occ=[]
def free(x,y,r):
    if any((x-a)**2+(y-b)**2<(r+c)**2 for a,b,c in occ): return False
    for pts,hw in ROADS:
        if any((x-p.x)**2+(y-p.y)**2<(r+hw+.12)**2 for p in pts): return False
    return True
# ---------- the hall that gets found
hid,HM,hh,hr=house(0.6,1.2,0,0,6.4,5,1,'hall',rh=2.1,chim=False,nodoor=True,fh=2.1,extra=False); occ.append((.6,1.2,4.6))
# its front gable, bell and double door
FG=HM@Matrix.Translation((0,-2.5,0))
v=[(-1.5,-.9,-.3),(1.5,-.9,-.3),(1.5,.9,-.3),(-1.5,.9,-.3),(-1.5,-.9,2.5),(1.5,-.9,2.5),(1.5,2,2.5),(-1.5,2,2.5),(0,-.9,3.9),(0,2,3.9)]
mesh(v,[(0,1,5,8,4),(1,2,6,5),(3,0,4,7)],'wall',hid,FG,.03)
for sg in(-1,1):
    v=[(0,-1.1,3.9),(sg*1.72,-1.1,2.3),(0,-1.1,4.05),(sg*1.72,-1.1,2.45),(0,2.2,3.9),(sg*1.72,2.2,2.3),(0,2.2,4.05),(sg*1.72,2.2,2.45)]
    f=[(2,3,7,6),(0,2,3,1)[::-1],(1,3,7,5)[::-1],(0,1,5,4)]
    if sg<0: f=[tuple(reversed(q)) for q in f]
    mesh(v,f,'roof',hid,FG,.02)
FF=FG@Matrix.Translation((0,-.9,0))
box(-.72,.72,-.08,0,0,1.55,'trim',hid,FF,0); 
for q in(-.33,.33): box(q-.29,q+.29,-.12,0,0,1.45,'roof',hid,FF,.01); window(q,1.02,.3,.5,hid,FF@Matrix.Translation((0,-.12,0)),mull=False)
box(-1.2,1.2,-.6,0,-.3,.1,'trim',hid,FF,.02); box(-1.5,1.5,-.95,0,-.3,.03,'trim',hid,FF,.02)
sign('HALL',1.1,.36,2.05,FF,hid,.27)
bx=HM@Matrix.Translation((0,0,hh+hr)); box(-.55,.55,-.55,.55,-.8,.5,'wall',hid,bx,.03); box(-.65,.65,-.65,.65,1.25,1.4,'trim',hid,bx,.02,bottom=True)
for a in(-.45,.45):
    for b in(-.45,.45): box(a-.07,a+.07,b-.07,b+.07,.5,1.25,'trim',hid,bx,0)
mesh([(-.72,-.72,1.4),(.72,-.72,1.4),(.72,.72,1.4),(-.72,.72,1.4),(0,0,2.5)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'roof',hid,bx,.02)
bm=bmesh.new(); bmesh.ops.create_cone(bm,segments=16,radius1=.3,radius2=.13,depth=.45,cap_ends=True); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(bx@Matrix.Translation((0,0,.92))); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['trim']); parts.append((o,hid,'a'))
box(-3.2,4.4,-4.4,-2.2,0,.09,'road'); 
# ---------- the four it could be
def named(t,name,x,y,r,w,d,fl,**k):
    z=ground(x,y); id,M,h,rh=house(x,y,z,r,w,d,fl,name,**k); occ.append((x,y,max(w,d)*.62)); return id,M,h,rh
id,M,h,rh=named('','school',-15,3.2,0,9.2,3.6,2,extra=False); F=M@Matrix.Translation((0,-1.8,0)); sign('SCHOOL',2.3,.46,2.78,F,id,.34)
b=M@Matrix.Translation((0,0,h+rh)); box(-.5,.5,-.5,.5,-.7,.9,'wall',id,b,.03); mesh([(-.68,-.68,.9),(.68,-.68,.9),(.68,.68,.9),(-.68,.68,.9),(0,0,2)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'roof',id,b,.02)
id,M,h,rh=named('','foodbank',6.5,1.7,0,3.5,4.2,1,fh=1.7,chim=False,extra=False); F=M@Matrix.Translation((0,-2.1,0)); sign('FOOD BANK',2.5,.46,1.62,F,id,.33); 
id2,M,h,rh=named('','shelter',19.5,-9.8,180,4.6,3.6,2,kind='hip',extra=False); F=M@Matrix.Translation((0,-1.8,0)); sign('SHELTER',2.0,.42,1.4,F,id2,.3)
# garden: a greenhouse and beds
gid=new('garden'); GM=T(17.5,1.6); w,d,h,rh=3.6,5.2,1.3,1.1; info[gid].update(c=[17.5,1.6,0],size=[8,6,2.6],r=0); occ.append((18.2,1.6,4.6))
QM=GM@Matrix.Rotation(math.radians(90),4,'Z')
v=[(-d/2,-w/2,.35),(d/2,-w/2,.35),(d/2,w/2,.35),(-d/2,w/2,.35),(-d/2,-w/2,h),(d/2,-w/2,h),(d/2,w/2,h),(-d/2,w/2,h),(-d/2,0,h+rh),(d/2,0,h+rh)]
mesh(v,[(0,1,5,4),(2,3,7,6),(1,2,6,9,5),(3,0,4,8,7),(4,5,9,8),(6,7,8,9)],'glass',gid,QM)
box(-d/2-.05,d/2+.05,-w/2-.05,w/2+.05,0,.35,'wall',gid,QM,.02)
def bar(a,b,t,m,id,M,stage='a'):
    a=Vector(a);b=Vector(b);dv=b-a; q=dv.to_track_quat('Z','Y').to_matrix().to_4x4(); box(-t,t,-t,t,0,dv.length,m,id,M@Matrix.Translation(a)@q,0,stage,True)
for i in range(6):
    x=-d/2+i*d/5
    for sg in(-1,1): bar((x,sg*w/2,.3),(x,sg*w/2,h),.045,'trim',gid,QM); bar((x,sg*w/2,h),(x,0,h+rh),.045,'trim',gid,QM)
for y,z in((-w/2,h),(w/2,h),(0,h+rh)): bar((-d/2,y,z),(d/2,y,z),.055,'trim',gid,QM)
sign('GARDEN',1.7,.4,1.05,GM@Matrix.Translation((0,-2.62,.35)),gid,.29)
for i in range(3):
    for j in range(2):
        x0=20.2+j*1.9; y0=-1+i*1.7; box(x0,x0+1.5,y0,y0+1.2,0,.28,'roof',gid,bev=.03)
        for k in range(8):
            bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=R(.13,.2)); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(Matrix.Translation((x0+.2+(k%4)*.36,y0+.32+(k//4)*.55,.36))); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['leaf']); parts.append((o,0,'a'))
# ---------- four screens round the edge of town, facing out
SC=[(24,-28,18)]; W,H,Z=9.6,6.0,1.5
for i,(x,y,r) in enumerate(SC):
    id=new(f'screen{i}'); M=T(x,y,0,r); occ.append((x,y,5.6)); a=math.radians(r); 
    for k in range(1,5): occ.append((x+math.sin(a)*3*k,y-math.cos(a)*3*k,3.5))
    mesh([(-W/2,-.02,Z),(W/2,-.02,Z),(W/2,-.02,Z+H),(-W/2,-.02,Z+H)],[(0,1,2,3)],'screen',id,M)
    t=.1
    for q in[(-W/2-t,W/2+t,Z+H,Z+H+t),(-W/2-t,W/2+t,Z-t,Z),(-W/2-t,-W/2,Z,Z+H),(W/2,W/2+t,Z,Z+H)]: box(q[0],q[1],-.16,.3,q[2],q[3],'roof',id,M,.03,bottom=True)
    box(-W/2,W/2,.05,.3,Z,Z+H,'roof',id,M,0)
    for q in(-3.6,-1.2,1.2,3.6):
        bar((q,.2,0),(q,.2,Z+H),.06,'wall',id,M); bar((q,.25,Z+H*.85),(q,2.6,0),.045,'wall',id,M); bar((q,.2,Z+.2),(q,1.7,Z+.2),.03,'wall',id,M)
        bar((q,0,Z+H),(q,-1.0,Z+H+.35),.03,'trim',id,M); box(q-.22,q+.22,-1.1,-.95,Z+H+.3,Z+H+.38,'trim',id,M,0,bottom=True)
    info[id].update(c=[x,y,0],size=[W,H,Z],r=r)
# ---------- the plot, one part per step
px,py=PLOT; PR=-34; PM=T(px,py,0,PR); w,d,h,rh=5.4,4.2,2.65,1.75
p1=new('stake'); p2=new('string'); p3=new('frame'); p4=new('walls'); p5=new('lid'); p6=new('fit'); occ.append((px,py,7.5))
for q in(p1,p2,p3,p4,p5,p6): info[q].update(c=[px,py,0],size=[w,d,h+rh],r=PR)
# 1 a signpost, 2 a floor plan on the ground, 3 timber frame, 4 walls, 5 roof, 6 windows, door, sign
box(-.08,.08,-.08,.08,-.3,1.7,'trim',p1,PM@Matrix.Translation((-3.7,-3.4,0)),0,'a'); 
box(-.95,.95,-.14,-.04,1.0,1.9,'roof',p1,PM@Matrix.Translation((-3.7,-3.4,0)),.02,'a',True); text('YOU?',.55,PM@Matrix.Translation((-3.7,-3.58,1.45)),p1,'trim',.03,'a')
for a in[(-w/2,w/2,-d/2-.1,-d/2+.1),(-w/2,w/2,d/2-.1,d/2+.1),(-w/2-.1,-w/2+.1,-d/2,d/2),(w/2-.1,w/2+.1,-d/2,d/2),(-.6,-.45,-d/2,d/2),(-.6,w/2,.35,.5)]: box(a[0],a[1],a[2],a[3],-.1,.16,'trim',p2,PM,0,'b')
for x in[-w/2+.12+i*(w-.24)/5 for i in range(6)]:
    for sg in(-1,1): bar((x,sg*(d/2-.12),.1),(x,sg*(d/2-.12),h),.07,'trim',p3,PM,'b'); bar((x,sg*(d/2-.12),h),(x,0,h+rh-.12),.07,'trim',p3,PM,'b')
for y,z in((-d/2+.12,h),(d/2-.12,h),(0,h+rh-.12)): bar((-w/2+.1,y,z),(w/2-.1,y,z),.08,'trim',p3,PM,'b')
walls(w,d,h,rh,p4,PM,.2,'b')
for a in(-1,1):
    for b in(-1,1): box(a*w/2-.07,a*w/2+.07,b*d/2-.07,b*d/2+.07,0,h,'trim',p4,PM,.012,'b')
box(-w/2-.09,w/2+.09,-d/2-.09,d/2+.09,-.1,.2,'road',p4,PM,.02,'b')   # stone footing
# the roof: a deep overhang, white boards along its edges, gutters, two dormers and a chimney
OV=.34; gable(w,d,h,rh,'roof',p5,PM,OV,.13,'b'); k=rh/(d/2)
for a in(-1,1):
    x=a*(w/2+OV)
    for b in(-1,1):
        bar((x,b*(d/2+OV),h-OV*k+.03),(x,0,h+rh+.03),.055,'trim',p5,PM,'b'); 
    y=a*(d/2+OV); box(-w/2-OV,w/2+OV,min(y,y+a*.1),max(y,y+a*.1),h-OV*k-.03,h-OV*k+.09,'trim',p5,PM,.012,'b',True)
    mesh([(-w/2-OV,y,h-OV*k-.01),(w/2+OV,y,h-OV*k-.01),(w/2+OV,a*d/2,h-OV*k-.01),(-w/2-OV,a*d/2,h-OV*k-.01)],[(3,2,1,0) if a<0 else (0,1,2,3)],'trim',p5,PM,stage='b')
bar((-w/2-OV,0,h+rh+.13),(w/2+OV,0,h+rh+.13),.05,'roof',p5,PM,'b')
for q in(-1.3,1.3): dormer(q,-d*.36,h+rh*.24,p5,PM,1.35,'b',p5)
box(1.7,2.15,.3,.72,h+.2,h+rh+.55,'wall',p5,PM,.015,'b'); box(1.64,2.21,.24,.78,h+rh+.55,h+rh+.66,'trim',p5,PM,.01,'b',True)
for q in(1.82,2.03): box(q-.07,q+.07,.44,.58,h+rh+.66,h+rh+.86,'roof',p5,PM,.01,'b')
# the last day of building: windows, a door, a board for the name, lamps, a path and something planted
F=PM@Matrix.Translation((0,-d/2,0))
def pane(cx,cz,a,b,G,nx,nz):
    mesh([(cx-a/2,-.015,cz-b/2),(cx+a/2,-.015,cz-b/2),(cx+a/2,-.015,cz+b/2),(cx-a/2,-.015,cz+b/2)],[(0,1,2,3)],'glass',p6,G,stage='b')
    t=.085
    for q in((cx-a/2-t,cx+a/2+t,.1,cz+b/2,cz+b/2+t),(cx-a/2-t,cx-a/2,.1,cz-b/2,cz+b/2),(cx+a/2,cx+a/2+t,.1,cz-b/2,cz+b/2),(cx-a/2-t*1.7,cx+a/2+t*1.7,.17,cz-b/2-t,cz-b/2)): slab(q[0],q[1],q[2],q[3],q[4],'trim',p6,G,'b')
    for i in range(1,nx): x=cx-a/2+a*i/nx; slab(x-.018,x+.018,.055,cz-b/2,cz+b/2,'trim',p6,G,'b')
    for i in range(1,nz): z=cz-b/2+b*i/nz; slab(cx-a/2,cx+a/2,.05,z-.018,z+.018,'trim',p6,G,'b')
pane(-1.2,.98,2.0,.92,F,4,2); pane(2.15,.98,.5,.92,F,1,2)
for L,G in faces(w,d,PM)[1:]:
    for q in(-1,1): pane(q*L*.24,1.12,.74,.95,G,2,2)
for G in(faces(w,d,PM)[2][1],faces(w,d,PM)[3][1]): pane(0,h+.62,.5,.62,G,2,2)
D0=1.12; slab(D0-.55,D0+.55,.1,.1,1.5,'trim',p6,F,'b'); slab(D0-.43,D0+.43,.12,.12,1.4,'roof',p6,F,'b')
for q in(-.2,.2): slab(D0+q-.14,D0+q+.14,.13,.62,1.28,'glass',p6,F,'b'); slab(D0+q-.13,D0+q+.13,.135,.24,.52,'wall',p6,F,'b')
box(D0+.33,D0+.37,-.2,-.12,.6,.8,'trim',p6,F,.01,'b',True)
box(D0-.75,D0+.75,-.55,0,-.1,.14,'road',p6,F,.02,'b'); box(D0-.95,D0+.95,-.9,0,-.1,.07,'road',p6,F,.02,'b')
box(-w/2+.3,w/2-.3,-.17,0,h-1.01,h-.47,'roof',p6,F,.02,'b',True)
for q in((-w/2+.24,w/2-.24,h-.48,h-.42),(-w/2+.24,w/2-.24,h-1.07,h-1.0)): box(q[0],q[1],-.2,0,q[2],q[3],'trim',p6,F,.01,'b',True)
for i in range(5): y0=-1.05-i*.82; box(D0-.5+.05*math.sin(i*2),D0+.5+.05*math.sin(i*2),y0-.68,y0,-.05,.035,'road',p6,F,.015,'b')
rnd=random.Random(5)
def shrub(x,y,r): crown(PM@Matrix.Translation((x,y,0)),r,r*rnd.uniform(.8,1.0),r*.62,3,.36,rnd.uniform(0,90),p6,'b')
for x in(-2.45,-2.0,-1.6,-1.1,-.72,-.3): shrub(x,-d/2-.34,rnd.uniform(.2,.3))
for x,y,r in((2.35,-2.5,.3),(2.75,-2.55,.22),(-3.05,-1.5,.32),(-3.05,-.9,.24),(-3.1,.1,.36),(-3.05,.8,.25),(-3.05,1.5,.33),(3.05,-1.6,.34),(3.1,.4,.3),(3.05,1.3,.36),(.2,-3.25,.2),(2.05,-3.3,.24),(.15,-4.3,.24),(2.1,-4.5,.2)): shrub(x,y,r)
box(-1.8,-.6,-1.12,-.82,.3,.36,'roof',p6,F,.01,'b',True)   # a bench under the window
for x in(-1.65,-.65): box(x-.03,x+.03,-1.08,-.86,0,.3,'roof',p6,F,0,'b')
TM=PM@Matrix.Translation((-3.9,2.3,0)); box(-.06,.06,-.06,.06,-.2,1.5,'roof',p6,TM,0,'b')
for i in range(6): a=i*2.4; t=i/5; ro=.62*(1-t)**.7+.04; crown(TM@Matrix.Translation((ro*math.cos(a),ro*math.sin(a),0)),.72*(1.1-.25*t),.66,1.75+1.35*t,3,.3,i*3.1+2,p6,'b')
# ---------- everybody else: rows along the streets, then houses along the contours of the hill
occ+=[(-5.0,-1.6,2.2),(-4.6,1.6,1.6),(3,-3.2,1.5)]   # the hall keeps its square
def clear(x,y,m=0): return not(px0-m<x<px1+m and py0-m<y<py1+m)
def hedge(M,w,d,back):
    for q in(-1,1): 
        L=w/2-.5
        if L>.4: box(min(q*.45,q*(w/2+.12)),max(q*.45,q*(w/2+.12)),-d/2-back-.1,-d/2-back+.04,-.05,.2,'leaf',0,M,.02)
def row(pts,hw,side,x0,x1,back=.75,kinds=('gable','gable','hip'),fl=(1,2,2)):
    # walk along the street and set a front door on it every few metres
    acc=0; need=0
    for i in range(1,len(pts)):
        p,q=pts[i-1],pts[i]; dv=q-p; L=dv.length
        if L==0: continue
        for k in range(8):
            c=p+dv*(k/8); acc+=L/8
            if acc<need or not(x0<=(c.x if abs(dv.x)>abs(dv.y) else c.y)<=x1): continue
            w,d=R(2.3,3.5),R(2.4,3.1); kd=random.choice(kinds); f=random.choice(fl); u=dv.normalized(); n=Vector((-u.y,u.x,0))*side; o=c+n*(hw+back+d/2)
            if math.hypot(o.x/46,o.y/42)>.98 or not clear(o.x,o.y,2.5): continue
            rr=max(w,d)*.5
            if any((o.x-a)**2+(o.y-b)**2<(rr+e*.93)**2 for a,b,e in occ): continue
            if any(any((o.x-t.x)**2+(o.y-t.y)**2<(rr*1.02+h2)**2 for t in P2) for P2,h2 in ROADS if P2 is not pts): continue
            z=ground(o.x,o.y)
            if z>.6: continue
            r=math.degrees(math.atan2(-n.x,n.y))
            occ.append((o.x,o.y,rr)); id,M,h,rh=house(o.x,o.y,0,r,w,d,f,kind=kd)
            if kd!='flat' and random.random()<.7: hedge(M,w,d,back*.6)
            acc=0; need=w*.5+R(1.35,2.0)+.5
rd=ROADS; print('roads',[len(a) for a,_ in rd])
MAINR,NA,SB,BACK,RIV=[a for a,_ in rd][:5]
row(MAINR,1.15,-1,11.8,22,.3,('flat','flat','hip'),(2,2,3)); row(MAINR,1.15,1,-45,-28,.7); row(MAINR,1.15,-1,-45,-28,.7); row(MAINR,1.15,1,9.5,24,.3,('flat',),(2,3,2))
row(MAINR,1.15,1,-11,-8,.4,('flat',),(2,3))
row(BACK,.85,-1,-22,26,.55); row(BACK,.85,1,-22,26,.6); row(NA,.9,1,-3,9,.5); row(NA,.9,-1,-3,9,.5); row(SB,.9,1,-26,-9,.8); row(SB,.9,-1,-26,-9,.8)
def slope(x,y,e=.9): return Vector((ground(x+e,y)-ground(x-e,y)+1.7*(ground(x+2*e,y)-ground(x-2*e,y)),ground(x,y+e)-ground(x,y-e)+1.7*(ground(x,y+2*e)-ground(x,y-2*e)),0))
for tries in range(2600):
    if len(info)>116: break
    x,y=R(-31,33),R(12.5,38); z=ground(x,y)
    if z<STEP*.9 or z>STEP*(N-2): continue
    w,d=R(2.2,3.6),R(2.1,2.8); rr=max(w,d)*.52
    if not free(x,y,rr+.12) or math.hypot(x/46,y/42)>.97: continue
    g=slope(x,y)
    if g.length<.2 : continue
    r=round(math.degrees(math.atan2(-g.x,g.y))/15)*15
    z=min(ground(x+a*math.cos(b),y+a*math.sin(b)) for a in(rr*.6,) for b in(0,1.57,3.14,4.71)); occ.append((x,y,rr)); house(x,y,max(z,.01),r,w,d,random.choice([1,2,2,2,3]),kind=random.choice(['gable','gable','gable','hip']))
print('b',len(info),len(parts),flush=True)
n=0
def plant(x,y,r,k,kind=None):
    global n
    if not free(x,y,r) or math.hypot(x/46,y/42)>1.02 or (px0-.4<x<px1+.4 and py0-.4<y<py1+.4): return
    occ.append((x,y,r)); tree(x,y,ground(x,y),k,kind); n+=1
# an avenue along the main street, poplars by the river
acc=0
for i in range(1,len(MAINR)):
    p,q=MAINR[i-1],MAINR[i]; acc+=(q-p).length
    if acc>2.7 and -45<p.x<27:
        acc=0; u=(q-p).normalized(); k=Vector((-u.y,u.x,0)); 
        for sg in(-1,1): 
            o=p+k*sg*1.8
            if not(-3.6<o.x<5.2) and not(sg<0 and -12<o.x<11): plant(o.x,o.y,.4,.9,'r')
acc=0
for i in range(1,len(RIV)):
    p,q=RIV[i-1],RIV[i]; acc+=(q-p).length
    if acc>1.7 and -40<p.y<33:
        acc=0; u=(q-p).normalized(); k=Vector((-u.y,u.x,0)); o=p-k*(3.1 if i%2 else -3.0); plant(o.x,o.y,.4,R(.9,1.25),'p')
for cx,cy,m,rad in[(-20,-31,9,3.2),(-3,-19,3,1.6),(33,-24,7,4),(41,-20,8,4),(-38,-16,8,4),(-6,34,10,5),(20,33,9,5),(40,28,14,5),(-33,14,8,3)]:   # groves
    kk=random.choice(['r','c','c'])
    for q in range(m*3): a=R(0,6.28); t=rad*R(0,1)**.6; plant(cx+t*math.cos(a),cy+t*math.sin(a),.5,R(.85,1.3),kk)
for q in((-4.1,-1.0),(-4.4,1.3)): occ=[o for o in occ if (o[0]-q[0])**2+(o[1]-q[1])**2>7 or o[2]>4]; tree(q[0],q[1],0,1.05,'r'); occ.append((*q,.5))
for tries in range(3000):
    if n>300: break
    x,y=R(-46,46),R(-20,44)
    if y<-7 and -26<x<12: continue
    if 23<x<37 and y<py1: continue
    plant(x,y,.52,R(.75,1.2))
print('trees',n)
# ---------- join, with id and material kept on the points
json.dump({str(k):v for k,v in info.items()},open('work/info.json','w'))
dg=bpy.context.evaluated_depsgraph_get(); done=[bpy.data.meshes.new_from_object(o.evaluated_get(dg)) if o.modifiers else None for o,_,_ in parts]; print('beveled',flush=True)
for (o,id,stage),nm in zip(parts,done):
    if nm: o.modifiers.clear(); o.data=nm
    me=o.data; m=KEYS.index(me.materials[0].name); k=len(me.vertices)
    a=me.attributes.new('_info','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.tile([id,m,{'a':0,'b':1,'t':2}[stage]],k).astype('f'))
    o['stage']=stage
for (g,sm),(V,F,I,_) in BULK.items():
    me=bpy.data.meshes.new('k'); me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new('k',me); bpy.context.collection.objects.link(o)
    for m in KEYS: me.materials.append(MATS[m])
    I=np.array(I,'f'); me.attributes.new('_info','FLOAT_VECTOR','POINT').data.foreach_set('vector',I.ravel())
    lead=np.array([q[0] for q in F]); me.polygons.foreach_set('material_index',I[lead,1].astype('i')); me.polygons.foreach_set('use_smooth',np.full(len(F),sm)); parts.append((o,0,g))
for g in('a','b','t'):
    bpy.ops.object.select_all(action='DESELECT'); L=[o for o,i,st in parts if st==g]
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join(); bpy.context.object.name='town_'+g
    print(g,len(bpy.context.object.data.polygons),flush=True)
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/work/town.blend')
