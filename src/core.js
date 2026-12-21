import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const $=id=>document.getElementById(id), H=4.2, TAU=Math.PI*2;
const V=THREE.Vector3, clamp=THREE.MathUtils.clamp, mix=THREE.MathUtils.lerp;
const decode=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
const dynamics=new WebAssembly.Instance(new WebAssembly.Module(decode('@CAMERA@'))).exports;
const visibility=decode('@VISIBILITY@');
const texCache=new Map(), mats=new Map(), geometries=new Map();
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(16,1,.15,490);
const sunTarget=new THREE.Object3D(), primary=new THREE.DirectionalLight(0xffe1ca,1.2);
const canvas=$('world');
const smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
function texture(n,draw,srgb=true){
 const c=document.createElement('canvas');c.width=c.height=n;
 const ctx=c.getContext('2d');draw(ctx,n);
 const t=new THREE.CanvasTexture(c);
 if(srgb)t.colorSpace=THREE.SRGBColorSpace;
 t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.anisotropy=4;return t;
}
function surface(kind,base,rough,metal=0){
 if(texCache.has(kind))return texCache.get(kind);
 const n=256,m=n-1,b=new THREE.Color(base).convertLinearToSRGB(),height=new Float32Array(n*n),v=new Float32Array(n*n);
 let seed=887211;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5;
 for(let j=0;j<n;++j)for(let i=0;i<n;++i){
   const x=i/n,y=j/n,idx=i+j*n,r=rnd(),sin=Math.sin;
   let h=.48+r*.13,a=1+r*.08;
   if(kind==='marble'){
     const veins=Math.pow(.5+.5*sin(TAU*(x*3+y*2)+1.8*sin(TAU*(y*3-x))+1.4*sin(TAU*(x*2+y))+.28*sin(TAU*11*(x+y))+.18*r),17);
     a=1-.23*veins+.025*r;h=.49+veins*.012+r*.007;
   }else if(kind==='carpet'){
     const weave=sin(Math.PI*i*.5)*sin(Math.PI*j*.5);
     const edge=(i%128<2||j%128<2);
     h=edge?.12:.5+.14*weave+.16*r;
     a=(edge?.63:.93)+.12*r+.057*weave+((i>>7)^(j>>7))*.1;
   }else if(kind==='parquet'||kind==='wood'||kind==='walnut'){
     let u=i,w=j;
     if(kind==='parquet'){
       const p=(i+j+256)&255,q=(i-j+256)&255;
       const vertical=((Math.floor(p/16)-Math.floor(q/16))&7)<4;
       u=vertical?p:q;w=vertical?q:p;
     }
     let grain=sin(w*1.7+.6*sin(TAU*u/128)+.7*sin(TAU*(w+u)/64));
     let edge=w%16===0 || (u+Math.floor(w/16)*32)%64===0;
     a=.95+grain*.045+r*.085+.085*sin(Math.floor(w/16)*12.15)-(edge?.17:0);
     h=(edge?.38:.54)+grain*.027+r*.035;
   }else if(kind==='steel'||kind==='bronze'){
     a=.91+.09*sin(j*3.24)+r*.057;h=.5+r*.02+.035*sin(j*4.2);
   }else if(kind==='paint'||kind==='dark'){h=.5+.04*r;a=.97+.04*r}
   height[idx]=h;v[idx]=a;
 }
 const at=(i,j)=>height[(i&m)+(j&m)*n];
 const image=(k,srgb=false)=>texture(n,c=>{
   const data=c.createImageData(n,n), dst=data.data;
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const idx=i+j*n,h=height[idx],a=v[idx];
     let r,g,l;
     if(k===0){r=a*b.r;g=a*b.g;l=a*b.b}
     if(k===1){r=clamp(h+.53,.45,1);g=clamp(rough+(h-.5)*.46,.03,1);l=metal}
     if(k===2){
       const dx=at(i-1,j-1)+2*at(i-1,j)+at(i-1,j+1)-at(i+1,j-1)-2*at(i+1,j)-at(i+1,j+1);
       const dy=at(i-1,j-1)+2*at(i,j-1)+at(i+1,j-1)-at(i-1,j+1)-2*at(i,j+1)-at(i+1,j+1);
       const len=Math.hypot(dx,dy,1);r=.5+.5*dx/len;g=.5-.5*dy/len;l=.5+.5/len;
     }
     if(k===3){r=g=l=clamp(.45+(a-1)*.5,0,1)}
     const o=4*idx;dst[o]=r*255;dst[o+1]=g*255;dst[o+2]=l*255;dst[o+3]=255;
   }
   c.putImageData(data,0,0);
 },srgb);
 const orm=image(1), normal=image(2), albedo=image(0,true), em=image(3);
 const result=new THREE.MeshStandardMaterial({map:albedo,aoMap:orm,roughnessMap:orm,metalnessMap:orm,normalMap:normal,emissiveMap:em,
   emissive:base,emissiveIntensity:.065,roughness:1,metalness:1,normalScale:new THREE.Vector2(.33,.33)});
 texCache.set(kind,result);return result;
}
const lit=(color,amount)=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:amount,roughness:.44});
function initMaterials(){
 for(const [key,c,r,m] of [['wood',0xc58d5c,.56,0],['walnut',0x875332,.48,0],['parquet',0xbe885b,.43,0],['carpet',0x687580,.88,0],['steel',0xbfc9ce,.31,.68],['bronze',0xd29451,.39,.58],['marble',0xdedbd0,.16,0],['dark',0x283346,.49,.37],['concrete',0x879095,.81,.04],['paint',0xe7d6bb,.83,0]]){
   mats.set(key,surface(key,c,r,m));
 }
 for(const [k,col] of [['teal',0x247477],['cream',0xf0ddc6],['paper',0xfff9df]])mats.set(k,new THREE.MeshStandardMaterial({color:col,roughness:.75}));
 mats.set('glass',new THREE.MeshPhysicalMaterial({color:0x9acde1,ior:1.5,metalness:.13,roughness:.12,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.085,reflectivity:.75,envMapIntensity:1.45,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));
 mats.set('warm',lit(0xffb353,2.8));mats.set('whiteGlow',lit(0xfff3d3,1.95));mats.set('cyanGlow',lit(0x56dcff,1.9));
}
function material(m){
 if(m?.isMaterial||Array.isArray(m))return m;
 if(mats.has(m))return mats.get(m);
 const mat=new THREE.MeshStandardMaterial({color:m,roughness:.69});mat.userData.ink=true;
 mats.set(m,mat);return mat;
}
function geo(key,create){if(!geometries.has(key))geometries.set(key,create());return geometries.get(key)}
function group(g,x=0,y=0,z=0,ry=0){
 const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o;
}
function model(g,shape,x,y,z,w,h,d,m,ry=0){
 const o=new THREE.Mesh(shape,material(m));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=ry;
 o.castShadow=!o.material.transparent && Math.max(w,h,d)>.1;
 o.receiveShadow=!o.material.transparent;g.add(o);return o;
}
const roundedGeo=new RoundedBoxGeometry(1,1,1,1,.089);
function rounded(g,x,y,z,w,h,d,m,ry=0){return model(g,roundedGeo,x,y,z,w,h,d,m,ry)}
const cubeGeo=new THREE.BoxGeometry(), sphereGeo=new THREE.SphereGeometry(1,12,8);
function box(g,x,y,z,w,h,d,m,ry=0){return model(g,cubeGeo,x,y,z,w,h,d,m,ry)}
function ball(g,x,y,z,rx,ry,rz,m){return model(g,sphereGeo,x,y,z,rx,ry,rz,m)}
function cyl(g,x,y,z,rt,rb,h,m,segments=12){
 const r=Math.max(rt,rb,.00001),a=rt/r,b=rb/r;
 return model(g,geo('c'+segments+'/'+a.toFixed(3)+'/'+b.toFixed(3),()=>new THREE.CylinderGeometry(a,b,1,segments)),x,y,z,r,h,r,m)
}
const yAxis=new V(0,1,0);
function rod(g,x1,y1,z1,x2,y2,z2,r,m){
 const dir=new V(x2-x1,y2-y1,z2-z1);
 const o=cyl(g,(x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5,r,r,dir.length(),m,8);
 o.quaternion.setFromUnitVectors(yAxis,dir.normalize());return o;
}
const contactTexture=texture(128,(c,n)=>{const gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(19,10,18,.89)');gr.addColorStop(.43,'rgba(17,9,15,.59)');gr.addColorStop(1,'rgba(17,7,19,0)');c.fillStyle=gr;c.fillRect(0,0,n,n)});
const contactMaterial=new THREE.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false,opacity:.85,polygonOffset:true,polygonOffsetUnits:-3});
function shade(g,x,y,z,w,d){
 const o=model(g,geo('plane',()=>new THREE.PlaneGeometry(1,1)),x,y+.024,z,w*1.18,d*1.23,1,contactMaterial);o.rotation.x=-Math.PI/2;return o
}
// Render repeated colored parts with one material per shape.
const sharedInk=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.69});
function batchStatic(root){
 root.updateWorldMatrix(true,true);
 const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(), batches=new Map();
 function collect(o){
   if(o!==root&&(o.userData.dynamic||!o.visible))return;
   if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.material.isShaderMaterial){
     const key=o.geometry.uuid+':'+(o.material.userData.ink?'ink':o.material.uuid);
     if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);
   }
   for(const child of o.children)collect(child);
 }
 collect(root);
 for(const list of batches.values()){
   if(list.length<2)continue;
   const first=list[0],ink=first.material.userData.ink;
   const mesh=new THREE.InstancedMesh(first.geometry,ink?sharedInk:first.material,list.length);
   mesh.renderOrder=first.renderOrder;
   mesh.castShadow=list.some(o=>o.castShadow);mesh.receiveShadow=list.some(o=>o.receiveShadow);
   list.forEach((o,i)=>{
     mesh.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
     if(ink)mesh.setColorAt(i,o.material.color);
     o.removeFromParent();
   });
   root.add(mesh);
 }
}
// Leaves animation controls in the original hierarchy. Only transforms are streamed.
function batchActors(root){
 const groups=new Map();
 const portraits=[],joints=[];
 const smallSphere=new THREE.SphereGeometry(1,7,5);
 root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.isShaderMaterial)return;
   if(o.userData.cast){portraits.push(o);return}
   if(o.isSkinnedMesh){joints.push(o);return}
   const {ink,cloth,weave}=o.material.userData;
   const key=o.geometry.uuid+':'+(weave|| (cloth?'cloth':ink?'ink':o.material.uuid));
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(o);
 });
 const pairs=[];
 for(const list of groups.values()){
   if(list.length<2)continue;
   const first=list[0],{cloth,weave}=first.material.userData;
   const ink=first.material.userData.ink||cloth||weave;
   const shared=weave?fabrics.get(weave):cloth?figureMat:ink?sharedInk:first.material;
   const m=new THREE.InstancedMesh(first.geometry,shared,list.length);
   m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=!m.material.transparent;m.receiveShadow=true;
   for(const o of list)o.layers.disableAll();
   const high=first.geometry,low=high===sphereGeo?smallSphere:high.userData.overview||high;
   scene.add(m);pairs.push({m,list,ink,high,low});
 }
 const center=new V(),view=new THREE.Frustum(),proj=new THREE.Matrix4();
 const volume=new THREE.Sphere(center,1.94);
 return ()=>{
   root.updateMatrixWorld(true);
   const far=camera.position.distanceTo(controls.target)>53;
   view.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const person of root.children){
     center.setFromMatrixPosition(person.matrixWorld);center.y+=.9;
     person.userData.outside=!view.intersectsSphere(volume);
   }
   for(const face of portraits){
     const d=center.setFromMatrixPosition(face.matrixWorld).distanceToSquared(camera.position);
     const mesh=face.userData.cast;
     face.visible=view.intersectsSphere(volume);
     face.geometry=d<13*13?mesh.high:d<38*38?mesh.mid:mesh.low;
   }
   for(const skin of joints){
     const {mid,bend,top,bottom}=skin.userData.joint;
     const d=center.setFromMatrixPosition(bend.matrixWorld).distanceToSquared(camera.position);
     skin.visible=d<12*12&&view.intersectsSphere(volume);
     top.visible=bottom.visible=!skin.visible;
     if(skin.visible){
       mid.rotation.x=bend.rotation.x*.5;
       mid.updateMatrixWorld(true);
     }
   }
   for(const {m,list,ink,high,low} of pairs){
     m.geometry=far?low:high;
     let j=0;
     for(const o of list){
       let obj=o;while(obj&&obj.visible&&!obj.userData.outside)obj=obj.parent;
       if(obj)continue;
       m.setMatrixAt(j,o.matrixWorld);
       if(ink)m.setColorAt(j,o.material.color);
       j++;
     }
     m.count=j;m.visible=j>0;m.instanceMatrix.needsUpdate=true;
     if(m.instanceColor)m.instanceColor.needsUpdate=true;
   }
 };
}
