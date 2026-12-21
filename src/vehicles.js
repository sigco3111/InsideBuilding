// Original, full-scale road vehicles. Local +X is forward, Z spans the axle.
// The panels, trim, lamps and glazing of a model share one indexed surface.
// Wheels have their own origins so rolling speed follows the road distance.
function makeVehicles(parent,roadY,uniforms){
  const pi=Math.PI,cos=Math.cos,sin=Math.sin;
  // Linear-light albedo, roughness, metallic, radiant gain, use car paint.
  function finish(rgb,r=.4,m=.1,e=0,paint=0){
    const c=new THREE.Color(rgb);
    return [c.r,c.g,c.b,r,m,e,paint];
  }
  const paint=finish(0xffffff,.23,.39,0,1),lip=finish(0xdce1e9,.29,.28,0,1);
  const trim=finish(0x101721,.32,.32),seal=finish(0x070a12,.62,0);
  const rubber=finish(0x20222b,.76,0),shadow=finish(0x0d1017,.96,0);
  const aluminium=finish(0xbfc8d1,.23,.73),chrome=finish(0xe7ecfa,.16,.77);
  const graphite=finish(0x424958,.35,.6),glass=finish(0x1a3044,.119,.18);
  const head=finish(0xe4f4ff,.19,.32,4.8),beam=finish(0xe0f2ff,.15,.38,2.15);
  const stop=finish(0xff2011,.25,.35,3.2),lens=finish(0xa11111,.2,.34,.78);
  const gold=finish(0xffad43,.23,.14,2.3),plate=finish(0xe6efe8,.4,.1,.36);
  // Instance colour affects only bodywork. Keep dark windows reflective and
  // the wheels satin even on a white taxi under the same street lamp.
  const lacquer=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,envMapIntensity:1.7});
  // The shared indoor-light pass wraps onBeforeCompile on every standard
  // material. Keep this variant separate even when a tree compiles first.
  lacquer.customProgramCacheKey=()=>'inside-vehicle-finish-v1';
  lacquer.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec4 surface; varying vec4 vFinish;\n'+shader.vertexShader.replace(
      '#include <color_vertex>',
      'vFinish=surface; vColor.xyz=color*mix(vec3(1.),instanceColor,surface.w);');
    shader.fragmentShader='varying vec4 vFinish;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.x;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y; totalEmissiveRadiance+=vFinish.z*diffuseColor.rgb;')
      .replace('#include <opaque_fragment>',`
        // Warm shopfronts and bands of cool skylight slide over the curved
        // clearcoat as a car passes. The PMREM supplies broad reflections.
        vec3 wP=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
        vec3 nW=(vec4(normal,0.)*viewMatrix).xyz;
        vec3 refl=reflect(normalize(wP-cameraPosition),nW);
        float shine=1.-smoothstep(.135,.42,roughnessFactor);
        float block=wP.x*.7+wP.z*.72;
        float pole=pow(max(0.,cos(block*.97+refl.x*3.5-refl.z*4.)),12.);
        float strip=1.-smoothstep(.018,.145,abs(refl.y-.35));
        float skyline=1.-smoothstep(.015,.071,abs(refl.y-.13));
        float cool=pow(max(0.,cos(block*.67+refl.x*7.9+refl.z*5.4)),8.);
        float rim=1.-abs(dot(normalize(vViewPosition),normal));
        vec3 lightBank=vec3(1.,.62,.31)*strip*(.119+.87*pole)+
            vec3(.43,.61,1.)*(skyline*(.11+.42*cool)+.1*max(0.,refl.y)+.15*rim*rim);
        if(roughnessFactor<.13){
          // A broken row of amber shop windows high on the dark glass.
          vec2 facade=(wP.xz+refl.xz*11.)*vec2(.32,.48);
          float panes=sin(facade.x*8.7+facade.y*4.2);
          float band=1.-smoothstep(.02,.11,abs(refl.y-.574));
          lightBank+=vec3(.98,.64,.35)*.19*band*smoothstep(-.1,.3,panes);
          lightBank+=vec3(.11,.19,.3)*.26*pow(max(0.,refl.y),4.);
        }
        outgoingLight+=shine*lightBank+diffuseColor.rgb*.23*max(.0,nW.y+.05)*(.62+.38*cos(block));
        #include <opaque_fragment>`);
  };
  // A small surface modeller. Use shared vertices within a patch for flowing
  // reflections; a separate boundary at panel seams preserves crisp creases.
  function panels(){
    const xyz=[],rgb=[],params=[],indices=[];
    function grid(mat,n,m,point){
      const start=xyz.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        xyz.push(...point(i/n,j/m,i,j));
        rgb.push(mat[0],mat[1],mat[2]);
        params.push(mat[3],mat[4],mat[5],mat[6]);
        if(i&&j){
          const k=start+j*(n+1)+i,a=k-n-2;
          indices.push(a,a+1,k,a,k,k-1);
        }
      }
    }
    function line(mat,r,points,sides=5){
      const path=points.map(p=>new V(...p)),a=new V(),b=new V(),tangent=new V();
      grid(mat,sides,path.length-1,(u,v,i,j)=>{
        if(!i){
          tangent.subVectors(path[Math.min(path.length-1,j+1)],path[Math.max(0,j-1)]).normalize();
          if(!j)a.set(0,Math.abs(tangent.y)<.94?1:0,Math.abs(tangent.y)<.94?0:1);
          b.crossVectors(tangent,a).normalize();a.crossVectors(b,tangent).normalize();
        }
        return path[j].clone().addScaledVector(a,r*cos(TAU*u)).addScaledVector(b,r*sin(TAU*u)).toArray();
      });
    }
    function dome(mat,x,y,z,rx,ry,rz,res=12){
      grid(mat,res,6,(u,v)=>[x+rx*cos(TAU*u)*sin(pi*v),y+ry*cos(pi*v),z+rz*sin(TAU*u)*sin(pi*v)]);
    }
    function build(){
      const g=new THREE.BufferGeometry();
      for(const [name,arr,size] of [['position',xyz,3],['color',rgb,3],['surface',params,4]])
        g.setAttribute(name,new THREE.Float32BufferAttribute(arr,size));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
    }
    return {grid,line,dome,build};
  }
  const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  // Length to the bumper, axle spacing / 2, tyre radius, shoulder width,
  // roof height, rear window foot and roof end. Dimensions are in metres.
  const fleet=[
    {name:'Touring sedan',L:2.352,A:1.389,R:.331,W:.929,H:1.462,heel:-1.695,back:-.918},
    {name:'City hatch',L:2.061,A:1.253,R:.31,W:.872,H:1.47,heel:-1.823,back:-1.287},
    {name:'Estate SUV',L:2.39,A:1.402,R:.363,W:.96,H:1.735,heel:-2.113,back:-1.653},
    {name:'Night taxi',L:2.352,A:1.389,R:.331,W:.929,H:1.462,heel:-1.695,back:-.918}
  ];
  function coach(model,near){
    const {grid,line,dome,build}=panels();
    const {L,A,R,W,H,heel,back}=fleet[model],suv=model===2,taxi=model===3;
    const reach=L-.217,arch=R+.051,rise=suv?.107:0,base=.182+rise*.42;
    const edge=x=>.919+rise-.064*x/L-.073*(Math.abs(x)/L)**5;
    const panelWidth=x=>W-.117*(Math.abs(x)/reach)**8+.008*Math.cos((Math.abs(x)-A)*3.7);
    const half=panelWidth(reach);
    const corner=u=>1-Math.sqrt(Math.max(0,1-u**4));
    const arcN=near?22:10;
    // Explicit semicircular cut-outs. Line the back of each wheel well so
    // the turning tyre never emerges from a flat door panel.
    const X=[-reach,-reach+.055],Y=[base,base];
    for(const axle of [-A,A]){
      X.push(axle-arch-.018);Y.push(base);
      for(let i=0;i<=arcN;i++){
        const a=pi*i/arcN;
        X.push(axle-arch*cos(a));Y.push(R+arch*sin(a));
      }
      X.push(axle+arch+.018);Y.push(base);
      if(axle<0){X.push(-.65,-.1,.48,.74);Y.push(base,base,base,base)}
    }
    X.push(reach-.055,reach);Y.push(base,base);
    const N=X.length-1;
    const sideOffset=t=>-.024*(1-t)**5+.021*Math.exp(-((t-.74)**2)/.023)-.025*t**4;
    const slices=near?13:7;
    function sideAt(x,t,s,delta=0){
      return [x,mix(base,edge(x),t),s*(panelWidth(x)+sideOffset(t)+delta)];
    }
    for(const s of [-1,1]){
      grid(paint,N,slices,(u,v,i)=>{
        const x=X[i],y=Math.max(mix(base,edge(x),v),mix(Y[i],edge(x),v*.39)),t=(y-base)/(edge(x)-base);
        return [x,y,s*(panelWidth(x)+sideOffset(t))];
      });
      for(const axle of [-A,A]){
        function rim(a,r,d){
          const x=axle-r*cos(a),y=R+r*sin(a);
          return [x,y,s*(panelWidth(x)+sideOffset((y-base)/(edge(x)-base))+d)];
        }
        grid(shadow,arcN,1,(u,v)=>rim(pi*u,arch-.002,.004-.25*v));
        grid(suv?trim:lip,arcN,2,(u,v)=>rim(pi*u,arch+v*(suv?.031:.021),.005+.01*sin(pi*v)));
        grid(shadow,arcN,1,(u,v)=>[axle-arch*cos(pi*u)*v,R+arch*sin(pi*u)*v,s*(W-.195)]);
      }
      const sill=A-arch-.03;
      grid(suv?trim:lip,6,2,(u,v)=>sideAt(mix(-sill,sill,u),v*.135,s,.012+.013*sin(v*pi)));
      line(suv?aluminium:graphite,.011,points(8,u=>sideAt(mix(-sill,sill,u),.085,s,.035)));
      if(near){
        // Door gaps, inset grips and the pressed shoulder below the glazing.
        for(const end of [-1,0,1]){
          const seam=points(12,t=>{
            const x=end<0?mix(-sill+.038,-1.183,t*t):end>0?mix(sill-.043,.984,t):-.135+.018*t;
            return sideAt(x,.12+.88*t,s,.004);
          });
          line(trim,.0049,seam,4);
        }
        for(const x of [-.85,.025]){
          const [px,py,pz]=sideAt(x,.837,s,.005);
          dome(trim,px,py,pz,.102,.019,.012,8);
          dome(aluminium,px,py+.009,pz+s*.01,.086,.014,.021,10);
        }
      }
    }
    // Shallow crowned bonnet and trunk. Flush edge seams follow both tapers.
    function deck(x,z){
      const m=1-(z/(panelWidth(x)+sideOffset(1)))**2;
      return edge(x)+.043*m+.013*Math.exp(-((m-.37)**2)/.012);
    }
    grid(paint,N,near?24:12,(u,v,i)=>{
      const x=X[i],z=(panelWidth(x)+sideOffset(1))*(2*v-1);
      return [x,deck(x,z),z];
    });
    grid(shadow,1,1,(u,v)=>[(2*u-1)*reach,base,(2*v-1)*(W-.15)]);
    for(const dir of [-1,1]){
      const front=dir>0,end=dir*reach,shoulder=edge(end);
      function bumper(z,y,offset=0){
        const t=(y-base)/(shoulder-base);
        const curve=corner(Math.abs(z)/(half+sideOffset(t)));
        const taper=.071*(1-t)**5+.059*t**6;
        return [dir*mix(L-taper,reach,curve)+dir*offset,y,z];
      }
      const span=near?34:16;
      const lateral=u=>Math.sin((u-.5)*pi);
      grid(paint,span,slices,(u,v)=>{
        const z=lateral(u)*(half+sideOffset(v));
        return bumper(z,mix(base,shoulder,v));
      });
      grid(paint,span,5,(u,v)=>{
        const z=lateral(u)*(half+sideOffset(1)),x=mix(end,bumper(z,shoulder)[0],sin(pi*v*.5));
        return [x,mix(deck(end,z),shoulder,(1-cos(pi*v*.5))),z];
      });
      // Sculpted fascia, recessed grille, running lights and separate optics.
      function bar(mat,z0,z1,y,h,offset,slope=0){
        grid(mat,near?14:6,2,(u,v)=>{
          const z=mix(z0,z1,u)*(1-.035*(1-v));
          return bumper(z,y+(v-.5)*h+slope*u,offset+.003*sin(v*pi));
        });
      }
      bar(trim,-.714,.714,base+.066,.128,.011);
      bar(graphite,-.697,.697,base+.029,.022,.016);
      const hy=shoulder-.157;
      if(front){
        bar(trim,-.421,.421,hy-.031,.172,.015);
        if(near)for(let j=-2;j<=2;j++)bar(graphite,-.407,.407,hy-.031+j*.03,.008,.022);
        dome(chrome,L+.028,hy-.014,0,.012,.033,.054);
        bar(seal,-.48,.48,base+.19,.16,.02);
        if(near)for(let i=-1;i<=1;i++)bar(graphite,-.46,.46,base+.193+i*.048,.009,.025);
      }else{
        bar(trim,-.703,.703,hy,.115,.015);
        bar(lens,-.439,.439,hy+.023,.03,.027);
        dome(chrome,-L-.03,hy-.009,0,.008,.035,.052);
      }
      const py=front?base+.202:hy-.18;
      bar(trim,-.248,.248,py,.14,.029);bar(plate,-.236,.236,py,.118,.033);
      if(near){
        // Seven-segment registration stencil. These are fictional numbers.
        const stencil=[63,6,91,79,102,109,125,7,127,111];
        const code=['821 5804','049 2113','166 7369','913 0825'][model];
        for(let d=0;d<code.length;d++){
          if(code[d]===' ')continue;
          const z=(3.5-d)*.049*dir,mask=stencil[+code[d]];
          for(let k=0;k<7;k++){
            if(!(mask&1<<k))continue;
            const horizontal=k===0||k===3||k===6;
            const y=py+[.031,.016,-.016,-.031,-.016,.016,0][k];
            const cx=z-dir*(horizontal?0:k<3?.015:-.015);
            const r=horizontal?.014:.0044,h=horizontal?.0044:.014;
            grid(seal,1,1,(u,v)=>bumper(cx+(2*u-1)*r,y+(2*v-1)*h,.041));
          }
        }
      }
      for(const s of [-1,1]){
        const start=front?.389:.308,angle=front?.035:.014;
        bar(trim,s*start,s*.755,hy,.149,.022,angle);
        bar(front?graphite:lens,s*(start+.022),s*.744,hy,.114,.031,angle);
        bar(front?beam:stop,s*(start+.021),s*.73,hy+.039,.021,.039,angle);
        bar(front?head:stop,s*.693,s*.732,hy+.009,.091,.044,angle);
        if(front){
          for(const z of [.486,.6]){
            const p=bumper(s*z,hy+.004,.035);
            dome(head,...p,.023,.033,.042,10);
          }
          bar(trim,s*.512,s*.705,base+.203,.137,.022);
          bar(beam,s*.564,s*.689,base+.19,.02,.028);
        }else{
          bar(stop,s*.445,s*.716,hy-.018,.027,.041,angle);
          bar(lens,s*.557,s*.708,base+.141,.026,.022);
          if(near){
            dome(aluminium,...bumper(s*.535,base+.053,.018),.023,.04,.091);
            dome(seal,...bumper(s*.535,base+.053,.033),.019,.03,.074);
          }
        }
      }
    }
    // Lofted greenhouse with raked A and C pillars. Patches share their
    // edge curves, so the windscreen seals meet the side glass at any rake.
    const toe=suv?1.244:1.198,frontRoof=suv?.464:.326;
    const roofWidth=W-(suv?.205:.242),waist=W-.095;
    const roofY=x=>H-.048-.098*((x-back)/(frontRoof-back)-.5)**2;
    const sideWindow=(s,u,v,offset=0)=>{
      const f=mix(toe,frontRoof,v)+.056*sin(pi*v);
      const b=mix(heel,back,v)-.084*sin(pi*v);
      const x=mix(b,f,u),z=mix(waist,roofWidth,v)+.02*sin(pi*v);
      return [x,mix(edge(x)+.002,roofY(x),v)+.035*sin(pi*v),s*(z+offset)];
    };
    function roof(x,z){
      const h=1-((x-back)/(frontRoof-back)*2-1)**2;
      return roofY(x)+.043*(1-(z/roofWidth)**2)+.016*h;
    }
    grid(paint,near?14:6,near?14:8,(u,v)=>{
      const x=mix(back,frontRoof,u),z=(2*v-1)*roofWidth;return [x,roof(x,z),z];
    });
    for(const s of [-1,1]){
      const side=(mat,u0,u1,v0,v1,offset=0)=>{
        grid(mat,near?12:5,near?7:3,(u,v)=>sideWindow(s,mix(u0,u1,u),mix(v0,v1,v),offset));
      };
      side(trim,0,1,0,1);
      side(glass,.077,.483,.078,.92,.007);
      side(glass,.525,.96,.078,.92,.007);
      side(paint,0,.07,0,1,.013);
      side(paint,.965,1,0,1,.013);
      const beltLine=points(16,t=>sideWindow(s,t,.028,.008));
      const cantRail=points(16,t=>sideWindow(s,t,.988,.006));
      line(chrome,.013,beltLine);
      line(paint,.032,cantRail,8);
      if(near){
        line(aluminium,.008,points(15,t=>sideWindow(s,t,.945,.009)));
        line(trim,.012,points(8,t=>sideWindow(s,.201,t,.012)));
        line(seal,.007,points(10,t=>sideWindow(s,.505,t,.005)));
        line(paint,.027,points(8,t=>sideWindow(s,1,t)));
        line(paint,.034,points(8,t=>sideWindow(s,0,t)));
        line(trim,.0055,points(12,t=>{
          const x=mix(toe,reach-.019,t),z=(panelWidth(x)-.229-.044*t)*s;
          return [x,deck(x,z)+.002,z];
        }),4);
      }
      // Folded, two-piece mirror with a separate silvered back.
      const my=edge(.823)+.082;
      line(trim,.025,[[.844,my-.058,waist*s],[.774,my,W*s],[.754,my+.014,(W+.073)*s]]);
      dome(trim,.746,my+.041,s*(W+.058),.088,.073,.134);
      dome(paint,.761,my+.057,s*(W+.058),.08,.063,.133);
      dome(graphite,.684,my+.042,s*(W+.058),.031,.052,.116);
      if(near)dome(aluminium,.669,my+.043,s*(W+.058),.024,.045,.102);
      if(suv){
        const p=[[back+.067,H-.027],[back+.206,H+.022],[-.02,H+.022],[.24,H-.033]];
        line(aluminium,.024,p.map(([x,y])=>[x,y,s*(roofWidth-.093)]),6);
      }
    }
    for(const front of [false,true]){
      const s=front?1:-1;
      function wind(u,v,offset=0){
        const [x,y,width]=sideWindow(1,front?1:0,v),dz=width*u;
        const bulge=(1-u*u)*(.083*(1-v)+.058*sin(pi*v));
        return [x+s*(bulge+offset),y+.043*(1-u*u)+offset,dz];
      }
      grid(trim,near?18:8,near?8:4,(u,v)=>wind(2*u-1,v));
      grid(glass,near?18:8,near?8:4,(u,v)=>wind((2*u-1)*.946,.063+.88*v,.009));
      if(near&&front){
        for(const offset of [-.457,.365]){
          line(seal,.009,points(9,t=>wind(offset+(t-.5)*.873,.076+.037*t,.017)));
        }
      }
      line(paint,.018,points(16,u=>wind(2*u-1,1)));
    }
    if(taxi){
      const center=(back+frontRoof)*.5,ty=H+.058;
      dome(trim,center,H,0,.16,.039,.352);
      grid(gold,18,3,(u,v)=>[center+(.131-.039*v)*cos(u*TAU),H+v*.12,(.334-.051*v)*sin(u*TAU)]);
      dome(plate,center,H+.115,0,.098,.026,.29);
      for(const s of [-1,1]){
        line(trim,.011,[[center+s*.123,ty+.031,-.099],[center+s*.123,ty+.031,.099]]);
        line(trim,.012,[[center+s*.123,ty-.033,0],[center+s*.123,ty+.036,0]]);
      }
    }else if(suv){
      dome(lip,back,H-.018,0,.138,.031,roofWidth+.015);
    }else if(near){
      dome(trim,back+.218,H+.015,0,.096,.046,.033);
    }
    return build();
  }
  // Revolved sidewall, rim lips, brake rotor and machined spoke blades.
  function wheel(near){
    const {grid,dome,build}=panels(),count=near?32:16;
    const ring=(mat,r1,z1,r2,z2)=>grid(mat,count,1,(u,v)=>{
      const a=u*TAU,r=mix(r1,r2,v);return [r*cos(a),r*sin(a),mix(z1,z2,v)];
    });
    ring(rubber,.91,-.34,1,-.25);ring(rubber,1,-.25,1,.25);ring(rubber,1,.25,.921,.319);
    ring(rubber,.921,.319,.774,.344);ring(rubber,.774,.344,.656,.322);
    ring(shadow,.67,.27,0,.27);ring(aluminium,.679,.331,.624,.349);
    ring(graphite,.621,.314,.585,.346);ring(graphite,.511,.287,.116,.287);
    if(near){
      ring(seal,.82,.34,.811,.342);ring(trim,.746,.342,.711,.33);
      ring(chrome,.638,.347,.618,.347);
    }
    for(let j=0;j<5;j++){
      for(const side of near?[-1,1]:[0]){
        const a=TAU*j/5;
        grid(aluminium,2,3,(u,v)=>{
          const angle=a+.26*v*side+(u-.5)*mix(.81,near?.088:.246,v),r=.129+.502*v;
          return [cos(angle)*r,sin(angle)*r,.345-.029*cos(v*pi)+.019*sin(pi*u)];
        });
      }
      if(near)dome(shadow,.126*cos(TAU*j/5),.126*sin(TAU*j/5),.348,.022,.022,.024,5);
    }
    ring(graphite,0,.351,.164,.342);ring(chrome,0,.362,.079,.353);
    return build();
  }
  // Project the two separate headlight cones onto the pavement. The core
  // of each reflection stretches on wet asphalt and follows the camera.
  const spill=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      varying vec2 tex;
      varying vec3 wp;
      varying vec2 axis;
      varying float tail;
      void main(){
        tex=uv;
        wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        axis=normalize(instanceMatrix[0].xz);
        tail=instanceColor.r;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`
      uniform float uWet,uDusk;
      varying vec2 tex;
      varying vec3 wp;
      varying vec2 axis;
      varying float tail;
      void main(){
        float t=tex.x,d=(tex.y-.5)*2.;
        vec2 view=normalize(cameraPosition.xz-wp.xz);
        float facing=dot(view,axis);
        float grain=fract(sin(dot(floor(wp.xz*vec2(43.,69.)),vec2(1.5231,3.311)))*1432.73);
        float core=d-.54*t*dot(view,vec2(-axis.y,axis.x))+.11*(grain-.5);
        float beam=exp(-3.8*d*d/(.137+t*.63));
        float streak=exp(-core*core*25.)*max(0.,facing);
        float fade=smoothstep(0.,.061,t)*(1.-smoothstep(.08,1.,t))*(1.-smoothstep(.76,1.,abs(d)));
        float energy=mix(.19,.087,tail)*beam+streak*(.18+.68*uWet);
        energy*=fade*(.84+.28*grain)*(1.-.73*uDusk);
        gl_FragColor=vec4(mix(vec3(.85,.89,1.),vec3(1.47,.032,.019),tail),energy);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const batches=[];
  function batch(g,material,n,name){
    const mesh=new THREE.InstancedMesh(g,material,n);
    mesh.name='Traffic · '+name;mesh.count=0;mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batches.push(mesh);parent.add(mesh);return mesh;
  }
  const bodies=[false,true].map(high=>fleet.map((style,j)=>batch(coach(j,high),lacquer,4,style.name)));
  const wheels=[false,true].map(high=>batch(wheel(high),lacquer,40,'Rolling alloys'));
  const pools=batch(new THREE.PlaneGeometry(),spill,40,'Headlamp and brake reflections');
  const shadows=batch(new THREE.PlaneGeometry(),contactMaterial,50,'Contact patches');
  const frontTint=new THREE.Color(0,0,0),tailTint=new THREE.Color(1,0,0),white=new THREE.Color(1,1,1);
  const traffic=[];
  function route(vertical,dir,phase,model,tint){
    const lane=vertical?(dir>0?19.86:16.22):(dir>0?12.29:15.97);
    const yaw=vertical?-pi*.5*dir:dir>0?0:pi;
    traffic.push({vertical,dir,phase,model,lane,yaw,tint:new THREE.Color(tint)});
  }
  route(false,1,0,1,0xa4c3c6);route(false,-1,.56,2,0x343c55);
  route(true,1,4,2,0x536164);route(true,-1,4.45,0,0xc9c4bb);
  route(false,1,8,3,0xf49a22);route(false,-1,8.56,1,0xb34038);
  route(true,1,12,1,0x637fa4);route(true,-1,12.45,3,0xe89936);
  route(false,1,16,0,0xd6d8d7);route(false,-1,16.56,0,0x49668c);
  const mover=new THREE.Object3D(),local=new THREE.Object3D(),world=new THREE.Matrix4();
  const view=new THREE.Frustum(),vp=new THREE.Matrix4(),bound=new THREE.Sphere(new V(),7.4);
  function add(mesh,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
    local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.scale.set(sx,sy,sz);local.updateMatrix();
    const i=mesh.count++;
    mesh.setMatrixAt(i,world.multiplyMatrices(mover.matrix,local.matrix));
    if(color)mesh.setColorAt(i,color);
  }
  return t=>{
    for(const m of batches)m.count=0;
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const car of traffic){
      const {vertical,model,phase,lane,dir,yaw,tint}=car;
      const period=vertical?16:24;
      // Shared eight-second junction cycle; slow gently between signals.
      const elapsed=THREE.MathUtils.euclideanModulo(t-phase+period*.5,period)-period*.5;
      const distance=elapsed*4.8+.43*sin(elapsed*pi/4);
      const pos=(vertical?14.15:18.04)+distance*dir;
      mover.position.set(vertical?lane:pos,roadY,vertical?pos:lane);
      bound.center.copy(mover.position);
      if(!view.intersectsSphere(bound))continue;
      mover.rotation.y=yaw;mover.updateMatrix();
      const high=+(bound.center.distanceToSquared(camera.position)<62*62);
      const {L,R,A,W}=fleet[model];
      const body=bodies[high][model],i=body.count++;
      body.setMatrixAt(i,mover.matrix);body.setColorAt(i,tint);
      add(shadows,null,0,.036,0,L*2.59,W*3.42,1,-pi*.5);
      for(const sign of [-1,1]){
        for(const axle of [A,-A]){
          const track=sign*(W-R*.36);
          add(wheels[high],white,axle,R,track,R,R,R,0,sign<0?pi:0,-sign*distance/R);
          add(shadows,null,axle,.038,track,.929,.582,1,-pi*.5);
        }
        add(pools,frontTint,L+2.726,.042,.626*sign,5.897,2.53,1,-pi*.5);
        add(pools,tailTint,-L-1.6,.042,.6*sign,3.703,1.274,1,-pi*.5,pi);
      }
    }
    for(const m of batches){
      m.visible=m.count>0;
      if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
    }
  };
}
