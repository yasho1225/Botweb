from build import *
import build
def render(s,path):
    if len(sys.argv)>4:
        s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
        for o in list(bpy.data.objects):
            if o.type=='MESH' and not (o.data.name.split('.')[0] in('mound','hw','ww','vault','rope') or o.get('part')): bpy.data.objects.remove(o)
        r=s.render; w=150/(1000 if s.camera.data.ortho_scale<100 else 1200)*(24/14 if s.camera.data.ortho_scale<100 else 1)/2
        r.use_border=True; r.use_crop_to_border=True; r.border_min_y=0;r.border_max_y=1;r.border_min_x=.5-w;r.border_max_x=.5+w
        path=path.replace('.png','-mask.png')
    s.render.filepath=path; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
MASK=len(sys.argv)>4
name=sys.argv[1]; K=float(sys.argv[2]); S=int(sys.argv[3]); s=reset(); s.cycles.samples=S; k=Kit()
if name in('tile','tilef'): # plain snow and road; 1286.96px = 120 m = ten dash periods, the rest is overlap
    k.ground(-84,84)
    if name=='tilef':
        roadfence(k,[(-84,84)]); r=s.render; r.use_border=True; r.border_min_x=1330/2400; r.border_max_x=1570/2400; r.border_min_y=0; r.border_max_y=1 # only the fence is used
    camera(s,2400,1501,k=K); render(s,f'out/{name}.png')
elif name in('verge','verge2'):
    k.ground(-70,85)
    k.forest(-68,84,lambda x,y:abs(x)<15 or (abs(x)<54+5*math.sin(y*.11) ),n=330,mind=4.2,seed=8 if name=='verge' else 17)
    camera(s,2400,1300,k=K); render(s,f'out/{name}.png')
elif name=='three':
    yu,yo,yd=62,0,-62
    k.ground(-108,124,extra=lambda X,Y,Z:Z-np.where(np.abs(X)<9.3,0,trench(X,Y,yd)))
    a=newobjs(lambda:overpass(k,4)); shift(a,yo)
    ropebridge(k,yu); culvert(k,yd)
    def clear(x,y):
        ax=abs(x)
        if ax<14.5: return True
        if abs(y-yu)<3 and ax<20: return True
        if y>16: return (y<92 and x<0 and ax<50) or (x>0 and x<51 and 28<y<92) or (x>0 and x<46 and y<=28)
        if -30<y<=16: return ax<46
        if -92<y<=-30: return (0<x<53) or (x<0 and ax<34 and abs(y-yd)<11)
        return False
    k.forest(-106,122,clear,n=900,mind=4.0,seed=12)
    for sx in(-1,1):
        for dy in(-3.5,3): put(k.con[(sx+3+int(dy))%7],(sx*18.5,yu+dy,-.2),dy,1.05)
    roadfence(k,[(-108,yd-6),(yd+6,-13.5),(13.5,122)])
    camera(s,2400,2050,k=K); render(s,'out/three.png')
elif name=='end':
    # the road goes under; the forest closes over it
    yt=30
    def ex(X,Y,Z):
        lift=7.6*(1-ss((Y-yt)/0.01))*(1-ss((np.abs(X)-13)/30)*0)
        lift=7.6*np.where(np.abs(X)<12,(Y<=yt)*1.0,1-ss((Y-yt)/26))
        soft=.9*vn(X.shape,9,4)*np.clip((yt+8-Y)/20,0,1)
        Zb=np.where(np.abs(X)<11.5,0,Z)*np.clip((Y-yt+10)/40,0,1)+np.where((np.abs(X)<11.5)&(Y>yt),Z,0)
        return Zb+lift+soft
    k.ground(-105,85,extra=ex,holes=lambda X,Y:(np.abs(X)<12)&(np.abs(Y-yt)<.6))
    headwall(k,yt,1)
    fence(k,[(float(x),yt-1,8.0+.0) for x in np.arange(-26,26.1,2)])
    k.forest(-103,82,lambda x,y:(abs(x)<15 and y>24) or (abs(x)<62+6*math.sin(y*.13) and -40<y<yt-4) or (abs(x)<40 and y>yt-6),n=800,mind=4.0,seed=21)
    camera(s,2400,1500,k=K); render(s,'out/end.png')
elif name in('over','under','up'):
    import lib; lib.PX=24
    if name=='over':
        k.ground(-60,70); overpass(k,4); roadfence(k,[(-60,-13.5),(13.5,70)])
        cl=lambda x,y:abs(x)<14.5 or(abs(x)<46 and -26<y<24)
    if name=='under':
        k.ground(-60,70,extra=lambda X,Y,Z:Z-np.where(np.abs(X)<9.3,0,trench(X,Y,0)),step=.4); culvert(k,0); roadfence(k,[(-60,-6),(6,70)])
        cl=lambda x,y:abs(x)<14.5 or(abs(x)<34 and abs(y)<12)
    if name=='up':
        k.ground(-60,70); ropebridge(k,0); roadfence(k,[(-60,70)],off=11.6)
        cl=lambda x,y:abs(x)<14.5 or(abs(x)<20 and abs(y)<3)
        for sx in(-1,1):
            for dy in(-3.4,3.2): put(k.con[(sx+3+int(dy))%7],(sx*18.3,dy,-.2),dy,1.05)
    k.forest(-58,68,cl,n=420,mind=4.0,seed=31)
    camera(s,2000,1000,cy=2,k=K); render(s,f'out/{name}.png')
