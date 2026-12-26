"""Turns light into a picture: glow round the lamps, a soft shoulder, a little contrast."""
import os
import bpy, numpy as np
from PIL import Image
def load(p):
    i=bpy.data.images.load(os.path.abspath(p)); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,'f4'); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1,:,:3].copy()
def blur(a,r):
    k=max(1,int(r//4)); h,w=a.shape[:2]; b=np.stack([np.asarray(Image.fromarray(a[...,c]).resize((max(1,w//k),max(1,h//k)),Image.BOX)) for c in range(3)],-1); s=r/k
    x=np.arange(-int(3*s),int(3*s)+1); g=np.exp(-x*x/(2*s*s)); g/=g.sum()
    for ax in(0,1): b=np.apply_along_axis(lambda v:np.convolve(np.pad(v,len(x)//2,'edge'),g,'valid'),ax,b)
    return np.stack([np.asarray(Image.fromarray(b[...,c].astype('f4')).resize((w,h),Image.BICUBIC)) for c in range(3)],-1)
def film(a,exp=1.0):
    h=a.shape[0]; hi=np.maximum(a-.9,0); hi=np.minimum(hi,8); a=a+.10*blur(hi,h*.008)+.07*blur(hi,h*.035)+.03*blur(hi,h*.1); a=a*exp
    # soft shoulder, applied to brightness so warm lights keep their color
    m=a.max(-1,keepdims=True); t=np.where(m>.55,.55+.45*(1-np.exp(-(m-.55)/.45)),m); a=a*t/np.maximum(m,1e-6); a=a+(np.clip(m-1.6,0,8)/14)*(1-a)
    l=a@np.array([.21,.72,.07],'f4'); a=np.clip(l[...,None]+(a-l[...,None])*1.12,0,1); s=np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055); return s+.10*(s-.42)*s*(1-s)*4
