const levels=[],stairFlights=[],ceilings=[],areas=[],windowRain={value:0},rainTime={value:0};
const stairPlanters=[],liftFrames=[],liftSightlines=[];
const spiralX=10.56,spiralZ=-3.45,treads=24;
const stairRise=H/treads,spiralRadius=1.63;
function stairPos(level,r=spiralRadius){
 return new V(spiralX-r*Math.cos(TAU*level),H*level,spiralZ+r*Math.sin(TAU*level));
}
function stairTread(inner,outer,thick){
 const s=new THREE.Shape();
 for(const r of [inner,outer])for(let i=0;i<=4;i++){
   const a=(r===inner?i-2:2-i)*TAU/(4*treads);
   const x=spiralRadius-r*Math.cos(a),z=-r*Math.sin(a);
   if(!i&&r===inner)s.moveTo(x,z);else s.lineTo(x,z);
 }
 s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false});
 g.rotateX(-Math.PI/2);return g;
}
// A continuous rolled stringer and laminated balustrade follow the pitch of
// each flight. The outer rail leaves the entry and exit clear for walkers.
function helixPanel(r,lower,upper,gap){
 return geo(['helical',r,lower,upper,gap].join('/'),()=>{
   const p=[],idx=[],uv=[],n=72;
   for(let i=0;i<=n;i++){
     const u=i/n,a=mix(gap,1-gap,u),pt=stairPos(a,r);
     for(const dy of [lower,upper]){p.push(pt.x,pt.y+dy,pt.z);uv.push(u*10,dy)}
     if(i){const k=i*2;idx.push(k-2,k,k+1,k-2,k+1,k-1)}
   }
   const o=new THREE.BufferGeometry();
   o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   o.setIndex(idx);o.computeVertexNormals();return o;
 });
}
function fitFacade(g,ceiling,f,steel,brass){
 const trim=group(g);trim.userData.trim=true;
 const light=material('soffit');
 // Reveal the thickness of each floor and terminate glass with aluminium caps.
 for(const z of [5.216,-5.216]){
   box(trim,0,-.38,z,16.48,.067,.082,steel);
   box(trim,0,-.294,z,16.4,.023,.012,0x56637a);
   for(let k=-7;k<=7;k+=2)box(trim,k,-.166,z,.022,.317,.032,0x111b2a);
 }
 for(const s of [-1,1]){
   box(trim,s*8.196,-.365,0,.074,.065,10.41,steel);
   for(let j=-4;j<=4;j+=2)box(trim,s*8.18,-.163,j,.024,.307,.022,0x111b2a);
 }
 if(f!==9){
   for(const x of [-7.78,7.8]){
     for(const z of [-4.79,4.88]){
       if(x>0&&z>0)continue;
       box(trim,x,1.914,z,.089,3.812,.071,brass);
       box(trim,x-.072,1.912,z,.036,3.803,.058,steel);
     }
   }
   // Recessed linear coves with gaps where the ceiling joists cross.
   for(let k=0;k<4;k++){
     const x=-5.84+3.9*k;
     box(ceiling,x,3.753,4.87,3.84,.112,.27,steel);
     box(ceiling,x,3.687,4.819,3.28,.022,.073,light);
     box(ceiling,x,3.691,4.99,3.76,.024,.031,brass);
     box(ceiling,x,3.733,-4.282,3.76,.071,.133,0x493427);
     box(ceiling,x,3.684,-4.213,3.68,.025,.058,light);
     localGlow(f,x,3.544,-4.03,2.36,2.93,0xffc282,1.71,1);
     localGlow(f,x,3.6,4.31,2.15,3.72,0xffd8a1,1.09,1);
   }
   for(let k=-3;k<=3;k++){
     const x=k*2.32;
     box(ceiling,x,3.762,2.81,.053,.095,2.89,steel);
     for(const z of [1.63,3.49]){
       cyl(ceiling,x,3.632,z,.081,.078,.184,steel);
       cyl(ceiling,x,3.532,z,.069,.069,.012,light);
     }
   }
   for(let k=0;k<5;k++)box(trim,-7.854,.136,-4.5+k*2.06,.064,.247,1.972,steel);
 }else{
   // Low planters along the glass parapet. The roof's walking lane stays clear.
   for(const x of [-5.69,.46,5.46]){
     box(trim,x,.21,4.83,3.397,.387,.448,steel);
     box(trim,x,.418,4.83,3.45,.033,.474,brass);
     for(let i=0;i<9;i++){
       const px=x-1.48+.37*i;
       leafSpray(trim,px,.427,4.8,.396+.094*Math.sin(i*4.03),0);
       if(i%2===0){
         ball(trim,px,.68,5.026,.039,.039,.039,'whiteGlow');
         halo(trim,px,.68,5.047,.46);
       }
     }
   }
 }
}
const haloMat=new THREE.MeshBasicMaterial({map:texture(64,(ctx,n)=>{
 const g=ctx.createRadialGradient(32,32,0,32,32,32);
 for(const [p,c] of [[0,'rgba(255,227,156,.64)'],[.16,'rgba(255,176,83,.28)'],[.49,'rgba(255,147,50,.08)'],[1,'rgba(255,120,36,0)']])g.addColorStop(p,c);
 ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
}),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
function halo(g,x,y,z,size){
 const o=model(g,geo('plane',()=>new THREE.PlaneGeometry()),x,y,z,size,size,1,haloMat,.5);
 o.rotateX(-.27);return o;
}
const wetPane=new THREE.ShaderMaterial({
 transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
 uniforms:{wet:windowRain,t:rainTime},
 vertexShader:`precision highp float;
 varying vec2 vU;
 void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`precision highp float;
 varying vec2 vU; uniform float wet,t;
 float rand(vec2 i){return fract(sin(dot(i,vec2(71.12,48.37)))*139.486);}
 void main(){
   vec2 p=vU*vec2(32.0,21.0);
   p.y+=t*(0.6+rand(vec2(floor(p.x),0.0))*2.6);
   vec2 j=floor(p);
   vec2 q=fract(p)-vec2(0.5,0.34);q.x+=(rand(j)-0.5)*0.64;
   float a=(1.0-smoothstep(0.06,0.14,length(q*vec2(1.35,1.0))))*step(0.68,rand(j));
   a+=step(0.82,rand(j))*(1.0-smoothstep(0.0,0.036,abs(q.x)))*smoothstep(0.0,0.16,q.y)*0.26;
   gl_FragColor=vec4(0.5,0.79,1.0,wet*a*0.53);
 }`
});
function buildShell(){
 const steel=material('dark'), brass=material('bronze'), lightStrip=lit(0xffb65b,1.43);
 mats.set('soffit',lit(0xffc279,1.39));
 const railGlass=material('glass').clone();
 railGlass.opacity=.245;railGlass.color.set(0x637e99);railGlass.roughness=.19;
 const stringer=steel.clone();stringer.side=THREE.DoubleSide;
 const pavement=['marble','parquet','planks','carpet','parquet','planks','carpet','planks','parquet','concrete'];
 const wallMats=[0xdac8b1,0xb68b65,0xc4c2b0,0xa1acbd,0xe4b788,0xc19266,0xb0b7bb,0xd7b384,0xffead7].map(c=>{const m=material('paint').clone();m.color.set(c);return m});
 const backGlass=material('glass').clone();backGlass.opacity=.165;
 const platformDoors=[];
 const glazing=backGlass.clone();glazing.opacity=.079;
 // Two curved leaves slide around each cylinder, never across a passenger.
 function addDoors(parent,r){
   const panels=[-1,1].map(sign=>{
     const panel=group(parent);
     panel.userData.dynamic=true;
     const geoLeaf=geo('door'+r+'/'+sign,()=>new THREE.CylinderGeometry(r,r,2.35,7,1,true,-Math.PI/2+(sign<0?-.75:0),.75));
     model(panel,geoLeaf,0,1.2,0,1,1,1,glazing);
     box(panel,-r,1.2,.012*sign,.024,2.34,.018,brass);
     box(panel,-r+.011,1.2,.025*sign,.009,2.32,.007,0x533929);
     return panel;
   });
   return opening=>{
     panels[0].rotation.y=-.761*opening;
     panels[1].rotation.y=.761*opening;
   };
 }
 const plate=stairTread(1.045,2.221,.133),finish=stairTread(1.051,2.215,.019);
 const nosing=stairTread(2.202,2.225,.043);
 const rail=(g,a,b,y,r,m)=>rod(g,a.x,a.y+y,a.z,b.x,b.y+y,b.z,r,m);
 // Hollow landings let the moving cabin and its riders pass between floors.
 const rimGeo=geo('lift-rim',()=>{
   const s=new THREE.Shape(),p=new THREE.Path();
   s.absarc(0,0,1.234,0,TAU,false);p.absarc(0,0,1.108,0,TAU,true);s.holes.push(p);
   const ring=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:22});
   ring.rotateX(-Math.PI/2);ring.translate(0,-.5,0);return ring;
 });
 const rim=(g,y,h,m)=>model(g,rimGeo,9.25,y,.5,1,h,1,m);
 const pole=(g,a,y,r,m)=>cyl(g,a.x,a.y+y*.5,a.z,r,r,y,m,8);
 function window(g,x,y,z,width,height,ry){
   box(g,x,y,z,width,height,.035,backGlass,ry);
   const pane=model(g,geo('plane',()=>new THREE.PlaneGeometry()),x+.025*Math.sin(ry),y,z+.025*Math.cos(ry),width,height,1,wetPane,ry);
   pane.renderOrder=4;
   for(let k=-1;k<=1;k++)box(g,x+Math.cos(ry)*width*k/2,y,z-Math.sin(ry)*width*k/2,.08,height,.12,steel,ry);
 }
 for(let f=0;f<10;f++){
   const g=group(scene,0,H*f,0);levels.push(g);
   const frontage=group(g);frontage.userData.dynamic=true;liftSightlines.push(frontage);
   const roof=group(g);roof.userData.dynamic=true;ceilings.push(roof);
   fitFacade(g,roof,f,steel,brass);
   box(g,0,-.2,0,16.2,.33,10.2,'dark');
   box(g,0,-.055,0,16.08,.07,10.08,'concrete');
   const geoFloor=new THREE.PlaneGeometry(16.04,10.04,96,60),colors=[],uv=geoFloor.attributes.uv;
   for(let i=0;i<uv.count;i++){
     const oc=f===9?1:.25+.75*visibility[i]/255;
     const bounce=uv.count+3*i;
     for(let c=0;c<3;c++)colors.push(oc*(1+(f===9?0:visibility[bounce+c]/255)));
     uv.setXY(i,uv.getX(i)*3.7+f*.34,uv.getY(i)*2.34+f*.271);
   }
   geoFloor.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
   const floorMat=material(pavement[f]).clone();floorMat.vertexColors=true;
   const deck=model(g,geoFloor,0,0,0,1,1,1,floorMat);deck.rotation.x=-Math.PI/2;deck.castShadow=false;
   for(let s of [-1,1]){
    box(g,0,-.18,s*5.1,16.32,.435,.15,steel);
    box(g,8.07*s,-.18,0,.17,.435,10.2,steel);
    box(g,0,-.074,s*5.181,16.33,.027,.015,brass);
    box(g,0,-.277,s*5.186,16.34,.046,.019,0x324058);
    box(g,8.16*s,-.277,0,.015,.046,10.29,0x324058);
    box(g,8.159*s,-.074,0,.015,.027,10.22,brass);
   }
   if(f!==9){
     const wall=wallMats[f];
     box(g,0,1.95,-5.015,10.5,3.9,.14,wall);
     for(const x of [-6.58,6.58])window(g,x,1.95,-5,2.76,3.9,0);
     box(g,-8,1.95,-2.95,.14,3.9,4.2,wall);
     for(let i=0;i<2;i++)window(g,-8,1.95,.59+2.95*i,2.96,3.9,Math.PI/2);
     for(const [x,z] of [[-8,-5],[8,-5],[-8,5],[-5.15,-5],[5.15,-5]]){
       box(g,x,1.97,z,.22,4,.22,steel);
       box(g,x,.23,z,.25,.46,.25,brass);
     }
     for(let x=-7.75;x<8;x+=3.9)box(roof,x,3.84,0,.12,.115,9.97,steel);
     for(let x of [-3.95,3.95]){
       box(roof,x,3.82,-.95,2.8,.085,.82,'cream');
       box(roof,x,3.766,-.95,2.68,.035,.75,'whiteGlow');
     }
     box(g,0,.09,-4.896,15.95,.18,.095,'walnut');
     box(g,-7.9,.09,0,.1,.18,9.9,'walnut');
     for(const z of [-4.85,-2.4,-1.15,2.1,4.95]){
       box(z>1?frontage:g,8,1.97,z,.105,3.98,.105,steel);
     }
     window(frontage,8,1.98,3.52,2.86,3.96,Math.PI/2);
     // Front edge is completely open. Slim corner trim delineates the two faces.
     box(frontage,8.02,1.96,5.02,.075,3.95,.075,steel);
     const area=new THREE.RectAreaLight([0xffd19c,0xffc484,0xffe2b8,0xffecd5,0xffca87,0xffc17a,0xffc58f,0xffbd79,0xffdcab][f],5,10.8,3.85);
     area.position.set(0,f*H+3.58,.14);area.rotation.x=-Math.PI/2;scene.add(area);areas.push(area);
   }else{
     for(let s of [-1,1]) {
       box(g,0,.54,s*5,16,1.07,.045,'glass');
       box(g,0,1.11,s*5,16,.055,.065,steel);
       for(let j=-8;j<=8;j+=2)box(g,j,.54,s*5,.047,1.09,.047,steel);
     }
     for(let x of [-8,8]){
       const len=x<0?10:3;
       box(g,x,.54,5-len/2,.04,1.08,len,'glass');
       box(g,x,1.11,5-len/2,.06,.05,len,steel);
       for(let j=0;j<=len;j+=1.5)box(g,x,.55,5-j,.045,1.1,.045,steel);
     }
   }
   // Landings and one continuous helical stair, with a light under every tread.
   const outer=group(g);
   const frame=group(outer);frame.userData.dynamic=true;liftFrames.push(frame);
   const plant=group(outer);plant.userData.dynamic=true;stairPlanters.push(plant);
   const stairs=group(outer);stairs.userData.dynamic=true;stairFlights.push(stairs);
   box(outer,8.69,-.088,spiralZ,1.57,.17,.423,steel);
   box(outer,8.176,-.094,spiralZ,.587,.181,1.09,steel);
   box(outer,8.15,-.008,spiralZ,.588,.015,1.071,'wood');
   if(f===9)box(outer,8.952,-.012,spiralZ,1.134,.025,.425,'wood');
   box(outer,8.037,-.089,.5,.24,.16,1.894,steel);
   rim(frame,-.126,.194,steel);rim(frame,-.021,.034,brass);
   if(f===0)cyl(outer,9.25,-.163,.5,1.1,1.1,.17,steel,32);
   if(f<9){
     model(stairs,helixPanel(2.229,-.277,-.087,.002),0,0,0,1,1,1,stringer);
     model(stairs,helixPanel(2.194,.064,.852,1/treads),0,0,0,1,1,1,railGlass);
     model(stairs,helixPanel(1.044,-.248,-.062,0),0,0,0,1,1,1,stringer);
     for(let i=0;i<treads;i++){
       const a=i/treads,b=(i+1)/treads;
       const p=stairPos(a),ry=TAU*a;
       const step=group(stairs,p.x,p.y,p.z,ry);
       model(step,plate,0,-.152,0,1,1,1,steel);
       model(step,finish,0,-.019,0,1,1,1,'wood');
       model(step,nosing,0,-.062,0,1,1,1,lightStrip);
       for(const sign of [-1,1]){
         const h=sign*Math.PI/treads;
         box(step,spiralRadius*(1-Math.cos(h)),-.036,spiralRadius*Math.sin(h),1.12,.026,.019,sign===1?brass:lightStrip,h);
       }
       for(const radius of [1.08,2.19]){
         if(radius>2&&(i===0||i===treads-1)){
           if(i===treads-1)pole(stairs,stairPos(a,radius),.94,.021,brass);
           continue;
         }
         const pt=stairPos(a,radius),end=stairPos(b,radius);
         rail(stairs,pt,end,.92,.035,brass);
         rail(stairs,pt,end,-.16,.063,steel);
         if(i%2===0)pole(stairs,pt,.94,.021,brass);
         if(radius>2){
           rail(stairs,pt,end,.862,.016,lightStrip);
           if(i%2===0)ball(stairs,pt.x,pt.y+.948,pt.z,.061,.061,.061,'whiteGlow');
           if(i%4===0)halo(stairs,pt.x,pt.y+.94,pt.z,.6);
         }
       }
     }
   }
   const height=f===9?2.85:H;
   // A brass ring, recessed downlight and two jambs pick out each lift landing.
   rim(frame,height-.307,.044,'warm');
   if(f===9)cyl(outer,9.25,height-.19,.5,1.176,1.166,.225,steel,32);
   for(const side of [-1,1]){
     box(outer,8.31,height*.48,.5+side*.738,.08,height-.33,.095,brass);
     box(outer,8.361,height*.48,.5+side*.738,.033,height-.39,.061,'warm');
   }
   halo(frame,9.25,height-.44,.55,1.06);
   localGlow(f,9.24,height-.45,.52,1.65,2.54,0xffd396,1.19);
   if(f<9){
     cyl(plant,spiralX,.093,-3.45,.807,.727,.185,'dark',24);
     studio(plant,'planter',spiralX,.16,spiralZ,'dark').scale.set(2.3,1.25,2.3);
     studio(plant,'towerCore',spiralX,0,spiralZ);
     rod(plant,spiralX,.7,-3.45,spiralX,2.66,-3.45,.054,'walnut');
     for(let k=0;k<10;k++){
       const a=k*2.4+f,dx=Math.sin(a)*(.27+k%3*.091),dz=Math.cos(a)*.376,yy=1.18+k*.164;
       leafSpray(plant,spiralX+dx,yy,spiralZ+dz,.565+((k+f)%4)*.092,k%2?0:1);
       rod(plant,spiralX,yy-.56,-3.45,spiralX+dx,yy,-3.45+dz,.025,'walnut');
     }
     for(let k=0;k<5;k++)leafSpray(plant,spiralX+.412*Math.sin(k*2.4),.768,spiralZ+.427*Math.cos(k*2.4),.66,0);
     for(let k=0;k<7;k++){
       ball(plant,spiralX+.51*Math.sin(k*2.4),.95+k*.18,-3.45+.49*Math.cos(k*2.4),.052,.052,.052,'warm');
     }
     localGlow(f,spiralX,.99,-3.42,1.45,1.4,0xffcc67,1.9);
   }
   if(f<9){
     // Each tread is picked up by the light from the handrail above.
     for(let i=0;i<12;i++){
       const p=stairPos((i+.03)/12,1.646);
       localGlow(f,p.x,p.y+.36,p.z,1.595,1.678,0xffcd78,1.41);
     }
   }
   const skin=new THREE.Mesh(geo('shaft',()=>new THREE.CylinderGeometry(1.16,1.16,1,40,1,true,-.849,TAU-1.444)),glazing);
   skin.scale.y=height;skin.position.set(9.25,height*.5,.5);outer.add(skin);
   platformDoors.push(addDoors(group(outer,9.25,0,.5),1.14));
   for(let a=0;a<6;a++){
     const t=-2.394+a*.958;
     const x=9.25+Math.cos(t)*1.14,z=.5+Math.sin(t)*1.14;
     const casing=z>.8?frame:outer;
     box(casing,x,height*.5,z,.041,height,.041,steel);
     if(a===0||a===2||a===5)box(casing,x+.024,height*.5,z+.024,.024,height,.024,'warm');
   }
   rim(frame,height-.211,.132,steel);rim(frame,height-.279,.018,brass);
   rim(frame,.069,.086,steel);rim(frame,.128,.021,brass);
   const number=texture(128,(ctx,n)=>{
     ctx.fillStyle='#132231';ctx.fillRect(0,0,n,n);
     ctx.strokeStyle='#be874e';ctx.lineWidth=4;ctx.strokeRect(5,5,n-10,n-10);
     ctx.fillStyle='#ffe5ab';ctx.font='bold 69px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(f===9?'RF':String(f+1).padStart(2,'0'),64,68);
   });
   const enamel=new THREE.MeshBasicMaterial({map:number});
   model(frame,geo('floorMarker',()=>new THREE.PlaneGeometry()),9.88,height-.588,1.612,.436,.436,1,enamel,.525);
 }
 const roofLight=new THREE.RectAreaLight(0xffae5c,5.8,10,5);
 roofLight.position.set(0,H*9+3.45,0);roofLight.rotation.x=-Math.PI/2;scene.add(roofLight);
 const lift=group(scene,9.25,0,.5);
 // Top surface of the sill is flush with the floor, including during boarding.
 for(const y of [-.084,2.48]){
   cyl(lift,0,y,0,1.075,1.075,.12,'steel',40);
   cyl(lift,0,y+.07,0,1.079,1.079,.027,'bronze',40);
   if(y>1)cyl(lift,0,y-.074,0,.936,.936,.041,'whiteGlow',32);
 }
 cyl(lift,0,-.009,0,1.044,1.044,.016,'walnut',40);
 const carGlass=backGlass.clone();carGlass.opacity=.037;
 const carWall=geo('car sides',()=>new THREE.CylinderGeometry(1.027,1.027,2.36,36,1,true,-Math.PI/2+.79,TAU-1.58));
 model(lift,carWall,0,1.2,0,1,1,1,carGlass);
 for(let s of [-1,1]){
   box(lift,.42,1.24,.93*s,.053,2.45,.057,brass);
   box(lift,-.732,1.2,.717*s,.04,2.36,.041,brass);
   box(lift,-.73,1.2,.75*s,.021,2.36,.021,'warm');
 }
 // A low band makes the moving car distinguishable from a bare landing.
 for(const y of [.061,2.385]){
   const trim=geo('carTrim',()=>new THREE.TorusGeometry(1.055,.022,6,48));
   model(lift,trim,0,y,0,1,1,1,'warm').rotation.x=-Math.PI/2;
 }
 const carGates=addDoors(lift,1.03);
 return (level,open,top)=>{
   const cut=selected?.transit?.kind==='lift'||(selected&&selected.root.position.x>7.96&&Math.abs(selected.root.position.z-.5)<1.1);
   for(let j=0;j<liftFrames.length;j++){
     liftFrames[j].visible=!(cut&&Math.abs(j-level)<1.88);
     liftSightlines[j].visible=!(selected&&selected.root.position.x>6.43&&selected.root.position.z>-.81&&Math.abs(j-selected.floor)<1.2);
     stairPlanters[j].visible=!(selected?.onStairs&&Math.abs(j-selected.root.position.y/H)<1.9);
   }
   liftHeight.value=level*H;
   lift.visible=level<=top+.988;lift.position.y=level*H;
   carGates(open);
   for(let i=0;i<platformDoors.length;i++)platformDoors[i](Math.abs(level-i)<1e-5?open:0);
 };
}
