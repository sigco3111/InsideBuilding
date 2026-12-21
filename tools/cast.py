"""Fit textured GLB heads and wardrobes to the observation game's metric skeleton.
Inputs belong in build/cast-input. Only the fitted game data goes in the build."""
from pathlib import Path
import numpy as np
import struct, json, subprocess

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT/'build'/'cast-input'
# Measured in a frontal orthographic projection 372px high at 1.07x height.
# id, source, eye centre, eye half-distance, lip contact, chin, lateral correction
HEADS = [
 ('min', 'east-asian-man-head',156,36,233,281,0),
 ('yun', 'east-asian-woman-head',139,34,212,251,0),
 ('jun', 'southeast-asian-man-head',154,36,237,284,0),
 ('so', 'southeast-asian-woman-head',161,39,241,279,-1),
 ('ryu', 'middle-aged-man-head',150,35,231,285,1),
 ('sil', 'middle-aged-woman-head',138,35,209,250,-1),
 ('ro', 'young-man-head',158,37,233,287,0),
 ('joo', 'young-woman-head',133,36,208,250,-1),
 ('an', 'latin-american-woman-head',134,33,198,237,0),
 ('rin', 'middle-eastern-woman-head',132,33,197,236,-1),
 ('vic', 'south-asian-man-head',159,37,234,284,-1),
 ('leo', 'bearded-man-head',146,36,222,294,0),
 ('kate','european-woman-head',149,39,225,272,0),
 ('max','european-man-head',149,36,225,274,0),
 ('ada','african-woman-head',155,40,226,267,0),
 ('em','african-man-head',146,39,226,280,0)
]

class Source:
 def __init__(self,stem):
  self.stem=stem
  b=(SOURCE/(stem+'.glb')).read_bytes()
  assert b[:4]==b'glTF' and len(b)==struct.unpack_from('<I',b,8)[0]
  n=struct.unpack_from('<I',b,12)[0]
  self.g=json.loads(b[20:20+n])
  self.buf=memoryview(b)[28+n:]
  m=self.g['meshes'][0]['primitives'][0]
  self.a={k:self.read(v) for k,v in m['attributes'].items()}
  self.pos=self.a['POSITION'].astype('f')
  self.normal=self.a['NORMAL'].astype('f')
  self.uv=self.a['TEXCOORD_0']
  self.faces=self.read(m['indices']).reshape(-1,3)
 def view(self,i):
  v=self.g['bufferViews'][i];p=v.get('byteOffset',0)
  assert 'byteStride' not in v
  return self.buf[p:p+v['byteLength']]
 def read(self,i):
  a=self.g['accessors'][i]
  return np.frombuffer(self.view(a['bufferView']),{5126:'f',5121:'B',5123:'H',5125:'I'}[a['componentType']],offset=a.get('byteOffset',0)).reshape(a['count'],-1)
 def texture(self,normal,size):
  m=self.g['materials'][0]
  k=(m['normalTexture'] if normal else m['pbrMetallicRoughness']['baseColorTexture'])['index']
  img=self.g['images'][self.g['textures'][k]['source']]
  output=SOURCE/f'{self.stem}-{k}-{size}.webp'
  if not output.is_file():
   subprocess.run(['ffmpeg','-nostats','-loglevel','error','-i','pipe:0','-frames:v','1','-vf',f'scale={size}:{size}:flags=lanczos','-c:v','libwebp','-quality','83' if normal else '94','-y',str(output)],input=self.view(img['bufferView']),check=True)
  return output.read_bytes()

def smooth(x,l,h):
 u=np.clip((x-l)/(h-l),0,1)
 return u*u*(3-2*u)
def unit(n):
 return n/np.maximum(1e-8,np.linalg.norm(n,axis=1,keepdims=True))

class Pack:
 def __init__(self):
  self.parts={}; self.buf=bytearray()
 def add(self,a):
  if not isinstance(a,bytes):a=a.tobytes()
  offset=len(self.buf)
  self.buf+=a
  self.buf+=bytes((-len(self.buf))%4)
  return [offset,len(a)]
 def mesh(self,key,src,pos,norm,uv,faces,scale,meta,skin=None):
  ids,ix=np.unique(faces.reshape(-1),return_inverse=True)
  pos,norm,uv=pos[ids],norm[ids],uv[ids];ix=ix.reshape(-1,3)
  assert len(pos)<65536 and np.isfinite(pos).all() and np.abs(pos).max()*scale<32767
  info={**meta,'source':src.stem,'scale':scale,
    'pos':self.add(np.rint(pos*scale).astype('<i2')),
    'norm':self.add(np.rint(unit(norm)*127).astype('i1')),
    'uv':self.add(np.rint(np.clip(uv,0,1)*65535).astype('<u2')),
    'idx':self.add(ix.astype('<u2')),
    'map':self.add(src.texture(False,1024)),
    'normal':self.add(src.texture(True,512))}
  # The final packing step in lod.cjs writes seam-preserving index streams.
  info['mid']=info['low']=info['idx']
  if skin is not None:
   weights=skin[ids]
   idx=np.argsort(-weights,axis=1)[:,:4]
   w=np.take_along_axis(weights,idx,axis=1)
   w=w/w.sum(1,keepdims=True)
   assert np.isfinite(w).all()
   fixed=np.rint(w*255).astype('i')
   fixed[:,0]+=255-fixed.sum(1)
   info['joints']=self.add(idx.astype('u1'))
   info['weights']=self.add(fixed.astype('u1'))
  self.parts[key]=info
 def write(self,name):
  header=json.dumps(self.parts,separators=(',',':')).encode()
  header+=b' '*((-len(header))%4)
  data=struct.pack('<I',len(header))+header+self.buf
  (ROOT/'src'/name).write_bytes(data)
  print(name,len(self.parts),len(data))

def heads():
 pack=Pack()
 for key,stem,eye,hx,lip,chin,dx in HEADS:
  src=Source(stem)
  p=src.pos;lo=p.min(0);hi=p.max(0)
  p=(p-(lo+hi)*.5)*(372/1.07/(hi[1]-lo[1]))
  unitx=.0318/hx
  unity=.104/(chin-eye)
  if key=='leo':unity=.00084
  p[:,0]=(p[:,0]-dx)*unitx
  p[:,1]=(p[:,1]+eye-186)*unity+.095
  p[:,2]=p[:,2]*unitx
  x,y,z=p.T
  z+=.108-z[(np.abs(x)<.012)&(y>.035)&(y<.112)].max()
  # Remove flared bases of busts. Pull the neck into the garment, preserving
  # the silhouette of side locks and the hair behind the ear.
  rings=smooth(-y,.003,.042)
  hair=(1-smooth(z,-.068,-.016))*smooth(np.abs(x),.03,.065)
  if key not in ('joo','an','sil','rin','kate','yun'):hair=0.
  fall=rings*(1-hair)
  wrap=.046/np.maximum(.001,np.hypot(x,z+.012))
  x*=1+fall*(wrap-1)
  z[:]=(z+.012)*(1+fall*(wrap-1))-.012
  y[:]=np.maximum(y,-.074)
  mask=(y[src.faces].max(1)>-.07)
  print(key,'eye',np.round(z[(abs(abs(x)-.032)<.006)&(abs(y-.095)<.006)].max(),3),'chin',np.round(z[(abs(x)<.01)&(abs(y+.006)<.007)].max(),3))
  pack.mesh(key,src,p,src.normal,src.uv,src.faces[mask],100000,
   {'mouth':round(.095+(eye-lip)*unity,5),'eye':.0318})
 pack.write('portraits.pack')
if __name__=='__main__':heads()
