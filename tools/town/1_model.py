from lib import *
import json, numpy as np
from mathutils import Matrix
random.seed(11); R=random.uniform
s=reset(960,600,24,False)
parts=[]          # (object, id, stage) : stage 'a' = always there, 'b' = the plot's house, 't' = tile
info={}; nid=[0]
MATS={k:bpy.data.materials.new(k) for k in ['wall','glass','roof','trim','road','water','leaf','screen']}  # index = m
KEYS=list(MATS)
def new(name): nid[0]+=1; info[nid[0]]={'name':name}; return nid[0]
def mesh(v,f,m,id=0,M=Matrix(),bev=0,smooth=False,stage='a',seg=1,cut=0):
    if cut:   # pieces that pack well in the light map
        k=len(f)//cut
        for i in range(cut):
            idx=sorted({q for g in f[i*k:(i+1)*k] for q in g}); at={q:j for j,q in enumerate(idx)}; mesh([v[q] for q in idx],[tuple(at[q] for q in g) for g in f[i*k:(i+1)*k]],m,id,M)
        return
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
def gable(w,d,h,rh,m,id,M,ov=.18,t=.14,stage='a'):
    # ridge runs along x, slopes face front and back
    for sgn in(-1,1):
        y=sgn*(d/2+ov); k=rh/(d/2); e=h-ov*k
        v=[]
        for x in(-w/2-ov,w/2+ov): v+= [(x,0,h+rh),(x,y,e),(x,0,h+rh+t),(x,y,e+t)]
        f=[(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,2,3,1),(4,5,7,6)]
        if sgn<0: f=[tuple(reversed(q)) for q in f]
        mesh(v,f,m,id,M,.025,stage=stage)
def walls(w,d,h,rh,id,M,base=1.6,stage='a'):
    # gable ends face left and right
    v=[(-w/2,-d/2,-base),(w/2,-d/2,-base),(w/2,d/2,-base),(-w/2,d/2,-base),(-w/2,-d/2,h),(w/2,-d/2,h),(w/2,d/2,h),(-w/2,d/2,h),(-w/2,0,h+rh),(w/2,0,h+rh)]
    f=[(0,1,5,4),(2,3,7,6),(1,2,6,9,5),(3,0,4,8,7)]
    mesh(v,f,'wall',id,M,.03,stage=stage)
def window(cx,cz,w,h,id,M,stage='a',mull=True):
    # M puts the wall's outside face on y=0, looking to -y
    mesh([(cx-w/2,-.012,cz-h/2),(cx+w/2,-.012,cz-h/2),(cx+w/2,-.012,cz+h/2),(cx-w/2,-.012,cz+h/2)],[(0,1,2,3)],'glass',id,M,stage=stage)
    t=.055
    for a,b,c,d in[(cx-w/2-t,cx+w/2+t,cz+h/2,cz+h/2+t),(cx-w/2-t*1.6,cx+w/2+t*1.6,cz-h/2-t*1.3,cz-h/2),(cx-w/2-t,cx-w/2,cz-h/2,cz+h/2),(cx+w/2,cx+w/2+t,cz-h/2,cz+h/2)]+([(cx-.02,cx+.02,cz-h/2,cz+h/2)] if mull else []):
        box(a,b,-.06,.0,c,d,'trim',id,M,0,stage,True)
def door(cx,w,h,id,M,stage='a'):
    box(cx-w/2-.07,cx+w/2+.07,-.07,0,0,h+.07,'trim',id,M,0,stage); box(cx-w/2,cx+w/2,-.1,0,0,h,'roof',id,M,0,stage)
    box(cx-w/2-.2,cx+w/2+.2,-.42,0,-.2,.07,'trim',id,M,.02,stage)
def faces(w,d,M): return [(w,M@Matrix.Translation((0,-d/2,0))),(w,M@T(0,d/2,0,180)),(d,M@T(-w/2,0,0,-90)),(d,M@T(w/2,0,0,90))]
def house(x,y,z,r,w,d,floors,name='house',rh=None,side=False,chim=True,hall=False,nodoor=False,fh=1.25):
    id=new(name); M=T(x,y,z,r); h=floors*fh+.15; rh=rh or d*.42
    walls(w,d,h,rh,id,M,1.6 if z else .05); gable(w,d,h,rh,'roof',id,M)
    for k,(L,F) in enumerate(faces(w,d,M)):
        n=max(1,int(L/1.15)); 
        for fl in range(floors):
            for i in range(n):
                cx=(i-(n-1)/2)*L/n
                if k==0 and fl==0 and not nodoor and i==n//2: door(cx,.5,.95,id,F); continue
                window(cx,fl*fh+.78,.42,.62,id,F)
    if chim: box(w*.22,w*.22+.36,.1,.5,h,h+rh+.45,'wall',id,M,.03); 
    info[id].update(c=[x,y,z],size=[w,d,h+rh],r=r); return id,M,h,rh
FONT=bpy.data.fonts.load(os.getcwd()+'/work/tilt.ttf')
def text(t,size,M,id,m='trim',depth=.05,stage='a'):
    cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.font=FONT; cu.size=size; cu.extrude=depth; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.resolution_u=3
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); me=o.to_mesh().copy(); bpy.data.objects.remove(o)
    me.transform(M@Matrix.Rotation(math.radians(90),4,'X')); n=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(n); me.materials.clear(); me.materials.append(MATS[m]); 
    for p in me.polygons: p.material_index=0
    parts.append((n,id,stage))
def sign(t,w,h,cz,M,id,size,stage='a'):
    box(-w/2,w/2,-.16,0,cz-h/2,cz+h/2,'roof',id,M,.03,stage,True); text(t,size,M@Matrix.Translation((0,-.19,cz-.01)),id,'trim',.04,stage)
def tree(x,y,z,k=1.0,kind=None):
    kind=kind or random.choice(['r','r','r','c'])
    M=T(x,y,z,R(0,360))@Matrix.Scale(k,4)
    box(-.06,.06,-.06,.06,-.4,.7,'wall',0,M,0)
    if kind=='c':
        for i in range(3):
            n=9; r0=.62-.16*i; z0=.45+.5*i; v=[(r0*math.cos(a*2*math.pi/n),r0*math.sin(a*2*math.pi/n),z0) for a in range(n)]+[(0,0,z0+.95)]
            mesh(v,[(a,(a+1)%n,n) for a in range(n)]+[tuple(reversed(range(n)))],'leaf',0,M,smooth=False)
    else:
        for q in range(random.choice([1,2,3])):
            bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=R(.42,.62) if q else .66); off=Vector((R(-.4,.4),R(-.4,.4),R(-.1,.3))) if q else Vector()
            me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(M@Matrix.Translation(Vector((0,0,1.15))+off)); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['leaf'])
            for p in me.polygons: p.use_smooth=True
            parts.append((o,0,'a'))
# ---------- land: flat town, and a hill behind it in map contours
def blob(cx,cy,rx,ry,seed,n=96,amp=.16):
    pts=[]
    for i in range(n):
        a=2*math.pi*i/n; q=1+amp*noise.noise(Vector((math.cos(a)*1.3+seed,math.sin(a)*1.3,seed*.7)))*1.8
        pts.append((cx+rx*q*math.cos(a),cy+ry*q*math.sin(a)))
    return pts
layers=[]
STEP=.55
for i in range(8): layers.append(blob(4-1.2*i,31+.35*i,33-3.9*i,18-2.05*i,3.1+i*.11))
def inside(p,poly):
    x,y=p; c=False; n=len(poly)
    for i in range(n):
        x1,y1=poly[i]; x2,y2=poly[(i+1)%n]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
    return c
def ground(x,y): return STEP*sum(inside((x,y),l) for l in layers)
for i,l in enumerate(layers):
    n=len(l); v=[(x,y,i*STEP) for x,y in l]+[(x,y,(i+1)*STEP) for x,y in l]
    mesh(v,[(a,(a+1)%n,n+(a+1)%n,n+a) for a in range(n)]+([tuple(range(n,2*n))] if i==7 else []),'wall',0)
    if i<7: q=layers[i+1]; mesh([(x,y,(i+1)*STEP) for x,y in l]+[(x,y,(i+1)*STEP) for x,y in q],[(a,(a+1)%n,n+(a+1)%n,n+a) for a in range(n)],'wall',0,cut=8)
GX,GY=46,42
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
            if run is not None: quad(a[0],a[1],run,a[2],0,'wall'); run=None
        elif run is None: run=a[2]
    if run is not None: quad(CX[i],CX[i+1],run,CY[-1],0,'wall')
quad(px0,px1,py0,py1,0,'wall','t')
# far away nothing casts a shadow, so the outer land needs almost no room in the light map
for q in((-200,-GX,-200,200),(GX,200,-200,200),(-GX,GX,-200,-GY),(-GX,GX,GY,200)): quad(*q,0,'wall','a',-1)
# ---------- roads and river, drawn as a map draws them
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
    n=len(out); v=[(q.x,q.y,z+h) for q in L]+[(q.x,q.y,z+h) for q in Rr]+[(q.x,q.y,z) for q in L]+[(q.x,q.y,z) for q in Rr]
    f=[]
    for i in range(n-1): f+=[(n+i,n+i+1,i+1,i),(i,i+1,2*n+i+1,2*n+i),(3*n+i,3*n+i+1,n+i+1,n+i)]
    mesh(v,f,m); return out
main=ribbon([(-199,-12),(-90,-11),(-40,-8),(-22,-5.5),(-6,-5),(8,-5),(20,-6),(29,-8),(42,-6),(90,-10),(199,-14)],2.6,0,'road')
ribbon([(-8.5,-5),(-8.3,0),(-8,4),(-6,12)],2.0,.03,'road'); ribbon([(16,-199),(11,-80),(9,-30),(10,-16),(9.5,-5),(11,5),(16,10)],2.0,.03,'road')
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
    if r<.6 and x>38 and -6<y<21 and not(px0-.4<x<px1+.4 and py0-.4<y<py1+.4): return not any((x-a)**2+(y-b)**2<(r+c)**2 for a,b,c in occ if c<3)
    if any((x-a)**2+(y-b)**2<(r+c)**2 for a,b,c in occ): return False
    if any((x-p.x)**2+(y-p.y)**2<(r+1.5)**2 for p in main): return False
    if any((x-p.x)**2+(y-p.y)**2<(r+2.4)**2 for p in river): return False
    for a in(-8.2,9.8):
        if abs(x-a-(0 if y<4 else (y-4)*.25))<r+1.05 and y<11 and (a>0 or y>-6): return False
    return not(-27<x<5.5 and y<-6) and not(x>23 and -12<y<21)
# ---------- the hall that gets found
hid,HM,hh,hr=house(0.6,1.2,0,0,6.4,5,1,'hall',rh=2.1,chim=False,nodoor=True,fh=2.1); occ.append((.6,1.2,4.6))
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
sign('HALL',1.9,.6,1.98,FF,hid,.46)
bx=HM@Matrix.Translation((0,0,hh+hr)); box(-.55,.55,-.55,.55,-.8,.5,'wall',hid,bx,.03); box(-.65,.65,-.65,.65,1.25,1.4,'trim',hid,bx,.02,bottom=True)
for a in(-.45,.45):
    for b in(-.45,.45): box(a-.07,a+.07,b-.07,b+.07,.5,1.25,'trim',hid,bx,0)
mesh([(-.72,-.72,1.4),(.72,-.72,1.4),(.72,.72,1.4),(-.72,.72,1.4),(0,0,2.5)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'roof',hid,bx,.02)
bm=bmesh.new(); bmesh.ops.create_cone(bm,segments=16,radius1=.3,radius2=.13,depth=.45,cap_ends=True); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(bx@Matrix.Translation((0,0,.92))); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['trim']); parts.append((o,hid,'a'))
box(-3.2,4.4,-4.4,-2.2,0,.09,'road'); 
# ---------- the four it could be
def named(t,name,x,y,r,w,d,fl,**k):
    z=ground(x,y); id,M,h,rh=house(x,y,z,r,w,d,fl,name,**k); occ.append((x,y,max(w,d)*.62)); return id,M,h,rh
id,M,h,rh=named('','school',-15,3.6,0,9.2,3.6,2); F=M@Matrix.Translation((0,-1.8,0)); sign('SCHOOL',3.6,.8,2.72,F,id,.62)
b=M@Matrix.Translation((0,0,h+rh)); box(-.5,.5,-.5,.5,-.7,.9,'wall',id,b,.03); mesh([(-.68,-.68,.9),(.68,-.68,.9),(.68,.68,.9),(-.68,.68,.9),(0,0,2)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'roof',id,b,.02)
id,M,h,rh=named('','foodbank',3.4,-11.4,0,5.4,4,1,fh=1.7,chim=False); F=M@Matrix.Translation((0,-2,0)); sign('FOOD BANK',4.1,.74,1.6,F,id,.55); 
id2,M,h,rh=named('','shelter',17.5,-11.6,0,4.6,4.2,2); F=M@Matrix.Translation((0,-2.1,0)); sign('SHELTER',3.2,.7,1.4,F,id2,.52)
# garden: a greenhouse and beds
gid=new('garden'); GM=T(17.5,1.6); w,d,h,rh=3.6,5.2,1.3,1.1; info[gid].update(c=[17.5,1.6,0],size=[8,6,2.6],r=0); occ.append((18.2,1.6,4.6))
QM=GM@Matrix.Rotation(math.radians(90),4,'Z')
v=[(-d/2,-w/2,.35),(d/2,-w/2,.35),(d/2,w/2,.35),(-d/2,w/2,.35),(-d/2,-w/2,h),(d/2,-w/2,h),(d/2,w/2,h),(-d/2,w/2,h),(-d/2,0,h+rh),(d/2,0,h+rh)]
mesh(v,[(0,1,5,4),(2,3,7,6),(1,2,6,9,5),(3,0,4,8,7),(4,5,9,8),(6,7,8,9)],'glass',gid,QM)
box(-d/2-.05,d/2+.05,-w/2-.05,w/2+.05,0,.35,'wall',gid,QM,.02)
def bar(a,b,t,m,id,M):
    a=Vector(a);b=Vector(b);dv=b-a; q=dv.to_track_quat('Z','Y').to_matrix().to_4x4(); box(-t,t,-t,t,0,dv.length,m,id,M@Matrix.Translation(a)@q,0,bottom=True)
for i in range(6):
    x=-d/2+i*d/5
    for sg in(-1,1): bar((x,sg*w/2,.3),(x,sg*w/2,h),.045,'trim',gid,QM); bar((x,sg*w/2,h),(x,0,h+rh),.045,'trim',gid,QM)
for y,z in((-w/2,h),(w/2,h),(0,h+rh)): bar((-d/2,y,z),(d/2,y,z),.055,'trim',gid,QM)
sign('GARDEN',2.6,.62,1.05,GM@Matrix.Translation((0,-2.62,.35)),gid,.46)
for i in range(3):
    for j in range(2):
        x0=20.2+j*1.9; y0=-1+i*1.7; box(x0,x0+1.5,y0,y0+1.2,0,.28,'roof',gid,bev=.03)
        for k in range(8):
            bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=R(.13,.2)); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.transform(Matrix.Translation((x0+.2+(k%4)*.36,y0+.32+(k//4)*.55,.36))); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); me.materials.append(MATS['leaf']); parts.append((o,0,'a'))
# ---------- four screens round the edge of town, facing out
SC=[(-37,4,-78),(-31,-22,-38),(24,-28,18),(42,-15,60)]; W,H,Z=9.6,6.0,1.5
for i,(x,y,r) in enumerate(SC):
    id=new(f'screen{i}'); M=T(x,y,0,r); occ.append((x,y,5.6)); a=math.radians(r); 
    for k in range(1,5): occ.append((x+math.sin(a)*3*k,y-math.cos(a)*3*k,3.5))
    mesh([(-W/2,-.02,Z),(W/2,-.02,Z),(W/2,-.02,Z+H),(-W/2,-.02,Z+H)],[(0,1,2,3)],'screen',id,M)
    t=.22
    for q in[(-W/2-t,W/2+t,Z+H,Z+H+t),(-W/2-t,W/2+t,Z-t,Z),(-W/2-t,-W/2,Z,Z+H),(W/2,W/2+t,Z,Z+H)]: box(q[0],q[1],-.16,.3,q[2],q[3],'roof',id,M,.03,bottom=True)
    box(-W/2,W/2,.05,.3,Z,Z+H,'roof',id,M,0)
    for q in(-3.4,0,3.4): box(q-.16,q+.16,.0,.3,0,Z,'wall',id,M,0); bar((q,.3,Z+H*.7),(q,2.4,0),.1,'wall',id,M)
    info[id].update(c=[x,y,0],size=[W,H,Z],r=r)
# ---------- the plot, one part per step
px,py=PLOT; PR=-34; PM=T(px,py,0,PR); w,d,h,rh=5.4,4.2,2.0,1.7
p1=new('stake'); p2=new('string'); p3=new('frame'); p4=new('walls'); p5=new('lid'); p6=new('fit'); occ.append((px,py,7.5))
for q in(p1,p2,p3,p4,p5,p6): info[q].update(c=[px,py,0],size=[w,d,h+rh],r=PR)
# 1 a signpost, 2 a floor plan on the ground, 3 timber frame, 4 walls, 5 roof, 6 windows, door, sign
box(-.08,.08,-.08,.08,-.3,1.7,'trim',p1,PM@Matrix.Translation((-3.7,-3.4,0)),0,'a'); 
box(-.95,.95,-.14,-.04,1.0,1.9,'roof',p1,PM@Matrix.Translation((-3.7,-3.4,0)),.02,'a',True); text('YOU?',.55,PM@Matrix.Translation((-3.7,-3.58,1.45)),p1,'trim',.03,'a')
for a in[(-w/2,w/2,-d/2-.1,-d/2+.1),(-w/2,w/2,d/2-.1,d/2+.1),(-w/2-.1,-w/2+.1,-d/2,d/2),(w/2-.1,w/2+.1,-d/2,d/2),(-.6,-.45,-d/2,d/2),(-.6,w/2,.35,.5)]: box(a[0],a[1],a[2],a[3],-.1,.16,'trim',p2,PM,0,'b')
for x in[-w/2+.12+i*(w-.24)/5 for i in range(6)]:
    for sg in(-1,1): bar((x,sg*(d/2-.12),.1),(x,sg*(d/2-.12),h),.07,'trim',p3,PM); parts[-1]=(parts[-1][0],p3,'b'); bar((x,sg*(d/2-.12),h),(x,0,h+rh-.12),.07,'trim',p3,PM); parts[-1]=(parts[-1][0],p3,'b')
for y,z in((-d/2+.12,h),(d/2-.12,h),(0,h+rh-.12)): bar((-w/2+.1,y,z),(w/2-.1,y,z),.08,'trim',p3,PM); parts[-1]=(parts[-1][0],p3,'b')
walls(w,d,h,rh,p4,PM,.2,'b'); gable(w,d,h,rh,'roof',p5,PM,.22,.16,'b')
F=PM@Matrix.Translation((0,-d/2,0)); door(1.3,.8,1.35,p6,F,'b'); window(-1.1,.92,2.0,.95,p6,F,'b')
for L,G in faces(w,d,PM)[1:]: 
    for q in(-1,1): window(q*L*.24,1.05,.7,.8,p6,G,'b')
box(-w/2+.35,w/2-.35,-.2,0,h-.62,h-.1,'roof',p6,F,.02,'b',True)   # its sign, left empty for a name
# ---------- everybody else
for tries in range(900):
    x,y=R(-33,31),R(-22,38); w,d=R(2.6,4.6),R(2.4,3.4); r=max(w,d)*.56
    z=ground(x,y)
    if z>STEP*6 or (y>13 and z==0) or (x>24 and y>-2) : continue
    if not free(x,y,r+.25): continue
    if any(abs(ground(x+a,y+b)-z)>STEP*1.1 for a in(-r,r) for b in(-r,r)): continue
    z=min(ground(x+a,y+b) for a in(-r*.7,r*.7) for b in(-r*.7,r*.7)) if z else 0
    occ.append((x,y,r)); house(x,y,z,random.choice([0,0,90,180,-90])+R(-7,7),w,d,random.choice([1,2,2,2,3] if y>-14 else [1,2,2]))
    if len(info)>86: break
print('b',len(info),len(parts),flush=True)
n=0
for tries in range(4000):
    x,y=R(-46,46),R(-36,44); 
    if math.hypot(x/46,y/42)>R(.75,1.05): continue
    if not free(x,y,.55): continue
    if px0-.4<x<px1+.4 and py0-.4<y<py1+.4 or (24<x<37 and y<py1): continue
    occ.append((x,y,.5)); tree(x,y,ground(x,y),R(.8,1.35)); n+=1
    if n>230: break
# ---------- join, with id and material kept on the points
json.dump({str(k):v for k,v in info.items()},open('work/info.json','w'))
dg=bpy.context.evaluated_depsgraph_get(); done=[bpy.data.meshes.new_from_object(o.evaluated_get(dg)) if o.modifiers else None for o,_,_ in parts]; print('beveled',flush=True)
for (o,id,stage),nm in zip(parts,done):
    if nm: o.modifiers.clear(); o.data=nm
    me=o.data; m=KEYS.index(me.materials[0].name); k=len(me.vertices)
    a=me.attributes.new('_info','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.tile([id,m,{'a':0,'b':1,'t':2}[stage]],k).astype('f'))
    o['stage']=stage
for g in('a','b','t'):
    bpy.ops.object.select_all(action='DESELECT'); L=[o for o,i,st in parts if st==g]
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join(); bpy.context.object.name='town_'+g
    print(g,len(bpy.context.object.data.polygons),flush=True)
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/work/town.blend')
