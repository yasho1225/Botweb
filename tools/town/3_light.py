import sys
import os
import bpy,time,numpy as np; from lib import *
mode,N,SP=sys.argv[-3],int(sys.argv[-2]),int(sys.argv[-1])
bpy.ops.wm.open_mainfile(filepath=os.getcwd()+'/work/uv.blend'); D=bpy.data.objects; s=bpy.context.scene; c=s.cycles; c.samples=SP; c.use_adaptive_sampling=False; c.diffuse_bounces=3; c.max_bounces=3; c.sample_clamp_indirect=4
im=bpy.data.images.new('im',N,N,alpha=False,float_buffer=True)
for m in bpy.data.materials:
    m.use_nodes=True; n=m.node_tree.nodes; n.clear(); d=n.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.62,.62,.62,1); o=n.new('ShaderNodeOutputMaterial'); add=d
    if mode=='spill' and m.name in('glass','screen'):
        e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=6 if m.name=='glass' else 1.6; a=n.new('ShaderNodeAddShader'); m.node_tree.links.new(d.outputs[0],a.inputs[0]); m.node_tree.links.new(e.outputs[0],a.inputs[1]); add=a
    m.node_tree.links.new(add.outputs[0],o.inputs[0]); t=n.new('ShaderNodeTexImage'); t.image=im; n.active=t
def sun(v,e,ang):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=ang; o=bpy.data.objects.new('s',l); o.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
if mode=='sun': world('#000000',0); sun((-6.4,-3.5,3.7),3.14,.03)
if mode=='back': world('#000000',0); sun((-6.6,3.4,2.9),3.6,.03)
if mode=='sky': world('#ffffff',1)
if mode=='spill': world('#000000',0)
def bake(names,hidden,clear):
    for o in D: o.hide_render=o.name in hidden
    bpy.ops.object.select_all(action='DESELECT')
    for n in names: D[n].select_set(True)
    bpy.context.view_layer.objects.active=D[names[0]]
    t=time.time(); bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=3,margin_type='EXTEND',use_clear=clear); print(names,round(time.time()-t),'s',flush=True)
bake(['town_a','town_t'],['town_b','town_t2'],True)
bake(['town_b','town_t2'],['town_t'],False)
a=np.empty(N*N*4,'f'); im.pixels.foreach_get(a); a=a.reshape(N,N,4)[::-1,:,0]; np.save(f'work/{mode}.npy',a.astype('f2')); print(mode,'max',a.max(),np.percentile(a,[50,90,99]))
