"""What only the close pictures need: grass that is really grass, the picture on the big screen, and where things ended up, for the page."""
# ---- grass, wherever nothing else stands on the land
bpy.context.view_layer.update(); eye=o.matrix_world.translation.copy()
bm=bmesh.new(); bm.from_mesh(town.data); lands={i for i,m in enumerate(town.data.materials) if m and m.name.split('.')[0]=='land'}
bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in lands or min(v.co.z for v in f.verts)>.35],context='FACES'); om=D.meshes.new('others'); bm.to_mesh(om); bm.free(); others=link(D.objects.new('others',om)); others.hide_render=True
blade=D.meshes.new('blade'); R=random.Random(4); V=[];F=[]
for k in range(9):   # a tuft of nine
    a=R.uniform(0,6.28); x,y=R.uniform(-.05,.05),R.uniform(-.05,.05); L=R.uniform(.05,.12); be=R.uniform(.01,.06); w_=.0045; ux,uy=math.cos(a)*w_,math.sin(a)*w_; bx,by=-math.sin(a)*be,math.cos(a)*be; b0=len(V)
    V+=[(x-ux,y-uy,0),(x+ux,y+uy,0),(x-ux*.7+bx*.35,y-uy*.7+by*.35,L*.6),(x+ux*.7+bx*.35,y+uy*.7+by*.35,L*.6),(x+bx,y+by,L)]; F+=[(b0,b0+1,b0+3,b0+2),(b0+2,b0+3,b0+4)]
blade.from_pydata(V,[],F); bo=link(D.objects.new('blade',blade)); bo.location=(0,-999,0); bo.hide_render=True
def grass(n):
    c=n.ramp(n('ShaderNodeObjectInfo').outputs['Random'],[(0,'#33422f'),(.5,'#4b5a36'),(.85,'#6a6a3c'),(1,'#8a7a46')]); a=pbr(n,c,.7); t=n('ShaderNodeBsdfTranslucent',{0:c}).outputs[0]; return n('ShaderNodeMixShader',{0:.3,1:a,2:t}).outputs[0]
blade.materials.append(material('grass',grass))
if A.scene!='who':
    f_=o.matrix_world.to_quaternion()@Vector((0,0,-1)); f_.z=0; f_.normalize(); s_=Vector((-f_.y,f_.x,0)); hw=math.tan(c.angle/2)*A.w/A.h*1.12
    for near_,far_,den in((1.2,9,170),(9,20,75),(20,38,26)):
        q=[eye+f_*near_-s_*(near_*hw+.6),eye+f_*near_+s_*(near_*hw+.6),eye+f_*far_+s_*(far_*hw+.6),eye+f_*far_-s_*(far_*hw+.6)]; lawn=obj('lawn',[(p.x,p.y,0) for p in q],[(0,1,2,3)],None,False)
        T_=D.node_groups.new('g','GeometryNodeTree'); T_.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry'); T_.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry'); t=N(T_); ti=t('NodeGroupInput'); to_=t('NodeGroupOutput')
        d_=t('GeometryNodeDistributePointsOnFaces',{'Mesh':ti.outputs[0],'Density':float(den)}); oo=t('GeometryNodeObjectInfo'); oo.inputs[0].default_value=others; bb=t('GeometryNodeObjectInfo'); bb.inputs[0].default_value=bo
        px=t('GeometryNodeProximity',{0:oo.outputs['Geometry']},target_element='FACES'); cut=t('FunctionNodeCompare',{0:px.outputs['Distance'],1:.1},data_type='FLOAT',operation='LESS_THAN'); de=t('GeometryNodeDeleteGeometry',{0:d_.outputs[0],1:cut.outputs[0]},domain='POINT')
        rv=rand('FLOAT_VECTOR',(-.15,-.15,0),(.15,.15,6.28)); rs=rand('FLOAT',.6,1.35)
        ip=t('GeometryNodeInstanceOnPoints',{'Points':de.outputs[0],'Instance':bb.outputs['Geometry'],'Rotation':rv,'Scale':rs}); T_.links.new(ip.outputs[0],to_.inputs[0]); lawn.modifiers.new('l','NODES').node_group=T_
# ---- the big screen shows Afterlight, and lights the grass in front of it
def corners(P): 
    r_=[]
    for p in P: q=wv(s,o,p); r_.append([round(q.x,5),round(1-q.y,5)])
    return r_
bpy.context.view_layer.update(); W=s.render.resolution_x; spots={}
if A.scene=='board':
    i=info[str(ID['screen0'])]; W_,H_,Z_=i['size']; M=Matrix.Translation(Vector(i['c']))@Matrix.Rotation(math.radians(i['r']),4,'Z'); q=[M@Vector(p) for p in((-W_/2,-.03,Z_),(W_/2,-.03,Z_),(W_/2,-.03,Z_+H_),(-W_/2,-.03,Z_+H_))]
    im=D.images.load(os.path.abspath('../../public/botweb/screen-s.webp'))
    pm=obj('pic',q,[(0,1,2,3)],None,False); uv=pm.data.uv_layers.new(name='u')
    for l_,u_ in zip(uv.data,((0,0),(1,0),(1,1),(0,1))): l_.uv=u_
    pm.data.materials.append(material('pic',lambda n:n('ShaderNodeEmission',{0:n('ShaderNodeTexImage',{0:n('ShaderNodeUVMap',uv_map='u').outputs[0]},image=im).outputs[0],1:1.0}).outputs[0],False))
    D.materials['pic'].cycles.emission_sampling='FRONT'; spots['screen']=corners([q[3],q[2],q[1],q[0]])
    ga=area(tuple(M@Vector((0,-1.2,4))),tuple(M@Vector((0,-9,0))),6,260,'#ffb98a')
if A.scene=='who':
    for k in('school','foodbank','shelter','garden','hall'): i=info[str(ID[k])]; spots[k]=corners([Vector(i['c'])+Vector((0,0,i['size'][2]*.75))])[0]
if A.scene=='open':   # the foot and the tip of the hall, where the first view has to arrive, and the two clock faces: center, a step to the right, a step up
    spots['hall']=corners([Vector((.6,-.25,0)),Vector((.6,-.25,9.7))])
    for nm,rr in(('front',0),('side',-90)):
        M=Matrix.Translation((.6,-.25,0))@Matrix.Rotation(math.radians(rr),4,'Z'); spots[nm]=corners([M@Vector((0,-.76,5.32)),M@Vector((.36,-.76,5.32)),M@Vector((0,-.76,5.68))])
if A.scene in('yours','get'):
    i=info[str(ID['fit'])]; W_,D_,H_=i['size']; h_=2.65; M=Matrix.Translation(Vector(i['c']))@Matrix.Rotation(math.radians(i['r']),4,'Z'); y_=-D_/2-.2; spots['sign']=corners([M@Vector(p) for p in((-W_/2+.3,y_,h_-.48),(W_/2-.3,y_,h_-.48),(W_/2-.3,y_,h_-1.0),(-W_/2+.3,y_,h_-1.0))])
if not A.only: json.dump(spots,open(A.out.replace('.exr','.spots.json'),'w'))
