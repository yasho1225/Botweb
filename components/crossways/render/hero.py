from build import *
import sys
st=int(sys.argv[1]); K=float(sys.argv[2]); S=int(sys.argv[3]); s=reset(); k=Kit()
k.ground(-78,92)
def clear(x,y):
    a=abs(x)
    if a<14.5: return True
    if 15<y<56 and a<47-(4 if x>0 else 0): return True       # the words
    return a<46 and -30<y<=15                                 # room for the bridge
k.forest(-76,90,clear,n=640,mind=4.0,seed=5)
if st: overpass(k,st)
s.cycles.samples=S
if st==4: roadfence(k,[(-76,-13.5),(13.5,90)])
if False: # silhouette of the bridge, for cars to pass under
    s.render.film_transparent=True; s.cycles.samples=4
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.data.name.split('.')[0] not in('mound','hw','ww','vault'): bpy.data.objects.remove(o)
        elif o.type=='MESH' and o.data.name.startswith('box'): pass
    camera(s,2400,1400,k=K); render(s,'out/mask.png'); sys.exit()
camera(s,2400,1400,k=K)
if st and st<4: # only the part that changes
    r=s.render; r.use_border=True; r.use_crop_to_border=True; r.border_min_x=.5-640/2400; r.border_max_x=.5+640/2400; r.border_max_y=1-440/1400; r.border_min_y=1-1020/1400
render(s,f'out/hero{st}.png')
