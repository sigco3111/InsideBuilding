// Woven materials, shared by all sizes. One tile is about 18 cm across.
// The ring cut is on the back seam. Its two sides share the same normal.
const fabrics=new Map(),tintedFabrics=new Map();
function weaveMaterial(pattern){
 if(fabrics.has(pattern))return fabrics.get(pattern);
 const cosine=Math.cos;
 let seed=129;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
 const knit=pattern==='knit',jeans=pattern==='denim',plain=pattern==='solid';
 const relief=new Float32Array(256*256);
 const map=texture(256,(c,n)=>{
   const im=c.createImageData(n,n),dst=im.data;
   const yarn=Array.from({length:n},noise);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const u=TAU*x/n,v=TAU*y/n,i=x+n*y;
     const rib=knit?cosine(24*u+.95*cosine(24*v)):jeans?cosine((u+v)*48):cosine(64*u)*cosine(64*v);
     const thread=plain?.5*rib:rib+(yarn[x]+yarn[y])*.65+noise()*.86;
     let tone=.941+.048*thread;
     if(pattern==='check'){
       const warp=t=>((t%128)<41?.091:0)+((t%128)<7?.114:0)+((t+27)%128<3?.102:0);
       tone-=warp(x)+warp(y);
     }else if(pattern==='stripe')tone-=y%64<25?.32:y%64<31?.084:0;
     else if(pattern==='pinstripe')tone+=x%32<2?.091:-.055;
     else if(jeans)tone+=.056*noise()+.045*rib;
     const intensity=tone*252;
     dst.set([intensity,intensity,intensity,255],i*4);
     relief[i]=thread*(knit?.63:.35);
   }
   c.putImageData(im,0,0);
 },false);
 const normalMap=texture(256,(c,n)=>{
   const im=c.createImageData(n,n);
   const at=(x,y)=>relief[(x&255)+n*(y&255)];
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)
     im.data.set([128+45*(at(x-1,y)-at(x+1,y)),128+45*(at(x,y+1)-at(x,y-1)),251,255],4*(x+n*y));
   c.putImageData(im,0,0);
 },false);
 const mat=new THREE.MeshStandardMaterial({map,normalMap,vertexColors:true,roughness:knit?.95:jeans?.89:.79});
 physicalWeave(mat,pattern);
 mat.userData.weave=pattern;fabrics.set(pattern,mat);return mat;
}
function clothSection(parent,key,rows,colour,n=16,adjust,pattern='solid'){
 const piece=sectionMesh(parent,key,rows,colour,n,adjust);
 const k=pattern+'/'+colour;
 if(!tintedFabrics.has(k)){
   const mat=physicalWeave(weaveMaterial(pattern).clone(),pattern);mat.color.set(colour);
   tintedFabrics.set(k,mat);
 }
 piece.material=tintedFabrics.get(k);
 const g=piece.geometry;
 if(!g.hasAttribute('uv')){
   const uv=[],pos=g.getAttribute('position');
   const turn=Math.max(1,Math.round(Math.max(...rows.map(r=>r[1]+r[2]))*Math.PI/.18));
   const old=pos.count,back=n>>1;
   for(let i=0;i<old;i++)uv.push((((i+back)%n)/n-.5)*turn,pos.getY(i)/.18);
   for(let j=0;j<rows.length;j++)uv.push(.5*turn,pos.getY(j*n+back)/.18);
   const lod=g.userData.overview;
   for(const attr of ['position','normal','color']){
     const a=g.getAttribute(attr),arr=Array.from(a.array);
     for(let j=0;j<rows.length;j++){
       const v=j*n+back;arr.push(a.getX(v),a.getY(v),a.getZ(v));
     }
     const b=new THREE.Float32BufferAttribute(arr,3);
     g.setAttribute(attr,b);lod.setAttribute(attr,b);
   }
   const tex=new THREE.Float32BufferAttribute(uv,2);
   for(const shape of [g,lod]){
     const idx=shape.index.array;
     for(let i=0;i<idx.length;i+=3){
       if(idx[i]%n<back||idx[i+1]%n<back||idx[i+2]%n<back)
         for(let j=i;j<i+3;j++)if(idx[j]%n===back)idx[j]=old+Math.floor(idx[j]/n);
     }
     shape.setAttribute('uv',tex);
   }
 }
 return piece;
}
