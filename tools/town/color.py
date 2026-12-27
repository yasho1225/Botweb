"""Light to picture: AgX, the way Blender does it, with a trace of glow round the lamps."""
import bpy, numpy as np, os, tempfile
from PIL import Image
def load(p):
    i=bpy.data.images.load(os.path.abspath(p)); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,'f4'); i.pixels.foreach_get(a); a=a.reshape(h,w,4)[::-1].copy(); bpy.data.images.remove(i); return a
def blur(a,r):
    from scipy.ndimage import gaussian_filter, zoom
    k=max(1,int(r//4)); h,w=a.shape[:2]; b=a[:h//k*k,:w//k*k].reshape(h//k,k,w//k,k,-1).mean((1,3)); b=gaussian_filter(b,(r/k,r/k,0)); return np.stack([np.asarray(Image.fromarray(b[...,c].astype('f4')).resize((w,h),Image.BICUBIC)) for c in range(b.shape[2])],-1)
def agx(a,exp=1.,look='AgX - Medium High Contrast'):
    s=bpy.context.scene; h,w=a.shape[:2]; i=bpy.data.images.new('x',w,h,alpha=False,float_buffer=True); i.colorspace_settings.name='Linear Rec.709'; q=np.ones((h,w,4),'f4'); q[...,:3]=np.maximum(a[...,:3]*exp,0); i.pixels.foreach_set(q[::-1].ravel()); v=s.view_settings; v.view_transform='AgX'; v.look=look; v.exposure=0; v.gamma=1; r=s.render.image_settings; r.file_format='TIFF'; r.color_depth='16'; r.color_mode='RGB'; p=tempfile.mktemp('.tif'); i.save_render(p,scene=s); bpy.data.images.remove(i); o=load(p)[...,:3]; os.remove(p); v.view_transform='Raw'; return o
def film(a,exp=1.,look='AgX - Medium High Contrast',glow=1.,h=None):
    a=a[...,:3]*exp; h=h or a.shape[0]; hi=np.minimum(np.maximum(a-1.5,0),8); return agx(a+glow*(.035*blur(hi,h*.006)+.018*blur(hi,h*.03)),1.,look)
