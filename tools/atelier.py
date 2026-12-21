"""Create editable furniture and light fittings in Blender. Run in background.
Objects in each collection share their origin. The compact runtime meshes are
exported in metres, Y up, +Z towards the viewer. No runtime Blender dependency."""
import bpy, bmesh, math, struct, json, sys
from math import sin,cos,pi,copysign
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.render.engine='CYCLES'
sets={}
paints={'seat':0x216470,'cord':0x173e46,'walnut':0x79452b,'bronze':0xc99354,'dark':0x202935,'steel':0xb4bfc6,'glaze':0xf1e1c1,'latte':0x8a4425,'foam':0xffdeb0,'warm':0xffc979,'cyanGlow':0x5bd4ea,'rubber':0x1b1a22,'pastry':0xca6825,'crust':0xe9a149,'enamel':0x225152}
for name,col in paints.items():
 m=bpy.data.materials.new(name);m.use_nodes=True
 rgb=tuple(((col>>s&255)/255)**2.2 for s in (16,8,0))+(1,)
 m.diffuse_color=rgb
 b=m.node_tree.nodes.get('Principled BSDF')
 b.inputs['Base Color'].default_value=rgb
 b.inputs['Metallic'].default_value=.78 if name in ('steel','bronze') else 0
 b.inputs['Roughness'].default_value=.31 if name in ('steel','bronze','glaze') else .62

def begin(k):
 global col
 col=bpy.data.collections.new(k)
 sc.collection.children.link(col);sets[k]=col
def xyz(v):return (v[0],-v[2],v[1])
def assign(o,m):
 for c in list(o.users_collection):c.objects.unlink(o)
 col.objects.link(o)
 o.name=col.name+' | '+m
 o.data.materials.append(bpy.data.materials[m])
 return o
def surface(pts,faces,m,orient=True):
 mesh=bpy.data.meshes.new(col.name+' '+m)
 mesh.from_pydata([xyz(p) for p in pts],[],faces);mesh.update()
 if orient:
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(mesh);bm.free()
 for p in mesh.polygons:p.use_smooth=True
 return assign(bpy.data.objects.new(col.name,mesh),m)
def block(c,d,r,m,tilt=0,n=3):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(c));o=assign(bpy.context.object,m)
 for v in o.data.vertices:
  v.co.x*=d[0];v.co.y*=d[2];v.co.z*=d[1]
 o.rotation_euler[0]=tilt
 for p in o.data.polygons:p.use_smooth=True
 b=o.modifiers.new('Edge softening','BEVEL');b.segments=n;b.width=r;b.harden_normals=True
 w=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');w.keep_sharp=True
 return o
def turn(c,rings,m,N=28,flute=0):
 pts=[];faces=[]
 for j,(y,r) in enumerate(rings):
  for i in range(N):
   a=2*pi*i/N;rr=r+flute*cos(2*pi*i/3)
   pts.append((c[0]+rr*sin(a),c[1]+y,c[2]+rr*cos(a)))
   if j:
    t=j*N+i;u=j*N+(i+1)%N;faces.append((t-N,u-N,u,t))
 faces+=[tuple(reversed(range(N))),tuple(range(len(pts)-N,len(pts)))]
 return surface(pts,faces,m)
def pipe(points,r,m,closed=False,n=1):
 # Sample true cubic splines in the editable source.
 data=bpy.data.curves.new('Sweep','CURVE');data.dimensions='3D';data.bevel_depth=r
 data.resolution_u=3;data.bevel_resolution=n;data.use_fill_caps=True
 spline=data.splines.new('BEZIER' if len(points)>2 else 'POLY')
 if len(points)==2:
  spline.points.add(1)
  for p,v in zip(spline.points,points):p.co=(*xyz(v),1.)
 else:
  spline.bezier_points.add(len(points)-1)
  for p,v in zip(spline.bezier_points,points):
   p.co=xyz(v);p.handle_left_type=p.handle_right_type='AUTO'
 spline.use_cyclic_u=closed
 return assign(bpy.data.objects.new('Sweep',data),m)
def ring(c,r,t,m,N=16):
 return pipe([(c[0]+r*sin(2*i*pi/N),c[1],c[2]+r*cos(2*i*pi/N)) for i in range(N)],t,m,True,0)
def form(c,d,m,power=.34,puff=.025,piping=True,tuft=False,tilt=0,pillow=False):
 # Squared ellipsoid, softened perimeter, compressed seams and tuft dimples.
 pts=[];faces=[]
 N=32;M=16
 pw=lambda f,p:copysign(abs(f)**p,f)
 def coord(t,a):
  h=pw(sin(t),power);u=pw(cos(t)*cos(a),power);v=pw(cos(t)*sin(a),power)
  u*=1-.026*math.exp(-h*h*180);v*=1-.026*math.exp(-h*h*180)
  if pillow:
   v*=1-.34*u*u-.31*h*h;v+=.033*sin(14*u+4*h)*abs(h)**5
   h*=.94+.17*u*u
   u*=.96+.15*h*h
  if tuft and v>0:
   v-=.32*sum(math.exp(-((u-dx)**2+(h-.14)**2)*15) for dx in [-.48,0,.48])*v
  x,y,z=u*d[0]/2,h*d[1]/2,v*d[2]/2
  y+=puff*h*(1-u*u)*(1-v*v)
  return (x+c[0],c[1]+y*cos(tilt)-z*sin(tilt),c[2]+z*cos(tilt)+y*sin(tilt))
 for j in range(1,M):
  for i in range(N):
   pts.append(coord(pi*(j/M-.5),2*pi*i/N))
   if j>1:
    k=(j-1)*N+i;l=(j-1)*N+(i+1)%N
    faces.append((k-N,k,l,l-N))
 for s in [0,1]:
  base=s*(M-2)*N;ix=len(pts);pts.append(coord(pi*(s-.5),0))
  for i in range(N):faces.append((ix,base+i,base+(i+1)%N))
 surface(pts,faces,m)
 if piping:pipe([coord(.031,i*2*pi/N) for i in range(N)],.0042,'cord',True,0)
def arcback(office):
 W=.318 if office else .327
 pts=[];faces=[]
 for i in range(25):
  a=(i-12)*.106
  for j in range(13):
   b=j*2*pi/12
   y=(.855 if office else .852)+(.276 if office else .165)*copysign(abs(sin(b))**.42,sin(b))-.078*(1-cos(a))
   rad=.037*copysign(abs(cos(b))**.58,cos(b))
   pts.append(((W+rad)*sin(a),y,-.326+(.247+rad)*(1-cos(a))-rad-.153*(y-.8)))
   if i and j<12:
    p=i*13+j;faces.append((p-13,p-12,p+1,p))
 faces.extend([tuple(range(12)),tuple(range(24*13,24*13+12))])
 surface(pts,faces,'seat' if office else 'walnut')
 for sign in [-1,1]:
  pipe([(sign*.262,.391,-.215),(sign*.268,.529,-.232),(sign*.252,.778,-.258)],.022,'dark' if office else 'walnut')
for office in [False,True]:
 begin('taskChair' if office else 'bistroChair')
 form((0,.459,0),(.631,.134,.579),'seat',.46,.012)
 arcback(office)
 if office:
  block((0,.365,0),(.454,.087,.363),.033,'dark')
  turn((0,0,0),[(.08,.069),(.18,.056),(.22,.046),(.33,.046)],'steel',16)
  for i in range(5):
   u=sin(i*pi*.4);v=cos(i*pi*.4)
   pipe([(0,.165,0),(.205*u,.14,.205*v),(.313*u,.098,.313*v)],.027,'dark')
   o=turn((0,0,0),[(-.035,.044),(-.029,.054),(.029,.054),(.035,.044)],'rubber',12)
   o.location=xyz((u*.314,.054,v*.314));o.rotation_euler=(pi/2,0,i*pi*.4+pi*.5)
  for s in [-1,1]:
   pipe([(s*.22,.366,.018),(s*.329,.421,.015),(s*.336,.663,.011)],.024,'steel')
   block((s*.336,.677,.018),(.073,.047,.308),.023,'dark')
  for i in range(6):
   pipe([(.282*sin(a*.12),.717+i*.053-.037*(1-cos(a*.12)),-.372-.008*i+.244*(1-cos(a*.12))) for a in range(-7,8)],.004,'cord',False,0)
 else:
  form((0,.383,0),(.619,.061,.561),'walnut',.45,.001,False)
  for s in [-1,1]:
   for z in [-1,1]:
    pipe([(s*.269,.015,.25*z),(s*.231,.246,.217*z),(s*.214,.398,.197*z)],.028,'walnut')
    turn((s*.266,0,.248*z),[(0,.022),(.008,.031),(.051,.03)],'bronze',12)
   pipe([(s*.236,.229,-.219),(s*.271,.223,0),(s*.236,.229,.219)],.011,'bronze')
  form((0,.86,-.263),(.461,.287,.098),'seat',.48,.006,False,False,-.132)
begin('seatPad');form((0,0,0),(1,.217,.882),'seat',.32,.023)
begin('backPad');form((0,0,0),(1,.616,.308),'seat',.43,.024,False,True,-.147)
# Follow the outside perimeter of the gusset around the padded face.
pipe([(.471*copysign(abs(cos(a))**.42,cos(a)),.291*copysign(abs(sin(a))**.42,sin(a)),.082-.041*sin(a)) for a in [i*pi/16 for i in range(32)]],.0032,'seat',True,0)
begin('armPad');form((0,0,0),(.242,.717,1.09),'seat',.32,.025)
begin('throw');form((0,0,0),(.523,.524,.309),'seat',.64,.011,False,False,0,True)
begin('pendant')
turn((0,0,0),[(.005,.295),(.017,.298),(.048,.287),(.093,.263),(.15,.224),(.186,.184),(.224,.124),(.242,.069),(.259,.056),(.289,.053)],'dark',36)
ring((0,.007,0),.29,.01,'bronze')
turn((0,0,0),[(-.025,.029),(-.018,.148),(-.009,.227),(.003,.281)],'warm',28)
turn((0,0,0),[(.248,.051),(.265,.059),(.281,.061),(.289,.04),(.352,.038),(.36,.026)],'bronze',24)
for h in [.29,.311,.336]:ring((0,h,0),.04,.004,'dark',10)
begin('ceramic')
turn((0,0,0),[(.003,.054),(.012,.057),(.017,.07),(.025,.094),(.034,.099),(.036,.098),(.029,.068),(.018,.046)],'glaze',28)
turn((0,0,0),[(.016,.029),(.021,.036),(.031,.044),(.044,.05),(.063,.053),(.102,.056),(.116,.055),(.119,.052),(.116,.05),(.085,.049)],'glaze',32)
pipe([(.05,.101,0),(.077,.1,0),(.083,.082,0),(.066,.058,0),(.047,.052,0)],.0065,'glaze')
turn((0,0,0),[(.1,.049),(.11,.051),(.111,.048)],'latte',32)
for k in range(4):
 z=.013-k*.012;r=.012+k*.005
 pipe([(-r,.112,z),(-r*.66,.112,z-.008),(0,.112,z+.001),(r*.66,.112,z-.008),(r,.112,z)],.0027,'foam',False,0)
pipe([(0,.112,-.028),(0,.112,.028)],.0019,'foam')
begin('planter')
turn((0,0,0),[(.015,.214),(.035,.245),(.071,.257),(.25,.304),(.46,.32),(.501,.319),(.528,.304),(.531,.282),(.497,.273)],'glaze',96,.004)
turn((0,0,0),[(0,.219),(.035,.239),(.048,.243)],'bronze')
ring((0,.502,0),.316,.009,'bronze')
turn((0,0,0),[(.49,.273),(.512,.284)],'walnut')
begin('espresso')
block((0,.103,0),(1.219,.138,.60),.051,'steel')
block((0,.339,-.181),(1.145,.48,.211),.063,'enamel')
block((0,.598,-.006),(1.245,.253,.628),.061,'steel')
block((0,.61,.291),(1.14,.165,.058),.029,'enamel')
for i in range(25):
 x=(i-12)*.041
 pipe([(x,.175,-.068),(x,.175,.274)],.0055,'dark',False,0)
for s in [-1,1]:
 x=s*.293
 turn((x,0,.138),[(.357,.066),(.362,.089),(.382,.092),(.395,.086),(.402,.1),(.446,.1),(.477,.109)],'bronze')
 for side in [-1,1]:pipe([(x,.381,.131),(x+side*.034,.352,.134),(x+side*.036,.332,.133)],.009,'steel')
 pipe([(x,.396,.194),(x+.022,.39,.32)],.019,'steel')
 pipe([(x+.021,.39,.295),(x+.056,.381,.486)],.026,'rubber')
 pipe([(s*.531,.511,.183),(s*.545,.402,.245),(s*.495,.237,.371)],.013,'steel')
 for i in range(5):
  block((x+(i-2)*.054,.601,.325),(.032,.023,.02),.006,'warm' if i%3 else 'cyanGlow',n=2)
 for r,y,m in [(.062,.33,'bronze'),(.049,.35,'glaze')]:
  o=turn((0,0,0),[(0,r),(.016,r)],m,20);o.location=xyz((0 if s>0 else -.49,.614,y));o.rotation_euler.x=pi/2
 pipe([((0 if s>0 else -.49)-.022,.627,.368),((0 if s>0 else -.49)+.002,.603,.368)],.003,'rubber')
 pipe([(s*.56,.717,.215),(s*.559,.778,.222),(s*.559,.785,-.24),(s*.56,.721,-.256)],.011,'bronze')
pipe([(-.557,.778,-.223),(.557,.778,-.223)],.011,'bronze')
begin('towerCore')
# Faceted structural post with concentric footings, under-plant tray and ribs.
turn((0,0,0),[(-.099,.316),(.096,.284),(.146,.21),(.398,.163),(3.58,.163),(3.71,.24),(3.92,.468),(4.06,.758),(4.18,.807)],'dark',36)
for i in range(10):
 a=i*pi/5
 pipe([(.171*sin(a),.26,.171*cos(a)),(.171*sin(a),3.602,.171*cos(a)),(.235*sin(a),3.773,.235*cos(a)),(.595*sin(a),4.02,.595*cos(a))],.016,'bronze',False,0)
for y,r in [(3.59,.175),(3.68,.232),(4.071,.768),(4.129,.793)]:
 ring((0,y,0),r,.018,'bronze')
turn((0,0,0),[(4.091,.773),(4.105,.79)],'warm',28)
begin('runner')
block((0,.21,0),(1.18,.283,2.938),.112,'rubber',n=4)
block((0,.352,.024),(.89,.092,2.758),.041,'dark')
block((0,.282,-1.22),(1.181,.259,.536),.096,'dark')
block((0,1.398,-1.108),(1.212,.461,.192),.079,'dark',-.336,4)
block((0,1.233,-.943),(.812,.101,.182),.042,'rubber',-.11,3)
for s in [-1,1]:
 block((s*.512,.339,.029),(.155,.109,2.789),.049,'steel')
 block((s*.507,.398,.03),(.115,.009,2.715),.004,'rubber')
 for z in [-1.153,1.172]:block((s*.462,.05,z),(.154,.1,.396),.038,'rubber')
 pipe([(s*.53,.301,-.904),(s*.53,.566,-.967),(s*.54,1.093,-1.136),(s*.53,1.36,-1.163)],.063,'steel')
 pipe([(s*.505,1.285,-1.025),(s*.533,1.187,-.847),(s*.516,1.118,-.532),(s*.505,1.078,-.253)],.054,'rubber',False,2)
 for k in range(3):
  pipe([(s*.52,1.121+k*.013,-.564-k*.06),(s*.522,1.131+k*.013,-.616-k*.06)],.055,'steel',False,2)
 for k in range(3):
  block((s*(.318+.076*k),1.413,-.993),(.053,.025,.013),.006,'cyanGlow' if k!=2 else 'warm',-.336,2)
 block((s*.19,1.282,-.899),(.18,.035,.067),.013,'dark')
 block((s*.19,1.308,-.898),(.119,.016,.027),.005,'steel')
turn((0,1.26,-.904),[(0,.059),(.034,.061),(.048,.053)],'pastry',20)
begin('freeWeight')
pipe([(-.153,0,0),(.153,0,0)],.03,'steel',False,2)
for s in [-1,1]:
 for start,end,r,m in [(.094,.111,.054,'bronze'),(.106,.209,.151,'rubber'),(.207,.218,.066,'steel'),(.218,.221,.05,'dark')]:
  ob=turn((0,0,0),[(start,r*.88),(start+.001,r),(end-.001,r),(end,.87*r)],m,10 if m=='rubber' else 16)
  ob.rotation_euler.y=s*pi/2
begin('grinder')
block((0,.041,.031),(.327,.081,.462),.028,'dark')
block((0,.294,-.065),(.265,.496,.237),.065,'enamel')
turn((0,0,0),[(.434,.125),(.472,.171),(.506,.187),(.544,.17),(.56,.155)],'bronze')
turn((0,0,0),[(.562,.094),(.616,.111),(.699,.186),(.849,.201),(.858,.193)],'latte',32)
turn((0,0,0),[(.852,.212),(.88,.202),(.901,.057),(.921,.051)],'dark')
for i in range(3):ring((0,.593+i*.021,0),.103+i*.014,.008,'steel')
pipe([(0,.46,.101),(0,.409,.177),(0,.358,.192)],.035,'steel')
turn((0,0,.142),[(.081,.058),(.092,.078),(.232,.092),(.235,.084),(.19,.079)],'steel')
block((0,.346,.062),(.099,.052,.028),.009,'dark')
block((0,.346,.08),(.063,.025,.01),.004,'cyanGlow')
begin('croissant')
pts=[];faces=[]
for j in range(45):
 u=j/44;t=(u-.5)*2.54;r=.011+.061*(sin(u*pi)**1.33)*(.86+.14*cos(2*pi*8*u))
 for i in range(12):
  a=i*pi/6;pts.append(((.127+r*cos(a))*sin(t),.056+r*.82*sin(a),.074-(.124+r*cos(a))*cos(t)))
  if j:
   p=j*12+i;q=j*12+(i+1)%12;faces.append((p-12,q-12,q,p))
faces.extend([tuple(range(12)),tuple(range(528,540))]);surface(pts,faces,'pastry')
for j in [6,11,16,22,28,33,38]:
 u=j/44;t=(u-.5)*2.54;r=.011+.061*sin(u*pi)**1.33
 pipe([((.127+r*cos(a))*sin(t),.056+r*.818*sin(a),.074-(.124+r*cos(a))*cos(t)) for a in [.1,.53,1.03,1.53,2.03,2.53,3]],.0038,'crust',False,0)
# Evaluate modifiers, split loop normals and use a metre-based box projection.
# Store coordinates quantized to 1/7500 m, signed UVs in 1/4096 metres.
bpy.context.view_layer.update()
graph=bpy.context.evaluated_depsgraph_get()
payload=bytearray();manifest={}
def append(data):
 off=len(payload);payload.extend(data);payload.extend(bytes(-len(payload)%4));return [off,len(data)]
def point(v):return (v.x,v.z,-v.y)
for name,collection in sets.items():
 mats={}
 for obj in collection.objects:
  ob=obj.evaluated_get(graph);mesh=ob.to_mesh()
  mesh.calc_loop_triangles();w=ob.matrix_world;nmat=w.to_3x3().inverted().transposed()
  lookup,idx=mats.setdefault(obj.data.materials[0].name,({},[]))
  ns=mesh.corner_normals
  for tri in mesh.loop_triangles:
   normal=nmat@tri.normal;axis=max(range(3),key=lambda i:abs(normal[i]))
   for loop in tri.loops:
    p=w@mesh.vertices[mesh.loops[loop].vertex_index].co
    n=(nmat@ns[loop].vector).normalized()
    uv=((p.y,p.z),(p.x,p.z),(p.x,p.y))[axis]
    key=tuple(round(x*7500) for x in point(p))+tuple(round(x*127) for x in point(n))+tuple(round(x*4096) for x in uv)
    idx.append(lookup.setdefault(key,len(lookup)))
  ob.to_mesh_clear()
 parts={}
 for mat,(verts,idx) in mats.items():
  assert len(verts)<65536
  blob=b''.join(struct.pack('<3h3bx2h',*v) for v in verts)
  parts[mat]={'vertices':append(blob),'faces':append(struct.pack('<%dH'%len(idx),*idx))}
 manifest[name]=parts
 print(name,sum(len(v[1])//3 for v in mats.values()),'triangles')
hdr=json.dumps(manifest,separators=(',',':')).encode();hdr+=b' '*((-len(hdr))%4)
(root/'build/atelier/parts.bin').write_bytes(struct.pack('<I',len(hdr))+hdr+payload)
# Display the models in a tidy grid when the source is opened in Blender.
for i,c in enumerate(sets.values()):
 for o in c.objects:
  o.location.x+=(i%4-1.5)*1.8;o.location.y+=(i//4-1)*1.85
bpy.ops.object.select_all(action='DESELECT')
sc.render.filepath='//build/atelier/contact.png'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Studio.blend'),compress=True)
