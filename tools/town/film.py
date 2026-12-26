"""The first picture on the page: the same town, seen across still water at five in the evening. Path traced, unlike the live town."""
import sys, os, json
import numpy as np
from lib import *
import argparse

P=argparse.ArgumentParser(); P.add_argument('--w',type=int,default=960); P.add_argument('--h',type=int,default=540); P.add_argument('--spp',type=int,default=40); P.add_argument('--out',default='work/t.exr')
P.add_argument('--cam',default='wide'); P.add_argument('--lit',default='hall'); P.add_argument('--wave',type=float,default=0); P.add_argument('--only',action='store_true')
A=P.parse_args(sys.argv[1:])
CAM={'wide':((-9,-52,2.6),(-4.8,0,6.0),36,20.5,(0,.0)),'tall':((-6,-58,2.6),(1.1,0,7.35),30,0,(0,0))}
bpy.ops.wm.open_mainfile(filepath=os.getcwd()+'/work/town.blend'); s=bpy.context.scene; D=bpy.data
info=json.load(open('work/info.json')); ID={v['name']:int(k) for k,v in info.items() if v['name']!='house'}; HALL=ID['hall']
lit=[HALL] if A.lit=='hall' else [int(q) for q in A.lit.split(',')]
D.objects.remove(D.objects['town_b'])
town=D.objects['town_a']; SHORE=-8.7
bm=bmesh.new(); bm.from_mesh(town.data)
lay=bm.verts.layers.float_vector['_info']
kill={ID['shelter'],ID.get('screen0',-9),ID['stake'],ID['string']}
bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<SHORE-.1 and int(v[lay][1]) not in(4,5,8) or int(v[lay][0]) in kill],context='VERTS')
r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,SHORE,0),plane_no=(0,-1,0),clear_outer=True)
bm.to_mesh(town.data); bm.free()
def link(o): bpy.context.collection.objects.link(o); return o
# ---- fog and light shared by every material. Fog depends on where a point is, so reflections carry it too.
G=D.node_groups.new('air','ShaderNodeTree'); G.interface.new_socket('S',in_out='INPUT',socket_type='NodeSocketShader'); G.interface.new_socket('S',in_out='OUTPUT',socket_type='NodeSocketShader')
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
g=N(G); gi=g('NodeGroupInput'); go=g('NodeGroupOutput'); pos=g('ShaderNodeSeparateXYZ',{0:g('ShaderNodeNewGeometry').outputs['Position']}); x,y,z=pos.outputs
far=g.m('MAXIMUM',g.m('ADD',y,-2),0); low=g.m('EXPONENT',g.m('MULTIPLY',z,-.10))
wisp=g('ShaderNodeTexNoise',{'Vector':g('ShaderNodeMapping',{0:g('ShaderNodeNewGeometry').outputs['Position'],'Scale':(.05,.09,.3)}).outputs[0],'Scale':1,'Detail':3}).outputs[0]
dens=g.m('ADD',g.m('MULTIPLY',far,.0034),g.m('MULTIPLY',g.m('MULTIPLY',far,low),g.m('MULTIPLY',g.ramp(wisp,[(.38,.15),(.68,1.)]),.034)))
fog=g.m('MULTIPLY',g.m('SUBTRACT',1,g.m('EXPONENT',g.m('MULTIPLY',dens,-1))),.93)
warm=g.m('EXPONENT',g.m('MULTIPLY',g.m('POWER',g.m('DIVIDE',g.m('SUBTRACT',x,g.m('ADD',6,g.m('MULTIPLY',y,.12))),g.m('ADD',32,g.m('MULTIPLY',far,.45))),2),-1))
col=g('ShaderNodeMix',{0:warm,6:rgb('#8f9acb'),7:rgb('#f0b2b4')},data_type='RGBA').outputs[2]
em=g('ShaderNodeEmission',{0:col,1:0 if A.only else .78})
mx=g('ShaderNodeMixShader',{0:fog,1:gi.outputs[0],2:em.outputs[0]}); G.links.new(mx.outputs[0],go.inputs[0])
def material(name,build,air=True):
    m=D.materials.get(name) or D.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); n=N(m.node_tree); sh=build(n)
    a=m.node_tree.nodes.new('ShaderNodeGroup'); a.node_tree=G; m.node_tree.links.new(sh,a.inputs[0])
    if not air: m.node_tree.links.remove(a.inputs[0].links[0])
    o=n('ShaderNodeOutputMaterial',{0:a.outputs[0] if air else sh}); m.cycles.emission_sampling='FRONT' if name=='glass' else 'NONE'; return m
def ids(n): q=n('ShaderNodeSeparateXYZ',{0:n('ShaderNodeAttribute',attribute_name='_info').outputs['Vector']}); return q.outputs[0]
def geo(n): return n('ShaderNodeNewGeometry')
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
    c=n.ramp(rnd(n),[(0,'#8f8b86'),(.2,'#a79d90'),(.4,'#7f8a8f'),(.6,'#b3aa9d'),(.8,'#8d9689'),(1,'#a58f80')]); c=mixc(n,among(n,[HALL]),c,'#e9d3a8')
    w=noise_(n,1.6,6); c=times(n,c,n.ramp(w,[(.3,.72),(.65,1.0)]))
    z=n('ShaderNodeSeparateXYZ',{0:geo(n).outputs['Position']}).outputs[2]; f=n.m('FRACT',n.m('DIVIDE',z,.105)); h=n.m('SUBTRACT',1,f)
    c=times(n,c,n.ramp(f,[(0,.55),(.1,1.0)]))
    return pbr(n,c,.62,h,.02,.8)
def roof(n):
    g_=geo(n).outputs['Position']; q=n('ShaderNodeSeparateXYZ',{0:g_}).outputs; u=n('ShaderNodeCombineXYZ',{0:n.m('ADD',q[0],n.m('MULTIPLY',q[1],.7)),1:n.m('MULTIPLY',q[2],1.55)}).outputs[0]
    b=n('ShaderNodeTexBrick',{'Vector':u,'Color1':(.62,.62,.62,1),'Color2':(1.15,1.15,1.15,1),'Mortar':(.25,.25,.25,1),'Scale':1,'Mortar Size':.012,'Mortar Smooth':.3,'Brick Width':.2,'Row Height':.13},offset=.5)
    c=n.ramp(rnd(n,7),[(0,'#33363c'),(.35,'#413c3b'),(.65,'#2d3640'),(1,'#463a36')]); c=times(n,c,b.outputs[0]); c=times(n,c,n.ramp(noise_(n,2.2,5),[(.3,.7),(.7,1.15)]))
    return pbr(n,c,.5,b.outputs[1],-.02,.7)
def glass(n):
    on=among(n,lit); q=geo(n).outputs['Position']; k=n.ramp(noise_(n,1.4,2),[(.3,.55),(.7,1.25)])
    e=n('ShaderNodeEmission',{0:rgb('#ffb45e'),1:n.m('MULTIPLY',k,13)}); d=pbr(n,'#0b1016',.06,noise_(n,2.5,1),.01,.25)
    return n('ShaderNodeMixShader',{0:on,1:d,2:e.outputs[0]}).outputs[0]
def flat(c,r,sc=3,amt=.25,bump=.01): return lambda n: pbr(n,times(n,rgb(c),n.ramp(noise_(n,sc,6),[(.3,1-amt),(.7,1+amt*.4)])),r,noise_(n,sc*9,4),bump,.5)
def land(n):
    c=mixc(n,n.ramp(noise_(n,.35,8),[(.35,0.),(.65,1.)]),'#39483a','#4c573f'); return pbr(n,c,.95,noise_(n,9,6),.08,.7)
def road(n):
    q=geo(n).outputs['Position']; v=n('ShaderNodeTexVoronoi',{'Vector':q,'Scale':3.4},feature='DISTANCE_TO_EDGE').outputs[0]
    wet=n.ramp(noise_(n,.5,3),[(.4,.12),(.6,.5)]); return pbr(n,times(n,rgb('#7a736b'),n.ramp(noise_(n,2,4),[(.3,.6),(.7,1.)])),wet,n.ramp(v,[(0,0.),(.08,1.)]),.02,.6)
def leaf(n):
    r_=n('ShaderNodeObjectInfo').outputs['Random']; c=n.ramp(r_,[(0,'#2c3a26'),(.5,'#46522f'),(.85,'#5f5a2f'),(1,'#7a5a2e')])
    a=pbr(n,c,.6); t=n('ShaderNodeBsdfTranslucent',{0:c}).outputs[0]; return n('ShaderNodeMixShader',{0:.3,1:a,2:t}).outputs[0]
def letter(n):
    on=among(n,lit); return n('ShaderNodeMixShader',{0:on,1:pbr(n,'#e8e0cf',.5),2:n('ShaderNodeEmission',{0:rgb('#ffe0ac'),1:2.4}).outputs[0]}).outputs[0]
for k,f in dict(wall=wall,roof=roof,glass=glass,trim=flat('#d9d2c4',.5,2.5,.2,.004),land=land,road=road,leaf=leaf,letter=letter,water=flat('#26343c',.05,.3,.1),coat=flat('#8a5a36',.8),cloth=flat('#343c4a',.8),skin=flat('#a87858',.6),screen=flat('#111111',.4)).items(): material(k,f)
# ---- leaves on the trees
lm=D.meshes.new('leafq'); lm.from_pydata([(-.5,0,0),(0,-.32,.05),(.5,0,0),(0,.32,.05)],[],[(0,1,2,3)]); lo=D.objects.new('leafq',lm); link(lo); lo.hide_render=True; lm.materials.append(D.materials['leaf']); lo.location=(0,-999,0)
li=[i for i,m in enumerate(town.data.materials) if m and m.name.split('.')[0]=='leaf']
bm=bmesh.new(); bm.from_mesh(town.data)
keep=set(li); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index not in keep],context='FACES')
cr=D.meshes.new('crowns'); bm.to_mesh(cr); bm.free(); cro=link(D.objects.new('crowns',cr)); cr.materials.clear(); cr.materials.append(D.materials['leaf'])
T_=D.node_groups.new('leaves','GeometryNodeTree'); T_.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry'); T_.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry'); t=N(T_)
ti=t('NodeGroupInput'); to=t('NodeGroupOutput'); d_=t('GeometryNodeDistributePointsOnFaces',{'Mesh':ti.outputs[0],'Density':170.}); oi=t('GeometryNodeObjectInfo'); oi.inputs[0].default_value=lo
def rand(kind,a,b):
    n_=t('FunctionNodeRandomValue',data_type=kind); L=[q for q in n_.inputs if q.name in('Min','Max') and q.enabled]; L[0].default_value=a; L[1].default_value=b; return [q for q in n_.outputs if q.enabled][0]
rv=rand('FLOAT_VECTOR',(0,0,0),(6.28,6.28,6.28)); rs=rand('FLOAT',.07,.16); jit=rand('FLOAT_VECTOR',(-.07,)*3,(.07,)*3)
sp=t('GeometryNodeSetPosition',{'Geometry':d_.outputs[0],'Offset':jit})
ip=t('GeometryNodeInstanceOnPoints',{'Points':sp.outputs[0],'Instance':oi.outputs['Geometry'],'Rotation':rv,'Scale':rs}); T_.links.new(ip.outputs[0],to.inputs[0])
cro.modifiers.new('l','NODES').node_group=T_
# ---- shore wall, water, mountains
def boxm(x0,x1,y0,y1,z0,z1,m):
    v=[(a,b,c) for a in(x0,x1) for b in(y0,y1) for c in(z0,z1)]; return obj('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3)],m,False)
def stone(n):
    q=n('ShaderNodeSeparateXYZ',{0:geo(n).outputs['Position']}).outputs; u=n('ShaderNodeCombineXYZ',{0:n.m('ADD',q[0],q[1]),1:q[2]}).outputs[0]
    b=n('ShaderNodeTexBrick',{'Vector':u,'Color1':(.5,.5,.5,1),'Color2':(1.1,1.1,1.1,1),'Mortar':(.2,.2,.2,1),'Scale':1,'Mortar Size':.015,'Brick Width':.75,'Row Height':.24}); return pbr(n,times(n,times(n,rgb('#6f6a64'),b.outputs[0]),n.ramp(noise_(n,3,6),[(.3,.55),(.7,1.1)])),.55,b.outputs[1],-.04,.8)
material('wood',flat('#6b5a49',.6,6,.4,.006)); material('paint',flat('#5a3a28',.3,4,.4,.002)); st=material('stone',stone); WZ=-.5
for a,b in((-200,200),): boxm(a,b,SHORE-.35,SHORE+.02,-2,.02,st); boxm(a,b,SHORE-.45,SHORE+.1,.02,.13,st)
def water(n):
    q=geo(n).outputs['Position']; a=noise_(n,1,3,n('ShaderNodeMapping',{0:q,'Scale':(.35,1.5,1),'Location':(A.wave*.35,A.wave*.5,A.wave)}).outputs[0]); b=noise_(n,1,2,n('ShaderNodeMapping',{0:q,'Scale':(2.2,7,1),'Location':(A.wave,A.wave*.7,A.wave)}).outputs[0])
    h=n.m('ADD',a,n.m('MULTIPLY',b,.12)); return n('ShaderNodeBsdfPrincipled',{'Base Color':rgb('#0a1a26'),'Roughness':.03,'IOR':1.6,'Normal':n('ShaderNodeBump',{'Height':h,'Distance':.05,'Strength':.26}).outputs[0]}).outputs[0]
obj('lake',[(-600,-200,WZ),(600,-200,WZ),(600,SHORE,WZ),(-600,SHORE,WZ),(-28,SHORE,WZ),(-21,SHORE,WZ)],[(0,1,2,3)],material('lake',water))
def rock(n):
    q=geo(n); z=n('ShaderNodeSeparateXYZ',{0:q.outputs['Position']}).outputs[2]; nz=n('ShaderNodeSeparateXYZ',{0:q.outputs['Normal']}).outputs[2]
    sn=n.m('MULTIPLY',n.ramp(n.m('ADD',n.m('DIVIDE',z,110),n.m('MULTIPLY',noise_(n,.05,5),.25)),[(.2,0.),(.38,1.)]),n.ramp(nz,[(.35,0.),(.62,1.)])); 
    hz=n.m('EXPONENT',n.m('MULTIPLY',n.m('MAXIMUM',z,0),-.022)); a=n('ShaderNodeEmission',{0:mixc(n,hz,'#7583b4','#e9b0a8'),1:0 if A.only else .66}).outputs[0]
    return n('ShaderNodeMixShader',{0:n.m('ADD',.5,n.m('MULTIPLY',hz,.47)),1:pbr(n,mixc(n,sn,'#2f3950','#eef0fa'),.9),2:a}).outputs[0]
def ridge(y,x0,x1,H,seed,nx=420,ny=90,dep=150):
    V=[]
    for j in range(ny):
        for i in range(nx):
            a=x0+(x1-x0)*i/(nx-1); b=y+dep*j/(ny-1); p=Vector((a*.0078+seed,b*.0078,seed)); k=noise.ridged_multi_fractal(p,.95,2.15,9,1.0,2.0,noise_basis='PERLIN_ORIGINAL')
            env=math.sin(math.pi*min(1,j/(ny*.62))*.5)**1.3; V.append((a,b,H*env*(.22+.78/(1+math.exp(-(a-40*y/420-70*y/420)/(45*y/420))))*(.12+.42*k*(.55+.45*math.sin(a*.011+seed*2)))-3))
    o=obj('r',V,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)],RM,True)
RM=material('rock',rock,False); ridge(420,-520,700,200,3.3); ridge(270,-420,500,70,8.1)
# ---- signs, painted boards with raised letters
for t_,x,y,z,r,w,h,i in json.load(open('work/signs.json')):
    if t_ in('SHELTER','YOU?'): continue
    c=D.curves.new('t','FONT'); c.body=t_; c.align_x='CENTER'; c.align_y='CENTER'; c.size=h*.72; c.extrude=.008; c.space_character=1.1
    o=link(D.objects.new('t',c)); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,math.radians(r)); c.materials.append(D.materials['letter'] if i==HALL else D.materials['trim'])
# ---- clock hands at five
def bar3(a,b,t,m): 
    a=Vector(a); b=Vector(b); q=(b-a).to_track_quat('Z','Y').to_matrix().to_4x4(); L=(b-a).length; o=boxm(-t,t,-.012,.012,0,L,m); o.matrix_world=Matrix.Translation(a)@q; return o
from mathutils import Matrix
cx,cy,cz=.6,1.2-1.45,5.32
for rr in(0,-90):
    M=Matrix.Translation((cx,cy,0))@Matrix.Rotation(math.radians(rr),4,'Z')
    for an,L,t in((0,.36,.016),(150,.25,.022)):
        a=math.radians(an); o=boxm(-t,t,-.77,-.755,-.05,L,D.materials['roof']); o.matrix_world=M@Matrix.Translation((0,0,cz))@Matrix.Rotation(a,4,'Y')
# ---- a landing stage with a rowing boat
V=[];F=[];n1,n2=15,9
for lay_ in(0,1):
    for i in range(n1):
        u=i/(n1-1)*2-1; b_=.42*(1-abs(u)**2.6)*(1 if u<0 else 1)+.015; k_=.30*(1-abs(u)**4)+.05; top=.2+.13*u*u
        for j in range(n2): t_=j/(n2-1)*2-1; V.append((b_*t_*(1-.05*lay_),u*1.15*(1-.03*lay_),top-k_*(1-abs(t_)**2.6)*(1-.12*lay_)))
o0=n1*n2
for i in range(n1-1):
    for j in range(n2-1): q0=i*n2+j; F.append((q0,q0+1,q0+n2+1,q0+n2)); F.append((o0+q0+n2,o0+q0+n2+1,o0+q0+1,o0+q0))
    for j in(0,n2-1): q0=i*n2+j; F.append((q0,q0+n2,o0+q0+n2,o0+q0))
B=obj('boat',V,F,D.materials['paint']); B.location=(-9.8,-31,WZ-.06) if A.cam=='wide' else (-2.6,-37,WZ-.06); B.rotation_euler=(0,.03,1.15); B.scale=(1.15,1.15,1.15)
for yy in(-.45,.3): b0=boxm(-.38,.38,yy-.09,yy+.09,.1,.13,D.materials['wood']); b0.parent=B
# ---- light
w=D.worlds.new('w'); s.world=w; w.use_nodes=True; n=N(w.node_tree); w.node_tree.nodes.clear(); d=n('ShaderNodeSeparateXYZ',{0:n('ShaderNodeTexCoord').outputs['Generated']}).outputs
el=n.m('MAXIMUM',d[2],0)
cool=n.ramp(el,[(0,'#c9aab0'),(.05,'#a79ab8'),(.13,'#6f82b0'),(.25,'#36568c'),(.4,'#1c3a6b'),(.7,'#10244a')]); hot=n.ramp(el,[(0,'#ffcf96'),(.04,'#fcb48a'),(.09,'#e39c98'),(.155,'#a08db0'),(.25,'#52699f'),(.4,'#21406f'),(.7,'#10244a')])
az=n.m('EXPONENT',n.m('MULTIPLY',n.m('POWER',n.m('DIVIDE',n.m('SUBTRACT',n.m('ARCTAN2',d[0],d[1]),.16),.5),2),-1)); c=mixc(n,az,cool,hot)
tc=n('ShaderNodeTexCoord').outputs['Generated']; cv=n('ShaderNodeCombineXYZ',{0:n.m('DIVIDE',d[0],n.m('ADD',el,.12)),1:n.m('DIVIDE',d[1],n.m('ADD',el,.12))}).outputs[0]
cl=noise_(n,1,7,n('ShaderNodeMapping',{0:cv,'Scale':(.42,1.15,1),'Rotation':(0,0,.25)}).outputs[0]); cl=n.m('MULTIPLY',n.ramp(cl,[(.5,0.),(.75,1.)]),n.ramp(el,[(.02,0.),(.09,1.),(.32,.75),(.5,0.)]))
c=mixc(n,n.m('MULTIPLY',cl,.5),c,mixc(n,az,'#a9a0c4','#ffc4a2'))
w.node_tree.links.new(n('ShaderNodeBackground',{0:c,1:0 if A.only else 1.0}).outputs[0],n('ShaderNodeOutputWorld').inputs[0])
def pt(loc,e,col,r=.1):
    l=D.lights.new('p','POINT'); l.energy=e; l.color=rgb(col)[:3]; l.shadow_soft_size=r; o=link(D.objects.new('p',l)); o.location=loc
if HALL in lit: 
    pt((.6,-.25,7.0),70,'#ffb25c',.15); pt((.6,-4.2,1.5),42,'#ffb25c')   # the bell, and the porch
    sp=D.lights.new('s','SPOT'); sp.energy=1500; sp.color=rgb('#ffb060')[:3]; sp.spot_size=1.25; sp.spot_blend=1; sp.shadow_soft_size=.3; o=link(D.objects.new('s',sp)); o.location=(-2.6,-8.2,.4); o.rotation_euler=(Vector((.5,-1.2,4.2))-o.location).to_track_quat('-Z','Y').to_euler()
if A.only:   # the light one building gives, on its own: added to the picture when somebody presses it
    for k in lit:
        i=info[str(k)]; q=math.radians(i['r']); X,Y,Z=i['c']; W_,D_,H_=i['size']; fx,fy=math.sin(q),-math.cos(q)
        for e in(-1,1): pt((X+fx*(D_/2+1.5)+e*fy*W_*-.27,Y+fy*(D_/2+1.5)+e*fx*W_*.27,Z+1.1),34*W_/3.4,'#ffb060',.4)
if not A.only:
    a_=area((-30,-60,26),(0,0,3),40,5000,'#9db4e6')
    sun=D.lights.new('s','SUN'); sun.energy=1.5; sun.color=rgb('#ff9f78')[:3]; sun.angle=.3; o=link(D.objects.new('s',sun)); o.rotation_euler=(-Vector((.95,.42,.26))).to_track_quat('-Z','Y').to_euler()
# ---- camera
at,to,fov,_,sh=CAM[A.cam]; c=D.cameras.new('c'); o=link(D.objects.new('c',c)); o.location=at; dv=Vector(to)-Vector(at); o.rotation_euler=(math.pi/2,0,math.atan2(-dv.x,dv.y)); s.camera=o; c.sensor_fit='VERTICAL' ; c.angle=math.radians(fov if A.cam=='tall' else 25.5)
from bpy_extras.object_utils import world_to_camera_view as wv
if os.environ.get('LIST'):
    s.render.resolution_x=A.w; s.render.resolution_y=A.h
c.clip_end=2000
c.shift_y=(math.atan2(dv.z,Vector((dv.x,dv.y)).length)/c.angle); c.shift_x=0
c.dof.use_dof=True; c.dof.focus_distance=48; c.dof.aperture_fstop=1.4
if os.environ.get('LIST'):
    bpy.context.view_layer.update()
    for k,v in info.items():
        if 'c' not in v or v['name'].startswith('screen'): continue
        q=wv(s,o,Vector(v['c'])+Vector((0,0,v['size'][2]*.4)))
        if -.0<q.x<1. and v['c'][1]<24: print(k,v['name'],round(q.x,3),round(1-q.y,3),v['c'],[round(e,1) for e in v['size']],round(q.z))
    sys.exit()
if A.only:
    bpy.context.view_layer.update(); s.render.resolution_x=A.w; s.render.resolution_y=A.h
    i=info[str(lit[0])]; c0=Vector(i['c']); W_,D_,H_=i['size']; m=max(W_,D_)*.75+1.6; Q=[wv(s,o,c0+Vector((a,b,z_))) for a in(-m,m) for b in(-m,m) for z_ in(-c0.z*2-H_-2.5 if c0.y<9 else -1.2,H_+.8)]
    g_=lambda v,n_:max(0,min(n_,round(v*n_/8)*8))
    B_=[g_(min(q.x for q in Q),A.w),g_(max(q.x for q in Q),A.w),g_(min(q.y for q in Q),A.h),g_(max(q.y for q in Q),A.h)]
    s.render.use_border=True; s.render.use_crop_to_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=(B_[0]+.01)/A.w,(B_[1]+.01)/A.w,(B_[2]+.01)/A.h,(B_[3]+.01)/A.h
    json.dump([B_[0],A.h-B_[3],B_[1]-B_[0],B_[3]-B_[2]],open(A.out.replace('.exr','.json'),'w'))
if A.wave: s.render.use_border=True; s.render.use_crop_to_border=True; s.render.border_min_x=0; s.render.border_max_x=1; s.render.border_min_y=0; s.render.border_max_y=.2 if A.cam=='wide' else .25
s.render.engine='CYCLES'; q=s.cycles; q.samples=A.spp; q.use_adaptive_sampling=True; q.adaptive_threshold=.02; q.use_denoising=True; q.denoiser='OPENIMAGEDENOISE'; q.max_bounces=5; q.diffuse_bounces=2; q.glossy_bounces=3; q.sample_clamp_indirect=6; q.caustics_reflective=False
s.render.resolution_x=A.w; s.render.resolution_y=A.h; s.render.resolution_percentage=100; s.view_settings.view_transform='Raw'; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'
render(os.path.abspath(A.out))
