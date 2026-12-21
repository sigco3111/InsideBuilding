"""Bake portable albedo, roughness/occlusion and OpenGL normals from Poly Haven."""
from pathlib import Path
import subprocess
root=Path(__file__).resolve().parents[1]
out=root/'src'/'surfaces';out.mkdir(exist_ok=True)
for kind,f in [('oak','wood_floor_worn'),('veneer','wood_table_001'),('leather','brown_leather')]:
 for layer in ['Diffuse','arm','nor_gl']:
  size=1024 if kind!='leather' and layer=='Diffuse' else 512
  filters=[f'scale={size}:{size}:flags=lanczos']
  if layer=='Diffuse' and kind=='veneer': filters+=['transpose=1']
  if layer=='Diffuse' and kind=='leather': filters+=['hue=s=0','eq=gamma=4.3']
  if kind=='veneer' and layer!='Diffuse':
   filters+=['transpose=1']
   if layer=='nor_gl': filters+=['format=rgb24','colorchannelmixer=rr=0:rg=1:gr=1:gg=0','negate=components=g']
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(root/'build'/'atelier'/(f+'-'+layer+'.jpg')),'-vf',','.join(filters),'-c:v','libwebp','-quality','88' if layer=='Diffuse' else '81',str(out/(kind+'-'+layer+'.webp'))],check=True)
# Keep the dynamic range of the source, downsample in floating point linear space.
import numpy as np,struct,zlib
hdr=root/'build/atelier/modern_evening_street-hdri.hdr'
# Radiance scanline RLE decoded to RGBE. Average groups of 2x2 samples in radiance.
with hdr.open('rb') as f:
 while f.readline().strip():pass
 _,h,_,w=f.readline().split();h=int(h);w=int(w)
 arr=np.empty((h,4,w),np.uint8)
 for row in arr:
  assert f.read(4)==bytes((2,2,w>>8,w&255))
  for ch in row:
   j=0
   while j<w:
    n=f.read(1)[0];assert n!=0
    if n>128:
     n-=128;ch[j:j+n]=f.read(1)[0]
    else:ch[j:j+n]=np.frombuffer(f.read(n),'u1')
    j+=n
arr=arr.transpose(0,2,1)
rgb=(arr[:,:,:3].astype('f')+.5)*np.exp2(arr[:,:,3:].astype('f')-136)
rgb=rgb.reshape(h//2,2,w//2,2,3).mean((1,3))
print('HDR dimensions',rgb.shape,'mean',rgb.mean((0,1)),'peak',rgb.max())
exp=np.ceil(np.log2(np.maximum(1e-17,rgb.max(2,keepdims=True))))
rgbe=np.concatenate([np.clip(rgb*np.exp2(8-exp),0,255),exp+128],axis=2).astype('u1')
(out/'street.rgbe').write_bytes(struct.pack('<HH',w//2,h//2)+rgbe.tobytes())
