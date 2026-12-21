// Metric geometry converted offline from the credited GLBs. The game never
// contacts an asset server and retains one set of textures per base mesh.
const library=new Map();
async function unpackCast(data){
 const raw=atob(data),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const base=4+new DataView(bytes.buffer).getUint32(0,true);
 const manifest=JSON.parse(new TextDecoder().decode(bytes.subarray(4,base)));
 const read=(Type,[start,len])=>new Type(bytes.buffer,base+start,len/Type.BYTES_PER_ELEMENT);
 async function surface(data,srgb){
   const blob=new Blob([read(Uint8Array,data)],{type:'image/webp'});
   const img=await createImageBitmap(blob,{colorSpaceConversion:'none'});
   const tex=new THREE.Texture(img);
   tex.flipY=false;tex.anisotropy=4;
   if(srgb)tex.colorSpace=THREE.SRGBColorSpace;
   tex.needsUpdate=true;return tex;
 }
 await Promise.all(Object.entries(manifest).map(async ([key,m])=>{
   const [map,normalMap]=await Promise.all([surface(m.map,true),surface(m.normal,false)]);
   const attrs={
    position:new THREE.BufferAttribute(Float32Array.from(read(Int16Array,m.pos),x=>x/m.scale),3),
    normal:new THREE.BufferAttribute(read(Int8Array,m.norm),3,true),
    uv:new THREE.BufferAttribute(read(Uint16Array,m.uv),2,true)
   };
   if(m.joints){
     attrs.skinIndex=new THREE.BufferAttribute(read(Uint8Array,m.joints),4);
     attrs.skinWeight=new THREE.BufferAttribute(read(Uint8Array,m.weights),4,true);
   }
   function resolution(idx){
     const g=new THREE.BufferGeometry();
     for(const [name,attr] of Object.entries(attrs))g.setAttribute(name,attr);
     g.setIndex(new THREE.BufferAttribute(read(Uint16Array,idx),1));g.computeBoundingSphere();
     return g;
   }
   library.set(key,{info:m,map,normalMap,high:resolution(m.idx),mid:resolution(m.mid),low:resolution(m.low)});
 }));
}
async function loadCast(){
 await Promise.all([unpackCast('@HEADS@'),unpackCast('@OUTFITS@')]);
}
const featuredFaces={
 0:'ryu',1:'vic',2:'joo',3:'jun',4:'so',5:'max',6:'min',7:'yun',8:'jun',9:'ro',10:'an',11:'so',
 12:'ro',13:'ryu',14:'yun',15:'min',16:'joo',17:'sil',18:'rin',19:'leo',20:'sil',21:'jun',
 22:'max',23:'rin',24:'so',25:'min',26:'kate',27:'max',28:'an',29:'jun',30:'yun',31:'leo',
 32:'so',33:'sil',34:'joo',35:'an',36:'vic',37:'ada',38:'min',39:'yun',40:'jun',41:'so',
 42:'min',43:'joo',44:'ro',45:'jun',46:'em',47:'so',48:'min',49:'an',50:'jun',51:'ryu',
 52:'rin',53:'vic',54:'yun',55:'min',56:'ro',57:'so',58:'jun',59:'max',60:'an',61:'min',62:'joo',
 63:'ro',64:'jun',65:'yun',66:'vic',67:'max',68:'joo',69:'min',70:'so',71:'jun',72:'ro',73:'rin',
 74:'jun',75:'so',76:'max',77:'yun',78:'min',79:'joo',80:'rin',81:'so',82:'jun',83:'min',84:'an',
 85:'ro',86:'yun'
};
function castKey(id,slim){
 const pool=slim?['an','yun','joo','so','sil','kate','rin','ada']:['jun','min','ro','max','ryu','em','leo','vic'];
 return featuredFaces[id]||pool[Math.floor(wardrobeSample(id,161)*pool.length)];
}
function skinTone(key){
 return {min:0xd99978,yun:0xedb795,jun:0xcb8967,so:0xedb08b,ryu:0xcd9175,sil:0xe2ab90,
  ro:0xe0a487,joo:0xf0bfa9,an:0xdda081,rin:0xdda788,vic:0xc78c6a,leo:0xc3876f,
  kate:0xeec1a7,max:0xe0ae96,ada:0x955842,em:0x824a33}[key];
}
// All crania share a metric eye plane and individual lip lines. Drive both
// the lower jaw and the appearance of eyelids and teeth with the same clock.
const faceVaryings=`
 varying vec3 anatomy;
 uniform vec4 acts;
 uniform vec4 look;
 uniform vec4 proportions;
 uniform vec3 neckline;
 uniform mat3 collarPose;
 uniform float shortHair;
`;
const moveFace=`
 anatomy=position;
 float front=smoothstep(.035,.069,position.z);
 float y=position.y-acts.w;
 float jaw=(1.-smoothstep(-.011,.003,y))*front;
 float mid=1.-smoothstep(.007,.045,abs(position.x));
 transformed.y-=acts.x*jaw*(.004+.005*mid)*(1.-smoothstep(.031,.069,-y));
 transformed.z-=jaw*acts.x*.002;
 transformed.y+=acts.y*front*smoothstep(.002,.025,abs(position.x))*(1.-smoothstep(.026,.055,abs(position.x)))*exp(-y*y/.00051)*.0039;
 transformed.x*=1.+proportions.x*(1.-smoothstep(.035,.118,position.y));
 transformed.y+=proportions.y*smoothstep(.103,.19,position.y);
 transformed.z+=front*proportions.z*exp(-dot(vec2(position.x*53.,(position.y-.065)*36.),vec2(position.x*53.,(position.y-.065)*36.)));
 transformed.x+=front*proportions.w*sin(33.*position.y);
 float nape=shortHair*(1.-smoothstep(-.046,.004,position.z));
 float neckMix=1.-smoothstep(-.032,.003,position.y-.021*nape);
 vec3 baseNeck=vec3(position.x,position.y,position.z+.012);
 baseNeck.xz*=min(1.,.035/max(.001,length(baseNeck.xz)));
 baseNeck.z-=.018;
 transformed=mix(transformed,collarPose*baseNeck,neckMix);
`;
const faceInk=`
 vec2 texpos=vMapUv;
 vec2 U=dFdx(texpos),Vv=dFdy(texpos), X=dFdx(anatomy.xy),Y=dFdy(anatomy.xy);
 float determinant=X.x*Y.y-X.y*Y.x;
 float faceMask=smoothstep(.047,.073,anatomy.z);
 vec2 eye=vec2(abs(anatomy.x)-.0318,anatomy.y-.095);
 float orbit=(1.-smoothstep(.012,.021,abs(eye.x)))*(1.-smoothstep(.005,.013,abs(eye.y)))*faceMask;
 vec2 shift=vec2(-look.x*.004,look.y*.003)*orbit;
 shift.y+=acts.z*.012*orbit;
 if(abs(determinant)>1.e-11){
   vec2 offset=vec2(Y.y*shift.x-Y.x*shift.y,-X.y*shift.x+X.x*shift.y)/determinant;
   texpos+=clamp(U*offset.x+Vv*offset.y,vec2(-.018),vec2(.018));
 }
 vec3 faceColor=texture2D(map,texpos).rgb;
 float neckBand=1.-smoothstep(-.024,.004,anatomy.y-.013*shortHair*(1.-smoothstep(-.045,.002,anatomy.z)));
 faceColor=mix(faceColor,neckline,neckBand);
 float strand=(1.-smoothstep(.036,.113,dot(faceColor,vec3(.25,.6,.15))))*smoothstep(.06,.151,anatomy.y+abs(anatomy.x)*.52);
 faceColor*=mix(vec3(1.),vec3(look.z,1.,look.w),strand);
 float closed=1.-smoothstep(.0003,.0017,abs(eye.y+.003-.002*abs(eye.x)/.017));
 faceColor*=1.-closed*orbit*acts.z*.59;
 // The mouth follows the curvature of each actor's lips. The teeth sit
 // inside the upper lip and dim toward the corners.
 float ax=abs(anatomy.x);
 float gap=anatomy.y-acts.w+.0006-.0019*smoothstep(.006,.024,ax);
 float shape=1.-smoothstep(.003,.023,ax);
 float opening=acts.x*shape;
 float mouth=(1.-smoothstep(.0015*opening,.0015*opening+.00095,abs(gap)))*smoothstep(.05,.29,opening)*faceMask;
 float teeth=smoothstep(-.0003,.00055,gap)*smoothstep(.25,.65,opening);
 faceColor=mix(faceColor,mix(vec3(.039,.006,.007),vec3(.55,.45,.35),teeth),mouth);
 diffuseColor.rgb*=faceColor;
`;
function realisticPortrait(head,id,slim,act){
 const key=castKey(id,slim),asset=library.get(key),skull=group(head);
 const rnd=k=>wardrobeSample(id+63,k);
 skull.scale.set((slim?.963:.984)+rnd(8)*.064,.951+rnd(11)*.086,.926+rnd(7)*.085);
 const mat=new THREE.MeshStandardMaterial({map:asset.map,normalMap:asset.normalMap,roughness:.71});
 mat.normalScale.setScalar(.38);
 mat.color.setRGB(1,rnd(4)*.085+.87,rnd(2)*.107+.855).multiplyScalar(.78+.18*rnd(21));
 const neckline=new THREE.Color(skinTone(key)).multiplyScalar(.93);
 const collarPose=new THREE.Matrix3(),neutral=new THREE.Matrix4();
 const acts=new THREE.Vector4(0,0,0,asset.info.mouth);
 const look=new THREE.Vector4(0,0,.88+rnd(2)*.94,.73+rnd(3)*.46);
 const proportions=new THREE.Vector4(.25*rnd(15)-.135,.011*rnd(5)-.005,.01*rnd(9)-.004,.002*rnd(13)-.001);
 mat.userData.face=true;
 mat.customProgramCacheKey=()=> 'evening-portrait';
 mat.onBeforeCompile=shader=>{
   for(const [k,value] of Object.entries({acts,look,proportions,neckline,collarPose}))shader.uniforms[k]={value};
   shader.uniforms.shortHair={value:slim?0:1};
   shader.vertexShader=faceVaryings+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+moveFace);
   shader.fragmentShader=faceVaryings+shader.fragmentShader.replace('#include <map_fragment>',faceInk);
 };
 const surface=model(skull,asset.high,0,0,0,1,1,1,mat);
 surface.userData.cast=asset;
 if([3,6,13,15,17,32,44,57,62,66,75,81,84,88,94].includes(id)){
   const frame=[0x382222,0x343238,0x4f3830,0xa78a5a][id%4],square=id%3===1;
   for(const side of [-1,1]){
     const rim=group(skull,.033*side,.094,.097,side*.155);
     const glass=geo('eyewear/'+square,()=>{
       const curve=a=>Math.sign(a)*Math.abs(a)**(square?.59:.9);
       const path=new THREE.CatmullRomCurve3(Array.from({length:40},(_,i)=>{
         const t=i*TAU/40;
         return new V(.025*curve(Math.cos(t)),(square?.016:.019)*curve(Math.sin(t)),0);
       }),true);
       return new THREE.TubeGeometry(path,44,square?.00138:.00117,6,true);
     });
     model(rim,glass,0,0,0,1,1,1,frame);
     rod(skull,side*.057,.099,.093,side*.069,.098,.077,.0016,frame);
     rod(skull,side*.069,.098,.077,side*.078,.101,-.019,.00135,frame);
     rod(skull,side*.008,.096,.101,0,.099,.102,.0014,frame);
   }
 }
 return {emote(t,speech,smile,x,y,blink){
   collarPose.setFromMatrix4(neutral.makeRotationFromQuaternion(head.quaternion)).transpose();
   acts.set(speech,smile,blink,acts.w);look.x=clamp(x,-1,1);look.y=clamp(y,-1,1);
 }};
}
// The arm bind matrices transform a T-pose to the game's hanging-arm
// convention. Props, wrists and finger joints stay on the same control rig.
function fitWardrobe(key,body,torso,limbs,skin,id,coat){
 const asset=library.get(key),a=asset.info;
 const bones=[body,torso],inv=[new THREE.Matrix4(),new THREE.Matrix4()];
 const at=(x,y,z)=>new THREE.Matrix4().makeTranslation(-x,-y,-z);
 for(const {s,hip,knee,ankle,upper,elbow,hand} of limbs){
   bones.push(hip,knee,ankle,upper,elbow,hand);
   inv.push(at(s*a.hips,0,0),at(s*a.hips,-legA,0),at(s*a.hips,-legA-legB,0));
   for(const d of [0,.299,.555])inv.push(a.tpose?
     new THREE.Matrix4().makeRotationZ(-s*Math.PI/2).multiply(at(s*(a.shoulder+d),.462,-.004)):
     at(s*a.shoulder,.459-d,-.004));
 }
 const mat=new THREE.MeshStandardMaterial({map:asset.map,normalMap:asset.normalMap,roughness:.81,side:THREE.DoubleSide});
 mat.normalScale.setScalar(.51);
 const tint=new THREE.Color(coat).multiplyScalar(.92),skinInk=new THREE.Color(skin);
 const outfit=['studio','sweater','tee','track'].indexOf(key);
 mat.customProgramCacheKey=()=> 'fitted-clothes';
 mat.onBeforeCompile=shader=>{
   shader.uniforms.garment={value:outfit};
   shader.uniforms.coatTint={value:tint};
   shader.uniforms.skinInk={value:skinInk};
   const vs='varying vec3 seam;\n';
   shader.vertexShader=vs+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nseam=position;');
   shader.fragmentShader=vs+'uniform vec3 coatTint,skinInk; uniform int garment;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 col=texture2D(map,vMapUv).rgb;
   float lightness=dot(col,vec3(.26,.67,.07));
   float side=abs(seam.x);
   if(garment==0){
     float neckline=.467+.047*smoothstep(.004,.092,side);
     float exposed=max(smoothstep(.136,.144,side)*smoothstep(.32,.397,seam.y),smoothstep(0.,.003,seam.y-neckline));
     float armhole=abs(side-.138)-.11*(seam.y-.41);
     float border=1.-smoothstep(.002,.007,abs(armhole));
     vec3 pants=mix(vec3(.031,.044,.083),vec3(.063,.121,.144),coatTint.b);
     vec3 cloth=mix(pants*(.57+.77*lightness),coatTint*clamp(13.*lightness,.55,1.3),smoothstep(.077,.081,seam.y));
     if(seam.y<-.722)cloth=mix(col,pants*1.45,smoothstep(-.883,-.871,seam.y));
     cloth*=1.-.16*(1.-smoothstep(.004,.009,abs(seam.y-neckline)));
     // Contour stitching and a pair of reflective chevrons on the left chest.
     float piping=abs(side-.09-.016*cos(19.*seam.y));
     float welt=(1.-smoothstep(.0006,.0021,piping))*smoothstep(.082,.117,seam.y)*(1.-smoothstep(.439,.471,seam.y));
     cloth*=1.-.2*welt;
     vec2 badge=seam.xy-vec2(.071,.407);
     float fold=badge.y+.56*abs(badge.x);
     float mark=min(abs(fold),abs(fold-.007));
     if(seam.z>.037)cloth=mix(cloth,vec3(.91,.84,.7),(1.-smoothstep(.013,.016,abs(badge.x)))*(1.-smoothstep(.001,.0023,mark)));
     col=mix(cloth,skinInk*clamp(.77+lightness*2.1,.75,1.12),exposed);
     col*=1.-.26*border*smoothstep(.34,.419,seam.y);
   }else{
     float cloth=garment==2?smoothstep(.01,.07,col.g-col.r):0.;
     if(garment==1)cloth=max(smoothstep(-.003,.079,col.r-col.b)*smoothstep(-.196,-.132,seam.y),smoothstep(-.036,.032,seam.y)*(1.-smoothstep(.463,.51,seam.y)));
     float sleeveSkin=garment==1?0.:smoothstep(.024,.15,col.r-col.g)*smoothstep(.116,.165,side)*smoothstep(-.19,-.055,seam.y);
     col=mix(col,coatTint*clamp(lightness*(garment==1?2.1:6.6),.53,1.67),cloth);
     col=mix(col,skinInk*clamp(.57+lightness*1.22,.72,1.23),sleeveSkin);
     if(seam.y>.512)col=mix(col,skinInk*.88,smoothstep(.512,.542,seam.y));
   }
   diffuseColor.rgb*=col;`);
 };
 const o=new THREE.SkinnedMesh(asset.high,mat);
 o.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());
 o.userData.cast=asset;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
 body.add(o);
}
