import bpy, numpy as np, math, random
from mathutils import Vector
TH=math.radians(40); PX=14.0
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=20; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=5; c.diffuse_bounces=3; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    s.view_settings.view_transform='Standard'
    s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.42,.56,1,1); bg.inputs[1].default_value=.50
    l=bpy.data.lights.new('sun','SUN'); l.energy=3.1; l.color=(1,.80,.60); l.angle=math.radians(.9)
    o=bpy.data.objects.new('sun',l); s.collection.objects.link(o)
    el=math.radians(31); az=math.radians(24) # travels toward +x and a bit north
    o.rotation_euler=Vector((math.cos(el)*math.cos(az),math.cos(el)*math.sin(az),-math.sin(el))).to_track_quat('-Z','Y').to_euler()
    return s
def camera(s,w,h,cy=0,k=1.0,cx=0):
    """w,h in css px. cy: ground y at frame centre"""
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='HORIZONTAL'; c.ortho_scale=w/PX; c.clip_end=900
    o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
    o.rotation_euler=(TH,0,0); d=300
    o.location=(cx,cy-math.sin(TH)*d,math.cos(TH)*d)
    s.render.resolution_x=int(w*k); s.render.resolution_y=int(h*k)
def mat(name,col,rough=.9,noise=0,scale=1,col2=None,bump=0,bscale=2,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links
    b=n['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if col2 is not None or bump: 
        g=n.new('ShaderNodeNewGeometry')
    if col2 is not None:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=6
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[1].position=.62
        r.color_ramp.elements[0].color=(*col,1); r.color_ramp.elements[1].color=(*col2,1)
        L.new(g.outputs['Position'],t.inputs['Vector']); L.new(t.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=8
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.3
        L.new(g.outputs['Position'],t.inputs['Vector']); L.new(t.outputs[0],u.inputs['Height']); L.new(u.outputs[0],b.inputs['Normal'])
    return m
def snowy(name,col,lo=.25,hi=.6,col2=None):
    """col below, snow where the surface faces up"""
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=.95
    g=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'],sp.inputs[0])
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.6; t.inputs['Detail'].default_value=4; L.new(g.outputs['Position'],t.inputs['Vector'])
    a=n.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.9; a.inputs[2].default_value=-.45; L.new(t.outputs[0],a.inputs[0])
    ad=n.new('ShaderNodeMath'); L.new(a.outputs[0],ad.inputs[0]); L.new(sp.outputs[2],ad.inputs[1])
    r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; L.new(ad.outputs[0],r.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(r.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(*col,1); mx.inputs[7].default_value=(.88,.88,.9,1)
    if col2 is not None:
        oi=n.new('ShaderNodeObjectInfo'); m2=n.new('ShaderNodeMix'); m2.data_type='RGBA'; L.new(oi.outputs['Random'],m2.inputs[0]); m2.inputs[6].default_value=(*col,1); m2.inputs[7].default_value=(*col2,1); L.new(m2.outputs[2],mx.inputs[6])
    L.new(mx.outputs[2],b.inputs['Base Color']); return m
def mesh(name,v,f,m=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(map(int,q)) for q in f]); me.update()
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    return me
def put(me,loc=(0,0,0),rot=0,sc=1,name=None):
    o=bpy.data.objects.new(name or me.name,me); o.location=loc; o.rotation_euler=(0,0,rot); o.scale=(sc,sc,sc) if np.isscalar(sc) else sc
    bpy.context.scene.collection.objects.link(o); return o
def box(m,x0,x1,y0,y1,z0,z1,name='box'):
    v=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
    f=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]
    return put(mesh(name,v,f,m))
def grid(name,X,Y,Z,m,keep=None,smooth=True):
    ny,nx=X.shape; v=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(nx*ny).reshape(ny,nx)
    f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    if keep is not None: f=f[keep[:-1,:-1].reshape(-1)]
    me=bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.astype('f').ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.astype('i').ravel()); me.polygons.add(len(f))
    me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i')); me.update(calc_edges=True); me.validate(); me.materials.append(m)
    if smooth: me.shade_smooth()
    return put(me)
def conifer(seed,m,trunk,H=15,R=3.1):
    r=random.Random(seed); V=[];F=[]
    levels=22
    for l in range(levels):
        t=l/(levels-1); z=1.6+(H-1.9)*t**.92; rad=R*(1-t)**.85*(.9+.25*r.random())+.18
        n=int(10-4*t); off=r.random()*6
        for k in range(n):
            a=off+k*2*math.pi/n+r.uniform(-.25,.25); L=rad*r.uniform(.72,1.1); dr=.42*L+.1
            ca,sa=math.cos(a),math.sin(a); wd=.30*L+.12
            # a drooping frond with side fingers
            segs=5; base=len(V)
            for i in range(segs+1):
                u=i/segs; d=L*u; h=z-dr*u**1.3+(.12*L*u*u)
                w=wd*math.sin(math.pi*min(1,.15+.85*u))*(1.15 if i%2 else .62)+.02
                if i==segs: w=.02
                for s,hh in((-1,-.12*w-.05),(0,.07),(1,-.12*w-.05)):
                    V.append((ca*d-sa*w*s,sa*d+ca*w*s,h+hh+r.uniform(-.03,.03)))
            for i in range(segs):
                b=base+3*i
                F+= [(b,b+3,b+4,b+1),(b+1,b+4,b+5,b+2)]
    me=mesh('con%d'%seed,V,F,m)
    b=len(V)
    return me
def bare(seed,m,H=10):
    r=random.Random(seed);V=[];F=[]
    def seg(p,d,L,rad,depth):
        n=3 if depth else 4; prev=None
        for i in range(n+1):
            u=i/n; q=p+d*(L*u); ra=rad*(1-.65*u)
            if i: d=(d+Vector((r.uniform(-.1,.1),r.uniform(-.1,.1),.03))).normalized()
            a=d.orthogonal().normalized(); b=d.cross(a); i0=len(V)
            for k in range(4):
                an=k*math.pi/2; V.append(tuple(q+(a*math.cos(an)+b*math.sin(an))*ra))
            if prev is not None:
                for k in range(4): F.append((prev+k,prev+(k+1)%4,i0+(k+1)%4,i0+k))
            prev=i0
            if depth<3 and i>0:
                for _ in range(3 if depth<1 else 2):
                    an=r.uniform(0,6.28); nd=(d*.75+(a*math.cos(an)+b*math.sin(an))*.75+Vector((0,0,.15))).normalized()
                    seg(q,nd,L*r.uniform(.38,.55)*(1.1-.4*u),ra*.55,depth+1)
    seg(Vector((0,0,0)),Vector((0,0,1)),H*.8,.16,0)
    return mesh('bare%d'%seed,V,F,m)
class Kit:
    def __init__(k):
        k.snow=mat('snow',(.86,.87,.9),.8,bump=.35,bscale=.9)
        k.asph=mat('asph',(.035,.040,.050),.85,scale=.16,col2=(.050,.055,.065),bump=.15,bscale=8)
        k.white=mat('wh',(.75,.75,.74),.8,scale=3,col2=(.45,.46,.48)); k.yel=mat('ye',(.80,.42,.02),.8,scale=3,col2=(.62,.32,.03))
        k.conc=mat('conc',(.44,.43,.42),.9,scale=.7,col2=(.34,.33,.33),bump=.2,bscale=3)
        k.dark=mat('dark',(.03,.03,.035)); k.earth=mat('earth',(.16,.085,.045),1,scale=.8,col2=(.09,.05,.03),bump=.8,bscale=1.4)
        k.steel=mat('steel',(.45,.47,.5),.45,metal=.7); k.wood=mat('wood',(.22,.12,.06),.8,scale=2,col2=(.13,.07,.04))
        k.rope=mat('rope',(.50,.36,.18),.9); k.needle=snowy('needle',(.010,.036,.030),.70,1.12,(.026,.058,.036)); k.bark=snowy('bark',(.14,.085,.06),.75,1.1)
        k.trunk=k.wood
        k.con=[conifer(i,k.needle,k.trunk,H=15+2*math.sin(i*2.1),R=2.7+.35*(i%3)) for i in range(7)]; k.bar=[bare(i,k.bark,9+i) for i in range(3)]
    def ground(k,y0,y1,holes=None,extra=None,road=True,xw=100,step=.5):
        xs=np.arange(-xw,xw+.01,step); ys=np.arange(y0,y1+.01,step); X,Y=np.meshgrid(xs,ys)
        rs=np.random.RandomState(4); Z=np.zeros_like(X)
        for i in range(26):
            wl=rs.uniform(9,40); a=rs.uniform(0,6.28); Z+=wl*.0055*np.sin((X*math.cos(a)+Y*math.sin(a))*6.283/wl+rs.uniform(0,6.28))
        ax=np.abs(X); flat=np.clip((ax-11)/10,0,1) if road else 1; Z=Z*flat+.05
        if road:
            rn=np.random.RandomState(9).randn(len(ys)+8); rn=np.convolve(rn,[.2,.5,.8,.5,.2],'same')[:len(ys)]; r2=np.random.RandomState(3).randn(len(ys)+24); r2=np.convolve(r2,np.hanning(21),'same')[:len(ys)]*.35; rough=(np.clip(rn*.13+r2*.2,-.45,.5))[:,None]*np.ones_like(X)
            Z+=np.exp(-((ax-10.2)/1.0)**2)*(.95+rough)
            Z=np.where(ax<8.7,-.35,Z)
        if extra is not None: Z=extra(X,Y,Z)
        k.X,k.Y,k.Z=X,Y,Z
        grid('ground',X,Y,Z,k.snow,None if holes is None else ~holes(X,Y))
        if road: k.road(y0,y1)
    def road(k,y0,y1,x=8.9):
        box(k.asph,-x,x,y0,y1,-.6,0,'road')
        e=.012
        for s in(-1,1): 
            box(k.white,s*7.6-.09,s*7.6+.09,y0,y1,0,e); box(k.yel,s*.22-.075,s*.22+.075,y0,y1,0,e)
            y=math.floor(y0/12)*12
            while y<y1: box(k.white,s*3.95-.08,s*3.95+.08,y,y+3.2,0,e); y+=12
    def h(k,x,y):
        i=int(round((y-k.Y[0,0])/(k.Y[1,0]-k.Y[0,0]))); j=int(round((x-k.X[0,0])/(k.X[0,1]-k.X[0,0])))
        i=min(max(i,0),k.X.shape[0]-1); j=min(max(j,0),k.X.shape[1]-1); return k.Z[i,j]
    def forest(k,y0,y1,clear,n=900,seed=1,xw=98,dens=None,mind=4.6,bare=.2):
        r=random.Random(seed); P=[]
        for _ in range(n*6):
            x=r.uniform(-xw,xw); y=r.uniform(y0,y1)
            if clear(x,y): continue
            if dens and r.random()>dens(x,y): continue
            if any((x-a)**2+(y-b)**2<mind**2 for a,b in P): continue
            P.append((x,y))
            if len(P)>=n: break
        for x,y in P:
            b=r.random()<bare; me=r.choice(k.bar if b else k.con); sc=r.uniform(.55,1.12) if not b else r.uniform(.7,1.05)
            put(me,(x,y,k.h(x,y)-.3),r.uniform(0,6.28),sc)
        return P
def render(s,path): s.render.filepath=path; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
