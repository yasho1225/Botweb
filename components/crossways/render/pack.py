import sys
from PIL import Image, ImageEnhance
import numpy as np, os
O='../../../public/crossways/'; I='./out/'
def lift(im): 
    a=np.asarray(im.convert('RGB')).astype('f')/255; a=np.clip(a*1.07,0,1); a=a**.96
    return Image.fromarray((np.clip(a,0,1)*255).astype('u1'))
def out(im,n,q=78): im.save(O+n,quality=q,method=6); print(n,im.size,os.path.getsize(O+n)//1024)
def pic(a,b,q=76,size=None):
    if not os.path.exists(I+a): return print('missing',a)
    im=lift(Image.open(I+a)); 
    if size: im=im.resize(size,Image.LANCZOS)
    out(im,b,q)
pic('hero0.png','hero.webp',66,(2640,1540)); pic('hero4.png','hero-4.webp',66,(2640,1540))
for i in(1,2,3): pic(f'hero{i}.png',f'hero-{i}.webp',72,(1280,580))
pic('three.png','three.webp',68); pic('end.png','end.webp',70); pic('verge.png','verge.webp',74); pic('verge2.png','verge-2.webp',74)
for n in('over','under','up'): pic(n+'.png',f'way-{n}.webp',72)
for a,b in(('tile','tile'),('tilef','tile-fence')):
    p=I+a+'.png'
    if os.path.exists(p) and Image.open(p).size==(2400,1501):
        x=np.asarray(lift(Image.open(p))).astype('f'); N=1287; m=1501-N; w=np.linspace(0,1,m)[:,None,None]
        y=x[:N].copy(); y[:m]=x[:m]*w+x[N:N+m]*(1-w); im=Image.fromarray(y.astype('u1'))
        if a=='tilef': 
            z=np.zeros_like(y); z[:,1340:1560]=y[:,1340:1560]; im=Image.fromarray(y.astype('u1')).crop((1350,0,1550,N))
        out(im,b+'.webp',72)
if os.path.exists(I+'three-mask.png'):
    m=Image.open(I+'three-mask.png'); print(m.size)
    m.crop((0,1025-260,300,1025+180)).save(O+'mask-over.webp',quality=60); m.crop((0,1025-780,300,1025-700)).save(O+'mask-up.webp',quality=70)
import glob
for f in glob.glob(I+'car-*.png'):
    a=np.asarray(Image.open(f)).astype('f').copy(); r=np.ones(a.shape[1]); r[-42:]=np.linspace(1,0,42)**.8; a[...,3]*=r; a=Image.fromarray(a.astype('u1')); a.resize((a.width*3//4,a.height*3//4),Image.LANCZOS).save(O+os.path.basename(f).replace('png','webp'),quality=82)
C='./cams/'
Image.open(C+'deer-buck-night-sacramento-nwr.jpg').convert('RGB').save(O+'cam-deer.webp',quality=56); Image.open(C+'black-bear-night-rogue-08.jpg').convert('RGB').save(O+'cam-bear.webp',quality=52)
r=np.random.RandomState(2); a=np.zeros((400,400))
for s in(200,100,50): a+=np.asarray(Image.fromarray(r.rand(s,s).astype('f')).resize((400,400),Image.BICUBIC))/3
al=np.clip((a-.30)*9,.12,1); Image.fromarray(np.dstack([np.full((400,400,3),255,'u1'),(al*255).astype('u1')])).save(O+'worn.webp',quality=50)
print(sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
