import os
import bpy,time
bpy.ops.wm.open_mainfile(filepath=os.getcwd()+'/work/town.blend'); D=bpy.data.objects
t2=D['town_t'].copy(); t2.data=t2.data.copy(); t2.name='town_t2'; bpy.context.collection.objects.link(t2)

import numpy as np
def shrink():
    for o in obs:
        me=o.data; L=me.uv_layers[0].data; k=[{'leaf':.42,'trim':.62,'wall':.9,'land':.9,'letter':.15,'coat':.5,'cloth':.5,'skin':.4}.get(m.name.split('.')[0],1)*{'town_b':2.1}.get(o.name,1) for m in me.materials]
        uv=np.empty(len(L)*2,'f'); L.foreach_get('uv',uv); uv=uv.reshape(-1,2)
        for p in me.polygons:
            q=k[p.material_index]
            if q!=1: uv[p.loop_start:p.loop_start+p.loop_total]*=q
        L.foreach_set('uv',uv.ravel())
    me=D['town_a'].data; f=np.empty(len(me.vertices)*3,'f'); me.attributes['_info'].data.foreach_get('vector',f); far=f.reshape(-1,3)[:,0]<0
    co=np.empty(len(me.vertices)*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); far|=(abs(co[:,0])>46.5)|(abs(co[:,1])>42.5)
    L=me.uv_layers[0].data
    for p in me.polygons:
        if all(far[v] for v in p.vertices):
            c=sum((L[i].uv for i in p.loop_indices),L[0].uv*0)/p.loop_total
            for i in p.loop_indices: L[i].uv=c+(L[i].uv-c)*.03
t=time.time(); obs=[D[n] for n in('town_a','town_t','town_b','town_t2')]
bpy.ops.object.select_all(action='DESELECT')
for o in obs:
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='lm'); o.select_set(True)
bpy.context.view_layer.objects.active=obs[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0,area_weight=0,correct_aspect=False,scale_to_bounds=False); print('proj',time.time()-t,flush=True)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT'); shrink(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.pack_islands(rotate=True,margin_method='ADD',margin=.0003,shape_method='CONCAVE'); print('pack',time.time()-t,flush=True)
bpy.ops.object.mode_set(mode='OBJECT')
import numpy as np
a=0;l3=0
for o in obs:
    me=o.data; uv=np.empty(len(me.loops)*2,'f'); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
    for p in me.polygons:
        q=uv[p.loop_start:p.loop_start+p.loop_total]; x,y=q[:,0],q[:,1]; a+=abs(np.dot(x,np.roll(y,1))-np.dot(y,np.roll(x,1)))/2; l3+=p.area
print('used',a)
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/work/uv.blend')
