// Surface maps and Blender meshes are embedded in the standalone game.
const studioModels=new Map(),upholstery=new Map(),studioObjects=[];
let leatherDetail;
function unpackFurniture(){
 const bytes=decode('@FURNITURE@'),dv=new DataView(bytes.buffer),base=4+dv.getUint32(0,true);
 const manifest=JSON.parse(new TextDecoder().decode(bytes.subarray(4,base)));
 for(const [name,parts] of Object.entries(manifest)){
   const shapes=[];
   for(const [key,s] of Object.entries(parts)){
     const [v,n]=s.vertices,N=n/14;
     const p=new Float32Array(N*3),normal=new Int8Array(N*3),uv=new Float32Array(N*2);
     for(let i=0;i<N;i++){
       const k=base+v+14*i;
       for(let j=0;j<3;j++){p[3*i+j]=dv.getInt16(k+2*j,true)/7500;normal[3*i+j]=dv.getInt8(k+6+j)}
       for(let j=0;j<2;j++)uv[2*i+j]=dv.getInt16(k+10+2*j,true)/4096;
     }
     const g=new THREE.BufferGeometry();
     g.setAttribute('position',new THREE.BufferAttribute(p,3));
     g.setAttribute('normal',new THREE.BufferAttribute(normal,3,true));
     g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
     const indices=([i,len])=>new THREE.BufferAttribute(new Uint16Array(bytes.buffer,base+i,len/2),1);
     g.setIndex(indices(s.faces));g.computeBoundingSphere();
     const distant=new THREE.BufferGeometry();
     distant.attributes={...g.attributes};distant.setIndex(indices(s.low));distant.boundingSphere=g.boundingSphere;
     g.userData.distant=distant;shapes.push([key,g]);
   }
   studioModels.set(name,shapes);
 }
}
function registerStudio(){
 scene.traverse(o=>{if(o.geometry?.userData.distant)studioObjects.push([o,o.geometry,o.geometry.userData.distant])});
}
let studioFar;
function updateStudio(){
 const far=mode==='PERF'||camera.position.distanceToSquared(controls.target)>54*54;
 if(far===studioFar)return;
 studioFar=far;
 for(const [o,hi,lo] of studioObjects)o.geometry=far?lo:hi;
}
async function loadStudio(){
 unpackFurniture();
 const data=JSON.parse('@SURFACES@');
 async function maps(name){
   const [map,normalMap,roughnessMap]=await Promise.all(['Diffuse','nor_gl','arm'].map(async layer=>{
    const blob=new Blob([decode(data[name+'-'+layer+'.webp'])],{type:'image/webp'});
    const bmp=await createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none'});
    const t=new THREE.Texture(bmp);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
    if(layer==='Diffuse')t.colorSpace=THREE.SRGBColorSpace;
    t.needsUpdate=true;return t;
   }));
   return {map,normalMap,roughnessMap,aoMap:roughnessMap,aoMapIntensity:.56};
 }
 const [oak,veneer,leather]=await Promise.all(['oak','veneer','leather'].map(maps));
 leatherDetail=leather;
 for(const [n,base,gain,rough,norm] of [['planks',oak,1.36,.78,.51],['parquet',oak,1.05,.67,.56],['wood',veneer,3.91,.76,.58],['walnut',veneer,1.84,.79,.61]]){
   const mat=new THREE.MeshStandardMaterial({...base,roughness:rough,normalScale:new THREE.Vector2(norm,norm)});
   mat.color.setRGB(gain*.94,gain,gain*1.09);mats.set(n,mat);
 }
 for(const [key,color,r,m] of [['glaze',0xf1dfbf,.23,0],['latte',0x85452b,.19,0],['foam',0xffe1ae,.68,0],['rubber',0x21222c,.8,0],['enamel',0x184641,.26,.24],['pastry',0xbf5c1b,.51,0],['crust',0xfca541,.42,0],['cord',0x171e27,.72,0]]){
   mats.set(key,new THREE.MeshStandardMaterial({color,roughness:r,metalness:m}));
 }
 // Use a single filtered radiance probe. Keep the procedural room probe as
 // the fallback for renderers that cannot filter floating point colour targets.
 if(!software&&renderer.getContext().getExtension('EXT_color_buffer_float')){
   const bytes=decode(data['street.rgbe']),hdr=new DataView(bytes.buffer);
   const w=hdr.getUint16(0,true),h=hdr.getUint16(2,true);
   const rgb=new Uint16Array(w*h*4);
   for(let i=0;i<w*h;i++){
     const k=4*(i+1),scale=2**(bytes[k+3]-136);
     for(let j=0;j<3;j++)rgb[i*4+j]=THREE.DataUtils.toHalfFloat(Math.min(48,bytes[k+j]*scale));
     rgb[i*4+3]=15360;
   }
   const env=new THREE.DataTexture(rgb,w,h,THREE.RGBAFormat,THREE.HalfFloatType);
   env.mapping=THREE.EquirectangularReflectionMapping;env.flipY=true;env.needsUpdate=true;
   const pm=new THREE.PMREMGenerator(renderer);
   const probe=pm.fromEquirectangular(env);
   environment.dispose();environment=probe;scene.environment=probe.texture;
   scene.environmentRotation.y=.63;pm.dispose();env.dispose();
 }
}
function cushion(m){
 if(!upholstery.has(m)){
   const color=material(m).color.clone().multiplyScalar(m==='dark'?1.95:1.51);
   upholstery.set(m,new THREE.MeshStandardMaterial({...leatherDetail,color,roughness:.84,normalScale:new THREE.Vector2(.65,.65)}));
 }
 return upholstery.get(m);
}
function studio(g,name,x,y,z,cloth='teal',angle=0){
 const a=group(g,x,y,z,angle);
 for(const [key,geo] of studioModels.get(name)){
   let mat=key==='seat'?cushion(cloth):key;
   if(name==='planter'&&key==='glaze'&&cloth==='dark')mat='dark';
   if(name==='ceramic'&&key==='glaze'&&cloth!=='cream')mat=cloth;
   model(a,geo,0,0,0,1,1,1,mat);
 }
 return a;
}
