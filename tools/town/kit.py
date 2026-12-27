"""What every picture of the town is made with: a shader shorthand, weathered materials, trees, grass and AgX color."""
from lib import *
import numpy as np, json
from mathutils import Matrix
D=bpy.data; RNG=np.random.default_rng(7)
def T(x,y,z=0,r=0): return Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')
def link(o): bpy.context.collection.objects.link(o); return o
# ---------- geometry is collected here, one big mesh for each material. Every point carries: which building, and where on its surface (along, up).
class Bulk:
    def __init__(s): s.V={}
    def add(s,m,v,f,M=None,id=0,uv=None,smooth=False):
        B=s.V.setdefault((m,smooth),[[],[],[],0]); v=np.asarray(v,'f8')
        uv=np.zeros((len(v),2)) if uv is None else np.asarray(uv,'f8')
        if M is not None: A=np.array(M); v=v@A[:3,:3].T+A[:3,3]
        B[0].append(v); B[2].append(np.column_stack([np.full(len(v),id),uv])); k=B[3]; B[1]+=[tuple(k+i for i in q) for q in f]; B[3]+=len(v)
    def box(s,m,x0,x1,y0,y1,z0,z1,M=None,id=0,bottom=True):
        P=[]; F=[]; U=[]
        for q,(a,b) in {((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)):(0,2),((x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1)):(0,2),((x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)):(1,2),((x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)):(1,2),((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)):(0,1),((x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0)):(0,1)}.items():
            k=len(P); P+=q; U+=[(p[a],p[b]) for p in q]; F.append((k,k+1,k+2,k+3))
        s.add(m,P,F if bottom else F[:-1],M,id,U)
    def bar(s,m,a,b,t,M=None,id=0,t2=None):
        a=Vector(a);b=Vector(b);v=b-a; t2=t2 or t; G=Matrix.Translation(a)@v.to_track_quat('Z','Y').to_matrix().to_4x4(); s.box(m,-t,t,-t2,t2,0,v.length,(M@G) if M else G,id)
    def tube(s,m,P,R_,M=None,id=0,n=8,cap=True):
        """A round pipe through points."""
        P=[Vector(p) for p in P]; V=[]; F=[]; U=[]; l=0
        for i,p in enumerate(P):
            d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); q=d.to_track_quat('Z','Y'); r=R_[i] if hasattr(R_,'__len__') else R_; l+=(p-P[i-1]).length if i else 0
            for a in range(n): w=a*2*math.pi/n; V.append(tuple(p+q@Vector((r*math.cos(w),r*math.sin(w),0)))); U.append((a/n,l))
        for i in range(len(P)-1): F+=[(i*n+a,i*n+(a+1)%n,(i+1)*n+(a+1)%n,(i+1)*n+a) for a in range(n)]
        if cap: F+=[tuple(range(n))[::-1],tuple(range((len(P)-1)*n,len(P)*n))]
        s.add(m,V,F,M,id,U,True)
    def build(s,bevel={}):
        out={}
        for (m,sm),(V,F,I,_) in s.V.items():
            me=D.meshes.new(m); me.from_pydata(np.concatenate(V).tolist(),[],F); me.update(); me.attributes.new('_info','FLOAT_VECTOR','POINT').data.foreach_set('vector',np.concatenate(I).astype('f4').ravel()); me.polygons.foreach_set('use_smooth',np.full(len(F),sm)); me.materials.append(D.materials[m]); o=link(D.objects.new(m,me)); out[(m,sm)]=o
            if m in bevel and not sm:
                # points that lie on each other become one, so edges can be rounded
                w=o.modifiers.new('w','WELD'); w.merge_threshold=.0004; b=o.modifiers.new('b','BEVEL'); b.width=bevel[m]; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=.9; b.harden_normals=False
        return out
# ---------- shaders
class N:
    def __init__(s,t): s.t=t
    def __call__(s,k,inp={},**kw):
        n=s.t.nodes.new(k)
        for a,b in kw.items(): setattr(n,a,b)
        for a,b in inp.items():
            if isinstance(b,bpy.types.NodeSocket): s.t.links.new(b,n.inputs[a])
            else: n.inputs[a].default_value=b
        return n
    def m(s,op,a,b=0,c=0): return s('ShaderNodeMath',{0:a,1:b,2:c},operation=op).outputs[0]
    def add(s,*q):
        t=q[0]
        for x in q[1:]: t=s.m('ADD',t,x)
        return t
    def mul(s,*q):
        t=q[0]
        for x in q[1:]: t=s.m('MULTIPLY',t,x)
        return t
    def ramp(s,f,stops,mode='LINEAR'):
        n=s('ShaderNodeValToRGB',{0:f}); n.color_ramp.interpolation=mode; e=n.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=rgb(c) if isinstance(c,str) else (c,c,c,1)
        return n.outputs[0]
    def fit(s,x,a,b,c=0.,d=1.): return s('ShaderNodeMapRange',{0:x,1:a,2:b,3:c,4:d}).outputs[0]
    def mix(s,f,a,b): return s('ShaderNodeMix',{0:f,6:rgb(a) if isinstance(a,str) else a,7:rgb(b) if isinstance(b,str) else b},data_type='RGBA').outputs[2]
    def times(s,a,k,f=1.): return s('ShaderNodeMix',{0:f,6:rgb(a) if isinstance(a,str) else a,7:k},data_type='RGBA',blend_type='MULTIPLY').outputs[2]
    def grey(s,v): return s('ShaderNodeCombineColor',{0:v,1:v,2:v}).outputs[0]
    @property
    def pos(s): return s('ShaderNodeNewGeometry').outputs['Position']
    @property
    def nor(s): return s('ShaderNodeSeparateXYZ',{0:s('ShaderNodeNewGeometry').outputs['Normal']}).outputs
    @property
    def info(s): return s('ShaderNodeSeparateXYZ',{0:s('ShaderNodeAttribute',attribute_name='_info').outputs['Vector']}).outputs
    def vec(s,x,y=0.,z=0.): return s('ShaderNodeCombineXYZ',{0:x,1:y,2:z}).outputs[0]
    def noise(s,sc,det=4,vec=None,rough=.55,scale=None):
        v=vec or s.pos
        if scale: v=s('ShaderNodeMapping',{0:v,'Scale':scale}).outputs[0]
        return s('ShaderNodeTexNoise',{'Vector':v,'Scale':sc,'Detail':det,'Roughness':rough}).outputs[0]
    def rnd(s,k=0): return s('ShaderNodeTexWhiteNoise',{'W':s.m('ADD',s.m('ROUND',s.info[0]),k)},noise_dimensions='1D').outputs[0]
    def among(s,L):
        i=s.info[0]; t=0
        for q in L: t=s.m('ADD',t,s.m('COMPARE',i,q,.3))
        return t
    def ao(s,d,k=1): return s('ShaderNodeAmbientOcclusion',{'Distance':d},samples=6,only_local=False).outputs['AO']
    def bump(s,h,dist,k=1.,nor=None):
        i={'Height':h,'Distance':dist,'Strength':k}
        if nor: i['Normal']=nor
        return s('ShaderNodeBump',i).outputs[0]
    def pbr(s,c,rough,nor=None,**kw):
        i={'Base Color':c if isinstance(c,bpy.types.NodeSocket) else rgb(c),'Roughness':rough,**{k.replace('_',' '):v for k,v in kw.items()}}
        if nor: i['Normal']=nor
        return s('ShaderNodeBsdfPrincipled',i).outputs[0]
def material(name,build,light=False):
    m=D.materials.get(name) or D.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); n=N(m.node_tree); n('ShaderNodeOutputMaterial',{0:build(n)}); m.cycles.emission_sampling='FRONT' if light else 'NONE'; return m
# ---------- plants: limbs that carry clumps of single leaves, with gaps between them
def cards(P,Nr,L,W,rng,bend=.25):
    """One small folded leaf at every point."""
    n=len(P); d=rng.normal(size=(n,3)); d+=Nr*.6; d/=np.linalg.norm(d,axis=1,keepdims=True); u=np.cross(d,rng.normal(size=(n,3))); u/=np.linalg.norm(u,axis=1,keepdims=True); L=(L*rng.uniform(.6,1.25,n))[:,None]; w=(W*rng.uniform(.7,1.2,n))[:,None]; k=np.cross(u,d)
    V=np.stack([P,P+d*L*.5+u*w*.5,P+d*L-k*L*bend,P+d*L*.5-u*w*.5],1).reshape(-1,3); i=np.arange(n)*4; return V,np.stack([i,i+1,i+2,i+3],1)
def plant_mesh(name,V,F,rnd,wood,leaf):
    """V, F: leaves. rnd: a number for every leaf. wood: a Bulk with the limbs."""
    nv=len(V); W=[w for k,w in wood.V.items()]; vw=np.concatenate([np.concatenate(w[0]) for w in W]) if W else np.zeros((0,3)); fw=[]; b=nv
    for w in W: fw+=[tuple(b+i for i in q) for q in w[1]]; b+=w[3]
    me=D.meshes.new(name); me.from_pydata(np.concatenate([V,vw]).tolist(),[],F.tolist()+fw); me.update(); me.materials.append(D.materials[leaf]); me.materials.append(D.materials['bark']); me.polygons.foreach_set('material_index',np.r_[np.zeros(len(F),'i'),np.ones(len(fw),'i')]); me.polygons.foreach_set('use_smooth',np.r_[np.zeros(len(F),bool),np.ones(len(fw),bool)])
    me.attributes.new('_leaf','FLOAT','POINT').data.foreach_set('value',np.r_[np.repeat(rnd,4),np.zeros(len(vw))].astype('f4')); return me
def broad(name,seed,H=1.,spread=.42,clumps=16,leaves=9000,size=.022,leaf='leaf',trunk=.3):
    """A broad tree one unit tall."""
    g=np.random.default_rng(seed); w=Bulk(); C=[]; top=Vector((g.normal(0,.03),g.normal(0,.03),.62)); w.tube('bark',[(0,0,-.06),(g.normal(0,.008),g.normal(0,.008),trunk*.5),(top.x*.4,top.y*.4,trunk),tuple(top)],[.026,.019,.016,.006],n=7)
    for i in range(clumps):
        t=(i+.5)/clumps; a=i*2.399+g.uniform(-.4,.4); h=trunk+.12+(.94-trunk-.2)*t; r=spread*math.sin(min(1,.28+t*1.05)*math.pi*.92)**.8*g.uniform(.62,1.08); p=np.array([r*math.cos(a),r*math.sin(a),h+g.normal(0,.03)]); s=spread*g.uniform(.3,.5)*(1.05-.35*t); C.append((p,s))
        z0=trunk*.8+(h-trunk)*.45; b0=top*min(1,z0/.62); m=(Vector(p)+b0)*.5+Vector((0,0,-.02)); w.tube('bark',[tuple(b0),tuple(m),tuple(p)],[.009,.006,.002],n=5)
    vol=np.array([s**2 for _,s in C]); vol/=vol.sum(); P=[];Q=[];S=[]
    for (p,s),k in zip(C,vol):
        n=int(leaves*k); d=g.normal(size=(n,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); d[:,2]=np.where(d[:,2]<-.35,-d[:,2]*.6,d[:,2]); rr=g.uniform(.25,1,n)**.45; bump_=1+.22*np.sin(d[:,0]*7+seed)*np.sin(d[:,1]*6+s*50)+.16*np.sin(d[:,2]*11+seed*2)
        q=p+d*(s*rr*bump_)[:,None]*np.array([1,1,.78]); P.append(q); Q.append(d); S.append(np.clip(rr*.6+g.uniform(0,.4,n),0,1))
    P=np.concatenate(P); V,F=cards(P,np.concatenate(Q),size,size*.62,g); return plant_mesh(name,V,F,np.concatenate(S),w,leaf)
def conifer(name,seed,leaves=9000,size=.03,spread=.2,leaf='needle'):
    g=np.random.default_rng(seed); w=Bulk(); w.tube('bark',[(0,0,-.05),(0,0,.5),(g.normal(0,.006),0,.985)],[.018,.011,.002],n=6); P=[];Q=[];S=[]; rows=30; per=leaves/rows/8
    for i in range(rows):
        t=i/(rows-1); z=.1+.86*t; R_=spread*(1-t)**.82*g.uniform(.8,1.12)+.008; k=8 if t<.7 else 6
        for j in range(k):
            a=j*2*math.pi/k+i*1.3+g.uniform(-.25,.25); r=R_*g.uniform(.72,1.12); dr=r*g.uniform(.28,.5); tip=np.array([r*math.cos(a),r*math.sin(a),-dr+.3*dr*g.random()]); n=max(6,int(per*(1-t*.75)*1.35)); u=g.uniform(.12,1,n)**.8
            side=np.array([-math.sin(a),math.cos(a),0]); wd=.30*r*np.sin(np.clip(u*1.25,0,1)*math.pi*.9)+.004; q=np.array([0,0,z])+tip*u[:,None]*np.array([1,1,1])+side*(g.uniform(-1,1,n)*wd)[:,None]+g.normal(0,.004,(n,3)); q[:,2]+=.18*dr*np.sin(u*math.pi)-np.abs(g.normal(0,.008,n))
            P.append(q); Q.append(np.tile(tip/np.linalg.norm(tip),(n,1))*1.8+np.array([0,0,-.25])); S.append(np.clip(u*.7+g.uniform(0,.3,n),0,1))
    P=np.concatenate(P); V,F=cards(P,np.concatenate(Q),size,size*.34,g,.1); return plant_mesh(name,V,F,np.concatenate(S),w,leaf)
def shrub(name,seed,leaves=3200,size=.06,leaf='leaf'):
    g=np.random.default_rng(seed); C=[(np.array([g.normal(0,.22),g.normal(0,.22),g.uniform(.2,.5)]),g.uniform(.26,.42)) for _ in range(7)]; P=[];Q=[];S=[]
    for p,s in C:
        n=leaves//7; d=g.normal(size=(n,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); d[:,2]=np.abs(d[:,2])*1.0-.15; rr=g.uniform(.3,1,n)**.5; P.append(p+d*(s*rr*(1+.25*np.sin(d[:,0]*8+seed)*np.sin(d[:,1]*7)))[:,None]); Q.append(d); S.append(np.clip(rr*.6+g.uniform(0,.4,n),0,1))
    P=np.concatenate(P); P[:,2]=np.maximum(P[:,2],.0); V,F=cards(P,np.concatenate(Q),size,size*.6,g); w=Bulk(); return plant_mesh(name,V,F,np.concatenate(S),w,leaf)
def tuft(name,seed,n=14,h=.1,w=.0035,r=.05,mat_='grass'):
    g=random.Random(seed); V=[];F=[]
    for k in range(n):
        a=g.uniform(0,6.28); q=r*math.sqrt(g.random()); b=g.uniform(0,6.28); x,y=q*math.cos(b),q*math.sin(b); L=h*g.uniform(.5,1.15); be=L*g.uniform(.15,.75); ux,uy=math.cos(a)*w,math.sin(a)*w; bx,by=-math.sin(a)*be,math.cos(a)*be; k0=len(V)
        V+=[(x-ux,y-uy,-.02),(x+ux,y+uy,-.02),(x-ux*.75+bx*.3,y-uy*.75+by*.3,L*.6),(x+ux*.75+bx*.3,y+uy*.75+by*.3,L*.6),(x+bx,y+by,L*.95)]; F+=[(k0,k0+1,k0+3,k0+2),(k0+2,k0+3,k0+4)]
    me=D.meshes.new(name); me.from_pydata(V,[],F); me.materials.append(D.materials[mat_]); return me
def put(me,x,y,z,s=1.,r=None,sz=None,tilt=0.):
    o=link(D.objects.new('p',me)); o.location=(x,y,z); o.rotation_euler=(tilt*random.uniform(-1,1),tilt*random.uniform(-1,1),random.uniform(0,6.28) if r is None else r); o.scale=(s,s,sz or s); return o
def leafy(cols,trans=.42,rough=.5):
    def f(n):
        k=n('ShaderNodeAttribute',attribute_name='_leaf').outputs['Fac']; o=n('ShaderNodeObjectInfo').outputs['Random']; c=n.ramp(o,cols); c=n.times(c,n.ramp(k,[(0,.38),(.5,.8),(1,1.18)])); b=n.pbr(c,rough,**{'Specular IOR Level':.35}); return n('ShaderNodeMixShader',{0:trans,1:b,2:n('ShaderNodeBsdfTranslucent',{0:n.times(c,rgb('#e8f0a0'))}).outputs[0]}).outputs[0]
    return f
def scatter(host,protos,density,smin,smax,mask=None,seed=1,upright=True):
    """Puts small plants all over a mesh. mask: a point attribute that says how dense."""
    col=D.collections.new('s'); 
    for me in protos: col.objects.link(D.objects.new('x',me))
    G=D.node_groups.new('scatter','GeometryNodeTree'); G.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry'); G.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry'); t=N(G); i=t('NodeGroupInput'); o=t('NodeGroupOutput')
    d=density
    if mask: a=t('GeometryNodeInputNamedAttribute',data_type='FLOAT'); a.inputs[0].default_value=mask; d=t.m('MULTIPLY',a.outputs[0],density)
    p=t('GeometryNodeDistributePointsOnFaces',{'Mesh':i.outputs[0],'Density':d,'Seed':seed}); c=t('GeometryNodeCollectionInfo'); c.inputs[0].default_value=col; c.inputs[1].default_value=True; c.inputs[2].default_value=True
    def rnd(kind,a,b):
        n=t('FunctionNodeRandomValue',data_type=kind); L=[q for q in n.inputs if q.name in('Min','Max') and q.enabled]; L[0].default_value=a; L[1].default_value=b; return [q for q in n.outputs if q.enabled][0]
    ip=t('GeometryNodeInstanceOnPoints',{'Points':p.outputs[0],'Instance':c.outputs[0],'Pick Instance':True,'Rotation':rnd('FLOAT_VECTOR',(-.12,-.12,0),(.12,.12,6.28)),'Scale':rnd('FLOAT',smin,smax)}); G.links.new(ip.outputs[0],o.inputs[0])
    m=D.objects.new('scatter',host.data.copy()); link(m); m.matrix_world=host.matrix_world; m.modifiers.new('s','NODES').node_group=G; return m
# ---------- the camera side: physical sky, and AgX for the finished picture
def sky(sc,elev,rot,k,**kw):
    w=D.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes.clear(); n=N(w.node_tree); t=n('ShaderNodeTexSky',sky_type='MULTIPLE_SCATTERING',sun_disc=False,sun_elevation=math.radians(elev),sun_rotation=math.radians(rot),**kw); return n,t
def sunlamp(v,e,c,a):
    l=D.lights.new('s','SUN'); l.energy=e; l.color=rgb(c)[:3]; l.angle=math.radians(a); o=link(D.objects.new('s',l)); o.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler(); return o
def cycles(s,spp,noise_=.025):
    s.render.engine='CYCLES'; q=s.cycles; q.device='CPU'; q.samples=spp; q.use_adaptive_sampling=True; q.adaptive_threshold=noise_; q.use_denoising=True; q.denoiser='OPENIMAGEDENOISE'; q.denoising_prefilter='ACCURATE'; q.max_bounces=8; q.diffuse_bounces=4; q.glossy_bounces=3; q.transmission_bounces=6; q.transparent_max_bounces=12; q.sample_clamp_indirect=8; q.caustics_reflective=False; q.caustics_refractive=False
    s.view_settings.view_transform='Raw'; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; s.render.resolution_percentage=100
