let software=false, renderer,controls,composer,bloom,occlusion,grade,mode='HIGH',sky,hemi,environment;
const bgUniforms={tint:{value:new THREE.Color()},edge:{value:new THREE.Color()},glow:{value:0}};
function setupGL(){
 const gl=canvas.getContext('webgl2',{powerPreference:'high-performance',antialias:false,stencil:false,alpha:false});
 if(!gl)throw Error('WebGL 2 is unavailable. Enable hardware acceleration and restart your browser.');
 const dbg=gl.getExtension('WEBGL_debug_renderer_info');
 software=dbg&&/swiftshader|llvmpipe|basic render driver/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
 renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:false,powerPreference:'high-performance',stencil:false});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(innerWidth,innerHeight,false);
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.095;
 controls.maxPolarAngle=Math.PI*.498;controls.minPolarAngle=.25;controls.minDistance=3;controls.maxDistance=410;
 controls.zoomSpeed=1.12;controls.panSpeed=.78;controls.rotateSpeed=.55;
 // Only the panel on this floor illuminates a fragment. Closed slabs block the other panels.
 THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace(
  'RE_Direct_RectArea( rectAreaLight,',
  'if (abs(dot(rectAreaLight.position-geometryPosition, viewMatrix[1].xyz)-1.86)<2.05 && distance(rectAreaLight.position,geometryPosition)<12.0) RE_Direct_RectArea( rectAreaLight,');
 installInteriorShading();
 RectAreaLightUniformsLib.init();
 hemi=new THREE.HemisphereLight(0xffecd6,0x8b88aa,1.16);scene.add(hemi);
 primary.target=sunTarget;sunTarget.position.set(0,17,0);
 primary.castShadow=true;primary.shadow.mapSize.set(2048,2048);
 Object.assign(primary.shadow.camera,{left:-24,right:24,bottom:-26,top:26,near:1,far:140});
 primary.shadow.camera.updateProjectionMatrix();primary.shadow.bias=-.0002;primary.shadow.normalBias=.028;
 scene.add(primary,sunTarget);
 scene.fog=new THREE.Fog(0x1f3766,128,330);
 sky=new THREE.Mesh(new THREE.SphereGeometry(420,48,28),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,uniforms:bgUniforms,
  vertexShader:`precision highp float; varying vec3 direction;void main(){
    direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`precision highp float; varying vec3 direction;
   uniform vec3 tint,edge;uniform float glow;
   void main(){vec3 n=normalize(direction);
     float k=pow(clamp(n.y+0.105,0.0,1.0),0.47);
     float d=max(0.0,dot(n,normalize(vec3(-0.1,0.07,-1.0))));
     vec3 light=mix(edge,tint,k)+vec3(1.0,.37,.09)*glow*(pow(d,10.0)+4.0*pow(d,700.0));
     gl_FragColor=vec4(light,1.0);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }));sky.renderOrder=-50;sky.frustumCulled=false;scene.add(sky);
 const probe=new THREE.Scene();
 probe.background=new THREE.Color(0x617caa);
 for(let j=0;j<35;j++){
   const a=j*2.4,r=14+j%4;
   const h=j%7+4;
   box(probe,r*Math.cos(a),h/2-4,r*Math.sin(a),2,h,2,new THREE.MeshBasicMaterial({color:0x253758}));
   for(let k=0;k<3;k++)box(probe,(r-1.5)*Math.cos(a),k*1.5-2,(r-1.5)*Math.sin(a),1.2,.35,1.2,new THREE.MeshBasicMaterial({color:new THREE.Color(k%2?0xffc16e:0xbbdeff).multiplyScalar(2.3)}));
 }
 const pm=new THREE.PMREMGenerator(renderer);
 environment=pm.fromScene(probe,.04,.1,80);scene.environment=environment.texture;pm.dispose();
 probe.traverse(o=>{if(o.isMesh)o.material.dispose()});
 if(software||!gl.getExtension('EXT_color_buffer_float'))mode='PERF';
}
function updateSky(h,t,rain,guardLevel){
 const sunset=1-smooth(h,18,20.3),late=smooth(h,20.4,24);
 const palette=(a,b,c)=>new THREE.Color(a).lerp(new THREE.Color(b),sunset).lerp(new THREE.Color(c),late*.74);
 const edge=palette(0x3968a6,0xffab79,0x142449).multiplyScalar(1-rain*.45);
 bgUniforms.edge.value.copy(edge);bgUniforms.tint.value.copy(palette(0x060e31,0x5d68b0,0x05091d));
 bgUniforms.glow.value=sunset*(1-rain*.9);
 sky.position.copy(camera.position);
 scene.fog.color.copy(edge).multiplyScalar(.66);
 const distance=camera.position.distanceTo(controls.target);
 scene.fog.near=distance+14;scene.fog.far=distance+160-rain*42;
 scene.environmentIntensity=(.42+.42*sunset-.14*late)*(1-rain*.16);
 hemi.color.copy(palette(0xc0d4ff,0xffdcc6,0x7c95cd));hemi.intensity=.89+sunset*.61-.32*late;
 primary.position.set(-19+39*sunset,48-16*sunset,44);
 primary.intensity=.78+.97*sunset-.32*late-rain*.23;
 primary.color.copy(palette(0xa6caff,0xffb173,0x889ada));
 for(let i=0;i<areas.length;i++){
   const off=h>=24 && i>guardLevel+.15;
   areas[i].intensity=(off?.16:1)*(i===3?2.12:2.85)*(1-.16*sunset);
 }
 roomSwitch.value=h<24?10:guardLevel+.25;
 windowRain.value=rain;rainTime.value=t;
}
const postVertex=`precision highp float;varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
function releasePost(){
 if(!composer)return;
 for(const pass of composer.passes)pass.dispose?.();
 composer.dispose();composer=null;occlusion=null;
}
function makePost(){
 releasePost();if(mode==='PERF')return;
 const gl=renderer.getContext();
 const ultra=mode==='ULTRA';
 const samples=software&&!ultra?0:Math.min(ultra?4:2,gl.getParameter(gl.MAX_SAMPLES));
 const size=renderer.getDrawingBufferSize(new THREE.Vector2());
 const rt=new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType,samples,depthBuffer:true});
 composer=new EffectComposer(renderer,rt);
 composer.addPass(new RenderPass(scene,camera));
 {
   for(const target of [composer.renderTarget1,composer.renderTarget2]){
     target.depthTexture=new THREE.DepthTexture(size.x,size.y,THREE.UnsignedIntType);
   }
   occlusion=new ShaderPass({defines:{STEPS:ultra?16:8,TAPS:ultra?14:6},uniforms:{
      tDiffuse:{value:null},zMap:{value:null},pixel:{value:new THREE.Vector2(1/size.x,1/size.y)},
      nf:{value:new THREE.Vector2(camera.near,camera.far)},projection:{value:new THREE.Vector2()},
      world:{value:camera.matrixWorld},rainLevel:windowRain
    },vertexShader:postVertex,
    fragmentShader:`precision highp float;
     varying vec2 vUv; uniform sampler2D tDiffuse,zMap; uniform vec2 pixel,nf,projection;
     uniform mat4 world;uniform float rainLevel;
     float depthAt(vec2 uv){float d=texture2D(zMap,uv).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
     // Trace only top-facing hardwood, polished stone and street pixels.
     // Fade to the scene's HDR environment at a miss or edge of frame.
     vec3 reflection(vec3 c,float d,vec3 incident,vec3 wp,vec3 up,float wet){
       vec3 ray=reflect(incident,up);
       float fresnel=pow(1.-clamp(-dot(up,incident),0.,1.),3.);
       float stride=.086+.0016*d;
       for(int i=1;i<=STEPS;i++){
         float t=stride*float(i)*(1.+float(i)*.154)*16./float(STEPS);
         vec3 loc=vec3((2.*vUv-1.)/projection,-1.)*d+ray*t;
         if(loc.z>=-.09)break;
         vec2 st=.5-.5*projection*loc.xy/loc.z;
         vec2 edge=min(st,1.-st);
         float fade=smoothstep(.004,.089,min(edge.x,edge.y));
         if(fade<=0.)break;
         float delta=-loc.z-depthAt(st);
         float thick=.126+.105*t;
         if(delta>0. && delta<thick){
           vec2 spread=pixel*vec2(.73,1.21)*min(5.,.79+t);
           vec3 image=.34*texture2D(tDiffuse,st).rgb+.165*(texture2D(tDiffuse,st+spread).rgb+
             texture2D(tDiffuse,st-spread).rgb+texture2D(tDiffuse,st+vec2(spread.x,-spread.y)).rgb+
             texture2D(tDiffuse,st+vec2(-spread.x,spread.y)).rgb);
           float a=(.047+.113*fresnel)*fade*(1.-smoothstep(.0,5.8,t))*(1.-smoothstep(.48,1.,delta/thick));
           return mix(c,min(image,vec3(3.5)),a*wet);
         }
       }
       return c;
     }
     void main(){
       float d=depthAt(vUv);
       vec3 c=texture2D(tDiffuse,vUv).rgb;
       vec3 dir=vec3((2.*vUv-1.)/projection,-1.);
       vec3 wp=(world*vec4(dir*d,1.)).xyz;
       vec3 up=vec3(world[0].y,world[1].y,world[2].y);
       float pitch=dot(dir,up);
       float floorNo=floor((wp.y+.045)/4.2);
       bool inside=abs(wp.x)<8.02&&abs(wp.z)<5.02&&floorNo>=0.&&floorNo<=8.;
       bool wood=inside&&floorNo!=3.&&floorNo!=6.&&abs(wp.y-floorNo*4.2)<.012;
       bool street=wp.y<-.32&&wp.y>-.61&&rainLevel>.06;
       if((wood||street)&&pitch<-.065){
         float factor=street?rainLevel*.78:floorNo==0.?1.42:.82;
         c=reflection(c,d,normalize(dir),wp,up,factor);
       }
       float ao=0.;
       if(d<220.){
         vec2 n=vec2(.7071,.7071);
         float radius=clamp(.146/max(.0001,d*pixel.y*.33),2.5,19.);
         for(int i=0;i<TAPS;++i){
           n=mat2(-.7374,.6755,-.6755,-.7374)*n;
           float gap=d-depthAt(vUv+pixel*n*radius*(.18+.81*float(i)/float(TAPS)));
           ao+=smoothstep(.026,.16,gap)*(1.0-smoothstep(.21,.82,gap));
         }
       }
       gl_FragColor=vec4(c*clamp(1.-.53*ao/float(TAPS),.62,1.),1.);
     }`});
   composer.addPass(occlusion);
 }
 bloom=new UnrealBloomPass(size,.234,.48,1.28);
 // Reject non-finite samples before the five successive blur levels spread them.
 const highPass=bloom.materialHighPassFilter;
 highPass.fragmentShader=highPass.fragmentShader.replace('float v = luminance( texel.xyz );',
  'if (any(greaterThanEqual(floatBitsToUint(abs(texel)),uvec4(0x7f800000u)))) texel = vec4(0.0); texel=clamp(texel,vec4(0.0),vec4(12.0)); float v = luminance(texel.xyz);');
 composer.addPass(bloom);
 grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0}},vertexShader:postVertex,
   fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D tDiffuse;uniform float time;
   void main(){
    vec3 c=texture2D(tDiffuse,vUv).rgb;
    if(any(greaterThanEqual(floatBitsToUint(abs(c)),uvec3(0x7f800000u))))c=vec3(.014,.02,.043);
    float l=dot(c,vec3(.2126,.7152,.0722));vec2 p=vUv-.5;
    c*=mix(vec3(.88,.98,1.085),vec3(1.064,1.012,.986),smoothstep(.019,.38,l));
    c=mix(vec3(l),c,1.058);
    c*=1.0-.33*dot(p,p);
    float g=fract(sin(dot(gl_FragCoord.xy+fract(time),vec2(12.9898,78.233)))*43758.5453)-.5;
    gl_FragColor=vec4(max(c+g*.005*sqrt(max(.01,l)),vec3(.0)),1.0);
   }`});
 composer.addPass(grade);composer.addPass(new OutputPass());
}
function resizeGame(){
 if(!renderer||!innerWidth||!innerHeight)return;
 const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
 const dpr=Math.min(devicePixelRatio, mode==='ULTRA' ? 2 : mode==='HIGH' ? 1.25 : software ? .68 : 1);
 renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 if(composer){
   const s=renderer.getDrawingBufferSize(new THREE.Vector2());
   composer.setSize(s.x,s.y);if(occlusion)occlusion.uniforms.pixel.value.set(1/s.x,1/s.y);
 }
}
const qualityLabels={HIGH:'높음',ULTRA:'최고',PERF:'성능'};
function setQuality(q){
 if(!renderer.getContext().getExtension('EXT_color_buffer_float'))q='PERF';
 mode=q;
 renderer.shadowMap.enabled=mode!=='PERF';renderer.shadowMap.needsUpdate=true;
 try{releasePost();resizeGame();makePost()}catch(e){if(q==='PERF')throw e;return setQuality(q==='ULTRA'?'HIGH':'PERF')}
 $('quality').textContent=qualityLabels[mode];
}
let lastShadow=-1;
function drawWorld(t){
 if(renderer.shadowMap.enabled&&(Math.abs(t-lastShadow)>.38||lastShadow<0)){
   renderer.shadowMap.needsUpdate=true;lastShadow=t;
 }
 if(!composer){renderer.render(scene,camera);return}
 try{
   if(occlusion){
     const u=occlusion.uniforms,mat=camera.projectionMatrix.elements;
     u.zMap.value=composer.readBuffer.depthTexture;
     u.projection.value.set(mat[0],mat[5]);u.nf.value.set(camera.near,camera.far);
     u.world.value=camera.matrixWorld;
     u.pixel.value.set(1/composer.readBuffer.width,1/composer.readBuffer.height);
     u.rainLevel.value=windowRain.value;
   }
   grade.uniforms.time.value=t;composer.render();
 }catch(e){setQuality(mode==='ULTRA'?'HIGH':'PERF');renderer.render(scene,camera)}
}
