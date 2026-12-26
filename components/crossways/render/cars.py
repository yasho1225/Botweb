from build import *
s=reset(); S=28; s.cycles.samples=S; k=Kit()
glass=mat('glass',(.02,.025,.035),.12); tyre=mat('ty',(.01,.01,.01)); red=mat('tail',(.8,.02,.01),.4); lamp=mat('lamp',(1,.93,.75),.3)
def loft(m,secs,name='body'):
    """secs: list of (y, halfwidth, z0, z1, topinset)"""
    V=[];F=[]
    for y,w,a,b,i in secs: V+=[(-w,y,a),(-w,y,(a+b)/2),(-w+i,y,b),(w-i,y,b),(w,y,(a+b)/2),(w,y,a)]
    n=len(secs)
    for j in range(n-1):
        p=6*j;q=p+6; F+=[(p+t,p+t+1,q+t+1,q+t) for t in range(5)]
    F+=[tuple(range(6)),tuple(6*(n-1)+t for t in reversed(range(6)))]
    o=put(mesh(name,V,F,m)); b=o.modifiers.new('b','BEVEL'); b.width=.12;b.segments=3; return o
def car(col,kind):
    m=mat('paint',col,.28); L=2.3; roof=1.45 if kind=='car' else 1.75
    loft(m,[(-L,.80,.35,.95,.1),(-L+.25,.90,.3,1.05,.12),(0,.93,.3,1.02,.1),(L-.9,.9,.3,.95,.12),(L,.76,.35,.72,.14)])
    if kind=='car': g=[(-1.75,.78,.95,1.05,.12),(-1.05,.76,.95,roof,.16),(.35,.76,.95,roof,.16),(1.25,.80,.95,1.0,.1)]
    else: g=[(-2.2,.84,.95,1.2,.08),(-1.95,.82,.95,roof,.14),(.45,.80,.95,roof,.16),(1.3,.82,.95,1.05,.1)]
    loft(glass,g); r=[(g[1][0]+.12,.64,roof-.05,roof+.03,.05),(.22,.64,roof-.05,roof+.03,.05)]; loft(m,r)
    for sx in(-1,1):
        box(red,sx*.62-.18,sx*.62+.18,-L-.03,-L+.1,.72,.92); box(lamp,sx*.58-.17,sx*.58+.17,L-.15,L+.03,.5,.7)
        for y in(-1.4,1.4): box(tyre,sx*.86-.1,sx*.86+.1,y-.33,y+.33,0,.62)
def truck(col):
    m=mat('paint',col,.4); w=mat('trailer',(.72,.72,.73),.5)
    loft(w,[(-8,1.27,1.0,4.0,.04),(4.6,1.27,1.0,4.0,.04)]); loft(m,[(5.2,1.2,.5,3.4,.15),(7.2,1.2,.5,3.2,.2),(8.2,1.1,.5,1.9,.2)]); loft(glass,[(7.05,1.05,2.1,2.9,.1),(7.45,1.0,1.95,2.2,.1)])
    for sx in(-1,1):
        for y in(-7,-5.7,3.3,7.2): box(tyre,sx*1.1-.15,sx*1.1+.15,y-.5,y+.5,0,1)
        box(red,sx*.9-.2,sx*.9+.2,-8.05,-7.95,.8,1.0)
floor=put(mesh('floor',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],k.asph)); floor.is_shadow_catcher=True
s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
base=set(bpy.data.objects)
import lib
specs=[('a',lambda:car((.55,.03,.02),'car')),('b',lambda:car((.62,.64,.67),'suv')),('c',lambda:car((.03,.07,.16),'car')),('d',lambda:car((.75,.76,.76),'car')),('e',lambda:car((.75,.36,.02),'suv')),('t',lambda:truck((.04,.16,.30)))]
cam=None
for n,f in specs:
    for d in('n','s'):
        objs=newobjs(f)
        if d=='s':
            for o in objs: 
                o.rotation_euler.z=math.pi
        big=n=='t'; w,h=(112,300) if big else (72,104)
        if cam: bpy.data.objects.remove(cam)
        camera(s,w,h,k=3,cx=1.0 if big else .6,cy=2.2 if big else .7); cam=s.camera
        render(s,f'out/car-{n}{d}.png')
        for o in objs: bpy.data.objects.remove(o)
