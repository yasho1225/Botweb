"""The desk we work at, for "Built by students": the sketch and the website it became, in plain window light. python desk.py --view wide|tall --w 1600 --spp 160 --out work/desk.exr
The pages, the note, the screen (our Small Hours concept) and the letters on the keys are pictures in tools/town/desk/."""
import argparse
from kit import *
A=argparse.ArgumentParser(); A.add_argument('--view',default='wide'); A.add_argument('--w',type=int,default=960); A.add_argument('--spp',type=int,default=48); A.add_argument('--out',default='work/desk.exr'); a=A.parse_args()
HERE=os.path.dirname(os.path.abspath(__file__)); PIC=os.path.join(HERE,'desk')
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; tall=a.view=='tall'
sc.render.resolution_x=a.w; sc.render.resolution_y=round(a.w*(1.1 if tall else 1/1.1)); cycles(sc,a.spp,.012); sc.cycles.diffuse_bounces=6
def tex(n,f,srgb=True):
    i=D.images.load(os.path.join(PIC,f)); i.colorspace_settings.name='sRGB' if srgb else 'Non-Color'; q=n('ShaderNodeTexImage',{'Vector':n('ShaderNodeUVMap').outputs[0]},extension='EXTEND'); q.image=i; return q.outputs[0]
def far(n,x,y): s=n('ShaderNodeSeparateXYZ',{0:n.pos}).outputs; return n.m('SQRT',n.add(n.m('POWER',n.m('SUBTRACT',s[0],x),2),n.m('POWER',n.m('SUBTRACT',s[1],y),2)))
MX,MY=.218,.022
def oak(n):   # one sheet of veneer: rings cut at a low angle, long pores, years of use
    s=n('ShaderNodeSeparateXYZ',{0:n.pos}).outputs; x,y=s[0],s[1]; w=n.noise(1.7,3,None,.5,(.7,2.6,1.)); w2=n.noise(9,3,None,.5,(.35,3.,1.))
    v=n.add(y,n.mul(n.m('SUBTRACT',w,.5),.22),n.mul(n.m('SUBTRACT',w2,.5),.02)); u=n.add(n.mul(x,.085),.06); r=n.m('SQRT',n.add(n.mul(v,v),n.mul(u,u)))
    rings=n.noise(1,2,n.vec(n.mul(r,150.),0,0),.6); fibre=n.noise(1,4,n.vec(n.mul(x,9.),n.mul(y,620.),0),.6); pores=n.noise(1,2,n.vec(n.mul(x,38.),n.mul(y,1500.),4.),.5); pores=n.mul(n.ramp(pores,[(.56,0.),(.68,1.)]),n.ramp(rings,[(.38,.25),(.6,1.)]))
    c=n.ramp(n.add(n.mul(rings,.62),n.mul(fibre,.22),n.mul(w2,.16)),[(.3,'#c7a67e'),(.47,'#b8946a'),(.6,'#a68058'),(.75,'#94704b')]); c=n.times(c,n.grey(n.fit(pores,0,1,1.,.66)))
    c=n.times(c,n.grey(n.fit(n.noise(3.1,4),.3,.7,.92,1.06)))
    scr=n.noise(1,2,n('ShaderNodeMapping',{0:n.pos,'Rotation':(0,0,.6),'Scale':(5,520,1)}).outputs[0],.4); scr=n.ramp(scr,[(.70,0.),(.74,1.)]); smear=n.noise(7,5,None,.65)
    return n.pbr(c,n.add(n.fit(smear,.3,.7,.36,.54),n.mul(pores,.15),n.mul(scr,.1)),n.bump(n.add(n.mul(pores,-1.),n.mul(fibre,.25),n.mul(scr,-.5)),.00012,.8),**{'Specular IOR Level':.42})
material('oak',oak)
def paper(f=None,tint='#ffffff'):
    def g(n):
        c=n.times(tex(n,f),rgb(tint)) if f else n.mix(0.,tint,tint); b=n.pbr(c,.8,n.bump(n.add(n.mul(n.noise(16,3),14.),n.noise(700,3)),.00011,.6),**{'Specular IOR Level':.2}); return n('ShaderNodeMixShader',{0:.15,1:b,2:n('ShaderNodeBsdfTranslucent',{0:c}).outputs[0]}).outputs[0]
    return g
material('sketch',paper('sketch.png')); material('old',paper('old.png')); material('note',paper('note.png')); material('sticker',lambda n:n.pbr(n.mix(n.ramp(n.noise(160,5),[(.63,0.),(.68,1.)]),tex(n,'sticker.png'),'#b4b6b9'),.42)); material('sheet',paper(None,'#efece4')); material('edge',lambda n:n.pbr(n.mix(n.noise(1,2,n.vec(0,0,n.mul(n('ShaderNodeSeparateXYZ',{0:n.pos}).outputs[2],5200.))),'#cfc9bb','#f2eee4'),.85))
def screen(n):   # lit from behind, under glass that has been touched
    e=n('ShaderNodeEmission',{0:n.mix(.985,'#26282c',tex(n,'screen.jpg')),1:SCREEN}).outputs[0]; s=n.noise(24,5,None,.6); g=n('ShaderNodeBsdfGlossy',{'Roughness':n.fit(s,.35,.7,.03,.17)}).outputs[0]; k=n('ShaderNodeFresnel',{'IOR':1.42}).outputs[0]; q=n('ShaderNodeMixShader',{0:k,1:e,2:g}).outputs[0]
    dust=n.mul(n.ramp(n.noise(900,1),[(.70,0.),(.76,1.)]),.10); return n('ShaderNodeMixShader',{0:n.add(dust,n.mul(n.ramp(s,[(.5,0.),(.7,1.)]),.008)),1:q,2:n('ShaderNodeBsdfDiffuse',{0:rgb('#cfcfcf')}).outputs[0]}).outputs[0]
SCREEN=.82; material('screen',screen)
material('alu',lambda n:n.pbr('#b4b6b9',n.fit(n.noise(18,5,None,.65),.3,.7,.33,.47),n.bump(n.noise(3800,2),.000015,.6),Metallic=1.)); material('pad',lambda n:n.pbr('#aeb0b3',n.fit(n.noise(34,4),.3,.7,.29,.37),Metallic=1.))
material('key',lambda n:n.pbr('#17181a',n.fit(n.noise(55,4),.35,.65,.34,.66),n.bump(n.noise(2600,2),.00001,.5))); material('well',lambda n:n.pbr('#0c0c0d',.6)); material('bezel',lambda n:n.pbr('#060607',n.fit(n.noise(30,4),.3,.7,.08,.2)))
material('legend',lambda n:n('ShaderNodeMixShader',{0:n.mul(tex(n,'keys.png',False),.85),1:n('ShaderNodeBsdfTransparent').outputs[0],2:n('ShaderNodeBsdfDiffuse',{0:rgb('#d6d6d6')}).outputs[0]}).outputs[0])
material('clay',lambda n:n.pbr(n.mix(n.noise(9,3),'#e6e3da','#d9d5ca'),n.fit(n.noise(20),.3,.7,.16,.3),n.bump(n.noise(30,3),.0005,.35),**{'Coat Weight':.3,'Subsurface Weight':.04,'Subsurface Radius':(.004,.003,.002)}))
material('coffee',lambda n:n.pbr(n.mix(n.ramp(far(n,MX,MY),[(.026,0.),(.034,1.)]),'#170b05','#4a2a14'),.05)); material('dry',lambda n:n('ShaderNodeMixShader',{0:n.mul(n.ramp(n.noise(70,4),[(.35,0.),(.65,1.)]),.5),1:n('ShaderNodeBsdfTransparent').outputs[0],2:n.pbr('#7b5636',.35)}).outputs[0])
material('lacquer',lambda n:n.pbr(n.mix(n.ramp(n.noise(210,4),[(.66,0.),(.7,1.)]),'#27503f','#c8a57c'),.32)); material('raw',lambda n:n.pbr(n.mix(n.noise(260,3),'#d8b58a','#c19a6b'),.8)); material('lead',lambda n:n.pbr('#2b2c30',.42)); material('rubber',lambda n:n.pbr(n.mix(n.noise(240,3),'#c58f83','#7d6a68'),.9)); material('tin',lambda n:n.pbr('#b3ab93',n.fit(n.noise(200),.3,.7,.25,.5),Metallic=1.)); material('wire',lambda n:n.pbr('#c3c5c8',.3,Metallic=1.)); material('crumb',lambda n:n.pbr('#8d7f7d',.95))
material('cord',lambda n:n.pbr('#e4e3df',.5)); material('wall',lambda n:n.pbr(n.mix(n.noise(1.3,3),'#dcd9d2','#d3d0c8'),.9,n.bump(n.noise(170,3),.0009,.35))); material('room',lambda n:n.pbr('#c9c3b8',.9)); material('floor',lambda n:n.pbr('#7d6a55',.6)); material('frame',lambda n:n.pbr('#e9e8e4',.5))
# ---------- shapes
def slab(name,w,d,h,r,m,M,bevel=.0008,seg=10):
    """A plate with round corners, its middle on the origin of M, standing on z=0."""
    P=[]; 
    for cx,cy,s in ((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(seg+1): q=math.radians(s+90*i/seg); P.append((cx+r*math.cos(q),cy+r*math.sin(q)))
    k=len(P); V=[(x,y,0) for x,y in P]+[(x,y,h) for x,y in P]; F=[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]; o=obj(name,V,F,D.materials[m],False); o.matrix_world=M
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=.8
    return o
def sheet(name,w,d,m,M,curl=lambda u,v:0.,n=40):
    """Paper with a picture on it."""
    V=[];F=[];U=[]
    for j in range(n+1):
        for i in range(n+1): u,v=i/n,j/n; V.append(((u-.5)*w,(v-.5)*d,curl(u,v))); U.append((u,v))
    for j in range(n):
        for i in range(n): q=j*(n+1)+i; F.append((q,q+1,q+n+2,q+n+1))
    o=obj(name,V,F,D.materials[m]); o.matrix_world=M; l=o.data.uv_layers.new(name='UVMap').data
    for p in o.data.polygons:
        for k in p.loop_indices: l[k].uv=U[o.data.loops[k].vertex_index]
    return o
def lathe(name,P,m,M,n=96):
    V=[(r*math.cos(k*2*math.pi/n),r*math.sin(k*2*math.pi/n),z) for r,z in P for k in range(n)]; F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(P)-1) for k in range(n)]; o=obj(name,V,F,D.materials[m]); o.matrix_world=M; return o
RX=lambda d:Matrix.Rotation(math.radians(d),4,'X')
def smooth(P,k=12):
    """A line that bends through points, for the cord."""
    P=[Vector(p) for p in P]; Q=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]
    for i in range(1,len(Q)-2):
        for j in range(k): t=j/k; p,q,r,s=Q[i-1:i+3]; out.append(tuple(.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t**3)))
    return out+[tuple(P[-1])]
g=random.Random(4)
# ---------- the desk against a wall. x runs right, y away from us.
slab('desk',1.7,.86,.026,.012,'oak',T(.1,.0,-.026),.0025); BACK=.50
obj('back',[(-1.9,BACK,-.8),(2.2,BACK,-.8),(2.2,BACK,1.9),(-1.9,BACK,1.9)],[(0,1,2,3)],D.materials['wall'],False)
b=Bulk(); X0,X1,Y0=-1.9,2.2,-2.6; b.add('room',[(X1,Y0,-.8),(X1,BACK,-.8),(X1,BACK,1.9),(X1,Y0,1.9),(X0,Y0,-.8),(X0,Y0,1.9),(X0,BACK,1.9)],[(0,1,2,3),(4,0,3,5),(5,3,2,6)]); b.add('floor',[(X0,Y0,-.8),(X1,Y0,-.8),(X1,BACK,-.8),(X0,BACK,-.8)],[(0,1,2,3)])
WY0,WY1,WZ0,WZ1=-1.25,.18,.12,1.55   # the window, in the wall on the left
for q in ((Y0,WY0,-.8,1.9),(WY1,BACK,-.8,1.9),(WY0,WY1,-.8,WZ0),(WY0,WY1,WZ1,1.9)): b.box('room',X0-.12,X0,*q)
for y in (WY0,(WY0+WY1)/2,WY1): b.box('frame',X0-.07,X0-.03,y-.028,y+.028,WZ0,WZ1)
for z in (WZ0,.92,WZ1): b.box('frame',X0-.07,X0-.03,WY0,WY1,z-.024,z+.024)
b.build()
# ---------- the laptop, as it was left
L=T(-.012,.115,0,-11); W,H_=.313,.221; KU=.0193; ROWS=json.load(open(os.path.join(PIC,'keys.json')))
slab('base',W,H_,.0108,.011,'alu',L@T(0,0,.002),.0016); slab('foot',W-.03,H_-.03,.002,.008,'well',L,0)
KX,KY=-14.5*KU/2,-.0165; TOP=.0128; slab('well',14.5*KU+.004,6*KU+.004,.00005,.003,'well',L@T(0,KY+3*KU,TOP),0); B=Bulk()
for r,q in enumerate(ROWS):
    x=0
    for k in q: e=.0011; z=.0010+g.uniform(-.00005,.00005); B.box('key',KX+x*KU+e,KX+(x+k)*KU-e,KY+r*KU+e,KY+(r+1)*KU-e,0,z,L@T(0,0,TOP)); x+=k
B.build({'key':.0005}); sheet('legend',14.5*KU,6*KU,'legend',L@T(0,KY+3*KU,TOP+.00112),n=1)
slab('pad',.125,.074,.00012,.005,'pad',L@T(0,-.064,.01276),0)
b=Bulk(); b.tube('well',[(-.125,H_/2-.006,.0125),(.125,H_/2-.006,.0125)],.0042,L,n=16); b.build()
S=L@T(0,H_/2-.003,.0125)@RX(69); slab('lid',W,.216,.0042,.011,'alu',S@T(0,.110,-.0042),.0012); slab('glass',W-.004,.212,.0005,.0095,'bezel',S@T(0,.110,0),0); sheet('screen',.3015,.1884,'screen',S@T(0,.1125,.0007),n=1)
b=Bulk(); b.tube('lead',[(0,.2115,.0006),(0,.2115,.0008)],.0016,S,n=16); b.build()
sheet('sticker',.036,.0136,'sticker',L@T(-.112,-.082,.01295,4),n=1)   # our own sticker, worn at the edges
# its cord, over the back of the desk
b=Bulk(); P0=L@Vector((-W/2-.024,.078,.0072)); b.tube('cord',[tuple(L@Vector((-W/2-.019,.078,.0072))),tuple(L@Vector((-W/2-.002,.078,.0072)))],.0036,n=14); b.tube('wire',[tuple(L@Vector((-W/2-.002,.078,.0072))),tuple(L@Vector((-W/2+.002,.078,.0072)))],.0026,n=12)
b.tube('cord',smooth([tuple(L@Vector((-W/2-.018,.078,.0072))),tuple(P0),(-.222,.158,.0032),(-.262,.120,.0019),(-.318,.142,.0019),(-.322,.212,.0019),(-.262,.262,.0019),(-.205,.318,.0019),(-.20,.40,.0025),(-.196,.436,-.004),(-.195,.446,-.06)]),.0017,n=10); b.build()
# ---------- the notebook, the page we drew on, and a page torn out before it
sheet('old',.148,.205,'old',T(-.143,-.112,.0004,-11),lambda u,v:.007*max(0,.45-u)**2*4+.0015*math.sin(u*5+v*3)**2)
N0=T(-.022,-.150,0,7); slab('cover',.154,.211,.0016,.004,'well',N0@T(.001,.0,0),.0004); slab('block',.148,.205,.0062,.0025,'edge',N0@T(0,0,.0016),.0003)
for i in range(4): sheet(f'under{i}',.148,.2045,'sheet',N0@T(g.uniform(-.0009,.0012),g.uniform(-.0009,.0009),.0080+i*.00025,g.uniform(-.35,.35)),lambda u,v,i=i:.0022*i*max(0,u-.55)**2*(1.2-v)*2.4)
sheet('page',.148,.2045,'sketch',N0@T(.0006,-.0005,.0092,.4),lambda u,v:.030*max(0,u-.55)**2*max(0,1-v)**1.3*2.+.0012*max(0,u-.4)+.0006*math.sin(v*7)*u)
b=Bulk()
for i in range(23): y=-.094+i*.00855; b.tube('wire',[(-.0715+.0058*math.cos(t),y+.0011*math.sin(t/2)+g.uniform(-.0002,.0002),.0050+.0070*math.sin(t)) for t in np.linspace(0,2*math.pi,18)],.00042,N0,n=6)
b.build()
# a used pencil across the page, and what the eraser left
Q=N0@T(.034,-.058,.0142,121)@Matrix.Rotation(math.radians(.6),4,'Y'); b=Bulk(); b.tube('lacquer',[(-.040,0,0),(.040,0,0)],.0035,Q,n=6); b.tube('tin',[(-.0515,0,0),(-.050,0,0),(-.0485,0,0),(-.047,0,0),(-.040,0,0)],[.0036,.0038,.0035,.0038,.0037],Q,n=20); b.tube('rubber',[(-.0565,0,0),(-.0555,0,0),(-.0515,0,0)],[.0022,.0032,.0034],Q,n=20); b.tube('raw',[(.040,0,0),(.0535,0,0)],[.0035,.0011],Q,n=16); b.tube('lead',[(.0535,0,0),(.0572,0,0)],[.0011,.0004],Q,n=12); b.build()
b=Bulk()
for i in range(46):
    on=g.random()<.6; x,y=(g.gauss(.01,.03),g.gauss(-.03,.035)) if on else (g.gauss(.115,.02),g.gauss(-.06,.03)); 
    if on and (abs(x)>.07 or abs(y)>.1): continue
    z=.0100 if on else .0003
    if .072<x<.09: continue
    w=g.uniform(0,6.3); l=g.uniform(.0006,.0021); b.tube('crumb',[(x-l*math.cos(w),y-l*math.sin(w),z),(x,y,z+.0003),(x+l*math.cos(w+.6),y+l*math.sin(w+.6),z)],[.0001,g.uniform(.00025,.00045),.0001],N0,n=6)
b.build()
sheet('note',.074,.074,'note',T(.158,-.118,.0004,-9),lambda u,v:.007*max(0,.4-v)**2*4+.003*max(0,u-.6)**2*4)   # what is left to do
# ---------- the mug, half drunk
M=T(MX,MY,0,-52); O=[(0,.002),(.026,.002),(.028,.0),(.031,.001),(.0365,.008),(.0405,.022),(.0415,.05),(.0408,.084),(.0402,.0875),(.0388,.0885),(.0374,.0872),(.0372,.082),(.0376,.05),(.0366,.024),(.031,.011),(0,.009)]; lathe('mug',O,'clay',M).modifiers.new('s','SUBSURF').render_levels=2
LV=.050; lathe('coffee',[(0,LV),(.0374,LV),(.0378,LV+.0006)],'coffee',M); lathe('dry',[(.0374,LV),(.0372,LV+.006)],'dry',M)
V=[];F=[];n=20; TT=np.linspace(.02,math.pi-.02,40)
for t in TT:   # the handle, thicker where it meets the mug
    x,z=.0345+.0325*math.sin(t)**.75,.046+.0265*math.cos(t); k=.0056+.0022*abs(math.cos(t))**5; V+=[(x+k*math.cos(w)*math.sin(t),k*1.18*math.sin(w),z+k*math.cos(w)*math.cos(t)) for w in np.linspace(0,2*math.pi,n,False)]
F=[(q*n+w,q*n+(w+1)%n,(q+1)*n+(w+1)%n,(q+1)*n+w) for q in range(len(TT)-1) for w in range(n)]; obj('handle',V,F,D.materials['clay']).matrix_world=M
# ---------- light: an overcast sky through the window, and what the room gives back
l=area((X0-.35,(WY0+WY1)/2,(WZ0+WZ1)/2+.1),(0,-.3,.4),1.9,190.,'#e6eeff',1.9)
area((.9,-1.2,1.85),(.5,-.6,0),.35,2.5,'#ffdcb4')
sc.world=D.worlds.new('w'); sc.world.use_nodes=True; q=sc.world.node_tree.nodes['Background'].inputs; q[0].default_value=rgb('#dfe8f8'); q[1].default_value=.2
# ---------- camera: held in the hand, by somebody standing at the desk
if tall: c=camera((.06,-.60,.53),(.014,.018,.044),45); c.data.sensor_fit='HORIZONTAL'
else: c=camera((.06,-.63,.52),(.018,.012,.040),41)
c.rotation_euler.rotate_axis('Z',math.radians(-1.9))
c.data.dof.use_dof=True; c.data.dof.focus_distance=(c.location-(L@Vector((0,.03,.03)))).length; c.data.dof.aperture_fstop=9.
render(os.path.abspath(a.out))
