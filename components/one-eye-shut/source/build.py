"""One Eye Shut: the yard. Five walled courts, each with one spot to stand on.
python build.py plan            -> plan.json for the plan drawings
python build.py look A 700 24   -> quick picture from a spot
python build.py bake            -> geometry (yard.bin/json) and light maps
Units are metres. x = east, y = north, z = up."""
import bpy, sys, json, math, random, time, os
import numpy as np
from mathutils import Matrix, Vector
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'); os.makedirs(OUT,exist_ok=True)
random.seed(7); R=random.Random(7)
def lin(h,k=1.0):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(min(1,(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4)*k) for x in c)
BLUE='#3a49d6';RED='#cb3a20';PIST='#bfdcb4';OCHRE='#f2ae22';WHITE='#f0ece2';WOOD='#c98f52';SAND='#dccfb8'
class Court:
    def __init__(s,name,col,floor=None): s.name=name;s.v=[];s.f=[];s.c=[];s.sm=[];s.lit=[];s.col=lin(col);s.floor=lin(floor or col,.86)
    def poly(s,pts,col=None,smooth=False,lit=1.0):
        n=len(s.v);s.v+=[tuple(p) for p in pts];s.f.append(tuple(range(n,n+len(pts))));s.c.append(col or s.col);s.sm.append(smooth);s.lit.append(lit)
    def box(s,x0,x1,y0,y1,z0,z1,faces='NSEWT',col=None,M=None):
        p=lambda x,y,z:(M@Vector((x,y,z)))[:] if M else (x,y,z)
        q={'S':[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],'N':[(x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1)],
           'E':[(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],'W':[(x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)],
           'T':[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],'B':[(x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0)]}
        for f in faces: s.poly([p(*a) for a in q[f]],col)
    def cyl(s,x,y,r,z0,z1,n=40,col=None,top=True):
        a=[(x+r*math.cos(2*math.pi*i/n),y+r*math.sin(2*math.pi*i/n)) for i in range(n)]
        for i in range(n):
            b=a[(i+1)%n];s.poly([(*a[i],z0),(*b,z0),(*b,z1),(*a[i],z1)],col,True)
        if top: s.poly([(*p,z1) for p in a],col)
    def wallx(s,x0,x1,y0,y1,z,holes=(),col=None,ends='',faces='NS'):
        """A wall running east-west. holes: (x0,x1,z0,z1,arch)"""
        cur=x0
        for (a,b,l,h,arch) in sorted(holes):
            s.box(cur,a,y0,y1,0,z,faces+'TE'+('W' if cur==x0 and 'W' in ends else ''),col) if a>cur+1e-6 else None
            if l>0: s.box(a,b,y0,y1,0,l,faces+'T',col)
            if arch:
                r=(b-a)/2;cx=(a+b)/2;n=28
                P=[(cx-r*math.cos(math.pi*i/n),h+r*math.sin(math.pi*i/n)) for i in range(n+1)]
                for i in range(n):
                    (xa,za),(xb,zb)=P[i],P[i+1]
                    if 'S' in faces:s.poly([(xa,y0,za),(xb,y0,zb),(xb,y0,z),(xa,y0,z)],col)
                    if 'N' in faces:s.poly([(xb,y1,zb),(xa,y1,za),(xa,y1,z),(xb,y1,z)],col)
                    s.poly([(xa,y1,za),(xb,y1,zb),(xb,y0,zb),(xa,y0,za)],col,True)
                s.poly([(a,y0,z),(b,y0,z),(b,y1,z),(a,y1,z)],col)
            else: s.box(a,b,y0,y1,h,z,faces+'TB',col)
            # the jamb on the far side
            s.poly([(b,y1,l),(b,y0,l),(b,y0,h),(b,y1,h)],col)
            cur=b
        s.box(cur,x1,y0,y1,0,z,faces+'T'+('E' if 'E' in ends else '')+('W' if cur==x0 and 'W' in ends else ''),col)
    def wally(s,y0,y1,x0,x1,z,holes=(),col=None,faces='EW',ends=''):
        cur=y0
        for (a,b,h) in sorted(holes):
            s.box(x0,x1,cur,a,0,z,faces+'TN'+('S' if cur==y0 and 'S' in ends else ''),col); s.box(x0,x1,a,b,h,z,faces+'TB',col); s.poly([(x0,b,0),(x1,b,0),(x1,b,h),(x0,b,h)],col); cur=b
        s.box(x0,x1,cur,y1,0,z,faces+'T'+('N' if 'N' in ends else ''),col)
    def chair(s,x,y,rot,k=1.0,col=None,z=0):
        M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(k,4);col=col or lin(WOOD);b=lambda *a:s.box(*a,'NSEWTB',col,M)
        for (a,c) in ((-.21,-.2),(.17,-.2)): b(a,a+.04,c,c+.04,0,.44)
        for a in (-.21,.17): b(a,a+.04,.18,.22,0,.92)
        b(-.23,.23,-.22,.23,.44,.47); b(-.17,.17,.19,.21,.62,.70); b(-.17,.17,.19,.21,.80,.90); b(-.17,.17,-.19,-.17,.2,.24)
    def ladder(s,base,top,w=.42,col=None):
        col=col or lin(WOOD);a,b=Vector(base),Vector(top);d=b-a;L=d.length;z=d.normalized();x=Vector((0,0,1)).cross(z).normalized();y=z.cross(x)
        M=Matrix((( x[0],y[0],z[0],a[0]),(x[1],y[1],z[1],a[1]),(x[2],y[2],z[2],a[2]),(0,0,0,1)))
        for q in (-w/2-.03,w/2-.01): s.box(q,q+.04,-.035,.035,0,L,'NSEWTB',col,M)
        for i in range(1,int(L/.3)): s.box(-w/2,w/2,-.016,.016,i*.3-.016,i*.3+.016,'NSTB',col,M)
    def bucket(s,x,y,col,z=0): s.cyl(x,y,.15,z,z+.3,24,lin('#cfd2d2'),False); s.poly([(x+.145*math.cos(2*math.pi*i/24),y+.145*math.sin(2*math.pi*i/24),z+.27) for i in range(24)],lin(col))

T=.25 # each court owns half of a shared wall
SPOT={'A':(0,.4,1.65),'B':(16,-.4,1.65),'C':(32,-.4,1.65),'D':(32,18.4,1.65),'E':(16,17.6,1.65)}

# ---- A: our own name, blue
A=Court('A',BLUE)
A.poly([(-8,-2,0),(8,-2,0),(8,16,0),(-8,16,0)],A.floor)
A.box(-8,8,16-T,16,0,8.8,'ST'); A.box(-8-T,-8,-2-T,16,0,6.6,'EWT'); A.box(-8,8,-2-T,-2,0,4.6,'NST')
A.wally(-2,16,8-T,8,6.6,[(1.6,4.6,3.3)],faces='W')
for i in range(15): # stairs climbing east
    x=-1.2+i*.6; A.box(x,x+.6 if i<14 else 7.75,12.2,15.75,0,.36*(i+1),'SWT')
A.wallx(-7.99,-4.4,9.4,11.9,5.3,[(-6.9,-5.4,0,2.5,True)],ends='E')
A.poly([(-6.9,9.41,2.5),(-6.9,9.4,2.5),(-6.9,11.9,2.5),(-6.9,11.89,2.5)])
A.wallx(2.7,6.1,8.0,8.4,3.5,[(3.7,5.0,1.1,2.5,False)],ends='EW')
A.cyl(-2.7,9.0,.42,0,7.4); A.cyl(.75,6.6,.3,0,4.7); A.cyl(6.9,10.2,.36,0,6.6)
A.box(-5.9,-4.5,6.2,7.6,0,1.4); A.box(-4.1,-3.3,5.4,6.2,0,.8); A.box(-1.6,-.5,10.2,11.3,0,2.3); A.box(2.2,3.2,5.6,6.6,0,1.0)
A.chair(-1.05,10.7,155,z=2.3); A.ladder((-3.55,8.2,0),(-4.38,9.7,5.0)); A.bucket(2.65,6.0,'#f6efe0',1.0)
# ---- B: the sun on the stairs, red
B=Court('B',RED)
B.poly([(8,-2,0),(24,-2,0),(24,16,0),(8,16,0)],B.floor)
B.box(8,24,16-T,16,0,9.2,'ST'); B.box(8,24,-2-T,-2,0,4.6,'NST')
B.wally(-2,16,8,8+T,6.6,[(1.6,4.6,3.3)],faces='E'); B.wally(-2,16,24-T,24,6.2,[(1.6,4.6,3.3)],faces='W')
for i in range(8): B.box(10.6,21.4,6.4+i*.85,6.4+(i+1)*.85 if i<7 else 15.75,0,.42*(i+1),'SEWT')
B.wallx(11.8,20.2,13.6,14.2,7.6,[(14.6,17.4,3.3,5.2,True)],ends='EW')
B.box(8.25,9.9,8,11,0,5.8); B.box(22.1,23.75,5.4,7.4,0,3.4); B.cyl(12.3,5.0,.38,0,5.6); B.cyl(18.15,9.0,.34,1.2,7.0); B.box(13.3,14.4,7.6,8.8,0,3.3); B.cyl(21.0,4.9,.38,0,5.0)
B.box(20.6,21.9,2.9,4.1,0,1.1); B.chair(16.5,10.2,-160,z=2.1); B.bucket(17.3,7.6,'#ffc93b',.84)
# ---- C: the swallow, pistachio
C=Court('C',PIST)
C.poly([(24,-2,0),(40,-2,0),(40,16,0),(24,16,0)],C.floor)
C.wallx(24,40,16-T,16,9.4,[(35.4,38.4,0,3.3,False)],faces='S'); C.box(24,40,-2-T,-2,0,4.6,'NST')
C.wally(-2,16,24,24+T,6.6,[(1.6,4.6,3.3)],faces='E'); C.box(40,40+T,-2-T,16,0,6.6,'WET')
for i in range(4): C.box(24.25,34.4-i*.9,13.4+i*.6,14+i*.6 if i<3 else 15.75,0,.4*(i+1),'SET')
C.box(24.25,26.4,8.5,11.5,0,1.5); C.cyl(38.7,12.6,.45,0,1.1); C.chair(37.4,8.0,-40); C.ladder((37.4,10.5,0),(39.95,10.8,6.4))
for y in (4.2,7.2,10.2,13.2): C.box(23.6,40.6,y-.09,y+.09,8.0,8.32,'NSEWTB',lin(WOOD))
for x in (24.12,40.12):
    for y in (4.2,7.2,10.2,13.2): C.box(x-.1,x+.1,y-.1,y+.1,6.6,8.0,'NSEW',lin(WOOD))
def bez(p,n=14):
    out=[]
    for i in range(0,len(p)-1,3):
        a,b,c,d=map(np.array,p[i:i+4])
        for t in np.linspace(0,1,n,endpoint=False): out.append(tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d))
    return out
def swallow():
    from shapely.geometry import Polygon,MultiPoint
    from shapely.ops import voronoi_diagram,unary_union
    wing1=Polygon(bez([(.62,.2),(.5,.62),(.1,1.1),(-1.0,1.5),(-.6,1.08),(-.42,.78),(-.3,.42),(-.24,.2),(-.2,.1),(-.12,0),(.2,-.05),(.6,0),(.62,.2)]))
    wing2=Polygon(bez([(.5,.02),(.55,-.35),(.42,-.85),(-.12,-1.42),(-.06,-1.0),(-.12,-.72),(-.2,-.42),(-.24,-.25),(-.2,-.1),(-.1,0),(.1,.1),(.4,.1),(.5,.02)]))
    body=Polygon(bez([(1.2,.13),(1.08,.24),(.95,.34),(.74,.31),(.4,.27),(-.1,.16),(-.62,.02),(-1.0,-.02),(-1.5,.02),(-2.05,.16),(-1.6,-.06),(-1.3,-.14),(-1.0,-.17),(-1.35,-.27),(-1.65,-.4),(-1.95,-.62),(-1.5,-.5),(-1.0,-.36),(-.6,-.22),(-.1,-.22),(.5,-.2),(.86,.03),(1.0,.12),(1.1,.12),(1.2,.13)]))
    belly=Polygon(bez([(.78,.06),(.4,.02),(-.1,-.04),(-.7,-.12),(-.5,-.3),(.3,-.34),(.9,-.02),(.86,0),(.82,.03),(.78,.06)])).intersection(body)
    throat=Polygon([(1.02,.17),(.8,.13),(.66,.04),(.6,-.3),(1.1,-.1),(1.1,.1)]).intersection(body)
    belly=belly.difference(throat)
    dark=unary_union([wing1,wing2,body]).difference(unary_union([belly,throat]))
    w2=wing2.difference(body)
    parts=[(wing1.difference(body),'#1d2f86',30),(w2,'#17225f',22),(body.difference(unary_union([belly,throat])),'#1d2f86',18),(belly,'#fbf3e2',7),(throat,'#d9421f',3)]
    out=[];rest=[]
    for g,col,n in parts:
        g=g.buffer(0);a=g.bounds;pts=[]
        while len(pts)<n:
            from shapely.geometry import Point
            best=None
            for _ in range(14): # even but irregular
                p=(R.uniform(a[0],a[2]),R.uniform(a[1],a[3]))
                if not g.contains(Point(p)): continue
                d=min([math.dist(p,q) for q in pts] or [9])
                if best is None or d>best[0]: best=(d,p)
            if best: pts.append(best[1])
        for cell in voronoi_diagram(MultiPoint(pts),envelope=g).geoms:
            for q in getattr(cell.intersection(g),'geoms',[cell.intersection(g)]):
                if q.geom_type=='Polygon' and q.area>.0008: out.append((q.buffer(.003).simplify(.002),col))
                elif q.geom_type=='Polygon': rest.append(q.buffer(.004))
    for q in rest: # a sliver joins the piece it touches most, so no gap is left
        i=max(range(len(out)),key=lambda i:out[i][0].intersection(q).area);g=out[i][0].union(q)
        if g.geom_type=='Polygon': out[i]=(Polygon(g.exterior),out[i][1])
    return out
BIRD=swallow()
HUNG=[]
def hang(court,shapes,spot,centre,size,D,near,far,beams):
    ex,ey,ez=spot;wire=lin('#4a4a48')
    for q,col in shapes:
        P=list(q.exterior.coords)[:-1]
        if q.exterior.is_ccw is False: P=P[::-1]
        c=q.centroid;d0=R.uniform(near,far);bm=min(beams,key=lambda b:abs(b-(ey+d0)));d0=bm-ey+R.uniform(-.12,.12) # hang below a beam
        s1,s2=R.uniform(-.32,.32),R.uniform(-.22,.22)
        def at(u,v,extra=0):
            d=d0*(1+s1*(u-c.x)*size/D*2+s2*(v-c.y)*size/D*2)+extra
            return (ex+(centre[0]+u*size)/D*d, ey+d, ez+(centre[1]+v*size)/D*d)
        f=[at(*p) for p in P];b=[at(*p,.05) for p in P];k=lin(col,R.uniform(.9,1.12))
        HUNG.append(tuple(sum(p[i] for p in f)/len(f) for i in range(3)));court.poly(f,k);court.poly(b[::-1],lin(WOOD))
        for i in range(len(P)):
            j=(i+1)%len(P);court.poly([f[j],f[i],b[i],b[j]],lin(WOOD))
        top=max(P,key=lambda p:p[1]);x,y,z=at(*top,.025)
        court.box(x-.0026,x+.0026,y-.0026,y+.0026,z-.03,8.02,'NSEW',wire)
hang(C,BIRD,SPOT['C'],(1.1,2.75),2.75,13.0,4.4,13.4,(4.2,7.2,10.2,13.2))
# ---- D: the triangle that cannot be built, ochre
D=Court('D',OCHRE)
D.wallx(24,40,16,16+T,6.4,[(35.4,38.4,0,3.3,False)],faces='N')
D.poly([(24,16,0),(40,16,0),(40,34,0),(24,34,0)],D.floor)
D.box(24,40,34-T,34,0,10.2,'SNT'); D.box(40,40+T,16,34,0,6.6,'WET'); D.wally(16,34,24,24+T,6.6,[(19.4,22.4,3.3)],faces='E')
D.box(24.25,28.2,31,33.75,0,3.0,'SET'); D.box(28.2,30.2,32,33.75,0,1.5,'SET'); D.box(38.0,39.75,27,33.75,0,4.6,'SWT'); D.box(25,26.2,24.2,25.4,0,1.2)
D.chair(38.6,23.8,-60); D.bucket(26.9,24.4,'#ffffff')
def penrose():
    n=4.0;bm=bpy.data.meshes
    def cube(a,b):
        m=bm.new('b');x0,y0,z0=a;x1,y1,z1=b
        m.from_pydata([(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);o=bpy.data.objects.new('b',m);bpy.context.scene.collection.objects.link(o);return o
    e=.0
    main=cube((0,0,0),(n+1,1,1)); b2=cube((n,1,0),(n+1,n+1,1)); b3=cube((n,n,1),(n+1,n+1,n))
    # what the first cube covers, seen along (1,1,1): cut that away from the last beam
    v=Vector((1,1,1)).normalized();u=Vector((1,-1,0)).normalized();w=v.cross(u)
    pts=[Vector((x,y,z)) for x in (0,1) for y in (0,1) for z in (0,1)];P=[(p.dot(u),p.dot(w)) for p in pts]
    from shapely.geometry import MultiPoint
    H=list(MultiPoint(P).convex_hull.exterior.coords)[:-1];N=len(H)
    m=bm.new('c');lo,hi=-2,14
    vs=[u*a+w*b+v*lo for a,b in H]+[u*a+w*b+v*hi for a,b in H]
    m.from_pydata(vs,[],[tuple(range(N))[::-1],tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]);m.validate();cut=bpy.data.objects.new('c',m);bpy.context.scene.collection.objects.link(cut)
    import bmesh
    g=bmesh.new();g.from_mesh(m);bmesh.ops.recalc_face_normals(g,faces=g.faces);g.to_mesh(m);g.free()
    md=b3.modifiers.new('x','BOOLEAN');md.object=cut;md.operation='DIFFERENCE';md.solver='EXACT'
    dg=bpy.context.evaluated_depsgraph_get();me=b3.evaluated_get(dg).to_mesh();polys=[]
    def take(me,skip=lambda c,n:False):
        for p in me.polygons:
            c=p.center
            if not skip(c,p.normal): polys.append([Vector(me.vertices[i].co) for i in p.vertices])
    take(me);take(main.data);take(b2.data,lambda c,nn:nn.y<-.9)
    for o in (main,b2,b3,cut): bpy.data.objects.remove(o)
    return polys,u,w,v,n
TRI=[0,0]
def build_penrose():
    polys,u,w,v,n=penrose();ex,ey,ez=SPOT['D']
    size=1.02;D0=11.5;tone={0:lin('#ffffff'),1:lin('#e0432a'),2:lin('#26308f')}
    cen=Vector((n+1,(n+1)/2,(n+1)/2));cu=(n+1)*0;  # centred below by bounds
    allp=[p for q in polys for p in q];us=[p.dot(u) for p in allp];ws=[p.dot(w) for p in allp];vs=[p.dot(v) for p in allp]
    mu,mw,mv=(min(us)+max(us))/2,(min(ws)+max(ws))/2,(min(vs)+max(vs))/2
    # looking along -v, "up" is z projected; w points down or up
    up=1 if Vector((0,0,1)).dot(w)>0 else -1
    TRI[0]=len(D.f);TRI[1]=len(D.f)+len(polys)
    for q in polys:
        nn=(q[1]-q[0]).cross(q[2]-q[0]).normalized();ax=max(range(3),key=lambda i:abs(nn[i]));o=[]
        for p in q:
            U=-(p.dot(u)-mu)*size*up*-1;W=(p.dot(w)-mw)*size*up;d=D0-(p.dot(v)-mv)*size*.92
            o.append((ex+U/D0*d,ey+d,ez+(W+3.35)/D0*d))
        c=sum((Vector(p) for p in o),Vector())/len(o)
        D.poly(o,tone[ax],lit=.5)
    x,y,lo=min((D.v[i] for f in D.f[-len(polys):] for i in f),key=lambda p:p[2])
    D.box(x-.75,x+.45,y-.6,y+.6,0,lo+.02) # the block it stands on
build_penrose()
# ---- E: a clean corner, white
E=Court('E',WHITE)
E.poly([(8,16,0),(24,16,0),(24,34,0),(8,34,0)],E.floor)
E.box(8,24,34-T,34,0,9.0,'SNT'); E.box(8,24,16,16+T,0,6.4,'NT'); E.box(8,8+T,16,34,0,6.6,'ET'); E.wally(16,34,24-T,24,6.6,[(19.4,22.4,3.3)],faces='W')
for i in range(12): E.box(8.25 if i==11 else 17.2-(i+1)*.62,17.2-i*.62,30.4,33.75,0,.38*(i+1),'SET')
E.wallx(17.8,22.6,28.6,29.0,5.4,[(19.1,21.3,0,2.6,True)],ends='EW')
E.cyl(12.2,27.4,.4,0,6.4); E.cyl(16.6,25.4,.3,0,4.6); E.cyl(22.9,26.0,.36,0,5.8)
E.box(9.4,11.0,25.6,27.2,0,1.7); E.box(13.6,14.7,24,25.1,0,1.1); E.box(18.4,19.2,24.4,25.2,0,.8); E.wallx(13.3,15.6,28.7,29.0,3.6,[],ends='EW')
E.chair(14.15,24.55,165,z=1.1); E.ladder((15.75,27.6,0),(14.9,28.66,3.9)); [E.bucket(x,y,c) for x,y,c in ((11.7,23.6,'#dc4226'),(12.1,23.9,'#3a49d6'),(11.5,24.1,'#f2ae22'))]
# ---- G: the workshop roof and the ground around
G=Court('G',SAND)
G.box(-8-T,8,16,34,0,5.6,'WNT',lin('#c9b79a'))
for i in range(4): G.box(-6,6,18.6+i*3.7,20.0+i*3.7,5.6,6.5,'NSEWT',lin('#eef4f6'))
g=lambda x0,x1,y0,y1:G.poly([(x0,y0,0),(x1,y0,0),(x1,y1,0),(x0,y1,0)],lin(SAND))
X0,X1,Y0,Y1=-8-T,40+T,-2-T,34;Q=90
g(X0-Q,X0,Y0-Q,Y1+Q);g(X1,X1+Q,Y0-Q,Y1+Q);g(X0,X1,Y0-Q,Y0);g(X0,X1,Y1,Y1+Q)
COURTS=[A,B,C,D,E,G]

def materials():
    m=bpy.data.materials.new('plaster');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.95;b.inputs['Specular IOR Level'].default_value=.1
    a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='col';nt.links.new(a.outputs[0],b.inputs['Base Color'])
    geo=nt.nodes.new('ShaderNodeNewGeometry');n1=nt.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=1.6;n1.inputs['Detail'].default_value=7;n1.inputs['Roughness'].default_value=.62
    nt.links.new(geo.outputs['Position'],n1.inputs['Vector']);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.05
    nt.links.new(n1.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal']);return m
def scene():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    mat=materials();obs={}
    for c in COURTS:
        me=bpy.data.meshes.new(c.name);me.from_pydata(c.v,[],c.f)
        me.polygons.foreach_set('use_smooth',c.sm);ca=me.color_attributes.new('col','FLOAT_COLOR','CORNER');k=0
        lt=me.attributes.new('lit','FLOAT','FACE');lt.data.foreach_set('value',c.lit)
        for p in me.polygons:
            for _ in p.vertices: ca.data[k].color=(*c.c[p.index],1);k+=1
        me.materials.append(mat);o=bpy.data.objects.new(c.name,me);bpy.context.scene.collection.objects.link(o);obs[c.name]=o
        import bmesh
        g=bmesh.new();g.from_mesh(me);bmesh.ops.remove_doubles(g,verts=[v for v in g.verts if v.link_faces and all(f.smooth for f in v.link_faces)],dist=1e-4);g.to_mesh(me);g.free()
    s=bpy.data.lights.new('sun','SUN');s.energy=2.75;s.angle=math.radians(.9);s.color=(1,.93,.82);so=bpy.data.objects.new('sun',s);bpy.context.scene.collection.objects.link(so)
    so.rotation_mode='QUATERNION';so.rotation_quaternion=Vector((.60,.62,-.74)).to_track_quat('-Z','Y')
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.78,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.max_bounces=6;sc.cycles.diffuse_bounces=5;sc.view_settings.view_transform='Standard'
    return sc,obs,so,w
def look(which,px,spp,off=(0,0,0)):
    sc,obs,so,w=scene();cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
    if which=='top': co.location=(16,-22,52);co.rotation_euler=(math.radians(36),0,0);cam.angle=math.radians(56)
    else: co.location=Vector(SPOT[which])+Vector(off);co.rotation_euler=(math.pi/2,0,0);cam.angle=math.radians(70);cam.shift_y=.12
    sc.render.resolution_x=px;sc.render.resolution_y=int(px*.625);sc.cycles.samples=spp;sc.cycles.use_denoising=True;sc.render.filepath=f'{OUT}/look-{which}{"-off" if any(off) else ""}.png';bpy.ops.render.render(write_still=True)
def bake():
    sc,obs,so,w=scene();sc.render.bake.margin=10;sc.render.bake.use_clear=True;meta={}
    bg=w.node_tree.nodes['Background'];blob=bytearray()
    mat=bpy.data.materials['plaster'];nt=mat.node_tree
    only=sys.argv[2:] or list(obs);sizes={'A':3072,'B':3072,'C':3072,'D':3072,'E':3072,'G':1024}
    for name,o in obs.items():
        t0=time.time();bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        me=o.data;me.uv_layers.new(name='uv');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(50),island_margin=.0016,margin_method='FRACTION',area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
        S=sizes[name]
        def run(res,spp,direct,indirect,sun,sky,fn=None):
            im=bpy.data.images.new('b',res,res,float_buffer=True,alpha=False);n=nt.nodes.new('ShaderNodeTexImage');n.image=im;nt.nodes.active=n
            so.data.energy=2.75 if sun else 0;bg.inputs[1].default_value=.75 if sky else 0
            sc.cycles.samples=spp;sc.render.bake.use_pass_direct=direct;sc.render.bake.use_pass_indirect=indirect;sc.render.bake.use_pass_color=False;sc.cycles.use_denoising=False
            sc.render.bake.margin=max(4,int(10*res/S))
            bpy.ops.object.bake(type='DIFFUSE');a=np.empty(res*res*4,np.float32);im.pixels.foreach_get(a);nt.nodes.remove(n);bpy.data.images.remove(im);return a.reshape(res,res,4)[::-1,:,:3].copy()
        if name in only:
         sun=run(S,12,True,False,True,False); lo=S//3
         amb=run(lo,96,True,True,False,True)+run(lo,64,False,True,True,False)
         np.savez(f'{OUT}/{name}.npz',sun=sun.astype(np.float16),amb=amb.astype(np.float16))
        me.calc_loop_triangles();n=len(me.loops);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
        vi=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',vi);uv=np.empty(n*2,np.float32);me.uv_layers['uv'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
        nm=np.empty(n*3,np.float32);me.corner_normals.foreach_get('vector',nm);nm=nm.reshape(-1,3);cl=np.empty(n*4,np.float32);me.color_attributes['col'].data.foreach_get('color',cl);cl=cl.reshape(-1,4)[:,:3]
        lit=np.empty(len(me.polygons),np.float32);me.attributes['lit'].data.foreach_get('value',lit);lp=np.empty(n,np.int32)
        for p in me.polygons: lp[p.loop_start:p.loop_start+p.loop_total]=p.index
        tri=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',tri)
        P=co[vi];P=np.stack([P[:,0],P[:,2],-P[:,1]],1);N=np.stack([nm[:,0],nm[:,2],-nm[:,1]],1)
        rec=np.concatenate([P,uv,N,cl,lit[lp][:,None]],1).round(5)
        uq,inv=np.unique(rec,axis=0,return_inverse=True);inv=inv.reshape(-1);ix=inv[tri].astype(np.uint16);assert len(uq)<65536
        parts={'pos':uq[:,:3].astype(np.float32),'uv':(uq[:,3:5].clip(0,1)*65535).round().astype(np.uint16),'nor':np.concatenate([(uq[:,5:8]*127).round(),np.zeros((len(uq),1))],1).astype(np.int8),'col':np.concatenate([(uq[:,8:11]**(1/2.2)*255).round(),(uq[:,11:12]*255).round()],1).astype(np.uint8),'idx':ix}
        d={}
        for k,a in parts.items():
            while len(blob)%4: blob.append(0)
            d[k]=[len(blob),a.size];blob.extend(a.tobytes())
        meta[name]=d;print(name,'verts',len(uq),'secs',round(time.time()-t0),flush=True)
    open(f'{OUT}/yard.bin','wb').write(blob);json.dump(meta,open(f'{OUT}/yard.json','w'))
def plan():
    # what the plan drawings and distances on the site are made from
    out={}
    for c in COURTS[:5]:
        ex,ey,_=SPOT[c.name];q=[]
        for f in c.f:
            p=[c.v[i] for i in f];z=[a[2] for a in p]
            if max(z)-min(z)<1e-6 and max(z)>.25: q.append([round(max(z),2)]+[round(k,2) for a in p for k in a[:2]])
        q.sort(key=lambda a:a[0]);out[c.name]=q
    b=[]
    n0=[i for i,f in enumerate(C.f)]
    out['tri']=[[round(k,2) for i in f for k in D.v[i][:2]] for f in D.f[TRI[0]:TRI[1]]]
    out['pieces']=[[round(k,2) for k in p] for p in HUNG];ds=[math.dist(p,SPOT['C']) for p in HUNG]
    T=[(p[0]-SPOT['D'][0],p[1]-SPOT['D'][1],p[2]-1.65) for f in D.f[TRI[0]:TRI[1]] for p in (D.v[i] for i in f)];print('tri u',min(a/b for a,b,c in T),max(a/b for a,b,c in T),'v',min(c/b for a,b,c in T),max(c/b for a,b,c in T),'depth',min(b for a,b,c in T),max(b for a,b,c in T));print(len(HUNG),'pieces, nearest',min(ds),'farthest',max(ds));json.dump(out,open(f'{OUT}/plan.json','w'),separators=(',',':'))
if __name__=='__main__':
    if sys.argv[1]=='plan': plan();sys.exit()
    if sys.argv[1]=='look': look(sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),tuple(map(float,sys.argv[5].split(','))) if len(sys.argv)>5 else (0,0,0))
    else: bake()
