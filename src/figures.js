// A section is [height, half width, half depth, centre Z, occlusion, centre X].
// Rings are shared by all residents of the same cut. Face recesses, hairlines and
// fabric folds live on the surface, not separate balls at the articulated joints.
const figureMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,vertexColors:true});
const figureInks=new Map();
function pigment(c,v){
 return new THREE.Color(c).multiplyScalar(v).getHex();
}
function sectionMesh(parent,key,rows,colour,n=16,adjust){
 const shape=geo('pattern/'+key,()=>{
   const pos=[],indices=[],tints=[];
   for(let j=0;j<rows.length;j++){
     const [y,w,d,z=0,shade=1,x=0]=rows[j];
     for(let i=0;i<n;i++){
       const a=TAU*i/n,sa=Math.sin(a),ca=Math.cos(a);
       const q={x:x+sa*w,y,z:z+ca*d,k:shade,r:1,b:1};
       if(adjust)adjust(q,a,sa,ca,j);
       pos.push(q.x,q.y,q.z);
       tints.push(q.k*q.r,q.k,q.k*q.b);
       if(j){
         const l=(j-1)*n+i,r=(j-1)*n+(i+1)%n;
         indices.push(l,r,l+n,r,r+n,l+n);
       }
     }
   }
   const top=(rows.length-1)*n;
   for(let i=1;i<n-1;i++)indices.push(0,i+1,i,top,top+i,top+i+1);
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
   g.setIndex(indices);g.computeVertexNormals();g.userData.rows=rows.length;
   // At building scale a face is about five pixels high. Retain the outline
   // and vertex tint, while skipping alternate meridians and interior rings.
   const coarse=[],stride=n===40?4:2;
   const rowStep=rows.length>7?2:1;
   for(let y=0;y<rows.length-1;y+=rowStep){
     const a=y*n,b=Math.min(y+rowStep,rows.length-1)*n;
     for(let x=0;x<n;x+=stride){
       const z=(x+stride)%n;
       coarse.push(a+x,a+z,b+x,a+z,b+z,b+x);
     }
   }
   for(let i=stride;i<n-stride;i+=stride)coarse.push(0,i+stride,i,top,top+i,top+i+stride);
   const lod=new THREE.BufferGeometry();
   for(const name of ['position','color','normal'])lod.setAttribute(name,g.getAttribute(name));
   lod.setIndex(coarse);g.userData.overview=lod;
   return g;
 });
 if(!figureInks.has(colour)){
   const ink=figureMat.clone();ink.color.set(colour);ink.userData.cloth=true;
   figureInks.set(colour,ink);
 }
 return model(parent,shape,0,0,0,1,1,1,figureInks.get(colour));
}
function tailoring(q,a,s,c,j){
 const f=.0031*Math.sin(a*7+q.y*14)+.002*Math.sin(a*4-q.y*22);
 q.x+=s*f; q.z+=c*f;
 q.y+=.003*Math.sin(a*3+j*.79);
 q.k*=.97+f*16;
}
// Weld the two halves of a sleeve or leg in bind space. A third, bisecting
// joint maintains volume when the elbow folds or the sitter bends a knee.
function skinHinge(top,bottom,bend){
 const base=top.parent,length=-bend.position.y,isLeg=length>.4;
 const key=[top.geometry.uuid,bottom.geometry.uuid,top.scale.x,top.scale.z,bottom.scale.x,bottom.scale.z];
 const shape=geo('hinge/'+key.join('/'),()=>{
   const pos=[],tint=[],uv=[],index=[],bones=[],weights=[];
   const n=16,stride=n+1,turn=isLeg?3:2;
   function rings(piece,offset,upper){
     const {position:p,color:c}=piece.geometry.attributes;
     const rows=[];
     for(let j=0;j<piece.geometry.userData.rows;j++){
       const dist=p.getY(j*n)+offset+length;
       if((upper?dist:-dist)<(isLeg?.05:.035))continue;
       const row=[];
       for(let i=0;i<=n;i++){
         const k=j*n+(i+n/2)%n;
         row.push([p.getX(k)*piece.scale.x,p.getY(k)+offset,p.getZ(k)*piece.scale.z,c.getX(k),c.getY(k),c.getZ(k)]);
       }
       rows.push(row);
     }
     return rows;
   }
   const lower=rings(bottom,-length,false),upper=rings(top,0,true);
   function append(row,weight){
     const first=pos.length/3;
     row.forEach(([x,y,z,r,g,b],i)=>{
       pos.push(x,y,z);tint.push(r,g,b);
       uv.push((i/n-.5)*turn,y/.18);
       bones.push(0,1,2,0);
       weights.push(Math.max(0,weight),1-Math.abs(weight),Math.max(0,-weight),0);
       if(first&&i<n){
         const a=first+i-stride;
         index.push(a,a+1,a+stride,a+1,a+stride+1,a+stride);
       }
     });
   }
   for(const row of lower)append(row,-1);
   const lo=lower.at(-1),hi=upper[0];
   for(let j=-2;j<=2;j++){
     const band=lo.map((q,i)=>{
       const y=-length+j*(isLeg?.021:.014);
       const t=(y-q[1])/(hi[i][1]-q[1]);
       const v=q.map((a,k)=>mix(a,hi[i][k],t));
       const centre=1-Math.abs(j)/3;
       v[0]*=1-.059*centre;
       v[2]+=(isLeg?.009:-.007)*centre;
       return v;
     });
     append(band,j/3);
   }
   for(const row of upper)append(row,1);
   const end=pos.length/3-stride;
   for(let i=1;i<n-1;i++)index.push(0,i+1,i,end,end+i,end+i+1);
   const g=new THREE.BufferGeometry();
   for(const [name,data,size] of [['position',pos,3],['color',tint,3],['uv',uv,2],['skinWeight',weights,4]])
     g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
   g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(bones,4));
   g.setIndex(index);g.computeVertexNormals();
   const normal=g.attributes.normal;
   for(let i=0;i<=end;i+=stride){
     const v=new V().fromBufferAttribute(normal,i).add(new V().fromBufferAttribute(normal,i+n)).normalize();
     normal.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(i+n,v.x,v.y,v.z);
   }
   return g;
 });
 const mid=group(base,0,-length,0);
 const inverse=new THREE.Matrix4().makeTranslation(0,length,0);
 const skeleton=new THREE.Skeleton([base,mid,bend],[new THREE.Matrix4(),inverse,inverse.clone()]);
 const surface=new THREE.SkinnedMesh(shape,top.material);
 surface.bind(skeleton,new THREE.Matrix4());
 surface.frustumCulled=false;surface.visible=false;
 surface.castShadow=surface.receiveShadow=true;
 surface.userData.joint={mid,bend,top,bottom};
 base.add(surface);
}
// Dimensions in metres, measured from the hip sockets. The same skeleton is used
// by office workers, customers, the terrace diners and walkers out on the street.
const legA=.436,legB=.425,soleHeight=.083;
