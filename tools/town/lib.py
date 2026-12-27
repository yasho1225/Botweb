import bpy, bmesh, math, random, sys, os, time
from mathutils import Vector, noise
def rgb(h): 
    f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in (1,3,5))+(1,)
def reset(w,h,samples=96,transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True
    try: c.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print('no oidn',e)
    c.max_bounces=12; c.transmission_bounces=8; c.glossy_bounces=4; c.diffuse_bounces=4; c.volume_bounces=1; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent; s.view_settings.view_transform='Standard'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; return s
def world(col,k): 
    n=bpy.context.scene.world.node_tree.nodes['Background']; n.inputs[0].default_value=rgb(col); n.inputs[1].default_value=k
def area(loc,look,size,energy,col='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=energy; l.color=rgb(col)[:3]; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def camera(loc,look,lens=85):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o
def obj(name,verts,faces,mat=None,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata(verts,[],faces); m.update(); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o)
    if smooth: 
        for p in m.polygons: p.use_smooth=True
    if mat: m.materials.append(mat)
    return o
def mat(name): 
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def render(path): 
    t=time.time(); bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True); print(path,round(time.time()-t,1),'s',flush=True)
