from lib import *
import json, numpy as np
from mathutils import Matrix
random.seed(11); R=random.uniform
s=reset(960,600,24,False)
parts=[]          # (object, id, stage) : stage 'a' = always there, 'b' = the plot's house, 't' = tile
info={}; nid=[0]
MATS={k:bpy.data.materials.new(k) for k in ['wall','glass','roof','trim','road','water','leaf','screen','land','letter','coat','cloth','skin']}  # index = m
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
def strip(a,b,t,g,m,id,M,stage='a'):
    # a flat board from a to b, t deep downwards, standing g proud toward its outside
    a=Vector(a);b=Vector(b);g=Vector(g);dn=Vector((0,0,-t))
    v=[a+g,b+g,b+g+dn,a+g+dn,a,b,b+dn,a+dn]; n=(b-a).cross(dn); f=[(0,1,2,3),(4,5,1,0),(3,2,6,7)]
    if n.dot(g)<0: f=[tuple(reversed(q)) for q in f]
    mesh([tuple(q) for q in v],f,m,id,M,stage=stage)
def edges(w,d,h,rh,id,M,ov=.13):
    k=rh/(d/2); e=h-ov*k
    for a in(-1,1):
        x=a*(w/2+ov)
        for b in(-1,1): strip((x,b*(d/2+ov),e+.075),(x,0,h+rh+.075),.13,(a*.03,0,0),'trim',id,M)
        strip((-w/2-ov,a*(d/2+ov),e+.06),(w/2+ov,a*(d/2+ov),e+.06),.1,(0,a*.035,0),'trim',id,M)
def corners(w,d,h,id,M,t=.075):
    for a in(-1,1):
        for b in(-1,1): 
            x=a*w/2;y=b*d/2
            strip((x,y+b*.015,h-.02),(x-a*t*1.3,y+b*.015,h-.02),h+.02,(0,b*.02,0),'trim',id,M); strip((x+a*.015,y,h-.02),(x+a*.015,y-b*t*1.3,h-.02),h+.02,(a*.02,0,0),'trim',id,M)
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
    for q in(-1,1): strip((-a,q*b,h+.01),(a,q*b,h+.01),.1,(0,q*.03,0),'trim',id,M); strip((q*a,-b,h+.01),(q*a,b,h+.01),.1,(q*.03,0,0),'trim',id,M)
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
    else: walls(w,d,h,rh,id,M,base); gable(w,d,h,rh,'roof',id,M); edges(w,d,h,rh,id,M)
    if kind!='flat': corners(w,d,h,id,M)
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
SIGNS=[]   # the lettering is painted in the browser, where it stays sharp at every distance
def lettering(t,w,h,M,id):
    p=M.translation; SIGNS.append([t,round(p.x,3),round(p.y,3),round(p.z,3),round(math.degrees(M.to_euler().z),2),w,h,id])
def sign(t,w,h,cz,M,id,size,stage='a'):
    box(-w/2,w/2,-.16,0,cz-h/2,cz+h/2,'roof',id,M,.03,stage,True); lettering(t,w,h,M@Matrix.Translation((0,-.175,cz)),id)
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
sign('TOWN HALL',1.75,.34,2.1,FF,hid,.24)
edges(6.4,5,hh,hr,hid,HM); 
for sg in(-1,1):   # white boards on the front gable
    strip((sg*1.72,-1.1,2.42),(0,-1.1,4.02),.17,(0,-.04,0),'trim',hid,FG)
    strip((sg*1.5,-.915,2.5),(sg*1.36,-.915,2.5),2.5,(0,-.02,0),'trim',hid,FG)
strip((-3.2,-2.51,2.18),(-1.5,-2.51,2.18),.12,(0,-.05,0),'trim',hid,HM); strip((1.5,-2.51,2.18),(3.2,-2.51,2.18),.12,(0,-.05,0),'trim',hid,HM)
for q in(-1.02,1.02): window(q,1.05,.34,.9,hid,FF)
for q in(-.95,.95): box(q-.055,q+.055,-.62,-.51,.1,1.72,'trim',hid,FF,.01)   # two posts carry a small roof over the door
mesh([(-1.2,-.72,1.72),(1.2,-.72,1.72),(1.2,0,1.86),(-1.2,0,1.86),(-1.2,-.72,1.64),(1.2,-.72,1.64),(1.2,0,1.72),(-1.2,0,1.72)],[(0,1,2,3),(4,5,1,0),(5,6,2,1),(7,4,0,3),(7,6,5,4)],'roof',hid,FF)
strip((-1.22,-.74,1.75),(1.22,-.74,1.75),.13,(0,-.03,0),'trim',hid,FF)
def disc(cx,cz,rad,y,m,G,n=40): mesh([(cx+rad*math.cos(a*2*math.pi/n),y,cz+rad*math.sin(a*2*math.pi/n)) for a in range(n)],[tuple(range(n))],m,hid,G)
def ring(cx,cz,r0,r1,o,m,G,n=40):
    v=[(cx+q*math.cos(a*2*math.pi/n),-o,cz+q*math.sin(a*2*math.pi/n)) for q in(r0,r1) for a in range(n)]+[(cx+r1*math.cos(a*2*math.pi/n),0,cz+r1*math.sin(a*2*math.pi/n)) for a in range(n)]
    mesh(v,[(a,(a+1)%n,n+(a+1)%n,n+a) for a in range(n)]+[(n+a,n+(a+1)%n,2*n+(a+1)%n,2*n+a) for a in range(n)],m,hid,G)
TY=-1.45; TW=HM@Matrix.Translation((0,TY,0)); t=.72; z0,z1=3.1,6.05     # the tower stands on the front gable, so the clock looks down the street
box(-t,t,-t,t,z0,z1,'wall',hid,TW,.012); corners(2*t,2*t,z1,hid,TW,.07)
for z,g,e in((z1-.02,.09,.12),(z1+.1,.16,.07)): box(-t-g,t+g,-t-g,t+g,z,z+e,'trim',hid,TW,.008,bottom=True)
for a in(0,90,180,270):
    G=TW@Matrix.Rotation(math.radians(a),4,'Z')@Matrix.Translation((0,-t,0)); disc(0,5.32,.47,-.02,'letter',G); ring(0,5.32,.46,.56,.06,'trim',G)
    for k in range(12): q=k*math.pi/6; c0=(.39*math.sin(q),5.32+.39*math.cos(q)); l=.035 if k%3 else .06; mesh([(c0[0]-.012*math.cos(q)-l*math.sin(q),-.03,c0[1]+.012*math.sin(q)-l*math.cos(q)),(c0[0]+.012*math.cos(q)-l*math.sin(q),-.03,c0[1]-.012*math.sin(q)-l*math.cos(q)),(c0[0]+.012*math.cos(q)+.03*math.sin(q),-.03,c0[1]-.012*math.sin(q)+.03*math.cos(q)),(c0[0]-.012*math.cos(q)+.03*math.sin(q),-.03,c0[1]+.012*math.sin(q)+.03*math.cos(q))],[(0,1,2,3)],'roof',hid,G)
bx=TW@Matrix.Translation((0,0,z1+.17)); 
for a in(-.52,.52):
    for b in(-.52,.52): box(a-.075,a+.075,b-.075,b+.075,0,.95,'trim',hid,bx,0)
for a in(0,90,180,270):   # a low rail between the posts
    G=bx@Matrix.Rotation(math.radians(a),4,'Z'); box(-.45,.45,-.545,-.505,.2,.25,'trim',hid,G,0,bottom=True)
    for k in range(5): box(-.36+k*.18-.012,-.36+k*.18+.012,-.537,-.513,0,.2,'trim',hid,G,0)
box(-.74,.74,-.74,.74,.95,1.09,'trim',hid,bx,.012,bottom=True)
for (r0,a),(r1,b) in zip([(.8,1.09),(.52,1.5),(.3,2.2),(.1,3.1)],[(.52,1.5),(.3,2.2),(.1,3.1),(.02,3.45)]): mesh([(q*r0,p*r0,a) for q,p in((-1,-1),(1,-1),(1,1),(-1,1))]+[(q*r1,p*r1,b) for q,p in((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'roof',hid,bx)
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.07); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(bx@Matrix.Translation((0,0,3.5))); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['trim']); parts.append((o,hid,'a'))
bm=bmesh.new(); bmesh.ops.create_cone(bm,segments=16,radius1=.27,radius2=.12,depth=.4,cap_ends=True); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(bx@Matrix.Translation((0,0,.66))); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['trim']); parts.append((o,hid,'a'))
box(-3.2,4.4,-4.4,-2.2,0,.09,'road'); 
# ---------- the four it could be
def named(t,name,x,y,r,w,d,fl,**k):
    z=ground(x,y); id,M,h,rh=house(x,y,z,r,w,d,fl,name,**k); occ.append((x,y,max(w,d)*.62)); return id,M,h,rh
id,M,h,rh=named('','school',-15,3.2,0,9.2,3.6,2,extra=False); F=M@Matrix.Translation((0,-1.8,0)); sign('SCHOOL',2.3,.46,2.78,F,id,.34)
b=M@Matrix.Translation((0,0,h+rh)); box(-.5,.5,-.5,.5,-.7,.9,'wall',id,b,.03); mesh([(-.68,-.68,.9),(.68,-.68,.9),(.68,.68,.9),(-.68,.68,.9),(0,0,2)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'roof',id,b,.02)
id,M,h,rh=named('','foodbank',6.5,1.7,0,3.5,4.2,1,fh=1.7,chim=False,extra=False); F=M@Matrix.Translation((0,-2.1,0)); sign('FOOD BANK',2.3,.4,1.4,F,id,.33); 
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
box(-.95,.95,-.14,-.04,1.0,1.9,'roof',p1,PM@Matrix.Translation((-3.7,-3.4,0)),.02,'a',True); lettering('YOU?',1.9,.9,PM@Matrix.Translation((-3.7,-3.4-.155,1.45)),p1)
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
# ---------- lamps, fences, benches and people, all to the same scale as the doors
def lamp(x,y,id):
    M=T(x,y,ground(x,y)); 
    for r0,a,b in((.05,-.1,.12),(.022,.1,1.42)): box(-r0,r0,-r0,r0,a,b,'roof',0,M,0)
    box(-.075,.075,-.075,.075,1.42,1.62,'glass',id,M,0,bottom=True); mesh([(-.11,-.11,1.62),(.11,-.11,1.62),(.11,.11,1.62),(-.11,.11,1.62),(0,0,1.76)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'roof',0,M)
hall_id=hid; ids={v['name']:k for k,v in info.items()}
for x,y in((-2.9,-3.5),(4.1,-3.5),(-4.4,-6.6)): lamp(x,y,hall_id)
for x,y,k in((-18.5,-.2,'school'),(-11.8,-.4,'school'),(8.6,-3.3,'foodbank'),(13.4,-1.9,'garden'),(16.6,-8.6,'shelter'),(23,-9.2,'shelter')): lamp(x,y,ids[k])
def lathe(prof,M,m,n=12,sx=1,sy=.72,id=0,stage='a'):
    v=[(r*sx*math.cos(a*2*math.pi/n),r*sy*math.sin(a*2*math.pi/n),z) for r,z in prof for a in range(n)]; k=len(prof)
    mesh(v,[(i*n+a,i*n+(a+1)%n,(i+1)*n+(a+1)%n,(i+1)*n+a) for i in range(k-1) for a in range(n)]+[tuple(range((k-1)*n,k*n))],m,id,M,smooth=True,stage=stage)
def limb(a,b,r0,r1,m,M,id=0,stage='a'):
    # a sleeve or a trouser leg: round, a little fuller in the middle, closed at both ends
    a=Vector(a);b=Vector(b);dv=b-a;L=dv.length; lathe([(r0*.55,-r0*.5),(r0,0),(max(r0,r1)*1.04,L*.45),(r1,L*.96),(r1*.6,L+r1*.35)],M@Matrix.Translation(a)@dv.to_track_quat('Z','Y').to_matrix().to_4x4(),m,8,1,1,id,stage)
def person(x,y,r,h=.74,coat='coat',legs='cloth',arms=((-1,0),(1,0)),walk=0,z=None,skirt=False,id=0,hair=None):
    # arms: for each side how far it is raised (0 hanging, 1 straight ahead, 2 up)
    M=T(x,y,(ground(x,y) if z is None else z),r)@Matrix.Scale(h/1.0,4); K=dict(id=id); hair=hair or legs
    for q in(-1,1):
        k0=Vector((q*.052,-.012-abs(walk)*.02,.25)); f=Vector((q*.05,-q*walk*.12,.05)); limb((q*.048,0,.47),k0,.055,.043,legs,M,id); limb(k0,f,.043,.034,legs,M,id)
        lathe([(.03,0),(.042,.012),(.036,.045),(.012,.06)],M@Matrix.Translation((f.x,f.y-.03,0)),'roof',8,.85,1.6,id)
    lathe([(.14 if skirt else .098,.27 if skirt else .43),(.128 if skirt else .108,.4 if skirt else .47),(.098,.57),(.106,.68),(.116,.755),(.1,.81),(.055,.845),(.03,.853)],M,coat,14,1.12,.74,id)
    lathe([(.047,.835),(.055,.852),(.044,.872),(.03,.876)],M,'trim' if coat=='coat' else 'wall',9,1,1,id)   # a collar
    lathe([(.031,.85),(.032,.885)],M,'skin',8,1,1,id); lathe([(.024,.872),(.05,.887),(.067,.925),(.068,.96),(.05,1.0),(.012,1.018)],M,'skin',12,.93,1.04,id)
    HM=M@Matrix.Translation((0,.012,0)); lathe([(.071,.925),(.077,.955),(.068,.995),(.04,1.03),(.006,1.042)],HM,hair,12,.97,1.02,id)
    for q,(side,up) in zip((-1,1),arms):
        a=up*math.pi/2; s0=Vector((q*.118,0,.775)); e=s0+Vector((q*.04,-math.sin(a)*.165,-math.cos(a)*.165)); w=e+Vector((-q*.012,-math.sin(min(a+.4,3.1))*.16,-math.cos(min(a+.4,3.1))*.16))
        limb(s0,e,.041,.034,coat,M,id); limb(e,w,.034,.026,coat,M,id); lathe([(.014,-.026),(.027,-.008),(.026,.012),(.01,.028)],M@Matrix.Translation(w+(w-e).normalized()*.02),'skin',7,1,1,id)
# the volunteers at the hall: somebody on a ladder, somebody holding it, others with boards, a lantern and plans
LX,LY=2.75,-1.72; LM=T(LX,LY,0)
for q in(-.13,.13): bar((q,-.75,0),(q,-.02,2.0),.018,'trim',0,LM)
for k in range(9): t0=(k+.7)/9.3; bar((-.13,-.75+.73*t0,2*t0),(.13,-.75+.73*t0,2*t0),.012,'trim',0,LM)
person(LX,LY-.42,180,.74,'coat','cloth',((-1,1.75),(1,1.5)),0,.92); person(LX+.05,LY-1.0,180,.74,'coat','roof',((-1,1.25),(1,1.25)))
person(1.75,-3.15,150,.72,'coat','cloth',((-1,.9),(1,.2)),0,None,True,0,'roof'); person(1.25,-3.0,200,.76,'coat','roof',((-1,.1),(1,.8)))
person(-.55,-3.6,20,.73,'coat','roof',((-1,.15),(1,.15)),1); person(-1.35,-3.75,20,.75,'coat','cloth',((-1,.15),(1,.9)),1)
BM2=T(3.55,-3.05); box(-.55,.55,-.03,.03,.02,.4,'wall',0,BM2,0); box(-.5,.5,-.3,.3,.4,.43,'trim',0,T(1.5,-3.35),0); 
for a,b in((-.45,-.25),(.45,-.25),(-.45,.25),(.45,.25)): box(1.5+a-.02,1.5+a+.02,-3.35+b-.02,-3.35+b+.02,0,.4,'trim',0,Matrix(),0)
# the empty lot: a plot marked out with stakes and string, a stack of timber, and somebody telling a volunteer the story
def lot(x,y): p=PM@Vector((x,y,0)); return p.x,p.y
S4=[(-w/2-.55,-d/2-.5),(w/2+.55,-d/2-.5),(w/2+.55,d/2+.5),(-w/2-.55,d/2+.5)]
for k,(x,y) in enumerate(S4):
    mesh([(x-.035,y-.035,-.1),(x+.035,y-.035,-.1),(x+.035,y+.035,-.1),(x-.035,y+.035,-.1),(x-.035,y-.035,.42),(x+.035,y-.035,.42),(x+.035,y+.035,.42),(x-.035,y+.035,.42),(x,y,.47)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8)],'trim',p1,PM)
    x1,y1=S4[(k+1)%4]; bar((x,y,.36),(x1,y1,.34),.011,'coat',p1,PM)
TP=PM@T(.9,-4.15,0,7)
for q in(-.8,.8): box(q-.05,q+.05,-.42,.42,0,.09,'roof',p1,TP,0)
for l in range(4):
    for k in range(5 if l<3 else 3): o=.03*math.sin(l*5+k*3); box(-1.35+o,1.35+o,-.42+k*.17,-.42+k*.17+.15,.09+l*.095,.09+l*.095+.082,'trim',p1,TP,0,bottom=True)
for x,y,r,hh,c,l,a,hr in((-2.05,-4.2,72,.84,'coat','cloth',((-1,.75),(1,1.0)),'roof'),(-1.05,-4.35,-78,.82,'water','roof',((-1,.35),(1,.95)),'wall')): X,Y=lot(x,y); person(X,Y,r+PR,hh,c,l,a,0,0,False,p1,hr)
box(-.13,.13,-.015,.015,-.09,.09,'wall',p1,PM@T(-1.72,-4.27,.62,72)@Matrix.Rotation(-.7,4,'X'),0,bottom=True)   # the notes
# a workbench on two trestles with a board half sawn, a box of tools, and a spade left standing
WB=PM@T(-3.05,-5.15,0,14)
for x in(-.55,.55):
    bar((x,-.2,.46),(x,.2,.46),.035,'trim',p1,WB)
    for q in(-1,1): bar((x-.1,q*.24,0),(x,q*.12,.45),.02,'trim',p1,WB); bar((x+.1,q*.24,0),(x,q*.12,.45),.02,'trim',p1,WB)
box(-1.0,.95,-.12,.03,.495,.55,'trim',p1,WB,0,bottom=True); box(-.8,.8,.07,.2,.495,.55,'trim',p1,WB@T(0,0,0,-3),0,bottom=True)
TB=PM@T(-1.9,-5.45,0,-24); box(-.24,.24,-.11,.11,0,.17,'roof',p1,TB,0); bar((-.2,0,.17),(-.2,0,.3),.012,'trim',p1,TB); bar((.2,0,.17),(.2,0,.3),.012,'trim',p1,TB); bar((-.2,0,.3),(.2,0,.3),.014,'trim',p1,TB)
SP=PM@T(-3.0,-2.95,0,30)@Matrix.Rotation(.16,4,'X'); bar((0,0,.12),(0,0,.82),.017,'trim',p1,SP); bar((-.07,0,.82),(.07,0,.82),.018,'trim',p1,SP); box(-.075,.075,-.01,.01,-.08,.17,'cloth',p1,SP,0,bottom=True)
# everybody else on their way
W=random.Random(8)
for x,y,r in((-14.2,-.1,180),(-14.7,-.2,160),(-16.6,-.6,200),(-13.2,-.5,90),(-13.6,-1.2,95),(-9.9,-2.9,92),(-10.4,-3.1,92),(6.0,-1.1,180),(6.7,-1.3,175),(7.5,-1.9,140),(8.2,-3.0,260),(12.4,-3.4,85),(13.3,-7.2,265),(18.6,-7.4,0),(19.5,-7.7,20),(17.0,-3.9,100),(19.3,.1,60),(21.6,.4,300),(-6.2,-2.2,10),(-6.0,-3.0,190),(10.6,2.2,5),(-9.3,3.0,180),(3.6,8.9,90),(-3.2,9.0,270),(0.2,-3.0,170)):
    person(x,y,r+W.uniform(-20,20),W.choice([.72,.75,.7,.5 if x<-12 else .73]),W.choice(['cloth','water','roof','trim','wall']),W.choice(['cloth','roof','roof']),((-1,W.uniform(0,.5)),(1,W.uniform(0,.5))),W.choice([0,1,1,-1]),None,W.random()<.35)
def fence(x0,y0,x1,y1,gate=None):
    a=Vector((x0,y0,0));b=Vector((x1,y1,0));L=(b-a).length;u=(b-a)/L; n=int(L/.16)
    for i in range(n+1):
        p=a+u*(i*L/n)
        if gate is not None and abs(i*L/n-gate)<.45: continue
        z=ground(p.x,p.y); G=T(p.x,p.y,z,math.degrees(math.atan2(u.y,u.x))); mesh([(-.03,-.01,.05),(.03,-.01,.05),(.03,-.01,.4),(0,-.01,.45),(-.03,-.01,.4),(.03,.01,.05),(-.03,.01,.05),(-.03,.01,.4),(0,.01,.45),(.03,.01,.4)],[(0,1,2,3,4),(5,6,7,8,9),(1,5,9,2),(6,0,4,7)],'trim',0,G)
    for z in(.14,.31):
        for s0,s1 in([(0,L)] if gate is None else [(0,gate-.42),(gate+.42,L)]): bar(a+u*s0+Vector((0,0,z)),a+u*s1+Vector((0,0,z)),.012,'trim',0,Matrix())
fence(-20.2,-1.5,-9.95,-1.5,6.1); fence(13.35,-1.75,24.3,-1.75,4.1)
# ---------- join, with id and material kept on the points
json.dump({str(k):v for k,v in info.items()},open('work/info.json','w')); json.dump(SIGNS,open('work/signs.json','w'))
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
