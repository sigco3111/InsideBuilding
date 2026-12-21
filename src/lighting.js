// A small 3D irradiance volume keeps dozens of individual luminaires affordable.
// X and Z cover the building, the last coordinate packs 10 independent rooms.
const roomLights=[],roomSwitch={value:10},roomVolume={value:null};
function localGlow(f,x,y,z,r,h,color,power,direction=0){
 roomLights.push({f,x,y,z,r,h,color,power,direction});
}
// Accumulate soft occlusion from the actual room contents. A short, separable
// blur integrates nearby blockers on the floors, walls and lower parts of props.
function mapBlockers(W,D,L){
 const n=W*D*L*10,field=new Float32Array(n),temp=new Float32Array(n);
 const bounds=new THREE.Box3();
 levels.forEach((root,f)=>{
   root.updateWorldMatrix(true,true);
   const walk=o=>{
     if(o.userData.dynamic||!o.visible)return;
     if(o.isMesh&&!o.material.transparent){
       const geo=o.geometry;
       if(!geo.boundingBox)geo.computeBoundingBox();
       bounds.copy(geo.boundingBox).applyMatrix4(o.matrixWorld);
       const a=bounds.min,b=bounds.max;
       const lo=a.y-H*f,hi=b.y-H*f;
       if(hi>.101&&lo<3.75&&hi-lo>.022&&b.x-a.x>.034&&b.z-a.z>.034){
         const x0=clamp(Math.floor((a.x+10)*W/22),0,W-1),x1=clamp(Math.floor((b.x+10)*W/22),0,W-1);
         const z0=clamp(Math.floor((a.z+6)*D/12),0,D-1),z1=clamp(Math.floor((b.z+6)*D/12),0,D-1);
         const y0=clamp(Math.round(lo*(L-1)/H),0,L-1),y1=clamp(Math.round(hi*(L-1)/H),0,L-1);
         const weight=clamp(Math.cbrt((b.x-a.x)*(b.z-a.z)*(hi-lo))*3,.21,1);
         for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){
           const base=W*(z+D*(y+L*f));
           for(let x=x0;x<=x1;x++)field[base+x]=Math.max(field[base+x],weight);
         }
       }
     }
     for(const child of o.children)walk(child);
   };
   walk(root);
 });
 // Each sample covers a small patch of geometry, with a bias toward blockers overhead.
 for(let j=0;j<2;j++){
   for(let i=2;i<n-2;i++)temp[i]=(field[i-2]+field[i+2]+4*(field[i-1]+field[i+1])+6*field[i])/16;
   for(let i=W*2;i<n-2*W;i++)field[i]=(temp[i-W*2]+temp[i+W*2]+4*(temp[i-W]+temp[i+W])+6*temp[i])/16;
 }
 for(let f=0;f<10;f++)for(let y=0;y<L;y++){
   const m=W*D,k=m*(L*f+y);
   for(let v=0;v<m;v++){
     let o=0;
     for(let j=-1;j<=5;j++)o+=field[v+k+clamp(j,-y,L-1-y)*m]*(j<=0?.081:.31*(1-j*.155));
     temp[v+k]=clamp(o,0,1);
   }
 }
 return temp;
}
function precomputeLighting(){
 const W=100,D=56,L=19,N=W*D*L*10;
 const energy=new Float32Array(N*3),rgba=new Uint8Array(N*4),block=mapBlockers(W,D,L);
 const range=(x,r,n)=>[Math.max(0,Math.floor(x-r)),Math.min(n-1,Math.ceil(x+r))];
 for(const lamp of roomLights){
   const {x,y,z,r,h,f,power,direction}=lamp,c=new THREE.Color(lamp.color);
   const [x0,x1]=range((x+10)*W/22,r*W/22,W);
   const [z0,z1]=range((z+6)*D/12,r*D/12,D);
   const [y0,y1]=range(y*(L-1)/H,h*(L-1)/H,L);
   for(let j=y0;j<=y1;j++){
     const dy=(j*H/(L-1)-y)/h;
     // Pendants light a wider area as the beam descends. Their metal top shades the ceiling.
     const cone=direction?clamp(.33-dy*direction*1.29,.23,1):1;
     const gain=power*(direction?1-smooth(dy*direction,-.01,.12):1);
     for(let k=z0;k<=z1;k++){
       const dz=((k+.5)*12/D-6-z)/(r*cone), yz=dy*dy+dz*dz;
       if(yz>=1)continue;
       for(let i=x0;i<=x1;i++){
         const dx=((i+.5)*22/W-10-x)/(r*cone);
         const d=dx*dx+yz;
         if(d>=1)continue;
         const a=(1-d)*(1-d)*gain/(1+d*1.4);
         const v=3*(i+W*(k+D*(j+L*f)));
         energy[v]+=a*c.r;energy[v+1]+=a*c.g;energy[v+2]+=a*c.b;
       }
     }
   }
 }
 for(let i=0;i<N;i++){
   for(let channel=0;channel<3;channel++)rgba[i*4+channel]=Math.min(255,Math.round(energy[i*3+channel]*42));
   rgba[i*4+3]=Math.round(255*(1-.91*block[i]));
 }
 const tex=new THREE.Data3DTexture(rgba,W,D,L*10);
 tex.format=THREE.RGBAFormat;tex.minFilter=tex.magFilter=THREE.LinearFilter;
 tex.needsUpdate=true;roomVolume.value=tex;
 }
const liftHeight={value:0};
function bakeInteriorLight(){
 const seen=new Set();
 scene.traverse(obj=>{
   const mat=obj.material;
   if(!mat?.isMeshStandardMaterial||seen.has(mat))return;
   seen.add(mat);
   const prepare=mat.onBeforeCompile;
   mat.onBeforeCompile=(shader,renderer)=>{
     prepare.call(mat,shader,renderer);
     shader.uniforms.roomVolume=roomVolume;
     shader.uniforms.floorCircuit=roomSwitch;
     shader.uniforms.liftHeight=liftHeight;
   };
 });
}
function installInteriorShading(){
 THREE.ShaderChunk.lights_pars_begin=`
 #ifdef STANDARD
 uniform highp sampler3D roomVolume;
 uniform float floorCircuit;
 uniform float liftHeight;
 #endif
 `+THREE.ShaderChunk.lights_pars_begin;
 THREE.ShaderChunk.opaque_fragment=`
 #ifdef STANDARD
    vec3 wpIB=(vec4(-vViewPosition,0.0)*viewMatrix).xyz+cameraPosition;
    // Cabin downlight follows the moving ceiling. A soft key on the helix
    // comes from the opposite side of its rail, even beyond the room grid.
    if(wpIB.x>8.05){
      vec3 nWorld=(vec4(normal,0.0)*viewMatrix).xyz;
      vec3 localCar=wpIB-vec3(9.25,liftHeight,.5);
      float pool=(1.0-smoothstep(.78,1.083,length(localCar.xz)))*smoothstep(.02,1.4,localCar.y)*(1.0-smoothstep(2.1,2.43,localCar.y));
      float stair=(1.0-smoothstep(1.72,2.39,length(wpIB.xz-vec2(10.56,-3.45))))*smoothstep(8.14,8.57,wpIB.x);
      float rimIB=.52+.45*dot(nWorld,vec3(.76,.45,.46));
      outgoingLight+=diffuseColor.rgb*rimIB*(vec3(1.19,.92,.65)*pool+vec3(.93,.72,.50)*stair);
    }
    if(wpIB.x>-9.98 && wpIB.x<11.97 && abs(wpIB.z)<5.98 && wpIB.y>=-0.015 && wpIB.y<42.0){
      vec3 openAir=outgoingLight;
      float levelIB=floor((wpIB.y+0.015)/4.2);
      float localY=clamp(wpIB.y-levelIB*4.2,0.0,4.2);
      vec3 uvIB=vec3((wpIB.x+10.0)/22.0,(wpIB.z+6.0)/12.0,(levelIB*19.0+0.5+18.0*localY/4.2)/190.0);
      vec4 transfer=texture(roomVolume,uvIB);
      vec3 radiant=transfer.rgb*5.76;
      radiant/=1.+.14*radiant;
      float occIB=transfer.a;
      float litIB=(levelIB<=floorCircuit||levelIB>8.5)?1.0:0.075;
      vec3 Nib=(vec4(normal,0.0)*viewMatrix).xyz;
      float raking=0.88+0.32*clamp(Nib.y,-.74,1.0);
      float wallIB=1.0-smoothstep(-4.95,-3.8,wpIB.z);
      float bottom=1.0-smoothstep(0.0,.52,localY);
      float occl=1.0-0.36*wallIB*bottom;
      float inside=(1.0-smoothstep(7.9,8.18,abs(wpIB.x)))*(1.0-smoothstep(4.96,5.22,abs(wpIB.z)));
      vec3 baseIB=mix(vec3(1.0),vec3(.87,.746,.683),inside);
      if(localY<3.80 || levelIB>8.5){
        outgoingLight=mix(outgoingLight*baseIB*occl,outgoingLight,smoothstep(.76,1.85,max(outgoingLight.r,outgoingLight.b)));
        // Bounced energy softens the falloff at the edge of each lamp's pool.
        vec3 bounce=vec3(1.,.762,.48)*(.116+.11*max(0.,-Nib.y))*min(1.,radiant.r);
        outgoingLight+=diffuseColor.rgb*(radiant*raking+bounce)*litIB*occl;
      }
      if(levelIB>8.5 || levelIB<=floorCircuit) {
        outgoingLight+=diffuseColor.rgb*vec3(.075,.04,.02)*inside;
      }else{
        outgoingLight*=vec3(.53,.66,.91);
      }
      float usIB=clamp(.47+.53*occIB+.39*smoothstep(.75,1.79,max(outgoingLight.r,outgoingLight.b)),0.0,1.0);
      outgoingLight*=usIB*(1.0-bottom*(1.0-occIB)*.38);
      // The stair and lift have no opaque slab to conceal a floor boundary.
      // Fade the baked volume into their continuous, independent lighting.
      float exterior=smoothstep(7.88,8.215,wpIB.x);
      float fadeY=smoothstep(.015,.57,localY)*(1.0-smoothstep(3.18,3.79,localY));
      float fadeXZ=(1.0-smoothstep(11.32,11.96,wpIB.x))*(1.0-smoothstep(5.47,5.97,abs(wpIB.z)));
      outgoingLight=mix(openAir,outgoingLight,mix(1.0,fadeXZ*fadeY,exterior));
    }
 #endif
 `+THREE.ShaderChunk.opaque_fragment;
}
