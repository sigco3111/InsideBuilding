// The river runs along the north bank. All distances below are in world metres.
const streetPeople=[];
// Each sprig has a forked silhouette and two folded faces per leaf. The centre
// is shaded olive, the thin free ends catch cold light from the sky.
function leafTuft(count=32){
  return geo('city/tree/sprig/'+count,()=>{
    const pos=[],tone=[],idx=[];
    for(let i=0;i<count;i++){
      const a=i*2.399963,dx=Math.cos(a),dz=Math.sin(a),h=(i+.5)/count;
      const radius=.91*Math.sqrt(1-h*h)*(.57+.36*Math.sin(13.1*i)**2);
      const x=dx*radius,z=dz*radius,y=.89*h-.42+.141*Math.cos(4.23*i);
      const l=.315+.126*Math.sin(i*2.1),w=(.093+.062*Math.cos(i*.66)**2)*Math.sqrt(32/count),lift=.48*Math.sin(4.2*i);
      const offset=pos.length/3;
      for(const [along,across,bulge,lit] of [[-1,0,0,.37],[-.14,1,0,.76],[1,0,-.041,1.08],[-.14,-1,0,.86],[.11,0,.048,1]]){
        pos.push(x+dx*l*along-dz*w*across,y+lift*l*along+bulge+.066*across*Math.cos(i*1.04),z+dz*l*along+dx*w*across);
        const c=lit*(.63+.56*h)*(.84+.16*Math.sin(i*1.637));
        tone.push(c*(.9+.17*Math.sin(1.1*i)),c,c*(.92+.11*Math.cos(2.23*i)));
      }
      for(let k=0;k<4;k++)idx.push(offset+k,offset+(k+1)%4,offset+4);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(tone,3));
    geometry.setIndex(idx);geometry.computeVertexNormals();
    return geometry;
  });
}
function buildCity(parent) {
  let seed = 73123;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const pick = a => a[Math.floor(rand() * a.length)];
  const pi = Math.PI, tau = pi * 2, Y = -.30, roadY = -.48;
  const moving = group(parent);
  moving.userData.dynamic = true;
  const clock = { value: 0 }, dusk = { value: .0 }, wet = { value: .0 };
  const uniforms = { uTime:clock, uDusk:dusk, uWet:wet };
  const common = `
    precision highp float;
    uniform float uTime, uDusk, uWet;
    float hash(vec2 p) {
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p) {
      vec2 ip=floor(p), q=fract(p); q=q*q*(3.0-2.0*q);
      return mix(mix(hash(ip),hash(ip+vec2(1.,0.)),q.x),
                 mix(hash(ip+vec2(0.,1.)),hash(ip+1.),q.x),q.y);
    }
  `;
  const output = `
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  `;
  function mesh(geo, mat, name) {
    const obj = new THREE.Mesh(geo,mat);
    obj.name = name;
    moving.add(obj);
    return obj;
  }
  function instances(geo, mat, n, name) {
    const obj = new THREE.InstancedMesh(geo, mat, n);
    obj.name = name;
    obj.frustumCulled = false;
    moving.add(obj);
    return obj;
  }
  const stamp = new THREE.Object3D();
  function place(batch,i,x,y,z,w,h,d,ry=0,rz=0,rx=0) {
    stamp.position.set(x,y,z);
    stamp.scale.set(w,h,d);
    stamp.rotation.set(rx,ry,rz,'YXZ');
    stamp.updateMatrix();
    batch.setMatrixAt(i,stamp.matrix);
  }

  // Attach the roof equipment, parapets and corner strips to one building
  // anchor so they recede together when the camera moves through the block.
  const towers=[];
  function tower(x,z,w,d,h) {
    const style=rand(),variant=rand(),range=Math.hypot(x,z);
    const local=()=>{detail=(Math.imul(detail,1664525)+1013904223)>>>0;return detail/4294967296};
    let detail=seed;
    const far=range>75, close=range<48;
    if(far)h*=style>.96?.86:.43+.19*variant;
    const hasRim=rand()>.28, works=rand()>.14, k=works?1+rand()*3:0;
    const mast=h>19&&rand()>.48?3+rand()*8:0;
    function add(X,Y,Z,W,H,D,type){
      towers.push([X,Y+roadY,Z,W,H,D,style,variant,type,x,z]);
    }
    const crown=far&&h>22&&variant>.48;
    const H=crown?h*.77:h;
    add(x,H*.5,z,w,H,d,0);
    if(crown){
      add(x,H+.13,z,w+.14,.26,d+.14,style>.77?4:1);
      add(x,(H+h)*.5,z,w*.74,h-H,d*.74,0);
      w*=.74;d*=.74;
    }
    if(hasRim||close)add(x,h+.095,z,w+.18,.19,d+.18,style>.76?4:1);
    if(works){
      add(x-w*.1,h+.16+k*.5,z+d*.12,w*.47,k,d*.5,5);
      add(x-w*.1,h+.21+k,z+d*.12,w*.47+.18,.16,d*.50+.18,1);
    }
    if(mast){
      add(x,h+.14+mast/2,z,.112,mast,.112,1);
      add(x,h+.25+mast,z,.21,.27,.21,2);
      if(crown){
        add(x,h+mast*.27,z,.294,mast*.54,.294,1);
        add(x,h+.45* mast,z,.336,.96,.336,4);
      }
    }
    if(h>15&&style>.38&&style<.51){
      for(const s of [-1,1])for(const t of [-1,1])
        add(x+s*w*.499,H*.51,z+t*d*.499,.092,H*.98,.093,4);
    }
    if(close||style>.62){
      for(const s of [-1,1]){
        add(x+s*(w-.13)*.5,h+.27,z,.146,.45,d,1);
        add(x,h+.27,z+s*(d-.13)*.5,w,.45,.146,1);
      }
      for(let j=0;j<(close?3:2);j++){
        const px=x+w*.288,pz=z-d*.21+j*1.29;
        add(px,h+.254,pz,1.57,.25,1.22,1);
        add(px,h+.736,pz,1.38,.772,1.051,5);
        add(px,h+1.141,pz,1.437,.066,1.119,6);
      }
    }
    if(close){
      for(const s of [-1,1]){
        for(let k=0;k<3;k++){
          const a=w*(.32-local()*.06)-k*1.23;
          const top=.43+local();
          add(x+a,h+top*.5,z+s*(d*.41),.28,top,.28,1);
          add(x+a,h+top,z+s*d*.41,.39,.113,.39,6);
        }
        add(x+s*(w*.5+.16),2.79,z,.52,.24,d,1);
        add(x,2.79,z+s*(d*.5+.16),w+.43,.24,.52,1);
        add(x+s*(w*.5+.28),2.68,z,.046,.065,d*.92,3);
        add(x,2.68,z+s*(d*.5+.28),w*.92,.065,.046,3);
        if(range>16){
          add(x+s*(w*.5+.308),2.97,z,.054,.582,Math.min(5.18,d*.66),7);
          add(x,2.97,z+s*(d*.5+.308),Math.min(5.18,w*.66),.582,.054,7);
        }
        for(const t of [-1,1])add(x+s*w*.495,h*.5,z+t*d*.495,.29,h,.294,1);
      }
    }
  }
  for (const [z0,min,span] of [[-90,11,24],[-113,18,41],[-138,14,61],[-168,25,72],[-205,16,82]]) {
    for(let x=-219;x<215;){
      const w=6+rand()*11, d=7+rand()*10;
      tower(x+w*.5,z0+rand()*5,w,d,min+Math.pow(rand(),1.5)*span);
      x+=w+2+rand()*6;
    }
  }
  for (const side of [-1,1]) {
    for(let x=37;x<180;x+=22) {
      for(let z=-22;z<160;z+=21) {
        if(Math.hypot(x,z)<60 && (z>10 || side>0 && z>-18)) continue;
        const h=5+Math.pow(rand(),1.8)*Math.min(72,Math.hypot(x,z)*.55);
        tower(side*(x+rand()*3),z,10+rand()*8,10+rand()*7,h);
      }
    }
  }
  for (let z=68;z<164;z+=24) {
    for(let x=-24;x<=24;x+=16) tower(x,z,9+rand()*6,10+rand()*9,9+rand()*37);
  }
  tower(-24,-23,13,12,13); tower(-25,-4,10,13,10.5);
  tower(-9,-25,10,10,7.3); tower(6,-25,11,10,5.6);
  tower(28,-21,10,13,13);
  // Shops lining the street behind the initial camera. Keep this seed separate
  // from the cafe customers, pedestrian schedules and rain on the main block.
  const layoutSeed=seed;
  for(const lot of [
    [-30,25,12,9,8.4],[-15.9,26,12,9,7.28],[-3.16,25,10,8,10.3],[8.12,26,9,9,6.25],
    [29,25,10,9,8.73],[29,5.06,9,10,6.52],[29,-6.5,9,10,7.67],
    [-26,42,12,15,14.3],[-11.36,43,12,16,18.8],[5,44,13,13,15.6],[30,43,13,11,18.7],
    [-10,55,11,7,9.41],[5,55,12,8,13.67]
  ])tower(...lot);
  seed=layoutSeed;
  const shopMap=texture(512,(ctx,n)=>{
    const signs=['CORNER BOOKS','VINYL   ROOM','SODAM GRILL','STUDIO   24','NIGHT GARDEN','NIGHT   DINER','RIVER PENS','CINEMA   8'];
    const paint=['#241923','#152434','#342420','#1a222b','#1a2927','#3b1821','#162437','#2c2022'];
    ctx.textAlign='center';ctx.textBaseline='middle';
    signs.forEach((name,i)=>{
      ctx.fillStyle=paint[i];ctx.fillRect(0,i*64,n,64);
      ctx.font='600 34px "Malgun Gothic", Arial, sans-serif';
      ctx.fillStyle=i%2?'#fcdb9e':'#ffd792';
      ctx.fillText(name,256,32+i*64);
      ctx.fillRect(23,32+i*64,63,1);ctx.fillRect(426,32+i*64,63,1);
    });
  });
  const highrise = new THREE.BoxGeometry();
  const traits=new Float32Array(towers.length*3),anchors=new Float32Array(towers.length*2);
  highrise.setAttribute('traits',new THREE.InstancedBufferAttribute(traits,3));
  highrise.setAttribute('anchor',new THREE.InstancedBufferAttribute(anchors,2));
  const skyline = instances(highrise,new THREE.ShaderMaterial({
    uniforms:{...uniforms,shopMap:{value:shopMap}},
    vertexShader: `
      precision highp float;
      attribute vec3 traits;
      attribute vec2 anchor;
      varying vec3 vP, vN, vSize, vSeed, vCenter;
      void main(){
        vSize=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
        vCenter=instanceMatrix[3].xyz;
        vP=position*vSize;
        vN=normal;
        vSeed=traits;
        vec3 pos=vCenter+vP;
        vec2 axis=normalize(cameraPosition.xz+vec2(.001));
        float forward=dot(anchor,axis);
        float sides=abs(dot(anchor,vec2(axis.y,-axis.x)));
        // Clear the sightline when orbiting behind neighbouring blocks.
        float sink=smoothstep(0.,17.,forward)*(1.-smoothstep(14.,30.,sides));
        pos.y-=sink*max(106.,vSize.y+3.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: common+`
      varying vec3 vP, vN, vSize, vSeed, vCenter;
      uniform sampler2D shopMap;
      void main(){
        vec2 keySeed=floor(vSeed.xy*1024.+.5)/1024.;
        float sty=keySeed.x;
        float side=step(.5,abs(vN.x));
        float w=mix(vSize.x,vSize.z,side);
        float x=mix(vP.x,vP.z,side)+.5*w;
        float y=vP.y+.5*vSize.y;
        vec3 pos=vP+vCenter;
        vec3 view=normalize(cameraPosition-pos);
        float dist=length(vCenter.xz);
        float farCity=smoothstep(31.,152.,dist);
        float occl=.51+.49*smoothstep(0.,.63,y/vSize.y);
        float orient=.75+.19*vN.z-.18*vN.x;
        vec3 blue=mix(vec3(.009,.014,.031),vec3(.059,.058,.079),keySeed.y);
        if(sty<.28) blue=mix(blue,vec3(.075,.043,.038),.48);
        if(sty>.61) blue=mix(blue,vec3(.006,.017,.052),.63);
        vec3 duskColor=vec3(.065,.063,.117)+vec3(.095,.051,.022)*keySeed.y;
        vec3 base=mix(blue,duskColor,uDusk)*orient;
        vec3 color=base;
        vec3 band=mix(vec3(.085,.32,.80),vec3(.95,.39,.127),step(.60,keySeed.y));
        if(vSeed.z>6.5){
          float slot=floor(mod(keySeed.y*8.+side*3.,8.));
          float u=(vN.z-vN.x)<0.?1.-x/w:x/w;
          // Skip the end caps and sample only the outward face.
          color=w<1.||abs(vN.y)>.5?base*.47:
            texture2D(shopMap,vec2(u,1.-(slot+.93-.86*y/vSize.y)/8.)).rgb*1.83;
        } else if(vSeed.z>5.5){
          vec2 ring=vP.xz;
          float r=length(ring);
          color=base*1.83*(.68+.32*step(.27,fract(r*13.)));
          if(r<.405)color*=.23+.48*step(.53,fract(atan(ring.y,ring.x)*1.9098+r*.86));
        } else if(vSeed.z>4.5) {
          float vent=(1.-smoothstep(.044,.113,fwidth(y)))*step(.11,x)*step(x,w-.11)*step(.157,y)*step(y,vSize.y-.114);
          color=base*1.12;
          if(side<.5)color*=mix(1.,.32+.51*smoothstep(.25,.68,fract(y*7.))*step(.073,fract(x*.921)),vent);
        } else if(vSeed.z>3.5) {
          color=abs(vN.y)>.5?base*.83:band*(1.02-uDusk*.48);
        } else if(vSeed.z>2.5){
          color=vec3(1.82,.81,.35);
        } else if(vSeed.z>1.5){
          color=vec3(5.5,.055,.03)*(.19+.81*smoothstep(.15,.73,sin(uTime*2.3+sty*33.)));
        } else if(abs(vN.y)>.5){
          float roof=1.-smoothstep(.01,.065,min(abs(fract(vP.x*.7)-.5),abs(fract(vP.z*.7)-.5)));
          float lip=1.-smoothstep(.11,.41,min(vSize.x*.5-abs(vP.x),vSize.z*.5-abs(vP.z)));
          color=base*(1.53-.41*roof-.64*lip)*(.67+.39*noise(pos.xz*.78));
        } else if(vSeed.z>.5){
          color=base*.63+base*.6*step(.5,vN.y);
        } else {
          // Vary the structural grid by use and distance. Residential masonry,
          // office ribbon windows and continuous glass skins have different bays.
          float modern=step(.61,sty),masonry=1.-step(.31,sty);
          float bay=mix(1.13+keySeed.y*.41,2.31,masonry)*mix(1.,.65,farCity);
          float height=mix(2.71,1.3,farCity)*(.87+.18*keySeed.y);
          float nx=max(2.,floor(w/bay+.5));
          float ny=max(1.,floor(vSize.y/height+.5));
          vec2 grid=vec2(x,y)*vec2(nx/w,ny/vSize.y);
          vec2 id=floor(grid),q=fract(grid),fw=clamp(fwidth(grid)*.52,.001,.47);
          vec2 seed=keySeed*vec2(189.,633.)+side*9.11;
          float wing=hash(vec2(id.y,seed.x+seed.y));
          float office=hash(id+seed);
          float suite=hash(floor(id/vec2(2.+floor(wing*4.),1.))+seed.yx);
          float blinds=hash(id.yx+seed);
          float shop=step(pos.y,2.80)*(1.-step(50.,dist));
          vec2 border=mix(vec2(.064,.188),vec2(.032,.116),modern);
          border=mix(border,vec2(.161,.23),masonry);
          border=mix(border,vec2(.055,.09),shop);
          vec2 margins=.5-abs(q-.5);
          vec2 mask=smoothstep(border-fw,border+fw,margins);
          float pane=mask.x*mask.y;
          float lit=step(.573+uDusk*.051,.52*office+.23*suite+.25*wing);
          lit=max(lit,shop*step(.19,suite));
          vec3 tint=mix(vec3(.27,.54,1.),vec3(.98,.59,.25),step(.36,suite*.74+wing*.26));
          tint=mix(tint,vec3(.89,.83,.78),step(.81,blinds)*.66);
          tint=mix(tint,vec3(1.,.51,.201),shop*.91);
          vec2 uv=(q-border)/(1.-2.*border);
          vec2 ray=vec2(mix(view.x,view.z,side),view.y)/max(.22,dot(view,vN));
          // Recessed frames and offset rooms follow the viewing angle. The
          // back walls, ceiling strips and blinds lie at different depths.
          vec2 back=uv-ray*vec2(.41,.264);
          float shade=.88+.12*cos(clamp(back.x,.0,1.)*6.28);
          shade*=.41+.69*smoothstep(-.03,.79,back.y);
          shade*=1.-.45*step(.48,abs(back.x-.5));
          float divider=1.-smoothstep(.017,.04+fw.x,abs(uv.x-.62));
          if(sty<.4)shade*=1.-.64*divider;
          float ceiling=step(.73,back.y)*step(abs(back.x-.48),.326)*step(back.y,.86);
          float stripe=mix(.58,1.,step(.25,fract(uv.y*12.)))*(1.-smoothstep(.008,.067,fw.y));
          float curtain=step(uv.y,.263+.52*blinds)*step(.553,blinds);
          shade*=1.-curtain*(.45+.29*stripe);
          float furn=hash(id+floor(back*vec2(5.,.0))+seed*1.6);
          shade*=1.-.68*step(back.y,.15+furn*.25)*step(.24,furn);
          shade+=ceiling*(.87+.4*wing);
          float luminous=(.15+.86*pow(office,4.))*(.68+.49*suite)*lit;
          vec2 reflectUV=pos.xy*vec2(.061,.048)+pos.zy*vec2(.047,.007)+view.xy*2.;
          float cityWave=noise(reflectUV)+.25*noise(reflectUV*4.);
          vec3 glass=base*.257+vec3(.012,.034,.088)*(.18+1.32*cityWave*cityWave);
          glass+=vec3(.024,.033,.072)*step(.92,blinds)*(.57+uv.x*.31);
          glass+=uDusk*vec3(.169,.057,.048)*smoothstep(.2,.98,y/vSize.y)*max(vN.z,0.);
          glass+=tint*luminous*shade*(.81+.19*occl)*(1.-uDusk*.37);
          if(shop>.1)glass+=tint*lit*(.23+.3*ceiling)*shade;
          glass+=vec3(.017,.034,.079)*pow(clamp(1.-dot(view,vN),0.,1.),2.);
          float lip=smoothstep(border.y+.016-fw.y,border.y+.032+fw.y,margins.y);
          float sill=1.-smoothstep(.019,.042+fw.y,abs(q.y-border.y+.039));
          float pier=step(.915,fract((x+.13)*nx/(w*3.)));
          float accent=step(.82,fract((x+.18)*nx/(w*5.)));
          color=base*(.86-.18*pier+.39*sill+.14*accent+.13*step(q.y,.12));
          color*=.7+.48*occl;
          if(sty>.47&&sty<.62)color=mix(color,base*.56,pier);
          if(masonry>.1){
            vec2 brick=vec2(x*2.84+floor(y*6.)*.5,y*6.);
            float joint=1.-smoothstep(.011,.079,min(fract(brick.x),fract(brick.y)));
            color*=1.-.28*joint*(1.-smoothstep(.061,.228,fw.y));
          }
          color=mix(color,glass*(.79+.21*lip),pane);
          color+=tint*luminous*.055*(1.-smoothstep(.08,.58,length(q-.5)));
          color+=vec3(.174,.062,.021)*exp(-.75*max(0.,pos.y))*(.26+.8*suite);
        }
        float haze=.014+.36*smoothstep(72.,229.,dist)+uWet*.123;
        vec3 air=mix(vec3(.019,.052,.145),vec3(.31,.18,.20),uDusk);
        gl_FragColor=vec4(mix(color,air,haze),1.);
      `+output+`}`
  }),towers.length,'Riverfront · towers');
  towers.forEach(([x,y,z,w,h,d,a,b,c,ax,az],i)=>{
    anchors.set([ax,az],i*2);
    traits.set([a,b,c],i*3);
    place(skyline,i,x,y,z,w,h,d);
  });

  const groundVert=`
    precision highp float;
    varying vec3 vWorld;
    void main(){
      vec4 wp=modelMatrix*vec4(position,1.);
      vWorld=wp.xyz;
      gl_Position=projectionMatrix*viewMatrix*wp;
    }`;
  function surface(name,w,d,y,z,frag) {
    const obj=mesh(new THREE.PlaneGeometry(w,d),new THREE.ShaderMaterial({
      uniforms, vertexShader:groundVert,
      fragmentShader:common+'varying vec3 vWorld;\nvoid main(){\n'+frag+output+'}'
    }),name);
    obj.rotation.x=-pi/2;
    obj.position.set(0,y,z);
    return obj;
  }
  surface('Blacktop · rain sheen',520,450,roadY,-20,`
    vec2 p=vWorld.xz;
    vec3 view=normalize(cameraPosition-vWorld);
    // A reflected viewing ray hits the real glass facade planes. Anisotropic
    // wet aggregate perturbs its hit point and breaks up the long hot streaks.
    float grain=hash(floor(p*91.));
    float sampleWeight=1.-smoothstep(.014,.106,length(fwidth(p)));
    float g=mix(.5,grain,.62*sampleWeight);
    float ripple=noise(p*vec2(3.93,18.)+uTime*.26*uWet);
    float rough=noise(p*vec2(25.,12.));
    float granule=mix(.5,rough,.33+.42*sampleWeight);
    float puddle=smoothstep(.47,.71,noise(p*.54)+.077*granule+.065*noise(p*2.52)+uWet*.22);
    float gloss=.084+puddle*(.251+.398*uWet);
    vec2 lane=abs(abs(p-vec2(18.04,14.15))-1.83);
    vec2 wheels=abs(lane-.796);
    float tire=min(wheels.x,wheels.y);
    float track=1.-smoothstep(.032,.238,tire+.072*granule);
    float oil= .61+.57*g+.24*granule-.16*track+.09*noise(p*2.);
    vec3 col=vec3(.013,.017,.032)*oil;
    col+=mix(vec3(.006,.008,.018),vec3(.094,.069,.052),uDusk)*(.41+puddle);
    float fresnel=.43+.67*pow(1.-view.y,3.);
    vec2 dir=normalize(view.xz+vec2(.00001));
    vec2 wobble=vec2(.6*g+.4*granule-.5,granule-.5);
    float hitX=(p.x-8.)/max(.046,dir.x),hitZ=(p.y-5.)/max(.046,dir.y);
    float front=step(hitX,hitZ);
    float dist=max(hitX,hitZ);
    vec2 hit=p-dir*dist;
    float jitter=(ripple-.5)*.71+(granule-.5)*.69+(g-.5)*.61;
    float elevation=dist*view.y/max(.018,length(view.xz))+.32+jitter*1.66;
    float beam=mix(hit.y,hit.x,front)+jitter*.71;
    float edge=1.-smoothstep(mix(5.,8.,front)-.51,mix(5.,8.,front)+.73,abs(beam));
    edge*=step(0.,dist)*(1.-smoothstep(34.,42.,elevation));
    float level=fract(elevation/4.2);
    float light=.47+.8*noise(vec2(beam*1.73,jitter*.39+floor(elevation/4.2)));
    float ledge=smoothstep(.06,.14,level)*(1.-smoothstep(.77,.89,level));
    float separator=smoothstep(.025,.13,abs(fract(beam*.46)-.5));
    float scatter=gloss*fresnel*(.42+.52*granule+.28*g);
    col+=vec3(.91,.407,.137)*edge*light*separator*ledge*scatter;
    col+=vec3(.11,.23,.61)*pow(noise(p*.36+wobble*.5+ripple*.12),4.)*gloss;
    // Local lamp pools and their grazing reflections.
    for(int i=0;i<4;i++){
      vec2 lamp=i==0?vec2(-9.9,8.96):i==1?vec2(8.88,10.12):i==2?vec2(13.72,4.76):vec2(7.65,18.75);
      vec2 delta=p-lamp;
      float band=dot(delta,vec2(dir.y,-dir.x))+jitter*.54;
      float along=dot(delta,dir);
      float hot=exp(-band*band*(4.3+3.*abs(view.y))-abs(along*view.y-3.88)*.39)*smoothstep(-.2,.52,along);
      float ambient=1./(2.+dot(delta,delta));
      col+=vec3(1.,.502,.202)*(scatter*hot*2.4+ambient*.44);
    }
    col*=.94+.06*noise(p*5.);
    float haz=smoothstep(52.,180.,length(p));
    gl_FragColor=vec4(mix(col,vec3(.028,.061,.13),haz),1.);
  `);
  surface('Han · broken reflections',445,46,roadY+.04,-56,`
    vec2 p=vWorld.xz;
    vec3 eye=normalize(cameraPosition-vWorld);
    vec2 dir=normalize(eye.xz+vec2(.0001));
    float waves=noise(p*vec2(2.1,7.6)+vec2(-.5*uTime,.45*uTime));
    float swell=noise(p*vec2(.46,1.7)+uTime*.21);
    float ripples=noise(p*vec2(1.54,5.93)-vec2(.69,-.53)*uTime);
    float flicker=(waves-.5)*1.06+(ripples-.5)*.81+(swell-.5)*1.57;
    float target=p.x-dir.x*(p.y+80.)/max(.14,dir.y)+flicker*1.48;
    float tintId=hash(vec2(floor(target*.37),11.23));
    float val=hash(vec2(floor(target*1.48),71.61));
    vec3 col=mix(vec3(.009,.032,.089),vec3(.167,.119,.142),uDusk);
    col*=.53+.48*waves+.24*ripples;
    vec3 tint=mix(vec3(.16,.48,1.),vec3(1.,.49,.146),step(.56,tintId));
    float channel=smoothstep(.18,.81,waves*ripples+.25*abs(flicker));
    col+=tint*pow(val,5.)*(.072+.611*channel)*(.13+.74*swell);
    vec2 bridge=vec2(dot(p-vec2(8.,-56.),vec2(.595,-.804)),dot(p-vec2(8.,-56.),vec2(.804,.595)));
    float angle=dot(dir,vec2(.804,.595));
    float reach=bridge.y/max(.09,angle);
    float cable=bridge.x-reach*dot(dir,vec2(.595,-.804))+flicker;
    float shine=smoothstep(.22,.87,abs(flicker))*smoothstep(-.4,1.1,reach)*(1.-smoothstep(32.,36.,abs(cable)));
    col+=vec3(1.28,.57,.12)*shine*exp(-abs(eye.y*reach-3.3)*.35);
    col+=vec3(.56,.86,1.24)*shine*exp(-abs(abs(cable)-17.)*.68)*exp(-abs(reach*eye.y-9.)*.13);
    gl_FragColor=vec4(col,1.);
  `);

  // A suspension span crosses the river behind the glass lift.
  const amber=new THREE.MeshBasicMaterial({color:new THREE.Color(2.3,1.12,.39)});
  const ruby=new THREE.MeshBasicMaterial({color:new THREE.Color(2.9,.056,.025)});
  const ice=new THREE.MeshBasicMaterial({color:new THREE.Color(1.62,2.15,2.65)});
  // The opposite quay follows the river's edge. Tiny brake lights travelling
  // in both directions give a scale cue behind the much larger foreground cars.
  box(parent,0,.06,-80.64,365,1.2,3.8,new THREE.MeshBasicMaterial({color:0x1c2437,fog:false}));
  box(parent,0,.71,-78.77,365,.12,.31,new THREE.MeshBasicMaterial({color:0x344362,fog:false}));
  for(let i=0;i<27;i++){
    const x=-158.44+i*12.42;
    box(parent,x,1.866,-78.93,.094,2.31,.094,0x36405b);
    box(parent,x,3.04,-78.93,.303,.195,.242,amber);
    box(parent,x,.298,-78.63,.532,.152,.22,ice);
    halo(parent,x,3.04,-78.93,2.26);
  }
  const windows=instances(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),56,'Riverside · boulevard');
  for(let i=0;i<windows.count;i++)windows.setColorAt(i,i%2?new THREE.Color(2.65,.127,.041):new THREE.Color(1.9,1.86,1.47));
  function riverTraffic(t){
    for(let i=0;i<windows.count;i++){
      const dir=i%2?1:-1;
      const x=-175+(i*127.19+(i*17%5)*3.1+dir*t*8.17+7000)%350;
      place(windows,i,x,1.12,-79.76-.43*dir,.91,.108,.24);
    }
    windows.instanceMatrix.needsUpdate=true;
  }
  const bridge=group(parent,8,0,-56,Math.atan2(46,34));
  box(bridge,0,2.47,0,72,.76,6.6,0x324367);
  for(const s of [-1,1]){
    box(bridge,0,2.83,s*3.27,71,.13,.1,amber);
    box(bridge,0,2.26,s*3.30,71,.12,.1,0x9496b1);
    for(const x of [-17,17]){
      box(bridge,x,6.97,s*2.81,.98,15.05,.98,0x8996aa);
      box(bridge,x,13.31,0,1.11,.64,6.91,0xa1aac3);
      box(bridge,x,8.74,0,1.1,.51,6.9,0x7987a1);
      box(bridge,x,14.6,s*2.81,.32,.34,.32,ruby);
      box(bridge,x,8.44,s*3.32,.16,11.8,.06,ice);
      box(bridge,x,.27,0,2.9,1.75,8,0x424d68);
    }
    const wire = x => Math.abs(x)<=17?6.25+7.45*(x/17)**2:13.7-9.9*(Math.abs(x)-17)/17;
    for(let x=-34;x<34;x++){
      rod(bridge,x,wire(x),s*2.9,x+1,wire(x+1),s*2.9,.078,amber);
      if(x%2===0){
        box(bridge,x,(wire(x)+2.9)/2,s*2.9,.055,wire(x)-2.9,.055,0xb0bde1);
        box(bridge,x,wire(x),s*2.9,.21,.21,.21,ice);
      }
    }
  }

  // Paving is procedural too. The joint highlights reverse across the tile
  // to suggest a narrow chamfer without tessellating the entire plaza.
  const tile=document.createElement('canvas'); tile.width=tile.height=512;
  const c=tile.getContext('2d');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64, shade=118+Math.floor(rand()*26);
    c.fillStyle='#313744'; c.fillRect(x,y,64,64);
    c.fillStyle='#c0c0ba'; c.fillRect(x+1,y+1,63,63);
    c.fillStyle='rgb('+shade+','+(shade+3)+','+(shade+12)+')';c.fillRect(x+2,y+2,62,62);
  }
  for(let i=0;i<20000;i++){
    c.fillStyle=i%2?'#362f4120':'#e0dac620';
    c.fillRect(rand()*512,rand()*512,1,1);
  }
  const tileMap=new THREE.CanvasTexture(tile);
  tileMap.colorSpace=THREE.SRGBColorSpace;
  tileMap.wrapS=tileMap.wrapT=THREE.RepeatWrapping;
  tileMap.repeat.set(25/6.4,18/6.4);
  tileMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const pavement=new THREE.MeshStandardMaterial({map:tileMap,bumpMap:tileMap,bumpScale:.044,roughness:.62,metalness:.15});
  box(parent,1.5,Y-.105,1.4,25,.21,18,pavement);
  const curb=0x9497a0, line=0xbac0c8;
  for(const z of [-7.62,10.42]) box(parent,1.5,Y-.09,z,25.2,.185,.17,curb);
  for(const x of [-11.04,14.04]) box(parent,x,Y-.09,1.4,.17,.185,18.2,curb);
  const outer=pavement.clone();outer.color.set(0x959bb2);
  for(const [x,z,w,d] of [[-11,24.18,50,12.58],[-24,1,10,18],[32,0,20,20],[0,-25,25,18],[32,24,20,12.22]]){
    box(parent,x,Y-.11,z,w,.21,d,outer);
    box(parent,x,Y-.08,z-d*.5,w,.155,.168,curb);
    box(parent,x-w*.5,Y-.08,z,.167,.155,d,curb);
  }
  for(let i=-12;i<13;i++){
    const u=i*4;
    if(u<12||u>23) box(parent,u,roadY+.014,14.15,1.92,.022,.087,line);
    if(u<10||u>18) box(parent,18.05,roadY+.014,u,.085,.022,1.92,line);
  }
  for(const z of [10.76,17.5]) box(parent,.4,roadY+.016,z,24.8,.025,.065,0xd4a666);
  for(const x of [14.45,21.54]) box(parent,x,roadY+.016,1.25,.065,.025,17.65,0xd4a666);
  for(let i=0;i<8;i++){
    box(parent,11.55,roadY+.019,11.31+i*.82,2.5,.026,.45,line);
    box(parent,15.2+i*.82,roadY+.019,8.39,.45,.026,2.5,line);
  }
  for(let i=0;i<8;i++){
    box(parent,24.15,roadY+.021,11.31+i*.82,2.5,.022,.45,line);
    box(parent,15.2+i*.82,roadY+.021,19.58,.45,.022,2.5,line);
  }
  for(const [x,z,a] of [[9.59,12.31,0],[16.24,21.53,pi/2],[26.06,15.96,pi],[19.86,6.52,-pi/2]]){
    const sign=group(parent,x,roadY+.025,z,a);
    box(sign,0,0,0,.237,.015,3.48,line);
    box(sign,-4.1,0,0,2.11,.012,.166,line);
    for(const side of [-1,1])box(sign,-3.34,0,side*.217,.854,.013,.157,line,side*.58);
  }
  for(const [x,z] of [[-8.16,11.2],[4.91,15.6],[15.04,-.72],[19.91,11.44]]){
    cyl(parent,x,roadY+.01,z,.364,.364,.021,0x101826,24);
    cyl(parent,x,roadY+.022,z,.319,.319,.013,0x536073,24);
    for(let i=-3;i<=3;i++)box(parent,x,roadY+.032,z+i*.069,.518-.018*i*i,.008,.023,0x1a263b);
  }
  for(let i=0;i<=10;i++){
    const x=-9.6+i*2.1;
    if(x>4.06) continue;
    cyl(parent,x,Y+.31,10,.064,.077,.62,'dark',8);
    cyl(parent,x,Y+.558,10,.071,.071,.044,0xd6cead,8);
    cyl(parent,x,Y+.048,10,.13,.13,.09,'dark',8);
  }
  // Short visors and independent lens materials let the two directions share
  // the same eight-second intersection schedule as traffic.
  const lights=[0,1].map(()=>[0xfc3122,0xffba29,0x38ffc4].map(tint=>
    new THREE.MeshBasicMaterial({color:new THREE.Color(tint)})));
  for(const [x,z,yaw,index] of [[13.48,9.56,-pi/2,0],[22.66,18.43,pi/2,0],[13.41,18.58,0,1],[22.87,9.26,pi,1]]){
    const pole=group(parent,x,Y,z,yaw);
    cyl(pole,0,1.66,0,.048,.07,3.31,'dark',10);
    cyl(pole,0,.325,0,.087,.119,.65,'dark',10);
    cyl(pole,0,.564,0,.095,.095,.054,0xffbc55,10);
    box(pole,0,2.834,.118,.338,.91,.188,0x111521);
    for(let i=0;i<3;i++){
      const y=3.11-i*.28;
      box(pole,0,y+.114,.287,.272,.032,.186,'dark');
      cyl(pole,0,y,.222,.094,.094,.023,lights[index][i],14).rotation.x=pi/2;
    }
  }
  const lampsRGB=[0xfc3122,0xffba29,0x38ffc4].map(c=>new THREE.Color(c));
  function signals(t){
    for(let a=0;a<2;a++){
      const phase=(t+4*a)%8;
      const active=phase>=6.8||phase<2.15?2:phase<2.65?1:0;
      for(let i=0;i<3;i++)lights[a][i].color.copy(lampsRGB[i]).multiplyScalar(i===active?3.35:.041);
    }
  }
  // Warm pools and a soft, per-fragment view-dependent volume at each lamp.
  const glowMat=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      precision highp float;
      varying vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:common+`
      varying vec2 vUv;
      void main(){
        vec2 q=2.*vUv-1.;
        float radial=pow(max(0.,1.-dot(q,q)),3.);
        gl_FragColor=vec4(1.,.52,.18,radial*(.483+.21*uWet));
      `+output+`}`
  });
  const volMat=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      precision highp float;
      varying vec3 vPos, vNormal;
      varying vec2 vUv;
      void main(){
        vUv=uv;
        vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
        vPos=wp.xyz;
        vNormal=normalize(mat3(modelMatrix*instanceMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader:common+`
      varying vec3 vPos, vNormal;
      varying vec2 vUv;
      void main(){
        float volume=pow(abs(dot(normalize(cameraPosition-vPos),normalize(vNormal))),1.55);
        float beam=volume*pow(clamp(vUv.y,0.,1.),2.4)*(.89+noise(vPos.xy*7.+uTime*.36)*.11);
        gl_FragColor=vec4(1.,.60,.29,beam*(.149+uWet*.154));
      `+output+`}`
  });
  const lamps=[[-9.9,8.96],[8.88,10.12],[13.73,-5.4],[13.72,4.76],
    [-10.1,-6.5],[-9.6,18.75],[7.65,18.75],[23.6,7.6],[22.9,-6.4],[-22.27,18.81],[23.75,19.52],[22.96,-15.11]];
  const pools=instances(new THREE.PlaneGeometry(1,1),glowMat,lamps.length+3,'Lamplight on flagstones');
  const volume=instances(new THREE.CylinderGeometry(.13,1.55,3.82,16,1,true),volMat,lamps.length,'Streetlight haze');
  lamps.forEach(([x,z],i)=>{
    const pole=group(parent,x,Y,z);
    halo(pole,0,4.13,0,2.161);
    cyl(pole,0,1.97,0,.043,.069,3.94,'dark',10);
    cyl(pole,0,.28,0,.105,.16,.56,'dark',10);
    cyl(pole,0,.5,0,.109,.109,.065,'bronze',10);
    cyl(pole,0,3.87,0,.199,.12,.18,'dark',8);
    cyl(pole,0,4.13,0,.211,.167,.41,amber,8);
    cyl(pole,0,4.42,0,.07,.30,.19,'dark',8);
    ball(pole,0,4.53,0,.061,.072,.061,'bronze');
    place(volume,i,x,Y+2.02,z,1,1,1);
    place(pools,i,x,Y+.043,z,6.86,6.86,1,0,0,-pi/2);
  });
  place(pools,lamps.length,2,Y+.021,5.18,15,7.5,1,0,0,-pi/2);
  place(pools,lamps.length+1,8.1,Y+.021,1.1,8,8,1,0,0,-pi/2);
  place(pools,lamps.length+2,-4.9,Y+.021,6.8,9,6.8,1,0,0,-pi/2);

  // Outdoor tables, slatted cafe chairs, small china cups and cloth canopies.
  const parasol=geo('city/parasol',()=>{
    const pos=[],colors=[],idx=[];
    // Slightly cupped canvas between the ribs, with a hanging scalloped edge.
    for(let j=0;j<10;j++){
      for(let k=0;k<=100;k++){
        const angle=k*tau/100,f=Math.abs(Math.sin(k*pi/10)),r=Math.min(1,j/8);
        const d=.03+(1.445-.067*f)*r;
        const y=2.88-.834*r+.299*r*r-.052*r*f-(j===9?.106+.044*f:0);
        const value=(j===9?.77:1)*(.84+.15*f+.048*Math.cos(angle*4));
        pos.push(Math.sin(angle)*d,y,Math.cos(angle)*d);
        colors.push(value,value*.966,value*.891);
        if(j&&k){
          const b=j*101+k;
          idx.push(b-102,b-1,b-101,b-1,b,b-101);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(idx);g.computeVertexNormals();return g;
  });
  const outfits=[0x2b4f76,0xb77b4e,0xf2d9b3,0x3d6570,0x22283c,0xaf553d];
  function seated(g,coat) {
    g.updateWorldMatrix(true,false);
    streetPeople.push({position:g.getWorldPosition(new V()),angle:g.rotation.y,coat});
    rand(); // Keep the procedural street layout stable between builds.
  }
  for(let i=0;i<3;i++){
    const g=group(parent,-7.78+3.55*i,Y,7.59);
    shade(g,0,.022,0,3.25,2.93);
    cyl(g,0,.352,0,.065,.094,.71,'dark',10);
    cyl(g,0,.064,0,.28,.3,.10,'dark',10);
    cyl(g,0,.743,0,.641,.641,.071,'wood',28);
    cyl(g,0,.752,0,.644,.644,.013,'bronze',28);
    for(let k of [-1,1]){
      cyl(g,k*.221,.805,.053,.154,.131,.036,'cream',14);
      for(let m=-2;m<=2;m++)ball(g,k*.221+m*.041,.852,.065-m*m*.01,.046,.056-.009*Math.abs(m),.064-.009*Math.abs(m),0xc78035);
      box(g,k*.264,.788,-.114,.16,.007,.101,0xe1d8c2,.02);
    }
    cyl(g,.01,.887,.219,.057,.081,.226,0x9ba580);
    cyl(g,.262,.844,-.174,.049,.052,.138,0xcaad88,14);
    cyl(g,.262,.881,-.174,.051,.056,.079,amber,14);
    halo(g,.262,.883,-.174,.54);
    for(let k=-2;k<=2;k++)ball(g,k*.036,1.043+.061*Math.cos(k),.219,.041,.044,.05,0xcf4a32);
    for(let j=0;j<4;j++){
      const a=j*pi/2+.52;
      const seat=group(g,Math.sin(a)*.971,0,Math.cos(a)*.971,a+pi);
      box(seat,0,.46,0,.522,.058,.491,'wood');
      for(const s of [-1,1]){
        rod(seat,s*.21,.012,-.236,s*.21,.95,-.261,.024,'dark');
        rod(seat,s*.21,.012,.2,s*.21,.459,.15,.024,'dark');
      }
      for(let b=0;b<3;b++) box(seat,0,.646+b*.14,-.254,.47,.10,.035,'walnut');
      if((j+i)%3!==1) {
        seated(seat,pick(outfits));
        const px=.463*Math.sin(a),pz=.463*Math.cos(a);
        cyl(g,px,.838,pz,.055,.044,.112,'cream',16);
        cyl(g,px,.896,pz,.049,.049,.005,'walnut',16);
      }
    }
    if(i!==1){
      cyl(g,0,1.74,0,.026,.035,1.99,'bronze',8);
      cyl(g,0,2.237,.0,.141,.113,.119,amber,8);
      halo(g,0,2.187,0,1.096);
      const cloth=new THREE.MeshStandardMaterial({
        color:i?0xffc686:0xffe0ae,roughness:.94,vertexColors:true,side:THREE.DoubleSide,
        emissive:0xa14d29,emissiveIntensity:.28
      });
      model(g,parasol,0,0,0,1,1,1,cloth);
      cyl(g,0,2.892,0,.034,.092,.098,'bronze',12);
      for(let j=0;j<10;j++){
        const a=j*tau/10,dx=Math.sin(a),dz=Math.cos(a);
        rod(g,0,2.89,0,.724*dx,2.546,.724*dz,.011,'bronze');
        rod(g,.724*dx,2.546,.724*dz,1.47*dx,2.344,1.47*dz,.011,'bronze');
        rod(g,0,2.312,0,.724*dx,2.535,.724*dz,.012,'bronze');
        ball(g,1.446*dx,2.221,1.446*dz,.023,.03,.023,amber);
      }
    }
  }
  // Warm light beneath the canopies and the late-night takeaway window.
  const patio=new THREE.MeshBasicMaterial({
    map:texture(128,c=>{
      const grad=c.createRadialGradient(64,64,0,64,64,64);
      grad.addColorStop(0,'rgba(255,168,86,.39)');grad.addColorStop(.6,'rgba(255,144,54,.13)');grad.addColorStop(1,'rgba(255,129,50,0)');
      c.fillStyle=grad;c.fillRect(0,0,128,128);
    }),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
  for(const [x,z,w,d] of [[-7.78,7.59,5.7,5.63],[-.68,7.59,5.6,5.3],[6.11,6.03,7,5.81]]){
    const litDeck=model(parent,geo('plane',()=>new THREE.PlaneGeometry()),x,Y+.027,z,w,d,1,patio);
    litDeck.rotation.x=-pi/2;
  }
  // Build foliage with a shared low-vertex canopy geometry, plus small leaf sprays.
  const trees=[[-10,3.2,1.1],[-9.9,-3.39,.82],[11.43,6.84,.88],[11.46,1.75,.69],
    [11.26,-6.66,.92],[-10.7,19.65,1.27],[-.82,20.64,1.17],[10.49,20.11,.83],
    [24,4.43,1.37],[24,-4.45,1.13],[-22.86,5.74,1.1],[-3.85,-17.21,.9],
    [2.75,-17.25,.85],[11.33,-17.43,1.09]];
  const leafMaterial=new THREE.MeshStandardMaterial({
    roughness:.86,side:THREE.DoubleSide,vertexColors:true
  });
  leafMaterial.customProgramCacheKey=()=>'city-leaf-wave-v1';
  leafMaterial.onBeforeCompile=shader=>{
    shader.uniforms.timeIB=clock;
    shader.uniforms.rainIB=wet;
    shader.vertexShader='uniform float timeIB,rainIB;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float ibLeafPhase=dot(instanceMatrix[3].xz,vec2(1.73,.83))+timeIB*1.63;
      transformed.x+=sin(ibLeafPhase+position.y)*(.042+rainIB*.097);
      transformed.z+=cos(ibLeafPhase*.85)*.031;
    `);
  };
  const leafColor=new THREE.Color(),streetCanopies=[];
  const highSprig=leafTuft(),lowSprig=leafTuft(13);
  function canopy(capacity,x,z) {
    const o=instances(highSprig,leafMaterial,capacity,'Plane trees · leaf sprays');
    o.frustumCulled=true;
    streetCanopies.push({o,x,z});
    return o;
  }
  trees.forEach(([x,z,s],treeIndex)=>{
    const leaves=canopy(149,x,z);
    let leafCount=0;
    const trunk=group(parent,x,Y,z);
    box(trunk,0,.229,0,1.38,.46,1.38,0x373944);
    box(trunk,0,.469,0,1.404,.056,1.404,0x716451);
    box(trunk,0,.501,0,1.327,.03,1.327,0x211a1a);
    for(const side of [-1,1]){
      box(trunk,0,.367,side*.698,1.342,.022,.012,0x956840);
      box(trunk,side*.698,.367,0,.012,.022,1.342,0x956840);
    }
    shade(parent,x,Y+.003,z,3.7,3.7);
    const wood=treeIndex%3?0x503522:0x50332b;
    const trX=.093*s*Math.cos(7.61*treeIndex),trZ=.113*s*Math.sin(5.63*treeIndex);
    cyl(trunk,0,.507+.634*s,0,.101*s,.146*s,1.27*s,wood,12);
    rod(trunk,0,.46+1.19*s,0,trX,2.61*s,trZ,.102*s,wood);
    for(let k=0;k<11;k++){
      const a=k*2.39996,h=.54+(.07+.094*Math.cos(3.55*k)**2)*s;
      place(leaves,leafCount,x+.475*Math.cos(a),Y+h,z+.49*Math.sin(a),.253,.215,.237,a,.63);
      leaves.setColorAt(leafCount++,leafColor.setHex(k%2?0x7a8734:0x49642d));
    }
    if(treeIndex<5){
      for(let j=0;j<14;j++){
        const a=j*1.67;
        const h=.65+.088*s*j;
        const xx=.144*s*Math.cos(a),zz=.144*s*Math.sin(a);
        ball(trunk,xx,h,zz,.022,.026,.022,amber);
        if(j%3===0)halo(trunk,xx,h,zz,.34);
      }
    }
    for(let b=0;b<6;b++){
      const t=b*tau/6+rand()*.55;
      const bx=x+Math.cos(t)*s*.793,bz=z+Math.sin(t)*s*.793;
      const by=Y+(2.75+.96*rand())*s;
      const elbowX=x+trX*.63+.38*(bx-x),elbowZ=z+trZ*.74+.44*(bz-z),elbowY=by-.553*s;
      rod(parent,x+trX*.62,Y+(1.82+b*.083)*s,z+trZ*.62,elbowX,elbowY,elbowZ,.058*s,wood);
      rod(parent,elbowX,elbowY,elbowZ,bx,by,bz,.042*s,wood);
      for(let i=0;i<23;i++){
        const a=rand()*tau,r=Math.sqrt(rand())*.823*s;
        const k=(i<6?.596:.363)*s;
        const dy=(rand()-.37)*1.12*s;
        const px=bx+Math.cos(a)*r,pz=bz+Math.sin(a)*r;
        const py=by+dy-.19*r;
        if(i<6)rod(parent,bx,by,bz,px,py,pz,.021*s,wood);
        place(leaves,leafCount,px,py,pz,k,k*.89,k,a,(rand()-.5)*.92);
        const sunlit=.5+.5*dy/s;
        leafColor.setHSL(.196+rand()*.097,.39+rand()*.34,.12+rand()*.101+.124*sunlit);
        leaves.setColorAt(leafCount++,leafColor);
      }
    }
  });
  for(const [x,z,w] of [[5.76,10.143,3.13],[3.82,5.39,1.58],[-8.84,5.17,1.13],[9.52,4.66,2.07]]){
    const count=Math.ceil(w*9),leaves=canopy(count,x,z);
    let leafCount=0;
    box(parent,x,Y+.242,z,w,.49,.65,0x363444);
    box(parent,x,Y+.482,z,w+.022,.043,.687,0x896348);
    box(parent,x,Y+.506,z,w-.068,.054,.58,'walnut');
    shade(parent,x,Y,z,w*1.27,1.39);
    for(let i=0;i<count;i++){
      const px=x+(i+.5)/count*(w-.218)-.5*(w-.218),pz=z+(i%2-.5)*.282;
      const a=i*2.39996,h=.666+.107*Math.sin(a);
      place(leaves,leafCount,px,Y+h,pz,.254,.351,.262,a,-.44);
      leaves.setColorAt(leafCount++,leafColor.setHex([0x466428,0x41592d,0x809039][i%3]));
      if(i%5===0){
        ball(parent,px,Y+.832,pz,.033,.041,.033,amber);
        halo(parent,px,Y+.836,pz,.541);
      }
    }
  }

  const drive=makeVehicles(moving,roadY,uniforms);
  for(let i=0;i<12;i++){
    streetPeople.push({vertical:i%3===2,phase:i*5.21,rate:.98+rand()*.46,dir:i%2?1:-1,
      coat:pick(outfits),ground:Y+.018});
  }
  // Rain lives in world space, with a dry cutout covering the office and its roof.
  const rainGeo = new THREE.PlaneGeometry(1,1);
  const rainMat = new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:common+`
      varying float vOpacity;
      varying vec2 vUv;
      void main(){
        vec3 p=instanceMatrix[3].xyz;
        float r=hash(p.xz);
        p.y=mod(p.y-uTime*(11.+r*6.),51.)-.4;
        p.x+=p.y*.084+sin(uTime*.73+p.z)*.41;
        vOpacity=uWet*(.13+r*.24);
        if(abs(p.x)<8.2 && abs(p.z)<5.15 && p.y<37.96) vOpacity=0.;
        if(length(p.xz-vec2(9.25,.5))<1.23 && p.y<40.) vOpacity=0.;
        vec3 q=instanceMatrix[0].x*position.x*vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
        q+=position.y*instanceMatrix[1].y*vec3(.084,1.,.011);
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p+q,1.);
      }`,
    fragmentShader:common+`
      varying float vOpacity;
      varying vec2 vUv;
      void main(){
        float soft=1.-abs(vUv.x*2.-1.);
        gl_FragColor=vec4(.55,.73,.99,vOpacity*soft*(1.-vUv.y*vUv.y));
      `+output+`}`
  });
  rainMat.forceSinglePass=true;
  const rain = instances(rainGeo,rainMat,5400,'Rain · wind drift');
  for(let i=0;i<rain.count;i++){
    place(rain,i,rand()*72-38,rand()*51,rand()*66-31,.018+rand()*.017,.35+rand()*.85,1);
  }
  rain.visible=false;
  drive(0);
  return (hours,seconds,rainAmount)=>{
    const w=THREE.MathUtils.clamp(rainAmount,0,1);
    wet.value=w;
    dusk.value=1-THREE.MathUtils.smoothstep(hours,18,20.22);
    clock.value=seconds;
    pavement.roughness=.62-.43*w;
    pavement.metalness=.15+.17*w;
    rain.visible=w>.001;
    drive(seconds);
    riverTraffic(seconds);
    signals(seconds);
    for(const {o,x,z} of streetCanopies){
      const d=(x-camera.position.x)**2+(camera.position.y-2)**2+(z-camera.position.z)**2;
      o.geometry=d>63*63?lowSprig:highSprig;
    }
  };
}
