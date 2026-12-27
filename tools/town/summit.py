"""The town of the first screens: BotWeb's buildings on one hill, path traced on nothing, so sky, words and clouds can lie behind and in front of it.
`--mode day|night` renders the town, `--mode light --lit 2` only what one building's windows add."""
from lib import *
import argparse, json, numpy as np
from mathutils import Matrix
P=argparse.ArgumentParser(); P.add_argument('--w',type=int,default=900); P.add_argument('--spp',type=int,default=48); P.add_argument('--out',default='work/s.exr'); P.add_argument('--mode',default='day'); P.add_argument('--lit',default='1'); P.add_argument('--where',action='store_true')
A=P.parse_args(sys.argv[1:]); NI=A.mode=='night'; ONLY=A.mode=='light'
bpy.ops.wm.open_mainfile(filepath=os.getcwd()+'/work/town.blend'); s=bpy.context.scene; D=bpy.data
info={int(k):v for k,v in json.load(open('work/info.json')).items()}; LIT=[int(q) for q in A.lit.split(',')]
random.seed(4); R=random.uniform
# ---------- where everything stands: building, x, y, height of its ground, turn
PUT=[(1,0,1.5,8.2,0),            # the hall, on top
 (2,-11.6,-5.2,2.7,5),           # school
 (3,10.6,-6.0,2.5,-7),           # food bank
 (4,8.0,.6,5.9,-6),              # shelter
 (5,-1.6,-9.6,1.1,3),            # the garden's glass house
 (16,-6.4,-.2,6.2,8),(29,-10.2,1.6,5.4,10),(20,-14.2,1.2,3.8,14),(18,-18.4,-3.2,1.9,16),
 (32,12.8,1.8,4.7,-12),(33,16.0,-2.6,2.7,-16),(34,18.9,-5.6,1.2,-20),
 (62,-4.9,6.4,8.8,6),(92,5.6,6.6,8.4,-8),(66,-9.4,6.6,7.0,10),(74,10.2,6.0,6.6,-12),(109,-13.6,6.4,4.9,14),(112,14.6,6.2,4.6,-14),
 (46,-17.6,2.8,2.6,16),(30,18.6,1.4,2.4,-18)]
TERR=[(-6.6,2.75),(-5.45,4.25),(-4.3,5.8),(-3.2,7.2)]; TX,TW=-3.0,3.5   # the community garden climbs the slope behind its glass house
STEPS=(0,-3.4,8.1,0.9,-12.6,1.0)
src=D.objects['town_a']; me=src.data; nv=len(me.vertices)
co=np.empty(nv*3,'f4'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); inf=np.empty(nv*3,'f4'); me.attributes['_info'].data.foreach_get('vector',inf); ids_=np.rint(inf.reshape(-1,3)[:,0]).astype(int)
nm=[m.name.split('.')[0] for m in me.materials]
for t in('b','t'): D.objects.remove(D.objects['town_'+t])
keep={p[0] for p in PUT}; M={}
for i,x,y,z,r in PUT:
    c=Vector(info[i]['c']); M[i]=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r-info[i]['r']),4,'Z')@Matrix.Translation(-c)
for i in keep:
    k=ids_==i; m=np.array(M[i]); co[k]=co[k]@m[:3,:3].T+m[:3,3]
me.vertices.foreach_set('co',co.ravel()); 
bm=bmesh.new(); bm.from_mesh(me); lay=bm.verts.layers.float_vector['_info']; bmesh.ops.delete(bm,geom=[v for v in bm.verts if int(round(v[lay][0])) not in keep],context='VERTS'); bm.to_mesh(me); bm.free(); me.update()
def link(o): bpy.context.collection.objects.link(o); return o
# ---------- the hill: terraces under the buildings, rock where it falls away
def hill(X,Y):
    from mathutils import noise as Q
    r=np.sqrt((X/20)**2+(np.where(Y<0,Y/13.2,Y/12.5))**2)
    z=9.0*np.clip(1-r**1.55,-3.2,1)-np.clip(r-1.02,0,1)*26
    n=np.vectorize(lambda a,b:Q.fractal(Vector((a*.22,b*.22,3.1)),1.0,2.0,5))(X,Y); rg=np.vectorize(lambda a,b:Q.ridged_multi_fractal(Vector((a*.3,b*.3,7.7)),.9,2.1,6,1.,2.))(X,Y)
    out=np.clip((r-.86)/.3,0,1); z=z+n*(.35+1.1*out)-out*rg*1.3+out*1.0
    for i,x,y,h,t in PUT:
        w,d,_=info[i]['size']; w,d=w/2+.75,d/2+(1.3 if i==1 else .8); a=math.radians(t); u=(X-x)*math.cos(a)+(Y-y)*math.sin(a); v=-(X-x)*math.sin(a)+(Y-y)*math.cos(a)
        e=np.maximum(np.abs(u)-w,np.abs(v+(.5 if i==1 else .2))-d); k=np.clip(1-e/.55,0,1); k=k*k*(3-2*k); z=z*(1-k)+(h-.02)*k
    for y,h in TERR:
        e=np.maximum(np.abs(X-TX)-TW,np.abs(Y-y)-.55); k=np.clip(1-e/.3,0,1); z=z*(1-k)+(h-.02)*k
    x,y0,z0,_,y1,z1=STEPS; t=np.clip((y0-Y)/(y0-y1),0,1); k=np.clip(1-(np.abs(X-x-path(Y))-1.25)/.5,0,1)*((Y<y0+.4)&(Y>y1-1)); return z*(1-k)+(z0+(z1-z0)*t-.12)*k
def path(Y): return 3.4*np.exp(-((Y+9.2)/3.0)**2)   # the way up bends round the glass house
nx,ny=420,320; gx,gy=np.meshgrid(np.linspace(-27,27,nx),np.linspace(-19,18,ny)); gz=hill(gx,gy)
i=np.arange(nx*ny).reshape(ny,nx); F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
gm=D.meshes.new('hill'); gm.from_pydata(np.stack([gx,gy,gz],-1).reshape(-1,3).tolist(),[],F.tolist()); gm.update(); gm.polygons.foreach_set('use_smooth',[True]*len(gm.polygons)); link(D.objects.new('hill',gm))
def ground(x,y): 
    a=(x+27)/54*(nx-1); b=(y+19)/37*(ny-1); return float(gz[int(round(b)),int(round(a))])
# ---------- materials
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
    def ramp(s,f,stops):
        n=s('ShaderNodeValToRGB',{0:f}); e=n.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=rgb(c) if isinstance(c,str) else (c,c,c,1)
        return n.outputs[0]
def material(name,build):
    m=D.materials.get(name) or D.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); n=N(m.node_tree); n('ShaderNodeOutputMaterial',{0:build(n)}); m.cycles.emission_sampling='FRONT' if name=='glass' else 'NONE'; return m
geo=lambda n:n('ShaderNodeNewGeometry')
def ids(n): return n('ShaderNodeSeparateXYZ',{0:n('ShaderNodeAttribute',attribute_name='_info').outputs['Vector']}).outputs[0]
def rnd(n,k=0): return n('ShaderNodeTexWhiteNoise',{'W':n.m('ADD',n.m('ROUND',ids(n)),k)},noise_dimensions='1D').outputs[0]
def among(n,L):
    i=ids(n); t=0
    for q in L: t=n.m('ADD',t,n.m('COMPARE',i,q,.3))
    return t
def mixc(n,f,a,b): return n('ShaderNodeMix',{0:f,6:rgb(a) if isinstance(a,str) else a,7:rgb(b) if isinstance(b,str) else b},data_type='RGBA').outputs[2]
def times(n,a,k): return n('ShaderNodeMix',{0:1.0,6:a,7:k},data_type='RGBA',blend_type='MULTIPLY').outputs[2]
def noise_(n,sc,det=4,vec=None): return n('ShaderNodeTexNoise',{'Vector':vec or geo(n).outputs['Position'],'Scale':sc,'Detail':det}).outputs[0]
def pbr(n,c,rough,h=None,dist=.01,k=1,**kw):
    i={'Base Color':c if isinstance(c,bpy.types.NodeSocket) else rgb(c),'Roughness':rough,**kw}
    if h is not None: i['Normal']=n('ShaderNodeBump',{'Height':h,'Distance':dist,'Strength':k}).outputs[0]
    return n('ShaderNodeBsdfPrincipled',i).outputs[0]
def wall(n):
    c=n.ramp(rnd(n,3),[(0,'#efe6d8'),(.3,'#e3d3bd'),(.5,'#c9d2da'),(.7,'#f1ebe0'),(1,'#dcbfa6')]); c=mixc(n,among(n,[1]),c,'#f6ead2')
    c=times(n,c,n.ramp(noise_(n,1.6,6),[(.3,.86),(.65,1.0)])); z=n('ShaderNodeSeparateXYZ',{0:geo(n).outputs['Position']}).outputs[2]; f=n.m('FRACT',n.m('DIVIDE',z,.105))
    return pbr(n,times(n,c,n.ramp(f,[(0,.7),(.1,1.0)])),.6,n.m('SUBTRACT',1,f),.02,.7)
def roof(n):
    q=n('ShaderNodeSeparateXYZ',{0:geo(n).outputs['Position']}).outputs; u=n('ShaderNodeCombineXYZ',{0:n.m('ADD',q[0],n.m('MULTIPLY',q[1],.7)),1:n.m('MULTIPLY',q[2],1.55)}).outputs[0]
    b=n('ShaderNodeTexBrick',{'Vector':u,'Color1':(.7,.7,.7,1),'Color2':(1.15,1.15,1.15,1),'Mortar':(.35,.35,.35,1),'Scale':1,'Mortar Size':.012,'Mortar Smooth':.3,'Brick Width':.2,'Row Height':.13},offset=.5)
    c=n.ramp(rnd(n,7),[(0,'#3c4a6b'),(.4,'#4a5878'),(.7,'#33415f'),(1,'#55607c')]); return pbr(n,times(n,c,b.outputs[0]),.45,b.outputs[1],-.02,.7)
def glass(n):
    k=n.ramp(noise_(n,1.4,2),[(.3,.6),(.7,1.25)]); e=n('ShaderNodeEmission',{0:rgb('#ffb14f'),1:n.m('MULTIPLY',k,n.m('SUBTRACT',9,n.m('MULTIPLY',among(n,[5]),7.9)))})
    a=n('ShaderNodeMixShader',{0:among(n,LIT),1:pbr(n,'#1a2436',.06,noise_(n,2.5,1),.01,.2),2:e.outputs[0]}).outputs[0]; q=n('ShaderNodeSeparateXYZ',{0:geo(n).outputs['Position']}).outputs
    bars=n.m('MULTIPLY',among(n,[5]),n.m('MAXIMUM',n.m('LESS_THAN',n.m('FRACT',n.m('MULTIPLY',q[0],2.1)),.13),n.m('LESS_THAN',n.m('FRACT',n.m('MULTIPLY',q[2],1.7)),.1)))   # the glass house has its panes
    return n('ShaderNodeMixShader',{0:bars,1:a,2:pbr(n,'#f7f1e6',.5)}).outputs[0]
def flat(c,r,sc=3,amt=.25,bump=.01): return lambda n: pbr(n,times(n,rgb(c),n.ramp(noise_(n,sc,6),[(.3,1-amt),(.7,1+amt*.4)])),r,noise_(n,sc*9,4),bump,.5)
def land(n):
    g=geo(n); up=n('ShaderNodeSeparateXYZ',{0:g.outputs['Normal']}).outputs[2]; z=n('ShaderNodeSeparateXYZ',{0:g.outputs['Position']}).outputs[2]
    grass=mixc(n,n.ramp(noise_(n,.5,8),[(.35,0.),(.65,1.)]),'#46653f','#7d8f4a'); st=noise_(n,1.1,9,n('ShaderNodeMapping',{0:g.outputs['Position'],'Scale':(1.6,1.6,1.9)}).outputs[0]); rock=mixc(n,n.ramp(st,[(.35,0.),(.68,1.)]),'#8d8a98','#b9b0b4')
    f=n.ramp(n.m('ADD',up,n.m('MULTIPLY',noise_(n,2.5,4),.18)),[(.5,0.),(.7,1.)]); return pbr(n,mixc(n,f,rock,grass),.92,n.m('ADD',st,n.m('MULTIPLY',noise_(n,9,5),.25)),.16,.8)
def leaf(n):
    c=n.ramp(n('ShaderNodeObjectInfo').outputs['Random'],[(0,'#4a7a4e'),(.5,'#6c9450'),(.86,'#94a855'),(1,'#e0b65a')]); return n('ShaderNodeMixShader',{0:.35,1:pbr(n,c,.6),2:n('ShaderNodeBsdfTranslucent',{0:c}).outputs[0]}).outputs[0]
def letter(n): return n('ShaderNodeMixShader',{0:among(n,LIT),1:pbr(n,'#f3ead9',.5),2:n('ShaderNodeEmission',{0:rgb('#ffe0ac'),1:2.2}).outputs[0]}).outputs[0]
def stone(n):
    q=n('ShaderNodeSeparateXYZ',{0:geo(n).outputs['Position']}).outputs; b=n('ShaderNodeTexBrick',{'Vector':n('ShaderNodeCombineXYZ',{0:n.m('ADD',q[0],q[1]),1:q[2]}).outputs[0],'Color1':(.7,.7,.7,1),'Color2':(1.1,1.1,1.1,1),'Mortar':(.45,.45,.45,1),'Scale':1,'Mortar Size':.015,'Brick Width':.5,'Row Height':.2}); return pbr(n,times(n,rgb('#d9cfc2'),b.outputs[0]),.8,b.outputs[1],-.03,.8)
for k,f in dict(wall=wall,roof=roof,glass=glass,trim=flat('#f7f1e6',.5,2.5,.12,.004),land=land,road=flat('#b7a892',.8),leaf=leaf,letter=letter,stone=stone,water=flat('#26343c',.1),coat=flat('#8a5a36',.8),cloth=flat('#343c4a',.8),skin=flat('#a87858',.6),screen=flat('#111',.4) if 0 else flat('#111111',.4)).items(): material(k,f)
gm.materials.append(D.materials['land']); ST=D.materials['stone']
def boxm(x0,x1,y0,y1,z0,z1,m,mx=None):
    v=[(a,b,c) for a in(x0,x1) for b in(y0,y1) for c in(z0,z1)]; o=obj('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)],m,False)
    if mx: o.matrix_world=mx
    return o
# terraces: a wall and a low parapet in front of every building
for i,x,y,h,t in PUT:
    w,d,_=info[i]['size']; mx=Matrix.Translation((x,y,h))@Matrix.Rotation(math.radians(t),4,'Z'); a=w/2+.62; b=-(d/2)-(1.75 if i==1 else .95)
    if i==5: continue
    boxm(-a,a,b,b+.3,-2.6,.02,ST,mx)
    if i==1: boxm(-a,-1.3,b,b+.16,0,.34,ST,mx); boxm(1.3,a,b,b+.16,0,.34,ST,mx)
    else: boxm(-a,a,b,b+.14,0,.26,ST,mx)
for y,h in TERR: boxm(TX-TW,TX+TW-(.5 if y<-5 else .9),y-.72,y-.5,h-1.9,h+.06,ST)
# the steps up to the hall
x,y0,z0,_,y1,z1=STEPS; n_=44
for k in range(n_):
    t=(k+.5)/n_; y=y0+(y1-y0)*t; z=z0+(z1-z0)*t; c=float(path(np.array(y))); boxm(c-1.05,c+1.05,y-(y0-y1)/n_*.62,y+(y0-y1)/n_*.62,z-1,z,ST)
# ---------- trees
bmc=bmesh.new(); trunks=[]
def crown(p,rx,rz,amp,seed):
    q=bmesh.new(); bmesh.ops.create_icosphere(q,subdivisions=3,radius=1)
    for v in q.verts:
        c=v.co.copy(); k=1+amp*noise.noise(c*1.7+Vector((seed,seed*.3,0)))*1.5+amp*.6*noise.noise(c*4+Vector((0,seed,0))); low=max(0,-c.z)*.3; v.co=Vector((c.x*rx*k,c.y*rx*k,c.z*rz*k*(1-low)))+p
    m_=D.meshes.new('c'); q.to_mesh(m_); q.free(); bmc.from_mesh(m_); D.meshes.remove(m_)
def tree(x,y,k,kind):
    z=ground(x,y)-.1; e=R(0,99); trunks.append((x,y,z,k))
    if kind=='c':
        for j in range(5): t=j/4; crown(Vector((x,y,z+k*(.7+t*2.3))),k*(.62*(1-t)**.8+.09),k*.42,.3,e+j)
    else:
        for j in range(5): a=j*2.4+e; t=j/4; ro=k*(.42*(1-t)**.7); crown(Vector((x+ro*math.cos(a),y+ro*math.sin(a),z+k*(1.05+.85*t))),k*R(.42,.52)*(1.1-.25*t),k*R(.4,.5),.34,e+j*3)
def clear(x,y,m=.55):
    for i,a,b,h,t in PUT:
        w,d,_=info[i]['size']; q=math.radians(t); u=(x-a)*math.cos(q)+(y-b)*math.sin(q); v=-(x-a)*math.sin(q)+(y-b)*math.cos(q)
        if abs(u)<w/2+m and -d/2-1.3-m<v<d/2+m: return False
        if abs(u)<w/2-.1 and -d/2-3.2<v<0 and i in(1,2,3,4,5): return False   # nothing stands in front of the ones that matter
    if abs(x-TX)<TW+.4 and -8<y<-2.6: return False
    if abs(x-8.4)<3.4 and -5.6<y<0: return False   # the shelter's sign stays readable
    return not(abs(x-float(path(np.array(y))))<1.7 and -13.4<y<-2)
for y,h in TERR:
    x=TX-TW+.4
    while x<TX+TW-1.2:
        crown(Vector((x,y+R(-.1,.15),h+.12)),R(.2,.34),R(.2,.36),.3,R(0,99)); x+=R(.34,.52)
got=[]; tries=0
while len(got)<170 and tries<9000:
    tries+=1; x,y=R(-21,21),R(-12.5,11); r=math.hypot(x/20.5,y/13)
    if r>(.93 if y>-9 else 1.04) or not clear(x,y) or any(math.hypot(x-a,y-b)<1.05 for a,b in got): continue
    got.append((x,y)); tree(x,y,R(.5,1.05)*(1.2 if y>3 else .85),'c' if random.random()<.42 else 'r')
for k in range(46):   # shrubs along the edge, above the clouds
    a=R(3.5,5.95); x,y=19.2*math.cos(a)*R(.9,1.02),13.0*math.sin(a)*R(.9,1.02)
    if clear(x,y,.3): crown(Vector((x,y,ground(x,y)+.1)),R(.35,.75),R(.3,.6),.32,R(0,99))
cr=D.meshes.new('crowns'); bmc.to_mesh(cr); bmc.free(); cr.materials.append(D.materials['leaf']); cro=link(D.objects.new('crowns',cr))
for x,y,z,k in trunks: boxm(x-.05*k,x+.05*k,y-.05*k,y+.05*k,z-.3,z+1.1*k,D.materials['road'])
lm=D.meshes.new('leafq'); lm.from_pydata([(-.5,0,0),(0,-.32,.05),(.5,0,0),(0,.32,.05)],[],[(0,1,2,3)]); lo=link(D.objects.new('leafq',lm)); lo.hide_render=True; lm.materials.append(D.materials['leaf']); lo.location=(0,-999,0)
T_=D.node_groups.new('leaves','GeometryNodeTree'); T_.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry'); T_.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry'); t=N(T_)
ti=t('NodeGroupInput'); to=t('NodeGroupOutput'); d_=t('GeometryNodeDistributePointsOnFaces',{'Mesh':ti.outputs[0],'Density':150.}); oi=t('GeometryNodeObjectInfo'); oi.inputs[0].default_value=lo
def rand(kind,a,b):
    n_=t('FunctionNodeRandomValue',data_type=kind); L=[q for q in n_.inputs if q.name in('Min','Max') and q.enabled]; L[0].default_value=a; L[1].default_value=b; return [q for q in n_.outputs if q.enabled][0]
sp=t('GeometryNodeSetPosition',{'Geometry':d_.outputs[0],'Offset':rand('FLOAT_VECTOR',(-.07,)*3,(.07,)*3)}); ip=t('GeometryNodeInstanceOnPoints',{'Points':sp.outputs[0],'Instance':oi.outputs['Geometry'],'Rotation':rand('FLOAT_VECTOR',(0,0,0),(6.28,6.28,6.28)),'Scale':rand('FLOAT',.08,.18)}); T_.links.new(ip.outputs[0],to.inputs[0]); cro.modifiers.new('l','NODES').node_group=T_
# ---------- signs
for t_,x,y,z,r,w,h,i in json.load(open('work/signs.json')):
    if i not in M or t_=='YOU?': continue
    c=D.curves.new('t','FONT'); c.body=t_; c.align_x='CENTER'; c.align_y='CENTER'; c.size=min(h*.72,w/len(t_)*1.25); c.extrude=.008; c.space_character=1.1; o=link(D.objects.new('t',c)); o.matrix_world=M[i]@Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Rotation(math.pi/2,4,'X'); c.materials.append(D.materials['letter'])
# ---------- light: low sun from the left, a wide sky. At night a moon from the same side.
w=D.worlds.new('w'); s.world=w; w.use_nodes=True; n=N(w.node_tree); w.node_tree.nodes.clear(); d=n('ShaderNodeSeparateXYZ',{0:n('ShaderNodeTexCoord').outputs['Generated']}).outputs
el=n.m('MULTIPLY_ADD',d[2],.5,.5); sky=n.ramp(el,[(0,'#f4c9cf'),(.44,'#ffd2b8'),(.5,'#ffc9a6'),(.6,'#c9b4e6'),(.8,'#7f97e6'),(1,'#5a78d6')] if not NI else [(0,'#3c4c8c'),(.45,'#3f4f92'),(.55,'#2c3a78'),(1,'#141f4c')])
n('ShaderNodeOutputWorld',{0:n('ShaderNodeBackground',{0:sky,1:0 if ONLY else .55 if NI else .5}).outputs[0]})
def sun(v,e,c,a):
    l=D.lights.new('s','SUN'); l.energy=e; l.color=rgb(c)[:3]; l.angle=a; o=link(D.objects.new('s',l)); o.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler()
if not ONLY: sun((-.78,-.52,.36),1.0 if NI else 6.2,'#9fb6ff' if NI else '#ffc08e',.05)
def pt(loc,e,r=.2):
    l=D.lights.new('p','POINT'); l.energy=e; l.color=rgb('#ffae58')[:3]; l.shadow_soft_size=r; link(D.objects.new('p',l)).location=loc
for i,x,y,h,t in PUT:
    if i not in LIT: continue
    W_,D_,H_=info[i]['size']; mx=Matrix.Translation((x,y,h))@Matrix.Rotation(math.radians(t),4,'Z')
    if i==1:
        a=M[1]; pt(a@Vector((.6,-.25,7.0)),85,.15); pt(a@Vector((.6,-4.0,1.5)),50); l=D.lights.new('s','SPOT'); l.energy=1500; l.color=rgb('#ffb060')[:3]; l.spot_size=1.2; l.spot_blend=1; l.shadow_soft_size=.3; o=link(D.objects.new('s',l)); o.location=a@Vector((-2.6,-7.2,.7)); o.rotation_euler=(a@Vector((.5,-1.2,4.4))-o.location).to_track_quat('-Z','Y').to_euler()
    elif i==5: pt(mx@Vector((.7,0,.9)),30,.5)
    for e in(-1,1): pt(mx@Vector((e*W_*.27,-D_/2-.75,.9)),20*W_/3.4,.3)
# ---------- camera
cam=D.cameras.new('c'); o=link(D.objects.new('c',cam)); s.camera=o; cam.clip_end=500; cam.sensor_fit='HORIZONTAL'; o.location=(0,-92,9.5); o.rotation_euler=(math.pi/2,0,0); W3,H3=48.,30.; cam.angle=2*math.atan(W3/2/92); ASP=W3/H3; cam.shift_y=(5.2-9.5)/W3
s.render.resolution_x=A.w; s.render.resolution_y=round(A.w/ASP); s.render.resolution_percentage=100
if A.where:
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); f=lambda p:(lambda q:[round(q.x,4),round(1-q.y,4)])(wv(s,o,p)); a=M[1]; e=f(a@Vector((.6,-.25,5.32))); g=f(a@Vector((.6+.45,-.25,5.32)))
    print(json.dumps(dict(ratio=ASP,tops={i:f(Vector((x,y-info[i]['size'][1]/2*0,h+info[i]['size'][2]))) for i,x,y,h,t in PUT},clock=e+[round(g[0]-e[0],4)],spire=f(a@Vector((.6,-.25,9.7)))))); sys.exit()
if ONLY:
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); Q=[]
    for i,x,y,h,t in PUT:
        if i in LIT: W_,D_,H_=info[i]['size']; m=max(W_,D_)*.7+1.8; Q+=[wv(s,o,Vector((x+a,y+b,h+c))) for a in(-m,m) for b in(-m,m) for c in(-3,H_+.8)]
    g=lambda v,n_:max(0,min(n_,round(v*n_/8)*8)); w_,h_=A.w,s.render.resolution_y; x0,x1,y0,y1=g(min(q.x for q in Q),w_),g(max(q.x for q in Q),w_),g(min(q.y for q in Q),h_),g(max(q.y for q in Q),h_)
    s.render.use_border=True; s.render.use_crop_to_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=(x0+.01)/w_,(x1+.01)/w_,(y0+.01)/h_,(y1+.01)/h_
    json.dump([x0,h_-y1,x1-x0,y1-y0],open(A.out.replace('.exr','.json'),'w'))
s.render.film_transparent=True; s.render.engine='CYCLES'; q=s.cycles; q.samples=A.spp; q.use_adaptive_sampling=True; q.adaptive_threshold=.02; q.use_denoising=True; q.denoiser='OPENIMAGEDENOISE'; q.max_bounces=5; q.diffuse_bounces=2; q.glossy_bounces=2; q.sample_clamp_indirect=6; q.caustics_reflective=False
s.view_settings.view_transform='Raw'; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; render(os.path.abspath(A.out))
