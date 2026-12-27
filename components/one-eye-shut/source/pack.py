"""Turns baked light into the web files. Run it after build.py: python pack.py A B C D E G"""
import numpy as np,sys,os,shutil
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
H=os.path.dirname(os.path.abspath(__file__));O=H+'/out/';W=H+'/../../../public/one-eye-shut/';MAX=1.6
for c in sys.argv[1:]:
    z=np.load(f'{O}{c}.npz');sun=z['sun'].astype(np.float32);amb=z['amb'].astype(np.float32)
    m=(amb.sum(2)>1e-5).astype(np.float32);k=gaussian_filter(m,1.3)+1e-6
    amb=np.stack([gaussian_filter(amb[...,i]*m,1.3)/k for i in range(3)],2)*m[...,None]
    S=sun.shape[0];up=np.stack([np.asarray(Image.fromarray(amb[...,i]).resize((S,S),Image.BILINEAR)) for i in range(3)],2)
    t=sun+up;print(c,'max',np.percentile(t[t>0],99.5),'lit',np.median(t[sun[...,0]>.3]),'shade',np.median(t[(sun[...,0]<.02)&(t[...,0]>0)]))
    e=t.max(2)<2e-3;ix=distance_transform_edt(e,return_distances=False,return_indices=True);t=t[ix[0],ix[1]] # no black next to a picture's edge
    im=Image.fromarray(((np.clip(t/MAX,0,1)**(1/2.2))*255+.5).astype(np.uint8))
    im.save(f'{W}light-{c}.webp',quality=84,method=4)
    if c!='G': im.resize((1536,1536),Image.LANCZOS).save(f'{W}light-{c}-s.webp',quality=82,method=4)
    print(os.path.getsize(f'{W}light-{c}.webp')//1024,'KB')
for f in ('yard.bin','yard.json'):
    if os.path.exists(O+f): shutil.copy(O+f,W+f)
