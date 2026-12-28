"""The house on the last page. It is built while the form is being filled in: `--t 0` is the staked plot, 1 the frame, 2 the walls, 3 the roof, 4 the finished shop, 5 the lights on.
Numbers in between are the days between. `--view team` looks in through the window at night, `--view board` is the billboard by the road. Measured in metres. Every board, shingle, brick and stone is a thing of its own."""
from kit import *
import argparse
P=argparse.ArgumentParser(); P.add_argument('--t',type=float,default=4); P.add_argument('--w',type=int,default=960); P.add_argument('--spp',type=int,default=48); P.add_argument('--out',default='work/h.exr'); P.add_argument('--view',default='form'); P.add_argument('--crop',default=''); P.add_argument('--where',action='store_true')
A=P.parse_args(sys.argv[1:]); T_=A.t; LIT=T_>4.001
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; NIGHT=A.view in('team','board'); BOARD=A.view.startswith('board'); NIGHT=NIGHT or BOARD; LIT=LIT or NIGHT; random.seed(11); R=random.uniform; B=Bulk()
HOUSE_=T_
if BOARD: T_=-1
class Nothing:
    def __getattr__(s,k): return lambda *a,**q:None
def at(t0,t1=99): return B if t0<=T_+1e-6<t1 else Nothing()   # the things that are there on this day
W,DD,F0,PL,RISE=6.6,7.0,.45,4.65,2.97; X0,Y0=W/2,DD/2; pitch=math.atan2(RISE,X0); RIDGE=PL+RISE
gab=lambda z:X0 if z<=PL else max(0.,(RIDGE-z)/RISE*X0)
SHOP=(-2.75,.35,1.08,2.85); DOOR=(1.02,2.02,F0,2.95); UP=[(-1.55,-.70,4.62,5.95),(.70,1.55,4.62,5.95)]; SIDE=[(y-.45,y+.45,1.35,2.85) for y in(-1.95,.2,2.35)]
FRONT=Matrix.Translation((0,-Y0,0)); RIGHT=T(X0,0,0,90); LEFT=T(-X0,0,0,-90); BACK=T(0,Y0,0,180)
# ---------- materials
def wood(c1,c2,rough=.6,gr=1.,wet=.0):
    def f(n):
        i,a,z=n.info; o=n.vec(n.mul(a,2.2),n.mul(z,38.),n.mul(i,3.7)); g=n('ShaderNodeTexNoise',{'Vector':o,'Scale':1.,'Detail':6,'Distortion':.5}).outputs[0]; r=n('ShaderNodeTexWhiteNoise',{'W':i},noise_dimensions='1D').outputs[0]
        c=n.mix(n.ramp(g,[(.32,0.),(.68,1.)]),c1,c2); c=n.times(c,n.ramp(r,[(0,.74),(1,1.14)])); kn=n('ShaderNodeTexVoronoi',{'Vector':n.vec(n.mul(a,1.7),n.mul(z,7.),i),'Scale':1.}).outputs[0]; c=n.times(c,n.ramp(kn,[(.03,.4),(.09,1.)]),.8); return n.pbr(n.times(c,n.ramp(n.noise(2.2,6),[(.3,.82),(.7,1.06)])),rough,n.bump(g,.0014*gr,.8))
    return f
def painted(c,wear=.35,r=.42,under='#9a8a72'):
    def f(n):
        i,a,z=n.info; rr=n('ShaderNodeTexWhiteNoise',{'W':i},noise_dimensions='1D').outputs[0]; gr=n('ShaderNodeTexNoise',{'Vector':n.vec(n.mul(a,3.),n.mul(z,60.),i),'Scale':1.,'Detail':5}).outputs[0]; c_=n.times(c,n.ramp(rr,[(0,.93),(1,1.04)])); c_=n.times(c_,n.ramp(n.noise(.8,7),[(.3,.80),(.68,1.04)])); st=n('ShaderNodeTexNoise',{'Vector':n('ShaderNodeMapping',{0:n.pos,'Scale':(7,7,.5)}).outputs[0],'Scale':1,'Detail':6}).outputs[0]; c_=n.times(c_,n.ramp(st,[(.36,.78),(.56,1.)]),.6)
        ch=n.mul(n.ramp(n.noise(13,8,rough=.72),[(.6,0.),(.66,1.)]),n.ramp(gr,[(.4,.2),(.6,1.)]),wear); return n.pbr(n.mix(ch,c_,under),n.ramp(n.noise(9,5),[(.3,r-.08),(.7,r+.18)]),n.bump(n.add(gr,n.mul(ch,-1.4)),.0012,.8))
    return f
def mortar(n): return n.pbr(n.times('#9d9384',n.ramp(n.noise(9,6),[(.3,.6),(.7,1.1)])),.95,n.bump(n.noise(60,5),.004,.8))
def piece(cols_,ro=.86,bu=.004,sc=30.):   # bricks, stones, shingles: a colour each
    def f(n):
        i,a,z=n.info; r=n('ShaderNodeTexWhiteNoise',{'W':i},noise_dimensions='1D').outputs[0]; c=n.ramp(r,cols_); c=n.times(c,n.ramp(n.noise(sc*.35,7,rough=.65),[(.3,.62),(.7,1.18)])); c=n.times(c,n.ramp(n.noise(.9,5),[(.3,.8),(.7,1.08)])); return n.pbr(c,ro,n.bump(n.noise(sc,6,rough=.65),bu,.9))
    return f
def shingle(n):
    i,a,z=n.info; r=n('ShaderNodeTexWhiteNoise',{'W':i},noise_dimensions='1D').outputs[0]; g=n('ShaderNodeTexNoise',{'Vector':n.vec(n.mul(a,70.),n.mul(z,3.),i),'Scale':1.,'Detail':5}).outputs[0]; c=n.ramp(r,[(0,'#4a4643'),(.35,'#5d5751'),(.65,'#6b645c'),(.88,'#55504c'),(1,'#7a6c5c')]); c=n.times(c,n.ramp(g,[(.3,.66),(.7,1.15)])); mo=n.mul(n.ramp(n.noise(1.4,7),[(.55,0.),(.68,1.)]),n.ramp(n.noise(22,5),[(.42,0.),(.6,1.)])); return n.pbr(n.mix(n.mul(mo,.5),c,'#5a6238'),n.ramp(n.noise(5,4),[(.3,.5),(.7,.82)]),n.bump(g,.0025,.9))
def pane(n):   # window glass: mirror of the sky where it is steep, clear where it is not, and never quite flat
    w=n.bump(n.noise(1.3,1),.012,.35); f=n('ShaderNodeFresnel',{'IOR':1.5,'Normal':w}).outputs[0]; sm=n.ramp(n.noise(3.,8,rough=.7),[(.45,.03),(.75,.16)]); a=n('ShaderNodeMixShader',{0:n.m('MINIMUM',n.m('MULTIPLY',f,1.7),1.),1:n('ShaderNodeBsdfTransparent',{0:rgb('#e6ece8')}).outputs[0],2:n('ShaderNodeBsdfGlossy',{0:(1,1,1,1),'Roughness':.015,'Normal':w}).outputs[0]}).outputs[0]; return n('ShaderNodeMixShader',{0:n.mul(sm,.35),1:a,2:n.pbr('#b9b4a6',.8)}).outputs[0]
def flat(c,r=.7): return lambda n:n.pbr(n.times(c,n.ramp(n.noise(6,5),[(.3,.85),(.7,1.06)])),r)
def glowing(c,k): return lambda n:n('ShaderNodeEmission',{0:rgb(c),1:k if LIT else .0}).outputs[0]
def bulb(n): return n('ShaderNodeEmission',{0:rgb('#ffc27a'),1:55.}).outputs[0] if LIT else n.pbr('#d8d4c8',.15)
def display(n):   # a page being made: a bar, a big picture, three columns
    i,u,v=n.info; g=lambda a,x,y:n.mul(n.m('GREATER_THAN',a,x),n.m('LESS_THAN',a,y)); r=n('ShaderNodeTexWhiteNoise',{'W':i},noise_dimensions='1D').outputs[0]; hero=n.mul(g(v,.42,.88),g(u,.0,1.)); col=n.ramp(r,[(0,'#27418f'),(.3,'#c96a3c'),(.55,'#2f6b54'),(.8,'#d9a23a')],'CONSTANT'); c=n.mix(hero,'#f4f1ea',col); t=n.mul(g(v,.6,.72),g(u,.07,.5)); c=n.mix(t,c,'#ffffff'); cols_=n.mul(g(v,.08,.34),n.m('GREATER_THAN',n.m('FRACT',n.mul(u,3.)),.18)); c=n.mix(cols_,c,'#c9ccd4'); c=n.mix(n.mul(g(v,.92,.96),g(u,.05,.2)),c,'#20242c'); return n('ShaderNodeEmission',{0:c,1:1.7}).outputs[0]
def plan(n):   # a page sketched on the whiteboard, and what it has to say
    i,u,v=n.info; w=n('ShaderNodeTexNoise',{'Vector':n.vec(n.mul(u,5.),n.mul(v,5.)),'Scale':1.}).outputs[0]; u=n.add(u,n.mul(n.m('SUBTRACT',w,.5),.018)); v=n.add(v,n.mul(n.m('SUBTRACT',w,.5),.025)); g=lambda a,x,y:n.mul(n.m('GREATER_THAN',a,x),n.m('LESS_THAN',a,y))
    def box(x0,x1,y0,y1,t=.004): return n.m('SUBTRACT',n.mul(g(u,x0,x1),g(v,y0,y1)),n.mul(g(u,x0+t,x1-t),g(v,y0+t*1.9,y1-t*1.9)))
    ink=box(.05,.42,.1,.92)
    for q in((.08,.39,.5,.8),(.08,.17,.18,.42),(.19,.28,.18,.42),(.30,.39,.18,.42),(.55,.7,.62,.9)): ink=n.m('MAXIMUM',ink,box(*q))
    for k in range(6): ink=n.m('MAXIMUM',ink,n.mul(g(u,.55,.93-.05*(k%3)),g(v,.16+k*.066,.172+k*.066),n.m('GREATER_THAN',n('ShaderNodeTexNoise',{'Vector':n.vec(n.mul(u,60.),k)}).outputs[0],.42)))
    return n.pbr(n.mix(ink,'#eceae4','#1d3a7a'),.22)
def turf(n):
    q=n.pos; d=n('ShaderNodeAttribute',attribute_name='_dirt').outputs['Fac']; e=n.times(n.ramp(n.noise(2.6,8),[(.3,'#4b3b2c'),(.7,'#75604a')]),n.ramp(n.noise(24,6),[(.3,.6),(.7,1.15)])); g=n.times(n.ramp(n.noise(.6,7),[(.3,'#55632f'),(.7,'#86833f')]),n.ramp(n.noise(9,6),[(.3,.55),(.7,1.1)])); return n.pbr(haze(n,n.mix(d,g,e)),.95,n.bump(n.add(n.noise(7,8),n.mul(n.noise(40,5),.4)),.03,.9))
HAZE='#8f8fb8'
def haze(n,c,k=1.): dd=n('ShaderNodeCameraData').outputs[2]; return n.mix(n.mul(n.m('SUBTRACT',1,n.m('EXPONENT',n.mul(dd,-1/900.))),k),c,HAZE)
def hill(n): c=n.ramp(n.noise(.05,8),[(.35,'#46522f'),(.65,'#716c40')]); return n.pbr(haze(n,n.times(c,n.ramp(n.noise(.5,6),[(.35,.5),(.6,1.1)])),1.),1.)
for k,f in dict(stud=wood('#c9a26c','#e0c08c',.7),deck=wood('#a88a62','#c4a67a',.7),osb=lambda n:n.pbr(n.times(n.ramp(n('ShaderNodeTexVoronoi',{'Vector':n('ShaderNodeMapping',{0:n.pos,'Scale':(14,14,26)}).outputs[0],'Scale':1.}).outputs[1],[(0,'#a98350'),(1,'#d6b27a')]),n.ramp(n.noise(3,5),[(.3,.8),(.7,1.05)])),.75),
 clap=painted('#d9d2c2'),trim=painted('#e9e4d8',.2),dark=painted('#23343d',.25,.34,'#5b5348'),door=painted('#7c2f24',.25,.32,'#5b4032'),board=painted('#1f2a36',.12,.4,'#4d463c'),shingle=shingle,brick=piece([(0,'#7a3f2e'),(.4,'#96523c'),(.75,'#a9644a'),(1,'#5f3a30')],.88),stone=piece([(0,'#77716a'),(.4,'#99907f'),(.7,'#867a6a'),(1,'#a89c8a')],.9,.012,14.),flag=piece([(0,'#7d7a74'),(.5,'#958f84'),(1,'#a49a8a')],.82,.006,12.),mortar=mortar,
 pane=pane,plaster=lambda n:n.pbr(n.times('#d9cdb4',n.ramp(n.noise(1.2,4),[(.3,.95),(.7,1.02)])),.9),floor=wood('#7a5636','#94693f',.4),shelf=wood('#8a6440','#a87c50',.5),metal=lambda n:n.pbr('#3a3c3e',n.ramp(n.noise(12,5),[(.3,.35),(.7,.62)]),Metallic=.85),zinc=lambda n:n.pbr(n.times('#8d9294',n.ramp(n.noise(5,6),[(.3,.7),(.7,1.1)])),.48,Metallic=.8),brass=lambda n:n.pbr('#b58a43',.32,Metallic=1.),shade=lambda n:n.pbr('#2b3a35',.35),
 things=lambda n:n.pbr(n.ramp(n('ShaderNodeTexWhiteNoise',{'W':n.info[0]},noise_dimensions='1D').outputs[0],[(0,'#a5432a'),(.2,'#d9b870'),(.4,'#2f5b4a'),(.6,'#c98a28'),(.8,'#35557c'),(1,'#e6ded0')],'CONSTANT'),.6),cloth=lambda n:n('ShaderNodeMixShader',{0:.45,1:n.pbr('#dfd4bd',.9),2:n('ShaderNodeBsdfTranslucent',{0:rgb('#ead9b4')}).outputs[0]}).outputs[0],
 alu=lambda n:n.pbr('#a9adb0',.36,Metallic=.9),paper=flat('#e8e3d6',.85),jacket=flat('#8a6a2c',.95),screen=display,plan=plan,steel=lambda n:n.pbr(n.times('#4a5054',n.ramp(n.noise(3.,7),[(.35,.6),(.65,1.1)])),n.ramp(n.noise(9,5),[(.3,.4),(.7,.75)]),Metallic=.6),black=flat('#0b0c10',.6),
 pot=piece([(0,'#8f4f36'),(1,'#a96448')],.8),string=flat('#e4d9b8'),bark=lambda n:n.pbr(haze(n,n.times('#51443a',n.ramp(n.noise(9,5,scale=(1,1,.25)),[(.3,.5),(.7,1.2)]))),.9),hill=hill,turf=turf,
 leaf=leafy([(0,'#56733a'),(.35,'#6d8440'),(.7,'#8f9848'),(1,'#b09a48')]),needle=leafy([(0,'#26361f'),(.6,'#35482c'),(1,'#48552f')],.2),shrubleaf=leafy([(0,'#3a5226'),(.5,'#4c6630'),(1,'#667a3a')]),bloom=leafy([(0,'#dcd3e6'),(.5,'#b9a5d6'),(1,'#e9dfe0')],.4),grass=leafy([(0,'#6f8a3c'),(.5,'#8d9c48'),(.85,'#b0a354'),(1,'#c4ae6a')],.5,.55)).items(): material(k,f)
material('bulb',bulb,LIT); uid=[1.]
def one(): uid[0]+=1.; return uid[0]
def plank(b,m,x0,x1,y0,y1,z0,z1,M=None):
    """A board with its grain along its longest side."""
    x0,x1,y0,y1,z0,z1=[v+R(-.0004,.0004) for v in(x0,x1,y0,y1,z0,z1)]; L=[x1-x0,y1-y0,z1-z0]; k=L.index(max(L)); i=one(); P_=[];F_=[];U=[]
    for ax in range(3):
        for sd in(0,1):
            u,v=[(1,2),(2,0),(0,1)][ax]; c=[None]*3; q=[]
            for a,b_ in(((0,0),(1,0),(1,1),(0,1)) if sd else ((0,0),(0,1),(1,1),(1,0))): p=[0,0,0]; p[ax]=[x0,y0,z0][ax]+L[ax]*sd; p[u]=[x0,y0,z0][u]+L[u]*a; p[v]=[x0,y0,z0][v]+L[v]*b_; q.append(tuple(p))
            j=len(P_); P_+=q; F_.append((j,j+1,j+2,j+3)); o=[w for w in range(3) if w!=k]; U+=[(p[k],p[o[0]]+p[o[1]]) for p in q]
    b.add(m,P_,F_,M,i,U)
def stick(b,m,a,c,w,d,M=None):   # a beam from a to c
    a=Vector(a);c=Vector(c);v=c-a; z=v.normalized(); x=Vector((0,1,0)).cross(z) if abs(z.y)<.95 else Vector((1,0,0)); x.normalize(); y=z.cross(x); G=Matrix((x,y,z)).transposed().to_4x4(); G.translation=a; plank(b,m,-w/2,w/2,-d/2,d/2,0,v.length,(M@G) if M else G)
# ---------- day 0: a ring of field stone, the deck, stakes and string, and a board that says whose it will be
b=at(0)
for M,L in((FRONT,W),(BACK,W),(LEFT,DD),(RIGHT,DD)):
    b.box('mortar',-L/2+.02,L/2-.02,.025,.4,-.6,F0-.06,M); z=-.12
    while z<F0-.1:
        h=R(.11,.17); h=F0-.06-z if z+h>F0-.13 else h; x=-L/2
        while x<L/2-.02: l=min(R(.2,.52),L/2-x); l=L/2-x if L/2-x-l<.12 else l; b.box('stone',x+.007,x+l-.007,-R(.0,.03),.3,z+.007,z+h-.007,M,one()); x+=l
        z+=h
plank(b,'stud',-X0,X0,-Y0,-Y0+.14,F0-.06,F0); plank(b,'stud',-X0,X0,Y0-.14,Y0,F0-.06,F0); plank(b,'stud',-X0,-X0+.14,-Y0+.14,Y0-.14,F0-.06,F0); plank(b,'stud',X0-.14,X0,-Y0+.14,Y0-.14,F0-.06,F0)
y=-Y0+.02
while y<Y0-.1: k=R(-1.6,1.6); [plank(b,'deck',p,q-.004,y,y+.135,F0-.02,F0+R(.0,.003)) for p,q in((-X0+.02,k),(k,X0-.02))]; y+=.14
b=at(0,.9)
for x,y in((-X0-.7,-Y0-.8),(X0+.7,-Y0-.8),(X0+.7,Y0+.7),(-X0-.7,Y0+.7)): plank(b,'stud',x-.025,x+.025,y-.025,y+.025,-.3,.75); [plank(b,'stud',*(sorted((x,x-math.copysign(.6,x)))+[y-.04,y-.02] if o else [x-.04,x-.02]+sorted((y,y-math.copysign(.6,y)))),.52,.62) for o in(0,1)]
for z in(.63,): q=[(-X0-.7,-Y0-.8),(X0+.7,-Y0-.8),(X0+.7,Y0+.7),(-X0-.7,Y0+.7)]; [b.tube('string',[(*q[i],z),((q[i][0]+q[(i+1)%4][0])/2,(q[i][1]+q[(i+1)%4][1])/2,z-.03),(*q[(i+1)%4],z)],.006,n=5) for i in range(4)]
b=at(0,3.7)   # the site board
G=T(-1.0,-Y0-1.9,0,6); SB=(-1.25,1.25,1.02,1.72); [plank(b,'stud',x-.045,x+.045,.0,.07,-.4,1.86,G) for x in(-1.05,1.05)]; plank(b,'board',SB[0],SB[1],-.03,-.0,SB[2],SB[3],G); [plank(b,'trim',*q,G) for q in((SB[0]-.04,SB[1]+.04,-.045,.0,SB[3],SB[3]+.05),(SB[0]-.04,SB[1]+.04,-.045,.0,SB[2]-.05,SB[2]),(SB[0]-.05,SB[0],-.045,.0,SB[2],SB[3]),(SB[1],SB[1]+.05,-.045,.0,SB[2],SB[3]))]
for t1,n0,n1 in((.5,3,6),(1.5,1,3),(3.2,0,1)):   # timber waiting; it gets less
    b=at(0,t1); G=T(X0+1.75,-1.2,0,83)
    for l in range(n0,n1): [plank(b,'stud',-2.1+R(-.1,.1),2.1+R(-.1,.1),-.42+i*.14,-.29+i*.14,.13+l*.06,.18+l*.06,G) for i in range(6)]
b=at(0,3.2); G=T(X0+1.75,-1.2,0,83); [plank(b,'stud',x-.05,x+.05,-.5,.5,.0,.12,G) for x in(-1.4,1.4)]
b=at(1.7,3.6); G=T(X0+1.5,1.9,0,8); [b.box('shingle',-.5+R(-.02,.02),.45+R(-.02,.02),-.3,.3,.1+i*.085,.18+i*.085,G,one()) for i in range(6 if T_<2.4 else 3 if T_<2.7 else 1)]
# ---------- day 1: the frame
def frame(b,M,L,ops,gable=False,half=0):
    top=PL if not gable else None; n=round(L/.45); xs=[-L/2+.0225+i*(L-.045)/n for i in range(n+1)]
    for x in xs:
        zt=PL if not gable else PL+max(0,(1-abs(x)/X0)*RISE)-.12
        cuts=sorted((o[2]-.1,o[3]+.16) for o in ops if o[0]-.03<x<o[1]+.03); z=F0
        for a,c in cuts+[(zt,zt)]:
            if a-z>.08: plank(b,'stud',x-.0225,x+.0225,.01,.13,z,min(a,zt),M)
            z=max(z,c)
    for o in ops: [plank(b,'stud',x-.045,x+.0,.01,.13,F0 if o[2]<3 else 3.4,o[3]+.16,M) for x in(o[0]-.03,o[1]+.075)]; plank(b,'stud',o[0]-.07,o[1]+.07,.008,.135,o[3]+.02,o[3]+.2,M); (o[2]>F0+.1) and plank(b,'stud',o[0]-.07,o[1]+.07,.008,.135,o[2]-.1,o[2]-.05,M)
    plank(b,'stud',-L/2,L/2,.008,.132,F0,F0+.045,M); plank(b,'stud',-L/2,L/2,.005,.135,3.3,3.36,M) if gable else plank(b,'stud',-L/2,L/2,.0,.14,PL-.1,PL,M)
frame(at(.25),FRONT,W,[SHOP,DOOR,*UP],True); frame(at(.25),LEFT,DD,[]); frame(at(.5),RIGHT,DD,SIDE); frame(at(.5),BACK,W,[],True)
b=at(.25); [stick(b,'stud',(q*X0,y,PL-.02),(0,y,RIDGE-.02),.05,.13) for q in(-1,1) for y in((-Y0+.07,) if T_<.5 else (-Y0+.07,Y0-.07))]
b=at(.75,1.95); [stick(b,'stud',(q*(X0-.2),-Y0+.12,F0+.1),(q*(X0-.2),-Y0+1.9,3.2),.02,.1) for q in(-1,1)]
b=at(.75); [plank(b,'stud',-X0+.14,X0-.14,-Y0+.3+i*.45,-Y0+.345+i*.45,3.36,3.56) for i in range(15)]; [plank(b,'deck',-X0+.15,X0-.15,-Y0+.2+i*.2,-Y0+.392+i*.2,3.56,3.59) for i in range(33)]
OV,EV=.38,.42   # overhang in front, and at the eaves
b=at(1); plank(b,'stud',-.025,.025,-Y0-OV+.05,Y0+OV-.05,RIDGE-.14,RIDGE+.03)
for i in range(18):
    y=-Y0-OV+.09+i*(DD+2*OV-.18)/17
    for q in(-1,1): stick(b,'stud',(q*(X0+EV),y,PL-EV*RISE/X0+.05),(q*.02,y,RIDGE+.05),.14,.045)
    if i%3==1: plank(b,'stud',-1.2,1.2,y-.06,y-.02,RIDGE-1.15,RIDGE-1.02)
# ---------- day 2: walls. Boards, one over the other, cut round every opening
b=at(1.25); osb=lambda M,L,g,lo=F0,hi=RIDGE:None
def sheath(b,M,L,ops,gable):
    xs=sorted({-L/2,L/2,*[v for o in ops for v in o[:2]]}); zs=sorted({F0-.03,PL,3.3,*[min(PL,v) for o in ops for v in o[2:4]]})
    for a,c in zip(xs,xs[1:]):
        for z,y in zip(zs,zs[1:]):
            if z<PL-.01 and not any(o[0]<=(a+c)/2<=o[1] and o[2]<=(z+y)/2<=o[3] for o in ops): b.box('osb',a,c,-.002,.012,z,y,M)
    if gable:
        z=PL
        while z<RIDGE-.05:
            y=min(RIDGE,z+.05); g=gab((z+y)/2)-.03; ii=[(-g,g)]
            for o in ops:
                if o[2]<=(z+y)/2<=o[3]: ii=[w for a,c in ii for w in((a,min(c,o[0])),(max(a,o[1]),c)) if w[1]>w[0]]
            [b.box('osb',a,c,-.002,.012,z,y,M) for a,c in ii]; z=y
sheath(b,FRONT,W,[SHOP,DOOR,*UP],True); sheath(b,LEFT,DD,[],False); sheath(b,RIGHT,DD,SIDE,False); sheath(b,BACK,W,[],True)
def claps(M,L,ops,gable,t0,t1):
    z=F0-.05; e=.112; top=RIDGE if gable else PL
    while z<top-.03:
        b=at(t0+(t1-t0)*min(1,(z-F0)/(4.6-F0))); g=(gab(z+.05) if gable else L/2)-.02; g=min(g,L/2-.02)
        if g<.06: break
        ii=[(-g,g)]
        for o in ops:
            if o[2]-.03<z+e/2<o[3]+.03: ii=[w for a,c in ii for w in((a,min(c,o[0]-.05)),(max(a,o[1]+.05),c)) if w[1]>w[0]+.02]
        for a,c in ii:
            x=a
            while x<c-.01:
                l=R(1.8,4.2); q=c if x+l>c-.5 else x+l; i=one(); d=R(-.0012,.0012); h=e+.02; P4=[(x+.0008,-.019+d,z),(q-.0008,-.019+d+R(-.001,.001),z),(q-.0008,-.006,z+h),(x+.0008,-.006,z+h)]; P8=P4+[(p[0],p[1]+.012,p[2]) for p in P4]; b.add('clap',P8,[(0,1,2,3),(4,5,1,0),(5,6,2,1),(7,4,0,3)],M,i,[(p[0],p[2]) for p in P8]); x=q
        z+=e
claps(FRONT,W,[SHOP,DOOR,*UP,(-3.05,3.05,3.12,3.98)],True,1.45,1.95); claps(RIGHT,DD,SIDE,False,1.45,1.95); claps(LEFT,DD,[],False,1.45,1.95)
b=at(2)
for M,L in((FRONT,W),(RIGHT,DD),(LEFT,DD)):
    for q in(-1,1): plank(b,'trim',*sorted((q*L/2+q*.022,q*(L/2-.13))),-.03,-.002,F0-.08,PL-.02,M)
    plank(b,'trim',-L/2-.02,L/2+.02,-.034,-.002,F0-.1,F0+.09,M); plank(b,'trim',-L/2-.03,L/2+.03,-.055,-.002,F0+.09,F0+.112,M)
plank(b,'trim',-3.12,3.12,-.03,-.002,3.07,4.0,FRONT)   # where the sign will hang
def casing(b,o,M,w=.105,sill=True):
    a,c,z,y=o; plank(b,'trim',a-w,a,-.034,.0,z,y,M); plank(b,'trim',c,c+w,-.034,.0,z,y,M); plank(b,'trim',a-w-.02,c+w+.02,-.04,.0,y,y+.13,M); plank(b,'trim',a-w-.05,c+w+.05,-.075,.0,y+.13,y+.155,M)
    if sill: plank(b,'trim',a-w-.04,c+w+.04,-.085,.02,z-.045,z,M); plank(b,'trim',a-w,c+w,-.03,.0,z-.13,z-.045,M)
    for q in((a-.001,a+.02),(c-.02,c+.001)): plank(b,'trim',*q,-.0,.14,z,y,M)
    plank(b,'trim',a,c,.0,.14,y-.02,y,M); plank(b,'trim',a,c,.0,.14,z,z+.02,M)
casing(b,SHOP,FRONT); casing(b,DOOR,FRONT,sill=False); [casing(b,o,FRONT) for o in UP]; [casing(b,o,RIGHT) for o in SIDE]
# ---------- day 3: the roof
SL=math.hypot(X0+EV,(X0+EV)*RISE/X0); y0,y1=-Y0-OV,Y0+OV
def side(q): G=Matrix.Translation((q*(X0+EV),0,PL-EV*RISE/X0+.13)); return G@Matrix((( -q*math.cos(pitch),0,q*math.sin(pitch)),(0,1,0),(math.sin(pitch),0,math.cos(pitch)))).to_4x4()   # x runs up the slope, z out of it
for q in(-1,1):
    M=side(q); b=at(2.25)
    for k in range(27): u=k*SL/27; plank(b,'deck',u,u+SL/27-.006,y0,y1,-.012,.01,M)
    u=-.05; k=0
    while u<SL-.02:
        b=at(2.4+.4*u/SL); y=y0-.03; lift=.018
        while y<y1+.02:
            w=min(R(.09,.21),y1+.03-y); L_=.34; j=R(-.007,.007); t=R(.008,.013); i=one(); a=u+j; z0=lift+R(0,.004); P8=[(a,y+.002,z0),(a,y+w-.002,z0),(a+L_,y+w-.002,.006),(a+L_,y+.002,.006),(a,y+.002,z0+t),(a,y+w-.002,z0+t),(a+L_,y+w-.002,.008),(a+L_,y+.002,.008)]
            if a<SL-.1 or 1: P8=[(min(p[0],SL+.02),p[1],p[2]) for p in P8]; b.add('shingle',P8,[(4,5,6,7),(0,1,5,4),(0,4,7,3),(1,2,6,5)] if q<0 else [(7,6,5,4),(4,5,1,0),(3,7,4,0),(5,6,2,1)],M,i,[(p[1],p[0]) for p in P8])
            y+=w
        u+=.135; k+=1
b=at(2.8)
for i in range(44): y=y0+i*(y1-y0)/44; [b.add('shingle',[(0,y,RIDGE+.175),(0,y+.23,RIDGE+.165),(q*.13,y+.23,RIDGE+.05),(q*.13,y,RIDGE+.06)],[(0,1,2,3),(3,2,1,0)],None,one(),[(0,0),(.2,0),(.2,.2),(0,.2)]) for q in(-1,1)]
b=at(3)
for q in(-1,1):
    ex,ez=q*(X0+EV),PL-EV*RISE/X0
    for yy in(y0,y1): 
        s_=-1 if yy<0 else 1; a=Vector((ex,yy+s_*.0,ez+.02)); c=Vector((0,yy,RIDGE+.035)); stick(b,'trim',a,c,.2,.035); stick(b,'trim',a+Vector((0,s_*.02,.075)),c+Vector((0,s_*.02,.075)),.05,.05)
    plank(b,'trim',*sorted((ex,ex-q*.025)),y0,y1,ez-.06,ez+.13); plank(b,'trim',*sorted((ex-q*.03,q*(X0-.0))),y0+.02,y1-.02,ez-.05,ez-.03)
    n=9; P_=[(ex+q*(.065-.065*math.cos(math.pi*k/n)),y,ez+.115-.065*math.sin(math.pi*k/n)) for y in(y0-.03,y1+.03) for k in range(n+1)]; F_=[(k,k+1,n+2+k,n+1+k) for k in range(n)]; b.add('zinc',P_,F_+[f[::-1] for f in F_],None,one(),None,True)
    for yy in(-Y0+.09,): b.tube('zinc',[(ex+q*.065,yy-.2,ez+.06),(ex+q*.06,yy-.2,ez-.06),(q*(X0+.09),yy-.1,ez-.32),(q*(X0+.07),yy,ez-.45),(q*(X0+.07),yy,.55),(q*(X0+.09),yy-.02,.22),(q*(X0+.2),yy-.08,.12)],.038,n=12)
    [b.box('zinc',*sorted((q*(X0+.03),q*(X0+.115))),-Y0+.045,-Y0+.135,z,z+.02) for z in(1.2,2.6,3.9)]
cx,cy=1.35,1.6; cz=RIDGE-cx*RISE/X0; z=cz-.45; k=0; b.box('mortar',cx-.385,cx+.385,cy-.275,cy+.275,z,RIDGE+.98)   # the chimney, brick by brick
while z<RIDGE+.98:
    g=.03 if RIDGE+.72<z<RIDGE+.9 else 0
    for M,L in((T(cx,cy-.28-g,0),.78+2*g),(T(cx,cy+.28+g,0,180),.78+2*g),(T(cx-.39-g,cy,0,-90),.56+2*g),(T(cx+.39+g,cy,0,90),.56+2*g)):
        x=-L/2-(.105 if k%2 else 0)
        while x<L/2-.01: a,c=max(x,-L/2),min(x+.205,L/2); c-a>.03 and b.box('brick',a+.004,c-.005,-.006+R(-.002,.002),.09,z+.005,z+.068,M,one()); x+=.21
    z+=.073; k+=1
b.box('flag',cx-.46,cx+.46,cy-.35,cy+.35,RIDGE+.99,RIDGE+1.06,None,one()); [b.tube('pot',[(cx+q,cy,RIDGE+1.05),(cx+q,cy,RIDGE+1.12),(cx+q,cy,RIDGE+1.4),(cx+q,cy,RIDGE+1.43),(cx+q,cy,RIDGE+1.47)],[.13,.115,.095,.115,.11],None,one(),18) for q in(-.19,.19)]
b.box('zinc',cx-.42,cx+.42,cy-.32,cy+.32,cz-.55,cz-.2)
# ---------- day 4: windows, door, the room inside, the sign, the garden
def sash(b,o,M,cols,rows,y=.05,meet=False,fr='trim'):
    a,c,z,h=o; a+=.02;c-=.02;z+=.02;h-=.02; t=.05
    for q in((a,c,z,z+t*1.4),(a,c,h-t,h),(a,a+t,z,h),(c-t,c,z,h)): plank(b,fr,q[0],q[1],y,y+.04,q[2],q[3],M)
    if meet: plank(b,fr,a,c,y-.012,y+.04,(z+h)/2-.022,(z+h)/2+.022,M)
    for i in range(1,cols): x=a+(c-a)*i/cols; plank(b,fr,x-.011,x+.011,y+.004,y+.034,z,h,M)
    for i in range(1,rows): 
        zz=z+(h-z)*i/rows
        if not(meet and abs(zz-(z+h)/2)<.05): plank(b,fr,a,c,y+.004,y+.034,zz-.011,zz+.011,M)
    b.add('pane',[(a,y+.02,z),(c,y+.02,z),(c,y+.02,h),(a,y+.02,h)],[(0,1,2,3)],M)
b=at(3.25); sash(b,SHOP,FRONT,4,1,.05,False,'dark'); a,c,z,h=SHOP; plank(b,'dark',a+.02,c-.02,.045,.09,h-.5,h-.455,FRONT); [sash(b,o,FRONT,2,4,.05,True) for o in UP]; [sash(b,o,RIGHT,2,4,.05,True) for o in SIDE]
b=at(1.95)   # inside: plaster, boards, a ceiling
[b.box('plaster',*q) for q in((-X0+.15,X0-.15,Y0-.2,Y0-.16,F0,3.3),(-X0+.14,-X0+.16,-Y0+.15,Y0-.15,F0,3.3),(-1.7,1.7,.9,.95,3.6,5.95),(-X0+.14,X0-.14,-Y0+.16,Y0-.16,3.28,3.3))]
b=at(3.5)
for i in range(3 if A.view!='team' else 0):   # shelves along the back, with things on them
    M=T(-2.35+i*1.75,Y0-3.2,F0); [plank(b,'shelf',-.8,.8,-.15,.15,z,z+.03,M) for z in(.1,.55,1.0,1.45,1.9)]; [plank(b,'shelf',x-.02,x+.02,-.15,.15,0,1.95,M) for x in(-.8,.8)]; plank(b,'shelf',-.8,.8,.13,.15,0,1.95,M)
    for z in(.13,.58,1.03,1.48,1.93):
        x=-.74
        while x<.68: w=R(.05,.15); h=R(.12,.32); (b.tube('things',[(x+w/2,0,z),(x+w/2,0,z+h*.7),(x+w/2,0,z+h*.8),(x+w/2,0,z+h)],[w*.45,w*.45,w*.25,w*.25],M,one(),12) if random.random()<.5 else b.box('things',x,x+w,-.1,.08,z,z+h,M,one())); x+=w+R(.01,.09)
if A.view!='team': M=T(-1.2,-1.0,F0); plank(b,'shelf',-1.1,1.1,-.35,.35,.86,.9,M); [plank(b,'shelf',-1.08+k*.36,-1.08+k*.36+.35,-.32,-.29,.05,.86,M) for k in range(6)]; [b.box('things',x,x+R(.14,.3),R(-.25,-.1),R(.02,.2),.9,.9+R(.08,.3),M,one()) for x in(-.95,-.5,.1,.6)]
for x in(-2.35,-1.75,-.6,-.05) if A.view!='team' else (): G=T(x,-Y0+.42,1.1); r=R(.07,.1); b.tube('pot',[(0,0,0),(0,0,r*1.8)],[r*.7,r],G,one(),16)
plank(b,'shelf',-2.7,.3,-Y0+.16,-Y0+.62,1.04,1.08)
for o,k in((UP[0],.24),(UP[1],.24)):
    for q in(0,1): a=o[0]+.02 if q==0 else o[1]-.02-k; P_=[(a+k*i/12,.2+.018*math.sin(i*1.9),z) for z in(o[2],o[3]) for i in range(13)]; b.add('cloth',P_,[(i,i+1,i+14,i+13) for i in range(12)],FRONT,0,None,True)
a,c,z,h=DOOR; plank(b,'trim',a,c,.0,.14,2.58,2.64,FRONT); sash(b,(a,c,2.63,h),FRONT,3,1,.05,False,'trim')
[plank(b,'door',*q,.05,.095,*k,FRONT) for q,k in(((a+.02,a+.14),(z,2.57)),((c-.14,c-.02),(z,2.57)),((a+.14,c-.14),(z,z+.24)),((a+.14,c-.14),(z+.92,z+1.06)),((a+.14,c-.14),(2.43,2.57)))]; plank(b,'door',a+.14,c-.14,.066,.08,z+.24,z+.92,FRONT); plank(b,'door',a+.2,c-.2,.054,.07,z+.3,z+.86,FRONT); b.add('pane',[(a+.14,.072,z+1.06),(c-.14,.072,z+1.06),(c-.14,.072,2.43),(a+.14,.072,2.43)],[(0,1,2,3)],FRONT); plank(b,'door',(a+c)/2-.012,(a+c)/2+.012,.056,.088,z+1.06,2.43,FRONT); b.tube('brass',[(a+.085,.05,z+.96),(a+.085,.0,z+.96),(a+.085,-.012,z+.96),(a+.085,-.03,z+.96)],[.012,.016,.032,.018],FRONT,n=16); b.box('brass',a+.05,a+.12,.042,.052,z+.86,z+1.06,FRONT)
if A.view=='team':   # who works here has just got up: laptops open, mugs, notes on the wall
    M=T(-1.25,-1.35,F0,0); plank(b,'shelf',-1.35,1.35,-.5,.5,.71,.75,M); [plank(b,'shelf',-1.3,1.3,y,y+.03,.6,.71,M) for y in(-.45,.42)]; [plank(b,'shelf',x-.035,x+.035,y-.035,y+.035,0,.71,M) for x in(-1.25,1.25) for y in(-.42,.42)]
    def laptop(x,y,a,k):
        G=M@T(x,y,.75,a); b.box('alu',-.165,.165,-.115,.115,.006,.02,G); b.box('metal',-.14,.14,-.02,.09,.0201,.021,G); Q=G@Matrix.Translation((0,.115,.018))@Matrix.Rotation(math.radians(-14),4,'X'); b.box('alu',-.165,.165,-.0,.007,0,.225,Q); b.add('screen',[(-.158,-.001,.008),(.158,-.001,.008),(.158,-.001,.217),(-.158,-.001,.217)],[(0,1,2,3)],Q,k,[(0,0),(1,0),(1,1),(0,1)])
    laptop(-.78,-.22,6,1); laptop(.12,-.24,-5,2); laptop(.86,.2,168,3); laptop(-.35,.22,186,4)
    for x,y,c in((-.32,-.3,'pot'),(.52,-.18,'trim'),(1.15,-.25,'board'),(-1.1,.1,'trim')): G=M@T(x,y,.75,R(0,360)); b.tube(c,[(0,0,0),(0,0,.01),(0,0,.09),(0,0,.095)],[.03,.038,.041,.039],G,one(),22,False); b.tube(c,[(.038,0,.075),(.062,0,.07),(.066,0,.045),(.04,0,.022)],.005,G,n=8)
    for x,y,a in((.45,-.36,20),(-.48,-.36,-12),(-1.02,-.3,30),(.5,.15,-8),(.42,.12,14),(-.95,.25,3)): b.box('paper',-.105,.105,-.148,.148,.7505+R(0,.002),.752+R(0,.002),M@T(x,y,0,a),one())
    [b.tube('things',[(0,0,0),(0,.14,0)],.004,M@T(x,y,.757,a),one(),6) for x,y,a in((.38,-.33,40),(-.9,-.36,100),(.62,.1,-30))]
    for x,y,a in((-.8,-.78,-8),(.16,-.8,12),(-.35,.85,176),(.85,.85,190)):   # chairs
        G=M@T(x,y,0,a+180); plank(b,'shelf',-.2,.2,-.2,.2,.43,.455,G); [plank(b,'shelf',q*.18-.016,q*.18+.016,w-.016,w+.016,0,.43 if w<0 else .84,G) for q in(-1,1) for w in(-.18,.19)]; [plank(b,'shelf',-.17,.17,.182,.2,z,z+.06,G) for z in(.58,.7,.8)]
    WB=T(-1.55,.86,F0); b.box('trim',-1.0,1.0,-.03,.03,1.02,2.12,WB); b.box('alu',-1.03,1.03,-.035,.0,.99,1.02,WB); b.add('plan',[(-.97,-.032,1.05),(.97,-.032,1.05),(.97,-.032,2.09),(-.97,-.032,2.09)],[(0,1,2,3)],WB,0,[(0,0),(1,0),(1,1),(0,1)])
    b.box('plaster',-X0+.15,X0-.15,.89,.95,F0,3.3)
    for i in range(9): x,z=.0+(i%3)*.3+R(-.03,.03),1.15+(i//3)*.36+R(-.02,.02); b.box('things' if i in(2,4,7) else 'paper',-.105,.105,.0,.002,-.148,.148,T(x-.25,.885,F0+z)@Matrix.Rotation(R(-.04,.04),4,'Y'),one())
    for x in(-2.0,-.5): b.tube('metal',[(x,-1.35,3.28),(x,-1.35,2.52)],.004,None,n=6); b.tube('shade',[(x,-1.35,2.54),(x,-1.35,2.5),(x,-1.35,2.42),(x,-1.35,2.34)],[.03,.05,.15,.21],None,n=32,cap=False); b.tube('bulb',[(x,-1.35,2.44),(x,-1.35,2.4),(x,-1.35,2.35)],[.015,.036,.015],None,n=14)
SG=(-2.85,2.85,3.2,3.86); b=at(3.7); plank(b,'board',SG[0],SG[1],-.075,-.035,SG[2],SG[3],FRONT)
for q in((SG[0]-.06,SG[1]+.06,-.1,-.03,SG[3],SG[3]+.07),(SG[0]-.06,SG[1]+.06,-.1,-.03,SG[2]-.06,SG[2]),(SG[0]-.06,SG[0],-.1,-.03,SG[2],SG[3]),(SG[1],SG[1]+.06,-.1,-.03,SG[2],SG[3])): plank(b,'trim',*q,FRONT)
plank(b,'trim',SG[0]-.14,SG[1]+.14,-.2,-.0,SG[3]+.07,SG[3]+.11,FRONT); GO=(-1.9,0,1.9)
for x in GO: b.tube('metal',[(x,-.02,4.12),(x,-.2,4.2),(x,-.42,4.26),(x,-.58,4.2),(x,-.62,4.1)],.012,FRONT,n=10); b.tube('metal',[(x,-.0,4.12),(x,-.02,4.12)],[.045,.045],FRONT,n=14); b.tube('shade',[(x,-.62,4.11),(x,-.625,4.07),(x,-.63,4.02),(x,-.64,3.98)],[.03,.05,.1,.13],FRONT,n=22,cap=False); b.tube('bulb',[(x,-.63,4.03),(x,-.63,4.0),(x,-.63,3.97)],[.012,.03,.012],FRONT,n=12)
M=FRONT@T(2.52,-.1,2.35); b.box('metal',-.02,.02,.04,.1,-.1,.1,M); b.box('metal',-.075,.075,-.075,.075,-.17,-.15,M); [b.box('metal',x*.066-.006,x*.066+.006,y*.066-.006,y*.066+.006,-.15,.13,M) for x in(-1,1) for y in(-1,1)]; b.tube('metal',[(0,0,.13),(0,0,.15),(0,0,.24)],[.12,.11,.02],M,n=4); b.tube('bulb',[(0,0,-.1),(0,0,-.03),(0,0,.04)],[.012,.026,.01],M,n=10); b.box('metal',-.01,.01,0,.1,.0,.02,M)
# steps, path, flowers, a bench
b=at(3.85)
for k in range(3): h=F0-.02-k*.15; [b.box('flag',a_,c_-.008,-Y0-.42-k*.32,-Y0-.0,h-.13,h,None,one()) for a_,c_ in(((.72,1.5),(1.5,2.32)) if k%2 else ((.72,1.75),(1.75,2.32)))]
y=-Y0-1.15
while y>-17:
    x=.75+.0*y
    while x<2.3: w=min(R(.4,.75),2.32-x); w=2.32-x if 2.32-x-w<.25 else w; dx=.018*(y+4.6)**2*.22; b.box('flag',x+dx+.012,x+dx+w-.012,y-.42+R(0,.02),y-R(0,.02),-.1,.035+R(-.006,.008),None,one()); x+=w
    y-=.45
b=at(4); M=T(-1.6,-Y0-.62,0,0); [plank(b,'shelf',-.75,.75,-.2+k*.105,-.2+k*.105+.095,.42,.455,M) for k in range(4)]; [plank(b,'shelf',-.75,.75,.2,.225,.6+k*.13,.6+k*.13+.1,M) for k in range(2)]; [(plank(b,'metal',x-.02,x+.02,-.18,-.14,0,.42,M),plank(b,'metal',x-.02,x+.02,.2,.24,0,.84,M),plank(b,'metal',x-.02,x+.02,-.18,.22,.39,.42,M)) for x in(-.62,.62)]
POTS=[] if BOARD else [(.45,-Y0-.42,.2,.3),(2.6,-Y0-.5,.24,.34)]; [b.tube('pot',[(x,y,0),(x,y,h*.92),(x,y,h*.93),(x,y,h)],[r*.72,r*.95,r*1.06,r*1.04],None,one(),24) for x,y,r,h in POTS]
# a fence that runs off across the field
b=at(0)
def ground(x,y): d=max(0,math.hypot(x*.7,y)-9); return .55*noise.noise(Vector((x*.05,y*.05,1)))*min(1,d/12)-.006*max(0,-y-8)
for k in range(17): x=X0+3.4+k*2.3; y=4.6+k*.35; g=ground(x,y); plank(b,'shelf',x-.055,x+.055,y-.055,y+.055,g-.4,g+1.2+R(-.03,.03)); [stick(b,'shelf',(x,y-.07,g+z),(x+2.32,y+.28,ground(x+2.3,y+.35)+z+R(-.02,.02)),.03,.11) for z in(.45,.98)]
if BOARD:
    b=B; BW,BH,Z0=9.6,6.0,1.6
    b.box('black',-BW/2,BW/2,.0,.05,Z0,Z0+BH); b.box('steel',-BW/2-.12,BW/2+.12,-.05,.25,Z0-.16,Z0-.02); b.box('steel',-BW/2-.12,BW/2+.12,-.05,.25,Z0+BH+.02,Z0+BH+.16); [b.box('steel',*sorted((q*(BW/2+.02),q*(BW/2+.12))),-.05,.25,Z0-.02,Z0+BH+.02) for q in(-1,1)]
    for x in(-3.9,-1.3,1.3,3.9):
        b.box('steel',x-.13,x+.13,.26,.285,-.5,Z0+BH); b.box('steel',x-.13,x+.13,.50,.525,-.5,Z0+BH); b.box('steel',x-.012,x+.012,.285,.5,-.5,Z0+BH); b.box('flag',x-.4,x+.4,-.0,.8,-.3,.12,None,one()); b.bar('steel',(x,.5,Z0+BH*.7),(x,3.2,0),.05); b.bar('steel',(x,.26,Z0-.3),(x,-1.0,Z0-.42),.035)
    for k in range(5): b.box('steel',-BW/2-.2,BW/2+.2,-1.05+k*.21,-1.05+k*.21+.17,Z0-.42,Z0-.385)   # where the paper hangers walk
    for x in np.linspace(-BW/2-.15,BW/2+.15,9): b.box('steel',x-.018,x+.018,-1.06,-1.03,Z0-.42,Z0-.02)
    for z in(.2,.4): b.bar('steel',(-BW/2-.15,-1.045,Z0-.42+z),(BW/2+.15,-1.045,Z0-.42+z),.012)
    [b.bar('steel',(BW/2+.35+q,-.6,0),(BW/2+.35+q,-.6,Z0+.6),.02) for q in(0,.38)]; [b.bar('steel',(BW/2+.35,-.6,z),(BW/2+.73,-.6,z),.012) for z in np.arange(.25,2.1,.28)]
    for x in(-3.6,-1.2,1.2,3.6): b.tube('steel',[(x,.05,Z0+BH+.1),(x,-.4,Z0+BH+.16),(x,-1.3,Z0+BH+.2)],.028,n=10); b.box('steel',x-.28,x+.28,-1.45,-1.2,Z0+BH+.14,Z0+BH+.22); b.box('bulb',x-.24,x+.24,-1.42,-1.23,Z0+BH+.132,Z0+BH+.14)
B.build({'stone':.018,'flag':.012,'brick':.004,'trim':.003,'dark':.003,'door':.004,'board':.003,'stud':.003,'deck':.002,'shelf':.004,'things':.004})
# ---------- the land
n=260; X,Y=np.meshgrid(np.r_[np.linspace(-120,-16,40)[:-1],np.linspace(-16,20,180),np.linspace(20,160,41)[1:]],np.r_[np.linspace(-26,16,200),np.linspace(16,220,60)[1:]]); ny,nx=X.shape
Z=np.array([ground(x,y) for x,y in zip(X.ravel(),Y.ravel())]).reshape(X.shape)+np.clip((Y-60)/160,0,1)**2*9; out=np.maximum(np.abs(X)-X0,np.abs(Y)-Y0)+(99 if BOARD else 0); base=np.clip(1-out/(1.5 if T_<3.8 else .35),0,1); path=np.where((Y<-Y0)&(not BOARD),np.clip(1-(np.abs(X-1.53-.018*(Y+4.6)**2*.22)-.72)/.25,0,1),0)*(1 if T_>=3.85 else .0 if T_<.1 else .55)
rough_=np.array([noise.noise(Vector((x*.9,y*.9,4))) for x,y in zip(X.ravel(),Y.ravel())]).reshape(X.shape); dirt=np.clip(np.maximum(base+(rough_*.8 if T_<3.8 else 0)*(base>0),path),0,1); Z=Z+np.where(out<4,rough_*.04,0)*(1-path)
i=np.arange(nx*ny).reshape(ny,nx); fF=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); gm=D.meshes.new('land'); gm.from_pydata(np.stack([X,Y,Z],-1).reshape(-1,3).tolist(),[],fF.tolist()); gm.polygons.foreach_set('use_smooth',np.ones(len(fF),bool)); gm.materials.append(D.materials['turf']); gm.attributes.new('_dirt','FLOAT','POINT').data.foreach_set('value',dirt.ravel().astype('f4')); lo=link(D.objects.new('land',gm))
near=np.clip(1-np.maximum(np.hypot(X-3,Y+6)-13,0)/9,0,1)*(1-np.clip(dirt*1.6,0,1))*(BOARD|~((np.abs(X)<X0+.02)&(np.abs(Y)<Y0+.02))); gm.attributes.new('_near','FLOAT','POINT').data.foreach_set('value',near.ravel().astype('f4')); mid=np.clip(np.hypot(X-3,Y+6)-13,0,9)/9*(Y<70)*(np.abs(X)<70); gm.attributes.new('_mid','FLOAT','POINT').data.foreach_set('value',mid.ravel().astype('f4'))
TU=[tuft(f'g{k}',k,18,.17,.0032,.07) for k in range(7)]; big=[tuft(f'G{k}',k+30,26,.42,.009,.3) for k in range(4)]; k_=1. if A.w>1200 else .5; scatter(lo,TU,230*k_,.5,1.25,'_near'); scatter(lo,big,9*k_,.7,1.5,'_mid',3)
g=RNG
for j,(d,h,f_) in enumerate(() if BOARD else ((330,34,.011),(640,95,.006),(1150,190,.0035))):   # hills, each paler than the one before
    xs=np.linspace(-1.2*d,1.2*d,200); V=[];FF=[]
    for r_ in range(26): t=r_/25; V+=[(x,d+t*d*.5,h*math.sin(t*math.pi/2)*(.55+.9*(noise.noise(Vector((x*f_,j*7,0)))+.5*noise.noise(Vector((x*f_*2.7,j*3,t*2)))))-3) for x in xs]
    FF=[(r_*200+c,r_*200+c+1,r_*200+c+201,r_*200+c+200) for r_ in range(25) for c in range(199)]; me=D.meshes.new('hl'); me.from_pydata(V,[],FF); me.polygons.foreach_set('use_smooth',np.ones(len(FF),bool)); me.materials.append(D.materials['hill']); link(D.objects.new('hl',me))
TR=[broad(f't{k}',k+3,spread=sp,clumps=c,leaves=42000,size=.017) for k,(sp,c) in enumerate(((.42,22),(.36,18),(.47,24)))]; CO=[conifer(f'c{k}',k+20,leaves=16000,size=.02,spread=sp) for k,sp in enumerate((.17,.2))]; SH=[shrub(f's{k}',k+40,7000,.05,'shrubleaf') for k in range(4)]; BL=[shrub(f'b{k}',k+60,500,.05,'bloom') for k in range(2)]
for x,y,h,k in((-10.5,11,9.5,0),(-16,20,11,2),(-6.5,24,8,1),(8,30,9,0),(13.5,36,11,2),(20,33,8.5,1),(27,42,11,0),(-24,38,12,1),(37,48,12,2),(48,52,11,0),(3,46,9,2)):
  if not(BOARD and (y<32 or abs(x)<12)) and not(A.view=='team' and y<12): put(TR[k],x,y,ground(x,y)-.1,h,sz=h*R(.92,1.08))
for x,y,h in((-8.2,15,8.5),(-12.6,26,11),(10.5,33,10),(17,41,12),(31,45,13),(44,58,13)):
  if not BOARD: put(random.choice(CO),x,y,ground(x,y)-.1,h)
for k in range(150): x=R(-90,120); y=R(62,150) if not BOARD else R(90,170); h=R(6,12); put(random.choice(TR+CO),x,y,float(np.clip((y-60)/160,0,1)**2*9)-.3,h)
for k in range(44): x=X0+3+k*.95; y=5.4+k*.15; h=R(.7,1.3); put(random.choice(SH),x,y,ground(x,y)-.1,h,sz=h*R(.8,1.2))
if T_>=4 and not BOARD:
    for x in np.arange(-X0+.1,.35,.34):
        if abs(x+1.6)<.9: continue
        h=R(.42,.68); put(random.choice(SH),x,-Y0-.42+R(-.08,.1),0,h)
    for x in np.arange(-X0+.0,.45,.17): put(random.choice(SH+BL),x,-Y0-.75+R(-.14,.12),0,R(.2,.34))
    for y in np.arange(-Y0+.3,Y0,.42): h=R(.45,.85); put(random.choice(SH),X0+.45+R(-.08,.12),y,0,h); put(random.choice(BL+SH),X0+.8+R(-.1,.15),y+.2,0,R(.22,.36))
    for x,y,r,h in POTS: put(SH[0],x,y,h-.04,r*2.1); put(BL[0],x,y,h+.0,r*2.2)
# ---------- light: the sun has just gone. What is left is sky, and a warm edge from where it went.
n,sk=sky(s,1.6,-38,1.,altitude=120.,air_density=1.,aerosol_density=1.6,ozone_density=2.6); d=n('ShaderNodeTexCoord').outputs[0]; c=sk.outputs[0]; sp=n('ShaderNodeSeparateXYZ',{0:d}).outputs
cv=n.vec(n.m('DIVIDE',sp[0],n.m('ADD',n.m('ABSOLUTE',sp[2]),.12)),n.m('DIVIDE',sp[1],n.m('ADD',n.m('ABSOLUTE',sp[2]),.12))); cl=n('ShaderNodeTexNoise',{'Vector':n('ShaderNodeMapping',{0:cv,'Scale':(.35,1.15,1.),'Rotation':(0,0,.35)}).outputs[0],'Scale':1.1,'Detail':9,'Roughness':.6,'Distortion':.35}).outputs[0]; k=n.mul(n.ramp(cl,[(.46,0.),(.72,1.)]),n.fit(sp[2],.02,.2,.25,.75)); c=n.mix(k,c,n.times(c,(1.75,1.28,1.25,1))); cam_=n('ShaderNodeLightPath').outputs[0]; seen=n.times(c,n.ramp(sp[2],[(0.,'#ffd9d2'),(.12,'#c9b4e6'),(.45,'#7f8fdc')])); 
if NIGHT: grey=n.times(n.grey(n('ShaderNodeRGBToBW',{0:c}).outputs[0]),rgb('#5a74d8')); c=grey; seen=n.ramp(sp[2],[(0.,'#33428c'),(.18,'#1a2766'),(.5,'#0b1236')]); st=n('ShaderNodeTexVoronoi',{'Vector':d,'Scale':95.}); seen=n('ShaderNodeMix',{0:1.,6:seen,7:n.grey(n.mul(n.ramp(st.outputs[0],[(.02,1.),(.06,0.)]),n.m('POWER',n('ShaderNodeSeparateColor',{0:st.outputs[1]}).outputs[0],5.),2.))},data_type='RGBA',blend_type='ADD').outputs[2]
n('ShaderNodeOutputWorld',{0:n('ShaderNodeBackground',{0:n.mix(cam_,c,seen),1:n.fit(cam_,0,1,*((1.5,.72) if not LIT else (.62,.40) if not NIGHT else (.9 if not BOARD else 1.5,1.)))}).outputs[0]})
sunlamp((-.80,.42,.10),2.2 if not LIT else .5 if not NIGHT else .6,'#ffa877' if not NIGHT else '#a9beff',2.5)
def lamp(loc,e,r=.05,c='#ffa24f',kind='POINT',**k):
    l=D.lights.new('p',kind); l.energy=e; l.color=rgb(c)[:3]; 
    if kind=='AREA': l.shape='RECTANGLE'; l.size,l.size_y=k['size']
    else: l.shadow_soft_size=r
    if kind=='SPOT': l.spot_size=k['cone']; l.spot_blend=.9
    o=link(D.objects.new('p',l)); o.location=loc; o.rotation_euler=k.get('rot',(0,0,0)); return o
if BOARD:
    lamp((0,-.12,Z0+BH/2),420,0,'#dfe4f4','AREA',size=(BW,BH),rot=(math.radians(-90),0,0)); [(lamp((x,-1.33,Z0+BH+.11),90,.1,'#ffe0b0'),lamp((x,-1.33,Z0+BH+.10),900,.1,'#ffd9a4','SPOT',cone=2.5,rot=(math.radians(16),0,0))) for x in(-3.6,-1.2,1.2,3.6)]
elif A.view=='team':
    [lamp((x,-1.35,2.33),105,.08,'#ffd2a0') for x in(-2.0,-.5)]; lamp((1.6,-.6,2.6),40,.1,'#ffcf9a'); lamp((0,-1.2,5.0),60,.15); [lamp((x,-Y0-.64,3.95),50,.03,'#ffb060','SPOT',cone=2.3,rot=(math.radians(22),0,0)) for x in GO]; lamp((2.52,-Y0-.1,2.33),26,.025)
elif LIT:
    for x,y in((-1.7,-1.6),(.2,-1.6),(-1.7,.6),(1.6,.2)): lamp((x,y,2.75),210,.1)
    lamp((-1.2,-Y0-.12,2.0),130,0,'#ffa85a','AREA',size=(2.9,1.6),rot=(math.radians(-68),0,0)); lamp((1.5,-Y0-.1,2.0),22,0,'#ffa85a','AREA',size=(.6,1.1),rot=(math.radians(-60),0,0)); lamp((0,-1.2,5.0),110,.15); lamp((0,-2.2,5.6),40,.1)
    for x in GO: lamp((x,-Y0-.64,3.95),75,.03,'#ffb060','SPOT',cone=2.3,rot=(math.radians(22),0,0))
    lamp((2.52,-Y0-.1,2.33),26,.025)
# ---------- camera: a 45 mm lens at eye height, a little to the right of the door
cam=D.cameras.new('c'); o=link(D.objects.new('c',cam)); s.camera=o; cam.sensor_width=36; cam.clip_end=5000; cam.sensor_fit='HORIZONTAL'
VIEW=dict(form=((8.6,-22.6,1.65),(4.45,0),36,.112,16/9),get=((9.4,-29.5,1.9),(-2.2,0),31,.195,16/9),team=((-2.3,-9.9,1.8),(-2.75,-9.9+6.4),36,-.055,16/9),board=((-4.1,-26,1.65),(-4.1,0),47.7,.1745,16/9))
VIEW['boardtall']=((0,-26,1.65),(0,0),89.2,.348,1056/1600); VIEW=VIEW[A.view]; loc,aim,lens,sh,ASP=VIEW; o.location=loc; o.rotation_euler=(math.pi/2,0,math.atan2(-(aim[0]-loc[0]),aim[1]-loc[1])); cam.lens=lens; cam.shift_y=sh; cam.dof.use_dof=True; cam.dof.focus_distance={'team':8.,'board':26,'boardtall':26}.get(A.view,19.5); cam.dof.aperture_fstop=2.8
s.render.resolution_x=A.w; s.render.resolution_y=round(A.w/ASP)
from bpy_extras.object_utils import world_to_camera_view as wv
if A.where:
    bpy.context.view_layer.update(); f=lambda p:(lambda q:[round(q.x,4),round(1-q.y,4)])(wv(s,o,p)); box=lambda M,q,y:[f(M@Vector(p)) for p in((q[0],y,q[3]),(q[1],y,q[3]),(q[1],y,q[2]),(q[0],y,q[2]))]
    print(json.dumps(dict(sign=box(FRONT,SG,-.075),board=box(T(-1.0,-Y0-1.9,0,6),SB,-.03)))); sys.exit()
if BOARD: s.render.film_transparent=True
if A.crop: s.render.use_border=True; s.render.use_crop_to_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=[float(q) for q in A.crop.split(',')]
cycles(s,A.spp); s.cycles.max_bounces=10; s.cycles.transparent_max_bounces=24; print('ready',flush=True); render(os.path.abspath(A.out))
