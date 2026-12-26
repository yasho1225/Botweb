import os
import bpy,json,gzip,numpy as np
bpy.ops.wm.open_mainfile(filepath=os.getcwd()+'/work/uv.blend'); D=bpy.data.objects
S=100.0  # cm; far land is 200 m out and fits a 16 bit number
def grab(n):
    me=D[n].data; me.calc_loop_triangles(); nl=len(me.loops)
    co=np.empty(len(me.vertices)*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    f=np.empty(len(me.vertices)*3,'f'); me.attributes['_info'].data.foreach_get('vector',f); f=f.reshape(-1,3)
    vi=np.empty(nl,'i'); me.loops.foreach_get('vertex_index',vi); uv=np.empty(nl*2,'f'); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
    tr=np.empty(len(me.loop_triangles)*3,'i'); me.loop_triangles.foreach_get('loops',tr)
    p=co[vi]; row=np.column_stack([np.round(p[:,0]*S),np.round(p[:,2]*S),np.round(-p[:,1]*S),np.round(uv[:,0]*16383),np.round(uv[:,1]*16383),np.maximum(f[vi,0],0)+256*0,f[vi,1]]).astype('i4')
    u,inv=np.unique(row,axis=0,return_inverse=True); return u,inv.ravel()[tr]
out=[];meta=[];
for g in(['town_a','town_b'],['town_t'],['town_t2']):
    U=[];I=[];b=0
    for n in g: u,i=grab(n); U.append(u); I.append(i+b); b+=len(u)
    U=np.concatenate(U); I=np.concatenate(I)
    # order vertices by first use so the index stream compresses
    first=np.full(len(U),-1,'i8'); q,pos=np.unique(I,return_index=True); order=q[np.argsort(pos)]; first[order]=np.arange(len(order)); U=U[order]; I=first[I]
    meta.append([len(U),len(I)]); out.append((U,I))
blob=b''
for U,I in out:
    # each number is kept as its distance from the one before, low bytes first and then high bytes: a third smaller once zipped
    near=lambda a,n: (np.diff(a.astype('i8'),prepend=0,axis=0)&(1<<8*n)-1).astype('<u%d'%n)
    split=lambda a,n: np.frombuffer(a.astype('<u%d'%n).tobytes(),'u1').reshape(-1,n).T.tobytes()
    for c in range(5): blob+=split(near(U[:,c],2),2)
    blob+=U[:,5].astype('u1').tobytes()+U[:,6].astype('u1').tobytes()+split(near(I,4),4)
gz=gzip.compress(blob,9); open('../../public/botweb/town.bin','wb').write(gz); print(meta,len(blob),len(gz))
info=json.load(open('work/info.json')); json.dump({'meta':meta,'scale':S,'signs':json.load(open('work/signs.json')),'buildings':[[int(k),v['name'],[round(q,2) for q in v['c']],[round(q,2) for q in v['size']],round(v['r'],1)] for k,v in info.items()]},open('../../lib/town.json','w'),separators=(',',':'))
