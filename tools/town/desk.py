"""The table we work at, for "Built by students": a flyer, the sketch it became, and the finished website. python desk.py --view wide|tall --w 1920 --spp 96 --out work/desk.exr
The papers and screens are pictures in tools/town/desk/ (our own flyer, a drawing, screens of our Elm Street Pantry concept)."""
import argparse
from kit import *
A=argparse.ArgumentParser(); A.add_argument('--view',default='wide'); A.add_argument('--w',type=int,default=960); A.add_argument('--spp',type=int,default=48); A.add_argument('--out',default='work/desk.exr'); a=A.parse_args()
HERE=os.path.dirname(os.path.abspath(__file__)); PIC=os.path.join(HERE,'desk')
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; tall=a.view=='tall'
sc.render.resolution_x=a.w; sc.render.resolution_y=round(a.w*(1.1 if tall else 9/16)); cycles(sc,a.spp,.015)
def tex(n,f,srgb=True):
    i=D.images.load(f if os.path.isabs(f) else os.path.join(PIC,f)); i.colorspace_settings.name='sRGB' if srgb else 'Non-Color'; q=n('ShaderNodeTexImage',{'Vector':n('ShaderNodeUVMap').outputs[0]},extension='EXTEND'); q.image=i; return q.outputs[0]
def glow(n,c,k,coat=.06):   # a screen: its own light under glass
    e=n('ShaderNodeEmission',{0:c,1:k}).outputs[0]; g=n('ShaderNodeBsdfGlossy',{'Roughness':.08,'Color':(.9,.9,.9,1)}).outputs[0]; return n('ShaderNodeMixShader',{0:coat,1:e,2:g}).outputs[0]
def wood(n):
    p=n.pos; s=n('ShaderNodeSeparateXYZ',{0:p}).outputs; row=n.m('FLOOR',n.m('DIVIDE',n.m('ADD',s[1],.043),.146)); r=n('ShaderNodeTexWhiteNoise',{'W':row},noise_dimensions='1D').outputs[0]
    q=n.vec(n.add(s[0],n.mul(r,7.)),n.add(s[1],n.mul(r,3.)),r); warp=n.noise(2.2,3,q,scale=(1.,5.,1.)); rings=n.m('SINE',n.add(n.mul(warp,34.),n.mul(s[1],150.))); fine=n.noise(46,6,q,.7,(.55,16.,1.)); pores=n.noise(150,3,q,.6,(.3,9.,1.))
    f=n.add(n.mul(warp,.3),n.mul(rings,.035),n.mul(fine,.6)); c=n.ramp(f,[(.26,'#33231a'),(.45,'#54392a'),(.62,'#6e4d39'),(.8,'#86634b')]); c=n.times(c,n.grey(n.fit(r,0,1,.8,1.12))); c=n.times(c,n.grey(n.ramp(pores,[(.32,.5),(.42,1)])))
    e=n.m('ABSOLUTE',n.m('SUBTRACT',n.m('FRACT',n.m('DIVIDE',n.m('ADD',s[1],.043),.146)),.5)); gap=n.ramp(e,[(.488,1),(.497,.0)]); c=n.times(c,n.grey(n.fit(gap,0,1,.18,1)))
    return n.pbr(c,n.fit(n.add(n.mul(fine,.5),n.mul(n.noise(5),.5)),.3,.7,.3,.52),n.bump(n.add(n.mul(gap,1.),n.mul(pores,.12),n.mul(fine,.1)),.0012,.7),**{'Specular IOR Level':.45})
material('wood',wood)
def paper(f,tint='#ffffff'):
    def g(n):
        c=n.times(tex(n,f),rgb(tint)); b=n.pbr(c,.72,n.bump(n.noise(900,3),.00008,.5),**{'Specular IOR Level':.25}); return n('ShaderNodeMixShader',{0:.12,1:b,2:n('ShaderNodeBsdfTranslucent',{0:c}).outputs[0]}).outputs[0]
    return g
material('flyer',paper('flyer.png')); material('sketch',paper('sketch.png'))
material('site',lambda n:glow(n,tex(n,'laptop.jpg'),1.35)); material('siteS',lambda n:glow(n,tex(n,'phone.jpg'),1.5))
material('alu',lambda n:n.pbr('#8d9199',.34,n.bump(n.noise(3200,2),.00002,.5),Metallic=1.)); material('key',lambda n:n.pbr('#15161b',n.fit(n.noise(60),.3,.7,.42,.6))); material('bezel',lambda n:n.pbr('#030305',.12)); material('pageedge',lambda n:n.pbr('#e8e3d4',.8)); material('cover',lambda n:n.pbr('#111b4d',.6,n.bump(n.noise(700),.0002,.5)))
material('clay',lambda n:n.pbr(n.mix(n.ramp(n.noise(330,2),[(.66,0.),(.7,1.)]),'#e9e4d8','#8b8274'),n.fit(n.noise(20),.3,.7,.24,.36),n.bump(n.noise(24,2),.0006,.4),**{'Coat Weight':.35})); material('coffee',lambda n:n.pbr('#1c0c05',.06))
material('gold',lambda n:n.pbr('#f4ae1e',.34)); material('raw',lambda n:n.pbr('#d9b183',.7)); material('lead',lambda n:n.pbr('#26272b',.4)); material('rubber',lambda n:n.pbr('#c9695c',.8)); material('tin',lambda n:n.pbr('#b9bcc2',.3,Metallic=1.)); material('note',lambda n:n.pbr('#ffc42b',.8))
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
# ---------- the table and what is on it. x runs right, y away from us.
obj('table',[(-3,-.7,0),(3,-.7,0),(3,.62,0),(-3,.62,0),(-3,.62,-.04),(3,.62,-.04)],[(0,1,2,3),(3,2,5,4)],D.materials['wood'],False)
L=T(.0,.10,0,-7); W,H_=.345,.236
slab('base',W,H_,.0125,.012,'alu',L@T(0,0,.0015),.0022)
B=Bulk(); K=L@T(0,.034,.0142)
for r in range(6):
    n=14; x=-.14; 
    for i in range(n):
        w=.0165
        if r==0 and 3<=i<=9: continue
        d=.0165 if r<5 else .008; x0=-.1395+i*.02; y0=-.0525+r*.0187; B.box('key',x0,x0+w,y0,y0+d,-.0006,.0008,K)
B.box('key',-.0795,.0565,-.0525,-.036,-.0006,.0008,K); B.build({'key':.0006})
slab('well',.286,.118,.0004,.004,'bezel',L@T(0,.034,.01385),0); slab('pad',.13,.074,.0004,.006,'alu',L@T(0,-.072,.01385),.0001)
LID=L@T(0,H_/2-.004,.013)@RX(71+0)   # local y runs up the screen, local z faces us
LID=L@T(0,H_/2-.004,.0125)@RX(108)@Matrix.Rotation(math.pi,4,'X')
S=L@T(0,H_/2-.002,.012)@RX(72)       # y up along the lid, z towards us (tilted back)
slab('lid',W,.226,.0052,.012,'alu',S@T(0,.113,-.0052),.0014); slab('glass',W-.006,.219,.0006,.01,'bezel',S@T(0,.1135,0),0); sheet('screen',.329,.2056,'site',S@T(0,.1165,.0009))
# the flyer, a little curled, and the notebook with the drawing
FX,FY,FR=-.150,-.125,12
sheet('flyer',.15,.15*FLY if (FLY:=__import__('PIL.Image',fromlist=['x']).open(os.path.join(PIC,'flyer.png')).size[1]/__import__('PIL.Image',fromlist=['x']).open(os.path.join(PIC,'flyer.png')).size[0]) else 0,'flyer',T(FX,FY,.0012,FR),lambda u,v:.011*max(0,u-.55)**2*4*(1-v*.4)+.012*max(0,.35-v)**2*5+.0008*math.sin(v*9)*math.sin(u*5))
NX,NY,NR=.085,-.172,-9
N0=T(NX,NY,0,NR); slab('cover',.156,.212,.0022,.005,'cover',N0,.0005); slab('block',.15,.206,.0085,.003,'pageedge',N0@T(0,0,.0022),.0004); sheet('page',.1498,.2033,'sketch',N0@T(0,0,.0109),lambda u,v:.0035*max(0,u-.7)**2*8)
b=Bulk(); 
for i in range(15): y=-.092+i*.0132; b.tube('tin',[(-.0745+.0062*math.cos(t),y+.0012*math.sin(t/2),.0062+.0078*math.sin(t)) for t in np.linspace(0,2*math.pi,15)],.00055,N0,n=6)
b.build()
# a pencil that was just put down
Q=N0@T(.028,-.018,.0148,62); b=Bulk(); b.tube('gold',[(-.07,0,0),(.052,0,0)],.0036,Q,n=6); b.tube('tin',[(-.082,0,0),(-.07,0,0)],.0038,Q,n=20); b.tube('rubber',[(-.092,0,0),(-.0825,0,0)],.0035,Q,n=20); b.tube('raw',[(.052,0,0),(.0665,0,0)],[.0036,.0011],Q,n=16); b.tube('lead',[(.0665,0,0),(.0715,0,0)],[.0011,.0002],Q,n=12); b.build()
# the mug
MX,MY=.243,.02
M=T(MX,MY,0,-38); O=[(0,.0),(.030,.0),(.0335,.002),(.0365,.010),(.0385,.03),(.039,.088),(.0384,.0912),(.0370,.0915),(.0358,.089),(.0352,.03),(.031,.012),(0,.009)]; lathe('mug',O,'clay',M).modifiers.new('s','SUBSURF').render_levels=2; lathe('coffee',[(0,.0745),(.0357,.0745)],'coffee',M)
b=Bulk(); b.tube('clay',[(.037+.026*math.sin(t),0,.047+.025*math.cos(t)) for t in np.linspace(.12,math.pi-.12,22)],.0052,M,n=14); b.build()
# the phone, with the same website on it
PX,PY,PR=.232,-.112,-20
P=T(PX,PY,0,PR); slab('phone',.0725,.1455,.0078,.0105,'bezel',P,.0018,14); slab('rim',.0735,.1465,.0056,.011,'alu',P@T(0,0,.0010),.0012,14); sheet('phonescreen',.0672,.1309,'siteS',P@T(0,0,.0081))
# notes with nothing on them yet
sheet('n1',.05,.05,'note',T(-.225,.075,.0008,-14),lambda u,v:.008*max(0,.6-v)**2*2.2); sheet('n2',.05,.05,'note',T(-.235,.070,.0004,9))
# ---------- behind the table: the evening, and the lights of the town below
material('sky',lambda n:n('ShaderNodeEmission',{0:n.ramp(n.fit(n('ShaderNodeSeparateXYZ',{0:n.pos}).outputs[2],-1.5,.5),[(0,'#0d1436'),(.5,'#16225a'),(1,'#0b1228')]),1:.35}).outputs[0]); sheet('sky',14,8,'sky',T(0,3.6,-.6)@RX(90),n=1)
r=random.Random(11)
for k,(c,e) in enumerate((('#ffb060',6.),('#ffd9a0',4.),('#ff8a3c',5.),('#8fb0ff',2.))): material(f'bulb{k}',lambda n,c=c,e=e:n('ShaderNodeEmission',{0:rgb(c),1:e}).outputs[0])
for i in range(80):   # windows and street lamps further down the hill, far out of focus
    q=r.choice((.009,.013,.018)); obj('b',[(q*math.cos(w),0,q*math.sin(w)) for w in np.linspace(0,2*math.pi,24,False)],[tuple(range(24))],D.materials[f'bulb{r.choice((0,0,1,1,2,3))}']).location=(r.uniform(-2.2,2.2),r.uniform(2.6,3.4),-1.05+.75*r.random()**1.6)
# ---------- light: a warm lamp over the left shoulder, the blue evening from the window
l=area((-.42,.02,.62),(0,-.04,0),.13,8.6,'#ffd0a0'); l.data.spread=math.radians(130)
area((.5,1.5,.9),(0,0,0),1.6,9.,'#5f7dff',1.); area((.7,-.9,.9),(0,0,0),.9,.7,'#ffd9b0')
sc.world=D.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('#1a2558'); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.12
# ---------- camera
if tall: c=camera((.05,-.80,.52),(.018,-.002,.052),55); c.data.sensor_fit='HORIZONTAL'
else: c=camera((-.04,-.95,.53),(-.175,-.005,.045),31.5); c.data.shift_x=-.065; c.data.shift_y=.0675   # room for the words on the left and the page's bar on top
c.data.dof.use_dof=True; c.data.dof.focus_distance=(c.location-Vector((0,.0,.06))).length; c.data.dof.aperture_fstop=4.8
render(os.path.abspath(a.out))
