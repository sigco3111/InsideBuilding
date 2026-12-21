// Secondary folds live in the cut of the fabric, before the arm and knee
// transforms. UV.y follows the grain at 18 cm per repeat on both the stitched
// close-up meshes and the instanced distant meshes.
function physicalWeave(mat,pattern){
  // Fold amplitude, seam depth and the soft grazing sheen of the yarn.
  const cloth={
    linen:[1.12,.97,.15],pinstripe:[.79,.92,.18],denim:[1.04,1.21,.09],
    knit:[.87,.77,.24],stripe:[.91,.91,.16],solid:[.68,.78,.11],check:[.86,1,.17]
  };
  const response=new THREE.Vector3(...(cloth[pattern]||cloth.solid));
  mat.customProgramCacheKey=()=>'inside-cut-fabric-v1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.ibFabric={value:response};
    shader.vertexShader='varying vec4 ibCut;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`
      #include <begin_vertex>
      ibCut=vec4(position,.43);
      #ifdef USE_SKINNING
        // skinHinge supplies the proximal, bisecting and distal transforms.
        // Reuse the fetched matrices to tighten folds as the joint flexes.
        float bendIB=dot(normalize(boneMatX[1].xyz),normalize(boneMatZ[1].xyz));
        ibCut.w=1.-smoothstep(.1,.98,bendIB);
      #endif
    `);
    shader.fragmentShader=`
      varying vec4 ibCut;
      uniform vec3 ibFabric;
      // A paired rounded crest and valley, tapered at the ends.
      float ibFold(float d,float width){
        float t=d/width;
        return t*exp2(-1.68*t*t);
      }
      float ibBell(float d){
        return exp2(-d*d);
      }
    `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      float footprint=max(length(du),length(dv));
      float relief=1.-smoothstep(.0028,.010,footprint);
      float thread=1.-smoothstep(.0007,.0033,footprint);
      vec3 q=ibCut.xyz;
      float a=abs(q.x),y=vMapUv.y*.18;
      float front=smoothstep(-.074,.063,q.z);
      float heightMM=0.;
      float join=0.;
      if(y>.072){
        // Radiating tension from the armhole. Tucks near the waist ease
        // off towards the shirt placket and disappear at the collar.
        float outer=smoothstep(.032,.145,a);
        float underarm=y-.318-a*.48+.083*q.x;
        float waist=y-.199-.037*cos(21.*q.x+1.7)-.043*front;
        heightMM=outer*(5.7*ibFold(underarm,.016)
                        -3.4*ibFold(underarm+.041-.17*a,.011)
                        +4.4*ibFold(waist,.017)
                        -3.6*ibFold(waist+.034+.12*q.x,.011));
        float grain=a+.04*q.x+.012*sin(13.*y+q.x*8.)-.041*(y-.34);
        heightMM+=ibBell((y-.369)*6.9)*(3.9*ibFold(grain-.097,.012)-2.1*ibFold(grain-.073,.008));
        float armhole=a-.142+.57*(y-.442)-.39*q.z;
        join=ibBell(armhole*388.)*smoothstep(.374,.413,y);
        float fade=smoothstep(.076,.134,y)*(1.-smoothstep(.491,.538,y));
        heightMM*=.77*fade;
        join*=fade;
      }else{
        // Soft radial folds under the shoulder cap, compression around a
        // flexed elbow or knee, and a longer drape down the outer sleeve.
        float elbow=y+.292+.40*q.x+.22*q.z;
        float cuff=y+.459-.39*q.x+.12*q.z;
        float roll=y+.073+.42*q.x-.23*q.z;
        float tension=.46+.64*ibCut.w;
        float arm=.67+.33*front;
        heightMM=arm*(2.8*ibFold(roll,.013)-2.*ibFold(roll+.027+.22*q.x,.009))
                +tension*arm*(5.7*ibFold(elbow,.016)-4.8*ibFold(elbow+.041-.34*q.x,.013)
                +3.2*ibFold(elbow-.04+.34*q.z,.011))
                +tension*(4.1*ibFold(cuff,.016)-3.6*ibFold(cuff+.039+.51*q.x,.01))
                +3.2*ibFold(y+.796-.43*q.z,.011);
        float grain=q.x-.01*sin(19.*y+7.*q.z);
        heightMM+=2.8*ibFold(grain-.031,.011)-2.1*ibFold(grain+.028,.014);
        join=ibBell((q.z+.01)*443.);
        float fade=1.-smoothstep(-.029,.05,y);
        heightMM*=fade;
        join*=fade;
      }
      // Derive the gradient in view space, so a crease stays attached
      // when a sleeve bends and doesn't stretch at the back UV seam.
      vec2 fabricMM=vec2(heightMM,-.57*join);
      vec2 scaleMM=.001*ibFabric.xy*vec2(relief,thread);
      float h=dot(fabricMM,scaleMM);
      vec3 rx=cross(dv,nonPerturbedNormal),ry=cross(nonPerturbedNormal,du);
      float area=dot(du,rx);
      vec3 grad=(dot(dFdx(fabricMM),scaleMM)*rx+dot(dFdy(fabricMM),scaleMM)*ry)*(sign(area)/max(1.e-10,abs(area)));
      normal=normalize(normal-grad*inversesqrt(1.+6.*dot(grad,grad)));
      float edgeIB=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
      float pile=ibFabric.z*edgeIB*edgeIB;
      float occlusionIB=1.+clamp(41.*h,-.138,.087)-.113*thread*join;
      diffuseColor.rgb*=occlusionIB*(1.+pile);
      roughnessFactor=clamp(roughnessFactor-.13*pile+.043*thread*join,.47,1.);
    `);
  };
  return mat;
}
