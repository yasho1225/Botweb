"""The town of the first screens: BotWeb's buildings on one hill, path traced on nothing, so sky, words and clouds can lie behind and in front of it.
`--mode day|night` renders the town, `--mode light --lit 2` only what one building's windows add. One unit is 2.3 metres."""
from kit import *
import argparse
from numba import njit, prange
P=argparse.ArgumentParser(); P.add_argument('--w',type=int,default=900); P.add_argument('--spp',type=int,default=48); P.add_argument('--out',default='work/s.exr'); P.add_argument('--mode',default='day'); P.add_argument('--lit',default='1'); P.add_argument('--where',action='store_true'); P.add_argument('--crop',default=''); P.add_argument('--save',default='')
A=P.parse_args(sys.argv[1:]); NI=A.mode=='night'; ONLY=A.mode=='light'; LIT=[int(q) for q in A.lit.split(',')] if ONLY else [1] if NI else []
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; random.seed(4); R=random.uniform; B=Bulk()
info={i:dict(size=q) for i,q in {1:(6.4,5,4.32),2:(9.2,3.6,4.52),3:(3.5,4.2,3.92),4:(4.6,3.6,4.016),5:(8,6,2.6),16:(2.539,2.733,4.086),29:(3.194,2.427,3.934),20:(2.829,2.785,4.113),18:(3.387,2.461,3.606),32:(2.604,2.416,3.928),33:(2.523,2.728,3.702),34:(2.56,2.453,3.946),62:(3.337,2.793,5.416),92:(2.704,2.746,5.393),66:(3.509,2.131,5.085),74:(3.079,2.706,4.073),109:(2.289,2.574,5.307),112:(3.417,2.575,5.307),46:(2.503,2.483,3.962),30:(3.423,3.08,3.829)}.items()}   # width, depth, height
# ---------- where everything stands: building, x, y, height of its ground, turn
PUT=[(1,0,1.5,8.2,0),(2,-11.6,-5.2,2.7,5),(3,10.6,-6.0,2.5,-7),(4,8.0,.6,5.9,-6),(5,-1.6,-9.6,1.1,3),            # hall, school, food bank, shelter, the garden's glass house
 (16,-6.4,-.2,6.2,8),(29,-10.2,1.6,5.4,10),(20,-14.2,1.2,3.8,14),(18,-18.4,-3.2,1.9,16),(32,12.8,1.8,4.7,-12),(33,16.0,-2.6,2.7,-16),(34,18.9,-5.6,1.2,-20),
 (62,-4.9,6.4,8.8,6),(92,5.6,6.6,8.4,-8),(66,-9.4,6.6,7.0,10),(74,10.2,6.0,6.6,-12),(109,-13.6,6.4,4.9,14),(112,14.6,6.2,4.6,-14),(46,-17.6,2.8,2.6,16),(30,18.6,1.4,2.4,-18)]
PUT=[(i,x,y,h,t+{16:9,29:-13,20:7,18:-9,32:12,33:-6,34:8,62:-14,92:13,66:8,74:-9,109:-12,112:10,46:-7,30:9}.get(i,0)) for i,x,y,h,t in PUT]   # nobody built these with a ruler
# what each is made of, and its colour
LOOK={1:('board','#e9dfc8'),2:('brick','#a0654c'),3:('board','#7f8f86'),4:('render','#d9c39c'),16:('render','#d8cfc0'),29:('stone','#b5a996'),20:('board','#c4b9a6'),18:('render','#cda98a'),32:('brick','#94604a'),33:('render','#dcd2bf'),34:('board','#8d9aa3'),62:('render','#d2b48c'),92:('stone','#aea395'),66:('render','#e0d8ca'),74:('board','#b9a184'),109:('brick','#9a6a55'),112:('render','#cfc6b8'),46:('stone','#b3a893'),30:('render','#c99f86'),5:('stone','#b1a797')}
TERR=[(-6.6,2.75),(-5.45,4.25),(-4.3,5.8),(-3.2,7.2)]; TX,TW=-3.0,3.5; STEPS=(0,-3.4,8.1,0.9,-12.6,1.0)
def path(Y): return 3.4*np.exp(-((Y+9.2)/3.0)**2)
# ---------- the hill
@njit(fastmath=True)
def gn(x,y,z,G):
    a=math.floor(x);b=math.floor(y);c=math.floor(z);x-=a;y-=b;z-=c;a=int(a);b=int(b);c=int(c);u=x*x*x*(x*(x*6-15)+10);v=y*y*y*(y*(y*6-15)+10);w=z*z*z*(z*(z*6-15)+10);s=0.
    for i in range(2):
        for j in range(2):
            for k in range(2): g=G[(a+i)&63,(b+j)&63,(c+k)&63]; s+=(u if i else 1-u)*(v if j else 1-v)*(w if k else 1-w)*(g[0]*(x-i)+g[1]*(y-j)+g[2]*(z-k))
    return s
@njit(parallel=True,fastmath=True)
def fbm(P,f,oc,ridge,G):
    o=np.zeros(len(P))
    for i in prange(len(P)):
        a=1.;q=f;s=0.;w=0.
        for k in range(oc):
            n=gn(P[i,0]*q+k*7.1,P[i,1]*q,P[i,2]*q+k*3.3,G); s+=a*((1-abs(n)*2.4) if ridge else n*1.6); w+=a; a*=.5; q*=2.07
        o[i]=s/w
    return o
G_=np.random.default_rng(3).normal(size=(64,64,64,3)); G_/=np.linalg.norm(G_,axis=3,keepdims=True)
nx,ny=(1000,700) if A.w>1200 else (700,490); X,Y=np.meshgrid(np.linspace(-27,27,nx),np.linspace(-19,18,ny)); flat=lambda *q:np.stack([np.ravel(v) for v in q],-1)
Q=flat(X,Y,X*0+3.1); r=np.sqrt((X/20)**2+(np.where(Y<0,Y/13.2,Y/12.5))**2); ang=np.arctan2(Y/13.2,X/20); cc=flat(np.cos(ang)*3,np.sin(ang)*3,X*0+.7); w_=fbm(cc,.55,2,False,G_).reshape(ny,nx)*.16+fbm(Q,.21,6,False,G_).reshape(ny,nx)*.30+(fbm(Q,.5,5,True,G_).reshape(ny,nx)-.3)*.09; r=r+w_*np.clip((r-.5)/.5,0,1)
from scipy.ndimage import distance_transform_edt as edt
far=np.ones_like(X,bool)   # the cliff keeps its distance from every yard, so nothing stands on a curtain of stone
for i,x,y,h,t in PUT:
    w,d,_=info[i]['size']; w,d=w/2+.75,d/2+(1.3 if i==1 else .8); a=math.radians(t); u=(X-x)*math.cos(a)+(Y-y)*math.sin(a); v=-(X-x)*math.sin(a)+(Y-y)*math.cos(a); far&=~((np.abs(u)<w)&(np.abs(v+.2)<d))
far&=~((np.abs(X-path(Y))<1.3)&(Y<-3)&(Y>-13.2)); far=edt(far,sampling=(Y[1,0]-Y[0,0],X[0,1]-X[0,0])); r=np.minimum(r,np.maximum(.86,.9+.095*far+w_*.55)); Z=9.0*np.clip(1-r**1.55,-3.2,1)-np.clip(r-.98,0,.10)*26-np.clip(r-1.08,0,.10)*7-np.clip(r-1.18,0,.1)*26-np.clip(r-1.28,0,.1)*8-np.clip(r-1.38,0,1)*26
o_=np.clip((r-.86)/.3,0,1); Z=Z+fbm(Q,.22,5,False,G_).reshape(ny,nx)*(.5+1.4*o_)-o_*fbm(Q,.3,6,True,G_).reshape(ny,nx)*1.4+o_; pave=np.zeros_like(Z)
hl=1.35+.0*Z; j_=Z/hl+fbm(Q,.16,4,False,G_).reshape(ny,nx)*2.2; fr=j_-np.floor(j_); led=(np.clip((fr-.35)/.65,0,1)**1.3-fr)*hl; Z=Z+led*np.clip((r-.8)/.2,0,1)*.9
sm=lambda k:k*k*(3-2*k)
for i,x,y,h,t in PUT:
    w,d,_=info[i]['size']; w,d=w/2+.75,d/2+(1.3 if i==1 else .8); a=math.radians(t); u=(X-x)*math.cos(a)+(Y-y)*math.sin(a); v=-(X-x)*math.sin(a)+(Y-y)*math.cos(a); e=np.maximum(np.abs(u)-w,np.abs(v+(.5 if i==1 else .2))-d); k=sm(np.clip(1-e/.55,0,1)); Z=Z*(1-k)+(h-.02)*k; pave=np.maximum(pave,k)
for y,h in TERR: e=np.maximum(np.abs(X-TX)-TW,np.abs(Y-y)-.55); k=np.clip(1-e/.3,0,1); Z=Z*(1-k)+(h-.02)*k; pave=pave*(1-k)
x,y0,z0,_,y1,z1=STEPS; t=np.clip((y0-Y)/(y0-y1),0,1); k=np.clip(1-(np.abs(X-x-path(Y))-1.0)/.5,0,1)*((Y<y0+.4)&(Y>y1-1)); Z=Z*(1-k)+(z0+(z1-z0)*t-.16)*k; pave=np.maximum(pave,k)
gx=np.gradient(Z,X[0,1]-X[0,0],axis=1); gy=np.gradient(Z,Y[1,0]-Y[0,0],axis=0); nn=np.stack([-gx,-gy,np.ones_like(Z)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); steep=np.clip((.8-nn[...,2])/.35,0,1)*(1-.75*np.clip(pave*2-1,0,1))*np.clip((r-.45)/.3,0,1)
V=np.stack([X,Y,Z],-1); q=V.reshape(-1,3); lay=q*np.array([.7,.7,2.0]); off=(.55*fbm(lay,.55,6,True,G_)+.35*fbm(q,1.3,5,False,G_)+.16*fbm(q*np.array([1,1,3.]),2.6,4,True,G_)-.35).reshape(ny,nx); V=V+(nn*np.array([1,1,.25]))*(steep*off*1.7)[...,None]
V[...,2]+=(1-pave)*(1-steep)*fbm(q,1.1,5,False,G_).reshape(ny,nx)*.16
i=np.arange(nx*ny).reshape(ny,nx); F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); gm=D.meshes.new('hill'); gm.vertices.add(nx*ny); gm.vertices.foreach_set('co',V.ravel().astype('f4')); gm.loops.add(len(F)*4); gm.loops.foreach_set('vertex_index',F.ravel()); gm.polygons.add(len(F)); gm.polygons.foreach_set('loop_start',np.arange(len(F))*4); gm.update(calc_edges=True); gm.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); ho=link(D.objects.new('hill',gm))
def ground(x,y): return float(V[min(ny-1,max(0,int(round((y+19)/37*(ny-1))))),min(nx-1,max(0,int(round((x+27)/54*(nx-1))))),2])
def slope(x,y): return float(nn[min(ny-1,max(0,int(round((y+19)/37*(ny-1))))),min(nx-1,max(0,int(round((x+27)/54*(nx-1))))),2])
# ---------- materials. Colours are what a meter would read off the real thing: nothing is white, nothing is clean.
def tone(n,cols): # the colour of this building
    c=None
    for i,(_,h) in cols.items(): c=rgb(h) if c is None else n.mix(n.among([i]),c,rgb(h))
    return c
def dirt(n,c,z,a,k=1.):
    """Rain and splashes: darker at the foot, streaks that run down, patches of old paint."""
    big=n.noise(.9,6); st=n('ShaderNodeTexNoise',{'Vector':n.vec(n.mul(a,7.),n.mul(z,.7),n.info[0]),'Scale':1,'Detail':5}).outputs[0]
    c=n.times(c,n.ramp(big,[(.32,.72),(.62,1.06)]),.8*k); c=n.times(c,n.ramp(st,[(.36,.62),(.56,1.0)]),.55*k); foot=n.m('MULTIPLY',n.fit(z,.5,-.05),n.ramp(n.noise(4.,5),[(.35,.25),(.6,1.)])); return n.mix(n.mul(foot,.6*k),c,'#5a5140')
def cols(kind): return {i:v for i,v in LOOK.items() if v[0]==kind}
def w_board(n):
    _,a,z=n.info; f=n.m('FRACT',n.m('DIVIDE',z,.066)); row=n.m('FLOOR',n.m('DIVIDE',z,.066)); each=n('ShaderNodeTexWhiteNoise',{'Vector':n.vec(row,n.m('FLOOR',n.m('ADD',n.mul(a,.45),n.mul(row,.37))),n.info[0])}).outputs[0]
    c=tone(n,cols('board')); c=n.times(c,n.ramp(each,[(0,.84),(1,1.08)])); c=n.times(c,n.ramp(f,[(0,.42),(.14,1.),(1,.97)])); worn=n.m('MULTIPLY',n.ramp(n.noise(5.5,8,rough=.7),[(.56,0.),(.66,1.)]),.55); c=n.mix(worn,c,'#8c7f6c'); return n.pbr(dirt(n,c,z,a),n.ramp(n.noise(8,4),[(.3,.45),(.7,.72)]),n.bump(n.m('SUBTRACT',1,f),.012,.9))
def w_render(n):
    _,a,z=n.info; c=tone(n,cols('render')); crack=n.ramp(n('ShaderNodeTexVoronoi',{'Vector':n('ShaderNodeVectorMath',{0:n.pos,1:n('ShaderNodeTexNoise',{'Vector':n.pos,'Scale':3.}).outputs[1]},operation='ADD').outputs[0],'Scale':.9},feature='DISTANCE_TO_EDGE').outputs[0],[(0,.7),(.012,1.)]); patch=n.ramp(n.noise(1.7,9,rough=.66),[(.60,0.),(.63,1.)])
    c=n.mix(n.mul(patch,.55),c,'#a4907a'); c=n.times(c,crack,.5); return n.pbr(dirt(n,c,z,a,1.15),.88,n.bump(n.add(n.noise(26,5),n.mul(patch,-.5)),.012,.6))
def bricks(n,a,z,w,h,mortar,c1,c2,cm,wob=.0):
    v=n.vec(a,z) 
    if wob: v=n('ShaderNodeVectorMath',{0:v,1:n('ShaderNodeVectorMath',{0:n('ShaderNodeTexNoise',{'Vector':v,'Scale':5.,'Detail':2}).outputs[1],1:(wob,wob,0)},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    return n('ShaderNodeTexBrick',{'Vector':v,'Color1':c1,'Color2':c2,'Mortar':cm,'Scale':1,'Mortar Size':mortar,'Mortar Smooth':.35,'Bias':0,'Brick Width':w,'Row Height':h})
def w_brick(n):
    _,a,z=n.info; g=lambda v:(v,v,v,1); b=bricks(n,a,z,.1,.034,.0035,g(.62),g(1.22),g(1.),.006); c=n.times(tone(n,cols('brick')),b.outputs[0]); c=n.times(c,n.ramp(n.noise(7,3),[(.3,.75),(.7,1.15)])); c=n.mix(b.outputs[1],c,'#a99c8a'); return n.pbr(dirt(n,c,z,a,.9),.86,n.bump(b.outputs[1],-.01,.8))
def rubble(n,a,z,base,sc=1.):
    v=n.vec(n.mul(a,sc),n.mul(z,sc*1.9)); v=n('ShaderNodeVectorMath',{0:v,1:n('ShaderNodeVectorMath',{0:n('ShaderNodeTexNoise',{'Vector':v,'Scale':4.}).outputs[1],1:(.12,.12,0)},operation='MULTIPLY').outputs[0]},operation='ADD').outputs[0]
    e=n('ShaderNodeTexVoronoi',{'Vector':v,'Scale':5.6,'Randomness':.8},feature='DISTANCE_TO_EDGE',voronoi_dimensions='2D').outputs[0]; q=n('ShaderNodeSeparateColor',{0:n('ShaderNodeTexVoronoi',{'Vector':v,'Scale':5.6,'Randomness':.8},voronoi_dimensions='2D').outputs[1]}).outputs
    c=n.times(base,n.ramp(q[0],[(0,.62),(.5,.95),(1,1.2)])); c=n.mix(n.mul(q[1],.32),c,'#8a7358'); c=n.times(c,n.ramp(n.noise(14,5),[(.3,.72),(.7,1.12)])); j=n.ramp(e,[(.0,0.),(.075,1.)]); return n.mix(j,'#6d6355',c),n.bump(n.add(j,n.mul(n.noise(18,5),.35)),.035,.8)
def w_stone(n): _,a,z=n.info; c,b=rubble(n,a,z,tone(n,cols('stone'))); return n.pbr(dirt(n,c,z,a,.8),.9,b)
def ret(n):   # the retaining walls: old, damp, moss on top
    _,a,z=n.info; c,b=rubble(n,a,z,rgb('#a09483')); moss=n.mul(n.ramp(n.noise(2.2,7),[(.46,0.),(.6,1.)]),n.fit(n.nor[2],-.2,1.,.35,1.)); c=n.mix(n.mul(moss,.75),c,'#4f5a30'); leaf=n('ShaderNodeTexVoronoi',{'Vector':n.pos,'Scale':17.}); ivy=n.ramp(n.add(n.noise(.62,7,rough=.62),n.mul(n.m('SUBTRACT',n.noise(9,3),.5),.12)),[(.50,0.),(.525,1.)]); c=n.mix(ivy,c,n.times(n.ramp(n('ShaderNodeSeparateColor',{0:leaf.outputs[1]}).outputs[0],[(0,'#2c3d1b'),(.55,'#4b5f28'),(.85,'#6d6a2c'),(1,'#8a4f2a')]),n.ramp(leaf.outputs[0],[(0,1.25),(.75,.35)]))); b=n.bump(n.mul(ivy,n.m('SUBTRACT',1,leaf.outputs[0])),.09,.9,b)   # ivy that nobody cut
    return n.pbr(dirt(n,c,n.m('ADD',z,.6),a,.9),.92,b)
def cop(n): c=n.times('#a79c8b',n.ramp(n.noise(5,7),[(.3,.55),(.7,1.12)])); return n.pbr(n.mix(n.mul(n.ramp(n.noise(1.9,6),[(.5,0.),(.62,1.)]),.55),c,'#5d6538'),.88,n.bump(n.noise(16,6),.02,.7))
def step(n): _,a,z=n.info; c=n.times('#a69a88',n.ramp(n('ShaderNodeTexWhiteNoise',{'W':n.m('ROUND',n.info[0])},noise_dimensions='1D').outputs[0],[(0,.72),(1,1.12)])); wear=n.ramp(n.m('ABSOLUTE',a),[(.1,1.12),(.62,.78)]); return n.pbr(n.times(n.times(c,wear),n.ramp(n.noise(6,7),[(.3,.62),(.7,1.1)])),.8,n.bump(n.noise(14,6),.012,.6))
def slate(n):
    _,a,z=n.info; g=lambda v:(v,v,v,1); b=bricks(n,a,z,.115,.078,.004,g(.55),g(1.35),g(.18)); f=n.m('FRACT',n.m('DIVIDE',z,.078)); clay=n.among([16,20,33,66,112]); cedar=n.among([3,34,74,30,46]); green=n.among([4,109]); c=n.ramp(n.rnd(7),[(0,'#4a4f58'),(.5,'#565a60'),(1,'#474a52')]); c=n.mix(clay,c,'#8c5442'); c=n.mix(cedar,c,'#7d6047'); c=n.mix(green,c,'#617068')   # slate, clay tiles, cedar, old copper
    c=n.times(c,b.outputs[0]); c=n.times(c,n.ramp(n.noise(1.2,6),[(.3,.66),(.68,1.2)])); st=n('ShaderNodeTexNoise',{'Vector':n.vec(n.mul(a,6),n.mul(z,.6),n.info[0]),'Scale':1,'Detail':5}).outputs[0]; c=n.times(c,n.ramp(st,[(.38,.7),(.6,1.08)]))
    li=n.ramp(n.noise(9,7,rough=.7),[(.58,0.),(.66,1.)]); c=n.mix(n.mul(li,.45),c,'#9a9a80'); mo=n.mul(n.ramp(n.noise(1.6,7),[(.52,0.),(.66,1.)]),n.ramp(n.noise(12,4),[(.4,.2),(.6,1.)])); c=n.mix(n.mul(mo,.6),c,'#55602f'); return n.pbr(c,n.ramp(n.noise(7,4),[(.3,.42),(.7,.75)]),n.bump(n.add(f,n.mul(b.outputs[1],-1.2),n.mul(n.noise(20,3),.3)),.016,1.))
def glass(n):
    i,u,v=n.info; k=n.m('FLOOR',u); u=n.m('FRACT',u); r=[n('ShaderNodeTexWhiteNoise',{'Vector':n.vec(k,i,q)}).outputs[0] for q in range(5)]
    wave=n.m('SINE',n.mul(u,75.)); draw=n.fit(r[0],0,1,.08,.34); cu=n.m('MAXIMUM',n.m('LESS_THAN',u,n.add(draw,n.mul(v,-.05))),n.m('GREATER_THAN',u,n.add(1,n.mul(draw,-1),n.mul(v,.05)))); bl=n.m('GREATER_THAN',v,n.fit(r[1],.35,1,1.02,.45)); cu=n.m('MAXIMUM',cu,bl)
    lx=n.m('SUBTRACT',u,n.fit(r[2],0,1,.2,.8)); lz=n.m('SUBTRACT',v,.42); fall=n.m('EXPONENT',n.mul(n.add(n.mul(lx,lx),n.mul(lz,lz,.7)),-5.)); room=n.add(.16,n.mul(fall,1.)); furn=n.m('LESS_THAN',v,n.add(.16,n.mul(n('ShaderNodeTexNoise',{'Vector':n.vec(n.mul(u,4),k,i),'Scale':1}).outputs[0],.36))); room=n.mul(room,n.fit(furn,0,1,1.,.35)); cl=n.mul(n.add(.62,n.mul(wave,.09)),n.add(.45,n.mul(fall,.75)))
    on=n.mul(n.among(LIT),n.m('MAXIMUM',n.m('LESS_THAN',r[3],.86),n.among([1]))); lum=n('ShaderNodeMix',{0:cu,2:room,3:cl}).outputs[0]; warm=n.ramp(r[4],[(0,'#ff9d42'),(.6,'#ffb463'),(1,'#ffcb8c')]); e=n('ShaderNodeEmission',{0:warm,1:n.mul(lum,5.2,on)}).outputs[0]
    wob=n.bump(n('ShaderNodeTexNoise',{'Vector':n.vec(n.add(n.m('FLOOR',n.mul(u,2)),k),n.m('FLOOR',n.mul(v,3)),n.mul(v,.5)),'Scale':.9,'Detail':0}).outputs[0],.02,.25); c=n.mix(cu,'#0c0d0f',n.mix(n.mul(n.add(wave,1),.5),'#5b554b','#8a8375')); b=n.pbr(c,.04,wob,**{'Specular IOR Level':.75}); return n('ShaderNodeAddShader',{0:b,1:e}).outputs[0]
def ghouse(n):   # the greenhouse: old glass over green shadows
    c=n.mix(n.ramp(n.noise(3.4,6),[(.4,0.),(.6,1.)]),'#1d2616','#5c6b3a'); on=n.among(LIT); k=n.ramp(n.noise(1.7,4),[(.3,.25),(.7,1.)]); e=n('ShaderNodeEmission',{0:n.mix(n.ramp(n.noise(4.,5),[(.42,0.),(.6,1.)]),'#ffb560','#8f9a3e'),1:n.mul(k,2.3,on)}).outputs[0]; b=n.pbr(n.mix(n.ramp(n.noise(1.1,6),[(.45,0.),(.75,.5)]),c,'#a9a995'),n.ramp(n.noise(5,4),[(.35,.05),(.7,.32)]),n.bump(n.noise(1.6,1),.02,.3),**{'Specular IOR Level':.8}); return n('ShaderNodeAddShader',{0:b,1:e}).outputs[0]
def paint(c,r=.45,wear=.5,under='#7d6f5c'): return lambda n: n.pbr(n.mix(n.mul(n.ramp(n.noise(9,8,rough=.72),[(.55,0.),(.66,1.)]),wear),n.times(c,n.ramp(n.noise(2.4,6),[(.3,.74),(.68,1.06)])),under),n.ramp(n.noise(11,4),[(.3,r-.1),(.7,r+.2)]),n.bump(n.noise(30,4),.003,.5))
def metal(n): return n.pbr(n.times('#55585a',n.ramp(n.noise(4,6),[(.3,.55),(.7,1.15)])),n.ramp(n.noise(8,4),[(.3,.35),(.7,.7)]),Metallic=.7)
def land(n):
    q=n.pos; up=n.nor[2]; z=n('ShaderNodeSeparateXYZ',{0:q}).outputs[2]; pv=n('ShaderNodeAttribute',attribute_name='_pave').outputs['Fac']
    band=n('ShaderNodeTexNoise',{'Vector':n('ShaderNodeMapping',{0:q,'Scale':(.35,.35,3.2)}).outputs[0],'Scale':1.6,'Detail':7,'Distortion':.6}).outputs[0]; rock=n.ramp(band,[(.3,'#5b5853'),(.45,'#7d7971'),(.58,'#98948a'),(.72,'#6b6760')]); rock=n.times(rock,n.ramp(n.noise(5.5,9,rough=.68),[(.3,.55),(.7,1.18)])); rock=n.mix(n.mul(n.ramp(n.noise(3.,8,rough=.7),[(.55,0.),(.66,1.)]),.6),rock,'#a8a488'); cr=n('ShaderNodeTexVoronoi',{'Vector':n('ShaderNodeMapping',{0:q,'Scale':(1.1,1.1,.55)}).outputs[0],'Scale':1.7},feature='DISTANCE_TO_EDGE').outputs[0]; rock=n.times(rock,n.ramp(cr,[(0,.6),(.03,1.)]),.45)
    soil=n.mix(n.ramp(n.noise(1.3,8),[(.35,0.),(.65,1.)]),'#4f5a2c','#837a44'); soil=n.times(soil,n.ramp(n.noise(11,6),[(.3,.6),(.7,1.15)])); f=n.ramp(n.m('ADD',up,n.mul(n.m('SUBTRACT',n.noise(2.3,7),.5),.7)),[(.58,0.),(.72,1.)]); c=n.mix(f,rock,soil)
    gr=n.times('#9b8f7c',n.ramp(n('ShaderNodeSeparateColor',{0:n('ShaderNodeTexVoronoi',{'Vector':q,'Scale':16.}).outputs[1]}).outputs[0],[(0,.55),(1,1.2)])); gr=n.mix(n.ramp(n.noise(1.9,6),[(.45,0.),(.66,.8)]),gr,'#6a6238'); c=n.mix(n.ramp(pv,[(.55,0.),(.8,1.)]),c,gr); h=n.add(n.mul(n.ramp(cr,[(0,0.),(.08,1.)]),.12),n.mul(n.noise(6,9,rough=.65),1.)); return n.pbr(c,.94,n.bump(h,.11,.8))
def bark(n): return n.pbr(n.times('#5b4c3e',n.ramp(n.noise(30,5,scale=(1,1,.25)),[(.3,.5),(.7,1.2)])),.9,n.bump(n.noise(40,4,scale=(1,1,.2)),.01,.8))
def lamp(n): return n('ShaderNodeEmission',{0:rgb('#ffbe78'),1:n.mul(n.among(LIT),30.)}).outputs[0]
def letter(n): on=n.among(LIT); return n('ShaderNodeAddShader',{0:n.pbr(n.times('#e6dcc6',n.ramp(n.noise(9,5),[(.3,.75),(.7,1.05)])),.5),1:n('ShaderNodeEmission',{0:rgb('#ffd9a0'),1:n.mul(on,.9)}).outputs[0]}).outputs[0]
def dial(n): on=n.among(LIT); return n('ShaderNodeAddShader',{0:n.pbr(n.times('#e9e0cb',n.ramp(n.noise(5,6),[(.3,.8),(.7,1.02)])),.35),1:n('ShaderNodeEmission',{0:rgb('#ffdba6'),1:n.mul(on,1.5)}).outputs[0]}).outputs[0]
for k,f in dict(board=w_board,render=w_render,brick=w_brick,stone=w_stone,ret=ret,cop=cop,step=step,slate=slate,ghouse=ghouse,trim=paint('#d8d0bf'),dark=paint('#2f3a44',.4,.35),green=paint('#3d4f42',.4,.35),red=paint('#6e3328',.4,.35),wood=paint('#7c6249',.7,.4,'#5c5148'),metal=metal,land=land,bark=bark,letter=letter,dial=dial,pot=paint('#a5644a',.8,.4,'#7b7364'),soil=paint('#3f3226',.95,.3),
 leaf=leafy([(0,'#5f7434'),(.35,'#7b8a40'),(.65,'#98984a'),(.88,'#b89c48'),(1,'#c98f44')]),needle=leafy([(0,'#3c5234'),(.6,'#547048'),(1,'#6f7f4c')],.22),bloom=leafy([(0,'#b8443c'),(.4,'#e3d4c4'),(.7,'#c98a3a'),(1,'#a4557a')],.4),grass=leafy([(0,'#4c5426'),(.5,'#6d6a34'),(.85,'#8f8145'),(1,'#a89258')],.45,.6)).items(): material(k,f)
material('glass',glass,True); material('lamp',lamp,True)
gm.materials.append(D.materials['land']); gm.attributes.new('_pave','FLOAT','POINT').data.foreach_set('value',pave.ravel().astype('f4'))
# ---------- building parts
win=[0]; boxes=[]   # window number, and the flower boxes to plant
def face(M,L,H,ops,m,id,base=0.,x0=None):
    """A wall in its own plane (y = 0, looking to -y) with real holes in it."""
    x0=-L/2 if x0 is None else x0; xs=sorted({x0,x0+L}|{q for o in ops for q in o[:2]}); zs=sorted({-base,H}|{q for o in ops for q in o[2:4]}); P_=[];F_=[];U=[]
    for a,b in zip(xs,xs[1:]):
        for c,d in zip(zs,zs[1:]):
            if any(o[0]<=(a+b)/2<=o[1] and o[2]<=(c+d)/2<=o[3] for o in ops): continue
            k=len(P_); P_+=[(a,0,c),(b,0,c),(b,0,d),(a,0,d)]; F_.append((k,k+1,k+2,k+3))
    B.add(m,P_,F_,M,id,[(p[0],p[2]) for p in P_])
def window(M,id,o,bars=(2,3),trim='trim',sill=True,deep=.055,planter=False,shut=None,arch=False):
    a,b,c,d=o; win[0]+=1; g=deep*.75; k=win[0]; B.add('glass',[(a,g,c),(b,g,c),(b,g,d),(a,g,d)],[(0,1,2,3)],M,id,[(k+.01,0),(k+.99,0),(k+.99,1),(k+.01,1)])
    for q in([(a,0,c),(a,deep,c),(a,deep,d),(a,0,d)],[(b,deep,c),(b,0,c),(b,0,d),(b,deep,d)],[(a,deep,d),(b,deep,d),(b,0,d),(a,0,d)],[(a,0,c),(b,0,c),(b,deep,c),(a,deep,c)]): B.add(trim,q,[(3,2,1,0)],M,id)
    t=.022; y=g-.014   # the sash
    for q in((a,b,c,c+t*1.3),(a,b,d-t,d),(a,a+t,c,d),(b-t,b,c,d),(a,b,(c+d)/2-t*.5,(c+d)/2+t*.5)): B.box(trim,q[0],q[1],y-.012,g,q[2],q[3],M,id)
    for i in range(1,bars[0]): x=a+(b-a)*i/bars[0]; B.box(trim,x-.005,x+.005,y,g,c,d,M,id)
    e=.034
    for q in((a-e,b+e,d,d+e*1.3),(a-e,a,c,d),(b,b+e,c,d)): B.box(trim,q[0],q[1],-.016,.004,q[2],q[3],M,id)
    if sill: B.box(trim,a-e*1.5,b+e*1.5,-.05,.01,c-.03,c,M,id)
    B.box(trim,a-e*1.4,b+e*1.4,-.034,.004,d+e*1.3,d+e*1.3+.016,M,id)
    if shut:
        w=(b-a)*.52
        for s0 in(a-e-w,b+e): B.box(shut,s0,s0+w,-.022,.0,c,d,M,id)
    if planter: B.box('wood',a-.02,b+.02,-.13,-.02,c-.1,c-.02,M,id); boxes.append((M,a,b,c))
def door(M,id,cx,w,h,m='dark',steps=1):
    a,b=cx-w/2,cx+w/2; e=.045
    for q in((a-e,b+e,h,h+e*1.4),(a-e,a,0,h),(b,b+e,0,h)): B.box('trim',q[0],q[1],-.02,.01,q[2],q[3],M,id)
    B.box(m,a,b,.035,.06,.0,h,M,id); win[0]+=1; k=win[0]
    for x0,x1,z0,z1 in((a+.05,cx-.012,.08,h*.36),(cx+.012,b-.05,.08,h*.36),(a+.05,cx-.012,h*.42,h*.58),(cx+.012,b-.05,h*.42,h*.58)): B.box(m,x0,x1,.026,.036,z0,z1,M,id)
    B.add('glass',[(a+.05,.033,h*.64),(b-.05,.033,h*.64),(b-.05,.033,h-.06),(a+.05,.033,h-.06)],[(0,1,2,3)],M,id,[(k+.4,.3),(k+.6,.3),(k+.6,.6),(k+.4,.6)]); B.box(m,cx-.01,cx+.01,.02,.036,h*.62,h-.05,M,id); B.box('metal',b-.05,b-.035,.005,.03,h*.44,h*.52,M,id)
    for i in range(steps): B.box('cop',a-.12-.1*i,b+.12+.1*i,-.2-.14*i,.02,-.1-.075*i,.0-.075*i+.004,M,id)
def gutter(M,id,a,b,y,z,sgn=-1):
    n=6; P_=[];F_=[]
    for x in(a,b): P_+=[(x,y+sgn*(.032-.032*math.cos(math.pi*k/n)),z-.032*math.sin(math.pi*k/n)) for k in range(n+1)]
    for k in range(n): F_.append((k,k+1,n+2+k,n+1+k))
    B.add('metal',P_,F_+[q[::-1] for q in F_],M,id)
def slope_(M,id,P4,seed,over=.0):
    """One side of a roof: P4 = eave left, eave right, ridge right, ridge left. It sags a little, as they do."""
    A_,B_,C_,D_=[np.array(p,'f8') for p in P4]; L=np.linalg.norm(B_-A_); H=np.linalg.norm((D_+C_)/2-(A_+B_)/2); nx_,nz=max(2,int(L/.22)),max(2,int(H/.22)); up=np.cross(B_-A_,D_-A_+(C_-B_)); up/=np.linalg.norm(up); P_=[];U=[];F_=[]
    for j in range(nz+1):
        for i in range(nx_+1):
            u,v=i/nx_,j/nz; p=(A_*(1-u)+B_*u)*(1-v)+(D_*(1-u)+C_*u)*v; n_=noise.noise(Vector((u*L*.8+seed*9,v*H*.9,seed*3)))*.022-.03*math.sin(u*math.pi)*(.4+.6*v); P_.append(p+up*(n_*(1 if 0<v else .4))); q=np.dot(p-A_,(B_-A_)/L); U.append((q,v*H))
    for j in range(nz):
        for i in range(nx_): k=j*(nx_+1)+i; F_.append((k,k+1,k+nx_+2,k+nx_+1))
    B.add('slate',P_,F_,M,id,U,True); th=np.array([0,0,-.05]); E=[q+[0,0,-.06] for q in(A_,B_,C_,D_)]   # the boards under the slates, below the deepest sag
    B.add('dark',[*E,*[e+th for e in E]],[(4,7,6,5),(0,4,5,1),(1,5,6,2),(3,7,4,0)],M,id)
def ridge(M,id,a,b,r=.045):
    a=Vector(a);b=Vector(b); n=max(1,int((b-a).length/.2)); 
    for k in range(n): p=a.lerp(b,k/n); q=a.lerp(b,(k+1.06)/n); B.tube('pot' if id%3==0 else 'slate',[p+Vector((0,0,R(-.004,.004))),q],[r,r*.9],M,id,8)
def chimney(M,id,x,y,z0,z1,pots=2,w=.17,d=.13):
    B.box('brick' if LOOK[id][0]!='stone' else 'stone',x-w,x+w,y-d,y+d,z0,z1,M,32 if LOOK[id][0]!='stone' else id); B.box('cop',x-w-.03,x+w+.03,y-d-.03,y+d+.03,z1-.13,z1-.09,M,id); B.box('cop',x-w-.04,x+w+.04,y-d-.04,y+d+.04,z1,z1+.05,M,id)
    for k in range(pots): q=x+(k-(pots-1)/2)*.16; B.tube('pot',[(q,y,z1+.04),(q,y,z1+.12),(q,y,z1+.24),(q,y,z1+.27)],[.055,.048,.042,.052],M,id,10)
    B.box('metal',x-w-.02,x+w+.02,y-d-.02,y+d+.02,z0+.0,z0+.0+.02,M,id)
def dormer(M,id,x,y0,z0,k=1.):
    w,h,L=.5*k,.5*k,1.1*k; G=M@Matrix.Translation((x,y0,z0)); m=LOOK[id][0]; o=(-.14*k,.14*k,0,.42*k); face(G,w,h,[o],m,id,.2); B.add(m,[(-w/2,0,h),(w/2,0,h),(0,0,h+.24*k)],[(0,1,2)],G,id,[(-w/2,h),(w/2,h),(0,h+.24)]); window(G,id,o,sill=True)
    for q in(-1,1): B.add(m,[(q*w/2,0,-.2),(q*w/2,L,-.2),(q*w/2,L,h),(q*w/2,0,h)],[(0,1,2,3) if q>0 else (3,2,1,0)],G,id,[(0,0),(L,0),(L,h),(0,h)]); e=(q*(w/2+.07),h-.075*k); r_=(0,h+.27*k); P4=[(e[0],-.07,e[1]),(e[0],L,e[1]),(0,L,r_[1]),(0,-.07,r_[1])]; P4=P4 if q>0 else [P4[1],P4[0],P4[3],P4[2]]; slope_(G,id,P4,id+q); B.bar('trim',(e[0],-.075,e[1]-.03),(0,-.075,r_[1]-.03),.016,G,id,.028)
def roof_gable(M,id,w,d,h,rh,ov=.14):
    k=rh/(d/2); e=h-ov*k
    for q in(-1,1):
        y=q*(d/2+ov); P4=[(-w/2-ov,y,e+.06),(w/2+ov,y,e+.06),(w/2+ov,0,h+rh+.06),(-w/2-ov,0,h+rh+.06)]; slope_(M,id,P4 if q<0 else [P4[1],P4[0],P4[3],P4[2]],id*1.3+q); gutter(M,id,-w/2-ov,w/2+ov,y+q*.004,e+.035,q); B.box('trim',-w/2-ov,w/2+ov,min(y,y-q*.02),max(y,y-q*.02),e-.075,e+.03,M,id)
        for a in(-1,1): x=a*(w/2+ov-.01); B.bar('trim',(x,y,e-.02),(x,0,h+rh-.02),.012,M,id,.045)
        x=q*(w/2-.07); B.tube('metal',[(x,-d/2-ov-.02,e+.01),(x,-d/2-ov*.5,e-.08),(x,-d/2-.035,e-.18),(x,-d/2-.035,.06),(x,-d/2-.09,.02)],.019,M,id,7)
    ridge(M,id,(-w/2-ov,0,h+rh+.055),(w/2+ov,0,h+rh+.055))
def roof_hip(M,id,w,d,h,rh,ov=.15):
    a,b=w/2+ov,d/2+ov; k=max(.05,w/2-d/2*.9); z=h+.03; r0,r1=(-k,0,h+rh+.03),(k,0,h+rh+.03); C=[(-a,-b,z),(a,-b,z),(a,b,z),(-a,b,z)]
    for P4 in([C[0],C[1],r1,r0],[C[2],C[3],r0,r1],[C[1],C[2],r1,r1],[C[3],C[0],r0,r0]): slope_(M,id,P4,id+P4[0][0])
    ridge(M,id,r0,r1); [ridge(M,id,c,r0 if c[0]<0 else r1,.036) for c in C]
    gutter(M,id,-a,a,-b,z-.01,-1); B.box('trim',-a,a,-b,-b+.02,z-.11,z-.02,M,id); x=w/2-.07; B.tube('metal',[(x,-b-.02,z-.03),(x,-b*.5-d/4,z-.12),(x,-d/2-.035,z-.2),(x,-d/2-.035,.06)],.019,M,id,7)
    for q in(-1,1): B.box('trim',min(q*a,q*a-q*.02),max(q*a,q*a-q*.02),-b,b,z-.11,z-.02,M,id)
def walls(M,id,w,d,h,rh,kind,fronts,fh=1.3,floors=1,doorm='dark',nodoor=False,plant=False,shut=None,win_=(.3,.62),base=2.4,skip=()):
    m=LOOK[id][0]; FR=[(w,M@Matrix.Translation((0,-d/2,0))),(w,M@T(0,d/2,0,180)),(d,M@T(-w/2,0,0,-90)),(d,M@T(w/2,0,0,90))]
    for k,(L,F_) in enumerate(FR):
        ops=[];n=max(1,round(L/.92))
        for fl in range(floors):
            for i in range(n):
                cx=(i-(n-1)/2)*L/n
                if k==0 and fl==0 and i==n//2 and not nodoor: door(F_,id,cx,.4,.92,doorm); ops.append((cx-.2,cx+.2,0,.92,1)); continue
                if k==0 and (fl,i) in skip: continue
                a,b=win_; ops.append((cx-a/2,cx+a/2,fl*fh+.78-b/2,fl*fh+.78+b/2,0))
        face(F_,L,h,ops,m,id,base)
        for o in ops:
            if not o[4]: window(F_,id,o[:4],planter=plant and k==0 and random.random()<.7,shut=shut if k==0 else None)
        if k>1 and kind=='gable': B.add(m,[(-L/2,0,h),(L/2,0,h),(0,0,h+rh)],[(0,1,2)],F_,id,[(-L/2,h),(L/2,h),(0,h+rh)])
        B.box('cop',-L/2-.03,L/2+.03,-.03,.0,-base,.1,F_,id)   # a stone plinth
    if m=='board': 
        for a in(-1,1):
            for b in(-1,1): x,y=a*w/2,b*d/2; B.box('trim',min(x,x-a*.07)-(.012 if a<0 else -.012)*0,max(x,x-a*.07),min(y,y+b*.014),max(y,y+b*.014),0,h,M,id); B.box('trim',min(x,x+a*.014),max(x,x+a*.014),min(y,y-b*.07),max(y,y-b*.07),0,h,M,id)
    elif m in('brick','render'):   # corner stones
        for a in(-1,1):
            z=.1; j=0
            while z<h-.12: l=.11 if j%2 else .07; x=a*w/2; B.box('cop',min(x+a*.006,x-a*l),max(x+a*.006,x-a*l),-d/2-.008,-d/2+.05,z+.004,z+.1,M,id); z+=.105; j+=1
MX={i:T(x,y,h,r) for i,x,y,h,r in PUT}; doors=['dark','green','red','wood']
def sign(M,id,t,w,h,cz,y):
    B.box('dark',-w/2,w/2,y-.05,y,cz-h/2,cz+h/2,M,id); 
    for q in((-w/2-.02,w/2+.02,cz+h/2,cz+h/2+.03),(-w/2-.02,w/2+.02,cz-h/2-.03,cz-h/2)): B.box('trim',q[0],q[1],y-.07,y,q[2],q[3],M,id)
    c=D.curves.new('t','FONT'); c.body=t; c.align_x='CENTER'; c.align_y='CENTER'; c.size=min(h*.74,w/len(t)*1.3); c.extrude=.008; c.space_character=1.1; o=link(D.objects.new('t',c)); o.matrix_world=M@Matrix.Translation((0,y-.056,cz))@Matrix.Rotation(math.pi/2,4,'X'); o.data.materials.append(D.materials['letter']); me=D.meshes.new_from_object(o); D.objects.remove(o)
    v=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',v); B.add('letter',v.reshape(-1,3),[tuple(p.vertices) for p in me.polygons],M@Matrix.Translation((0,y-.056,cz))@Matrix.Rotation(math.pi/2,4,'X'),id)
    for q in(-w*.33,w*.33): B.tube('metal',[(q,y,cz+h/2+.1),(q,y-.14,cz+h/2+.16),(q,y-.2,cz+h/2+.11)],.008,M,id,6); B.tube('metal',[(q,y-.2,cz+h/2+.12),(q,y-.215,cz+h/2+.07)],[.012,.035],M,id,8)
for i,x,y,h_,t in PUT:
    if i in(1,2,3,4,5): continue
    w,d,H=info[i]['size']; best=min(((abs(f*1.3+.12+d*k-H),f,k) for f in(1,2,3) for k in(.5,.36))); fl,k=best[1:]; h=fl*1.3+.12; rh=d*k; M=MX[i]; random.seed(i*7); kind='gable' if k==.5 else 'hip'
    walls(M,i,w,d,h,rh,kind,1,floors=fl,doorm=doors[i%4],plant=i in(16,29,33,66,62,30,92),shut=doors[(i+1)%3] if LOOK[i][0]=='render' and i%2==0 else None,win_=(R(.28,.34),R(.6,.7)))
    (roof_gable if kind=='gable' else roof_hip)(M,i,w,d,h,rh)
    if kind=='gable' and w>2.6 and i%3!=1:
        for q in((-.24,.24) if w>3.1 else (0,)): dormer(M,i,q*w,-d*.36,h+rh*.2)
    if i not in(20,74,112,30): chimney(M,i,random.choice([-1,1])*w*.32,.18,h+rh*.55,h+rh+R(.28,.5),random.choice([1,2,3]))
    if i in(18,20,46): # a small porch
        z=1.12; slope_(M@Matrix.Translation((0,-d/2,0)),i,[(-w*.4,-.62,z),(w*.4,-.62,z),(w*.4,0,z+.24),(-w*.4,0,z+.24)],i); [B.bar('trim',(q*w*.39,-d/2-.57,0),(q*w*.39,-d/2-.57,z-.05),.022,M,i) for q in(-1,-.33,.33,1)]; B.box('trim',-w*.4,w*.4,-d/2-.6,-d/2-.55,z-.11,z-.05,M,i)
# the school
M=MX[2]; w,d,h,rh=9.2,3.6,2.72,1.8; walls(M,2,w,d,h,rh,'gable',1,floors=2,doorm='green',win_=(.36,.7)); roof_gable(M,2,w,d,h,rh); sign(M@Matrix.Translation((0,-d/2,0)),2,'SCHOOL',2.2,.3,1.37,0); chimney(M,2,-3.4,.2,h+1.1,h+rh+.35,3); chimney(M,2,3.3,.2,h+1.1,h+rh+.35,3)
G=M@Matrix.Translation((0,0,h+rh)); B.box('trim',-.48,.48,-.48,.48,-.7,.1,G,2)
for a in(-1,1):
    for b in(-1,1): B.box('trim',a*.42-.05,a*.42+.05,b*.42-.05,b*.42+.05,.1,.8,G,2)
B.box('trim',-.56,.56,-.56,.56,.8,.9,G,2); B.tube('metal',[(0,0,.34),(0,0,.42),(0,0,.55),(0,0,.66)],[.2,.17,.11,.05],G,2,14); [slope_(G,2,[c0,c1,(0,0,1.95),(0,0,1.95)],3) for c0,c1 in zip([(-.66,-.66,.88),(.66,-.66,.88),(.66,.66,.88),(-.66,.66,.88)],[(.66,-.66,.88),(.66,.66,.88),(-.66,.66,.88),(-.66,-.66,.88)])]; B.tube('metal',[(0,0,1.9),(0,0,2.35)],.012,G,2,5)
# food bank and shelter
M=MX[3]; w,d,h,rh=3.5,4.2,1.82,2.1; walls(M,3,w,d,h,rh,'gable',1,fh=1.7,doorm='red',win_=(.44,.66),base=2.4); roof_gable(M,3,w,d,h,rh); sign(M@Matrix.Translation((0,-d/2,0)),3,'FOOD BANK',2.3,.3,1.42,0); chimney(M,3,1.1,.3,h+1.2,h+rh+.32,2)
M=MX[4]; w,d,h,rh=4.6,3.6,2.72,1.296; walls(M,4,w,d,h,rh,'hip',1,floors=2,doorm='green',win_=(.34,.68)); roof_hip(M,4,w,d,h,rh); sign(M@Matrix.Translation((0,-d/2,0)),4,'SHELTER',2.0,.3,1.37,0); chimney(M,4,1.2,.2,h+.5,h+rh+.45,3)
# the hall
M=MX[1]; w,d,h,rh=6.4,5.,2.22,2.1; walls(M,1,w,d,h,rh,'gable',1,fh=2.1,nodoor=True,win_=(.36,.94),skip=((0,2),(0,3),(0,4))); roof_gable(M,1,w,d,h,rh); FG=M@Matrix.Translation((0,-3.4,0))
for q in(-1.02,1.02): pass
ops=[(-1.19,-.85,.6,1.5),(.85,1.19,.6,1.5),(-.64,.64,0,1.52)]; face(FG,3.,2.5,ops,'board',1,.4); [window(FG,1,o) for o in ops[:2]]; B.add('board',[(-1.5,0,2.5),(1.5,0,2.5),(0,0,3.9)],[(0,1,2)],FG,1,[(-1.5,2.5),(1.5,2.5),(0,3.9)])
for q in(-1,1): B.add('board',[(q*1.5,0,-.4),(q*1.5,2.9,-.4),(q*1.5,2.9,2.5),(q*1.5,0,2.5)],[(0,1,2,3) if q>0 else (3,2,1,0)],FG,1,[(0,-.4),(2.9,-.4),(2.9,2.5),(0,2.5)]); P4=[(q*1.72,-.2,2.36),(q*1.72,3.2,2.36),(0,3.2,3.96),(0,-.2,3.96)]; slope_(FG,1,P4 if q>0 else [P4[1],P4[0],P4[3],P4[2]],q); B.bar('trim',(q*1.72,-.21,2.28),(0,-.21,3.88),.014,FG,1,.06); B.box('trim',q*1.5-.05,q*1.5+.05,-.016,.05,0,2.45,FG,1); B.box('trim',min(q*1.5,q*1.58),max(q*1.5,q*1.58),-.06,.0,2.38,2.48,FG,1)
for q in(-.32,.32): B.box('dark',q-.3,q+.3,.02,.06,0,1.5,FG,1); [B.box('dark',q-.24,q+.24,.008,.022,a,b,FG,1) for a,b in((.08,.42),(.48,.6))]; win[0]+=1; k=win[0]; B.add('glass',[(q-.21,.015,.68),(q+.21,.015,.68),(q+.21,.015,1.38),(q-.21,.015,1.38)],[(0,1,2,3)],FG,1,[(k+.3,.2),(k+.7,.2),(k+.7,.8),(k+.3,.8)]); B.box('dark',q-.008,q+.008,.0,.02,.68,1.38,FG,1); B.box('dark',q-.21,q+.21,.0,.02,1.02,1.036,FG,1); B.box('metal',q-math.copysign(.26,q)-.008,q-math.copysign(.26,q)+.008,-.03,.02,.6,.78,FG,1)
for a,b in((-.72,-.64),(.64,.72)): B.box('trim',a,b,-.025,.06,0,1.56,FG,1)
B.box('trim',-.76,.76,-.04,.06,1.5,1.62,FG,1); sign(FG,1,'TOWN HALL',1.75,.3,2.12,0)
for k in range(4): B.box('cop',-1.2-.1*k,1.2+.1*k,-.62-.13*k,0,-.4,.1-.075*k,FG,1)
for q in(-.98,.98): B.tube('trim',[(q,-.52,.1),(q,-.52,.16),(q,-.52,.2),(q,-.52,1.55),(q,-.52,1.6),(q,-.52,1.68)],[.07,.07,.05,.042,.06,.06],FG,1,12)
B.box('trim',-1.14,1.14,-.62,0,1.68,1.76,FG,1); slope_(FG,1,[(-1.22,-.7,1.77),(1.22,-.7,1.77),(1.22,0,1.95),(-1.22,0,1.95)],5)
TOW=M@Matrix.Translation((0,-1.45,0)); t=.72; z0,z1=3.1,6.05
for a in(0,90,180,270):
    G=TOW@T(0,0,0,a)@Matrix.Translation((0,-t,0)); face(G,2*t,z1,[],'board',1,-z0); [B.box('trim',min(q*t,q*(t-.08)),max(q*t,q*(t-.08)),-.016,0,z0,z1,G,1) for q in(-1,1)]
    n=40; dz=5.32; B.add('dial',[(.47*math.cos(k*2*math.pi/n),-.03,dz+.47*math.sin(k*2*math.pi/n)) for k in range(n)],[tuple(range(n))],G,1)
    B.tube('trim',[(.5*math.cos(k*2*math.pi/n),-.03,dz+.5*math.sin(k*2*math.pi/n)) for k in range(n+1)],.035,G,1,8,False)
    for k in range(12): q=k*math.pi/6; c0=Vector((math.sin(q),0,math.cos(q))); B.bar('metal',c0*(.33 if k%3==0 else .36)+Vector((0,-.036,dz)),c0*.42+Vector((0,-.036,dz)),.011 if k%3==0 else .007,G,1,.004)
for z,g,e in((z1-.02,.05,.05),(z1+.03,.1,.05),(z1+.08,.16,.06),(4.62,.03,.05)): B.box('trim',-t-g,t+g,-t-g,t+g,z,z+e,TOW,1)
G=TOW@Matrix.Translation((0,0,z1+.14))
for a in(-.52,.52):
    for b in(-.52,.52): B.box('trim',a-.07,a+.07,b-.07,b+.07,0,.95,G,1); B.box('trim',a-.09,a+.09,b-.09,b+.09,0,.06,G,1); B.box('trim',a-.09,a+.09,b-.09,b+.09,.86,.92,G,1)
for a in(0,90,180,270):
    Q=G@T(0,0,0,a); B.box('trim',-.45,.45,-.545,-.505,.24,.28,Q,1); B.box('trim',-.45,.45,-.545,-.505,.05,.08,Q,1); [B.tube('trim',[(-.36+k*.09,-.525,.07),(-.36+k*.09,-.525,.25)],.011,Q,1,6) for k in range(9)]
B.tube('metal',[(0,0,.46),(0,0,.5),(0,0,.62),(0,0,.76),(0,0,.82)],[.26,.23,.16,.12,.04],G,1,18); B.box('wood',-.5,.5,-.03,.03,.82,.87,G,1); B.box('trim',-.7,.7,-.7,.7,.95,1.02,G,1); B.box('trim',-.76,.76,-.76,.76,1.02,1.08,G,1)
for (r0,a),(r1,b) in zip([(.82,1.07),(.52,1.5),(.3,2.2),(.1,3.1)],[(.52,1.5),(.3,2.2),(.1,3.1),(.02,3.45)]):
    C0=[(-r0,-r0,a),(r0,-r0,a),(r0,r0,a),(-r0,r0,a)]; C1=[(-r1,-r1,b),(r1,-r1,b),(r1,r1,b),(-r1,r1,b)]
    for k in range(4): B.add('slate',[C0[k],C0[(k+1)%4],C1[(k+1)%4],C1[k]],[(0,1,2,3)],G,1,[(-r0,a*1.05),(r0,a*1.05),(r1,b*1.05),(-r1,b*1.05)]); B.tube('metal',[C0[k],C1[k]],.012,G,1,5)
B.tube('metal',[(0,0,3.4),(0,0,3.44),(0,0,3.5),(0,0,3.56),(0,0,3.6)],[.02,.055,.07,.055,.01],G,1,12); B.tube('metal',[(0,0,3.55),(0,0,4.0)],[.012,.004],G,1,6); B.tube('metal',[(-.16,0,3.78),(.16,0,3.78)],.007,G,1,5)
chimney(M,1,2.4,.9,h+1.2,h+rh+.3,2)
# the community garden's glass house: iron ribs, a brick foot, vents standing open
M=MX[5]@T(0,0,0,90); w,d,h,rh=3.6,5.2,1.3,1.1; L=5.2; W_=3.6
B.box('stone',-L/2-.05,L/2+.05,-W_/2-.05,W_/2+.05,-2.2,.35,M,5); B.box('cop',-L/2-.09,L/2+.09,-W_/2-.09,W_/2+.09,.35,.4,M,5)
v=[(-L/2,-W_/2,.4),(L/2,-W_/2,.4),(L/2,W_/2,.4),(-L/2,W_/2,.4),(-L/2,-W_/2,h),(L/2,-W_/2,h),(L/2,W_/2,h),(-L/2,W_/2,h),(-L/2,0,h+rh),(L/2,0,h+rh)]; B.add('ghouse',v,[(0,1,5,4),(2,3,7,6),(1,2,6,9,5),(3,0,4,8,7),(4,5,9,8),(6,7,8,9)],M,5)
for i in range(16):
    x=-L/2+i*L/15; tt=.026 if i%5==0 else .012
    for q in(-1,1): B.bar('trim',(x,q*W_/2,.4),(x,q*W_/2,h),tt,M,5); B.bar('trim',(x,q*W_/2,h),(x,0,h+rh),tt,M,5)
for q in(-1,1):
    x=q*L/2; n=9
    for i in range(n): y=-W_/2+W_*i/(n-1); B.bar('trim',(x,y,.4),(x,y,h+rh*(1-abs(y)/(W_/2))),.03 if i in(0,3,5,8) else .012,M,5)
    for z in(.85,h): B.bar('trim',(x,-W_/2,z),(x,W_/2,z),.022,M,5)
for y,z in((-W_/2,h),(W_/2,h),(0,h+rh)): B.bar('trim',(-L/2-.04,y,z),(L/2+.04,y,z),.04,M,5)
B.bar('trim',(-L/2,-W_/4,h+rh/2),(L/2,-W_/4,h+rh/2),.012,M,5); [B.tube('metal',[(x,0,h+rh+.03),(x,0,h+rh+.22)],[.016,.004],M,5,6) for x in(-L/2,L/2)]
sign(MX[5]@Matrix.Translation((0,-2.6,0)),5,'GARDEN',1.45,.27,1.42,-.04)
# ---------- terraces, steps, walls
def copings(M,a0,a1,y0,y1,z,id=1):
    x=a0
    while x<a1-.05: l=min(R(.22,.42),a1-x); B.box('cop',x+.004,x+l-.004,y0-R(.02,.04),y1+.03,z+R(-.004,.004),z+R(.05,.065),M,id); x+=l
for i,x,y,h,t in PUT:
    w,d,_=info[i]['size']; M=T(x,y,h,t); a=w/2+.62; b=-(d/2)-(1.75 if i==1 else .95)
    if i==5: continue
    B.box('ret',-a,a,b,b+.26,-2.6,.2 if i!=1 else .0,M,i*3)
    if i==1: [(B.box('ret',q0,q1,b,b+.2,.0,.26,M,3),copings(M,q0,q1,b,b+.2,.26)) for q0,q1 in((-a,-1.15),(1.15,a))]
    else: copings(M,-a,a,b,b+.22,.2)
for y,h in TERR: x1=TX+TW-(.5 if y<-5 else .9); B.box('ret',TX-TW,x1,y-1.0,y-.7,h-1.9,h+.0,None,int(h*10)); copings(None,TX-TW,x1,y-1.0,y-.7,h); B.box('soil',TX-TW+.1,x1-.1,y-.66,y+.5,h-.3,h+.03)
x,y0,z0,_,y1,z1=STEPS; n_=94
for k in range(n_):
    f=(k+.5)/n_; y=y0+(y1-y0)*f; z=z0+(z1-z0)*f; c=float(path(np.array(y))); B.box('step',-.72,.72,-(y0-y1)/n_*.6-R(0,.006),(y0-y1)/n_*.6,-.5,R(-.004,.004),T(c,y,z,math.degrees(math.atan2(float(path(np.array(y+.1)))-c,.1))*-.25),k+1)
for q in(-1,1):   # low walls beside the steps
    Pp=[]; 
    for k in range(37): f=k/36; y=y0-.1+(y1-y0)*f; c=float(path(np.array(y))); Pp.append(Vector((c+q*.84,y,z0+(z1-z0)*f)))
    for a,b in zip(Pp,Pp[1:]):
        v=[(a.x-.09,a.y,a.z-1.2),(a.x+.09,a.y,a.z-1.2),(a.x+.09,a.y,a.z+.2),(a.x-.09,a.y,a.z+.2)]; u=[(b.x-.09,b.y,b.z-1.2),(b.x+.09,b.y,b.z-1.2),(b.x+.09,b.y,b.z+.2),(b.x-.09,b.y,b.z+.2)]; l0,l1=-a.y,-b.y; B.add('ret',v+u,[(4,0,3,7),(1,5,6,2),(4,5,1,0)],None,7,[(l0,p[2]) for p in v]+[(l1,p[2]) for p in u]); B.bar('cop',a+Vector((0,0,.22)),b+Vector((0,0,.22)),.12,None,7,.028)
lamps=[]
def lamppost(x,y,id,z=None,h=1.35):
    z=ground(x,y) if z is None else z; M=T(x,y,z,R(-8,8)); B.tube('dark',[(0,0,-.3),(0,0,.1),(0,0,.12),(0,0,.3),(0,0,h)],[.05,.05,.03,.022,.015],M,id,8); B.box('lamp',-.045,.045,-.045,.045,h+.03,h+.17,M,id); [B.bar('dark',(a*.05,b*.05,h),(a*.062,b*.062,h+.19),.006,M,id) for a in(-1,1) for b in(-1,1)]; B.box('dark',-.055,.055,-.055,.055,h-.01,h+.02,M,id); B.add('dark',[(-.09,-.09,h+.19),(.09,-.09,h+.19),(.09,.09,h+.19),(-.09,.09,h+.19),(0,0,h+.29)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],M,id); lamps.append((id,(x,y,z+h+.1)))
for f,q in((.02,1),(.02,-1),(.3,1),(.52,-1),(.74,1),(.97,-1)): y=y0+(y1-y0)*f; lamppost(float(path(np.array(y)))+q*1.02,y,1,z0+(z1-z0)*f)
for i,dx in((2,-2.2),(2,2.4),(3,-1.45),(4,-1.7),(33,1.),(18,-1.),(16,.95),(32,-.9)): w,d,_=info[i]['size']; p=MX[i]@Vector((dx,-d/2-.62,0)); lamppost(p.x,p.y,i,p.z,1.15)
# little things people leave outside
for i in PUT:
    if i[0] in(5,1): continue
    w,d,_=info[i[0]]['size']; M=MX[i[0]]; random.seed(i[0]*3+1); x=R(-.3,.1)*w-.25; y=-d/2-.22
    B.box('wood',x-.3,x+.3,y-.1,y+.06,.2,.23,M,1); B.box('wood',x-.3,x+.3,y+.05,y+.07,.26,.44,M,1); [B.box('wood',x+a-.02,x+a+.02,y-.08,y+.06,0,.2,M,1) for a in(-.26,.26)]
    for _ in range(3): q=R(-.45,.45)*w; r_=R(.05,.08); B.tube('pot',[(q,-d/2-.16,0),(q,-d/2-.16,r_*1.7)],[r_*.75,r_],M,1,10); boxes.append((M,q-.06,q+.06,.18+r_))
random.seed(9)
# ---------- plants
bpy.context.view_layer.update()
TREES=[broad(f't{k}',k+3,spread=sp,clumps=c,leaves=11000,size=.021) for k,(sp,c) in enumerate(((.40,17),(.34,15),(.46,20),(.3,13)))]; CON=[conifer(f'c{k}',k+20,spread=sp) for k,sp in enumerate((.17,.21,.14))]; SH=[shrub(f's{k}',k+40) for k in range(4)]; BL=[shrub(f'b{k}',k+60,900,.13,'bloom') for k in range(3)]; TU=[tuft(f'g{k}',k,16,.1,.005,.06) for k in range(5)]
def clear(x,y,m=.55):
    for i,a,b,h,t in PUT:
        w,d,_=info[i]['size']; q=math.radians(t); u=(x-a)*math.cos(q)+(y-b)*math.sin(q); v=-(x-a)*math.sin(q)+(y-b)*math.cos(q)
        if abs(u)<w/2+m and -d/2-1.3-m<v<d/2+m: return False
        if abs(u)<w/2-.1 and -d/2-3.2<v<0 and i in(1,2,3,4,5): return False
    if abs(x-TX)<TW+.4 and -8<y<-2.6: return False
    if abs(x-8.4)<3.4 and -5.6<y<0: return False
    return not(abs(x-float(path(np.array(y))))<1.5 and -13.4<y<-2)
for y,h in TERR:   # rows of vegetables and flowers
    for r_ in(-.5,-.2,.1,.35):
        x=TX-TW+.3
        while x<TX+TW-1.2: k=R(.2,.36)*(1 if r_>-.4 else .8); put(random.choice(SH+BL if r_<.0 else SH),x,y+r_+R(-.04,.04),h,k,sz=k*R(.7,1.3)); x+=R(.17,.26)
for M,a,b,c in boxes:
    x=a+.03
    while x<b: p=M@Vector((x,-.085 if b-a>.2 else -.16,c-.03)); k=R(.07,.11); put(random.choice(BL+SH[:1]),p.x,p.y,p.z,k); x+=.055 if b-a>.2 else .2
for i,a,b,h,t in PUT:   # green against the walls
    if i in(5,): continue
    w,d,_=info[i]['size']; random.seed(i+77)
    for _ in range(int(w*2.4)):
        u=R(-w/2-.4,w/2+.4)
        if abs(u)<(1.5 if i==1 else .45): continue
        p=MX[i]@Vector((u,-d/2-R(.1,.75),0)); k=R(.12,.3); put(random.choice(SH+BL[:1]),p.x,p.y,p.z-.02,k)
random.seed(12); got=[]; tries=0
while len(got)<330 and tries<26000:
    tries+=1; x,y=R(-21,21),R(-12.8,11); r=math.hypot(x/20.5,y/13)
    if r>(1.02 if y>-9 else 1.12) or ground(x,y)<-3.5 or not clear(x,y) or slope(x,y)<.36: continue
    big=R(0,1); sp=.95 if big<.6 else 1.25
    if any(math.hypot(x-a,y-b)<(sp+c)/2 for a,b,c in got): continue
    got.append((x,y,sp)); k=(R(1.5,2.3) if big<.6 else R(2.3,3.1))*(1.12 if y>3 else .82 if y<-3 else 1.); put(random.choice(CON) if noise.noise(Vector((x*.16,y*.16,2)))>.03 else random.choice(TREES),x,y,ground(x,y)-.05,k,sz=k*R(.9,1.1),tilt=.05)
for _ in range(2600):   # undergrowth
    x,y=R(-21,21),R(-16,11); r=math.hypot(x/20.8,y/13.2)
    if r<1.2 and clear(x,y,.2) and slope(x,y)>.42 and ground(x,y)>-3: k=R(.16,.5); put(random.choice(SH),x,y,ground(x,y)-.05,k,sz=k*R(.6,1.1))
gr=(1-np.clip((pave-.25)/.4,0,1))*np.clip((nn[...,2]-.5)/.25,0,1)*(r_ if False else 1)*(Z>-2.5); gm.attributes.new('_green','FLOAT','POINT').data.foreach_set('value',gr.ravel().astype('f4')); scatter(ho,TU,260 if A.w>1200 else 120,.7,1.5,'_green'); pv=pave*.12*(np.random.default_rng(1).random(pave.shape)<.4); gm.attributes.new('_weeds','FLOAT','POINT').data.foreach_set('value',pv.ravel().astype('f4')); scatter(ho,TU,220,.3,.7,'_weeds',5)
B.build()
# ---------- light. A low sun and the sky that goes with it; the clouds below throw a soft second light back up.
if not ONLY:
    n,sk=sky(s,7. if not NI else 14.,-124 if not NI else -124,1.,altitude=300.,air_density=1.0,aerosol_density=1.2,ozone_density=2.2)
    c=sk.outputs[0]; c=n.mix(.35,c,n.times(c,rgb('#c9b9ff'))) if not NI else n.times(n.grey(n('ShaderNodeRGBToBW',{0:c}).outputs[0]),rgb('#4a63c8')); n('ShaderNodeOutputWorld',{0:n('ShaderNodeBackground',{0:c,1:.2 if not NI else .075}).outputs[0]})
    sunlamp((-.74,-.62,.42),5.0 if not NI else 2.8,'#ffd3a8' if not NI else '#a9beff',.9 if not NI else 1.2)
def pt(loc,e,r=.05,c='#ffab5c'):
    l=D.lights.new('p','POINT'); l.energy=e; l.color=rgb(c)[:3]; l.shadow_soft_size=r; link(D.objects.new('p',l)).location=loc
for i,x,y,h,t in PUT:
    if i not in LIT: continue
    w,d,H=info[i]['size']; M=MX[i]
    if i==1: pt(M@Vector((0,-1.45,6.85)),45,.1); pt(M@Vector((0,-3.85,1.5)),24,.06); pt(M@Vector((-.55,-3.75,2.6)),3.5); pt(M@Vector((.55,-3.75,2.6)),3.5); [pt(M@Vector((q,-3.6,.15)),5,.08) for q in(-1.35,1.35)]; pt(M@Vector((-.5,-2.7,4.35)),4,.05); pt(M@Vector((.5,-2.7,4.35)),4,.05)
    elif i==5: [pt(M@Vector((q,.6,1.2)),4,.2) for q in(-.9,.9)]; pt(M@Vector((0,-3.0,1.7)),2.4)
    else: pt(M@Vector((0,-d/2-.3,1.12)),9,.05); [pt(M@Vector((q*w*.3,-d/2-.55,.55)),6,.25) for q in(-1,1)]
for i,p in lamps:
    if i in LIT: pt(p,15.,.05,'#ffb870')
cl=D.meshes.new('sea'); cl.from_pydata([(-90,-90,-9),(90,-90,-9),(90,90,-9),(-90,90,-9)],[],[(0,1,2,3)]); material('sea',lambda n:n.pbr('#e9d3d6',1.)); cl.materials.append(D.materials['sea']); co=link(D.objects.new('sea',cl)); co.visible_camera=False
# ---------- camera: a long lens from the next hill
cam=D.cameras.new('c'); o=link(D.objects.new('c',cam)); s.camera=o; cam.clip_end=500; cam.sensor_fit='HORIZONTAL'; o.location=(0,-92,9.5); o.rotation_euler=(math.pi/2,0,0); W3,H3=48.,30.; cam.angle=2*math.atan(W3/2/92); ASP=W3/H3; cam.shift_y=(5.2-9.5)/W3
s.render.resolution_x=A.w; s.render.resolution_y=round(A.w/ASP); s.render.film_transparent=True
from bpy_extras.object_utils import world_to_camera_view as wv
if A.where:
    bpy.context.view_layer.update(); f=lambda p:(lambda q:[round(q.x,4),round(1-q.y,4)])(wv(s,o,p)); a=MX[1]; e=f(a@Vector((0,-1.45,5.32))); g=f(a@Vector((.45,-1.45,5.32)))
    print(json.dumps(dict(ratio=ASP,tops={i:f(Vector((x,y,h+info[i]['size'][2]))) for i,x,y,h,t in PUT},clock=e+[round(g[0]-e[0],4)],spire=f(a@Vector((0,-1.45,9.7)))))); sys.exit()
def border(x0,x1,y0,y1): s.render.use_border=True; s.render.use_crop_to_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=x0,x1,y0,y1
if ONLY:
    bpy.context.view_layer.update(); Q=[]
    for i,x,y,h,t in PUT:
        if i in LIT: w,d,H=info[i]['size']; m=max(w,d)*.7+1.8; Q+=[wv(s,o,Vector((x+a,y+b,h+c))) for a in(-m,m) for b in(-m,m) for c in(-3,H+.8 if i!=1 else 9.)]
    if 1 in LIT: Q.append(wv(s,o,Vector((4.6,-12.6,.5))))
    g=lambda v,n_:max(0,min(n_,round(v*n_/8)*8)); w_,h_=A.w,s.render.resolution_y; x0,x1,y0,y1=g(min(q.x for q in Q),w_),g(max(q.x for q in Q),w_),g(min(q.y for q in Q),h_),g(max(q.y for q in Q),h_); border((x0+.01)/w_,(x1+.01)/w_,(y0+.01)/h_,(y1+.01)/h_); json.dump([x0,h_-y1,x1-x0,y1-y0],open(A.out.replace('.exr','.json'),'w'))
elif A.crop: border(*[float(q) for q in A.crop.split(',')])
cycles(s,A.spp); print('ready',flush=True); render(os.path.abspath(A.out))
