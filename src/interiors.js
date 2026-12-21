// Hand-built rooms. Coordinates are local to the floor, with +Z toward the street.
function buildInteriors(floors) {
  const B=box, C=cyl, E=ball, R=rod, G=group, S=shade;
  const PI=Math.PI, TAU=PI*2;
  const inks=[0xe6ac55,0x2f6867,0x9b4132,0x455877,0xe6dcca,0x763b27,0x7e9771,0xdb7551];
  const greens=[0x3d7545,0x608942,0x225e40,0x90a748];
  const brass='bronze', black='dark', oak='wood', brown='walnut', white='cream', blue='teal', steel='steel';
  const night=0x172835, sky=0x84bfcd, terracotta=0xb85732, leather=0x8e4d30;
  let seed=2511;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const choose=a=>a[Math.floor(rnd()*a.length)];
  const dynamic=o=>{o.userData.dynamic=true;return o};
  const maps=new Map();
  const letters='Arial, "Malgun Gothic", sans-serif';
  const texture=(key,w,h,draw,emit=0)=>{
    if(maps.has(key))return maps.get(key);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const p=cv.getContext('2d');
    draw(p,w,h);
    const map=new THREE.CanvasTexture(cv);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    const m=new THREE.MeshStandardMaterial({map,roughness:.63,emissive:emit?0xffffff:0x000000,emissiveMap:emit?map:null,emissiveIntensity:emit});
    maps.set(key,m);return m;
  };
  const glow=new THREE.MeshStandardMaterial({color:0xffe4a0,emissive:0xffb539,emissiveIntensity:2.8});
  const orange=new THREE.MeshStandardMaterial({color:0xf58532,emissive:0xff5216,emissiveIntensity:2.1});
  const face=(g,x,y,z,w,h,mat,ry=0)=>B(g,x,y,z,w,h,.017,mat,ry);
  function plaque(g,x,y,z,w,h,title,sub='',bg='#21323a',fg='#ffe699',power=.4,rot=0){
    const m=texture('sign:'+title+sub,768,Math.max(80,Math.round(768*h/w)),(c,W,J)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,J);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;
      c.font='bold '+Math.min(J*(sub?.48:.67),W*1.46/title.length)+'px '+letters;
      c.fillText(title,W/2,J*(sub?.40:.52),W*.92);
      if(sub){c.font='600 '+J*.15+'px '+letters;c.fillText(sub,W/2,J*.79,W*.9);}
    },power);
    face(g,x,y,z,w,h,m,rot);
  }
  function graphic(mode){
    return texture('art:'+mode,768,512,(p,w,h)=>{
      p.fillStyle='#faf2dc';p.fillRect(0,0,w,h);
      const colors=['#eb6c46','#e6ab38','#254c5d','#538e89','#a34e49','#617ba5','#e6aa8d','#dacfb0'];
      if(mode==='plan'||mode==='studio'){
        for(let i=0;i<42;i++){
          let x=32+(i%7)*102,y=34+Math.floor(i/7)*78;
          p.save();p.translate(x+40,y+28);p.rotate(rnd()*.28-.14);
          p.fillStyle='#54391f22';p.fillRect(-36,-23,80,59);
          p.fillStyle=mode==='plan'&&i%3?'#fffdf2':choose(colors);p.fillRect(-40,-28,80,59);
          if(i%2){p.fillStyle='#234142';for(let j=0;j<4;j++)p.fillRect(-33,j*10-19,24+rnd()*38,3);}
          else if(mode==='studio'){p.beginPath();p.arc(0,1,22,0,TAU);p.fillStyle=choose(colors);p.fill();}
          p.fillStyle='#574232';p.fillRect(-3,-26,6,6);p.restore();
        }
      }else if(mode==='chart'){
        p.strokeStyle='#56706d';p.lineWidth=4;
        for(let i=0;i<9;i++){p.fillStyle=choose(colors);p.fillRect(55+i*43,398,31,-70-(i*20+rnd()*70));}
        for(let j=0;j<2;j++){
          p.strokeStyle=colors[j*2];p.lineWidth=7;p.beginPath();p.moveTo(49,260+90*j);
          for(let k=0;k<10;k++)p.lineTo(49+k*40,230+rnd()*110-20*k+j*45);p.stroke();
        }
        p.fillStyle='#244254';p.font='bold 34px '+letters;p.fillText('Q4   /   OVERVIEW',46,62);
        for(let i=0;i<9;i++)p.fillRect(492,96+i*37,72+rnd()*165,8);
        for(let i=0;i<4;i++){p.fillStyle=colors[i];p.fillRect(40+i*146,440,124,42);}
      }else{
        for(let i=0;i<9;i++){
          p.fillStyle=colors[(mode+i*3)%colors.length];p.beginPath();
          if(i%3===0)p.arc(rnd()*w,rnd()*h,40+140*rnd(),0,TAU);
          else if(i%2)p.rect(rnd()*w,rnd()*h,50+rnd()*230,40+rnd()*230);
          else{p.moveTo(rnd()*w,h);p.lineTo(rnd()*w,rnd()*h);p.lineTo(rnd()*w,h);}
          p.fill();
        }
        p.strokeStyle='#fffbef';p.lineWidth=9;p.strokeRect(23,23,w-46,h-46);
      }
    },.12);
  }
  function art(g,x,y,z,w,h,m,rot=0){
    let a=G(g,x,y,z,rot);
    B(a,0,0,0,w+.13,h+.13,.09,brown);
    B(a,0,0,.053,w+.055,h+.055,.026,'paper');
    face(a,0,0,.077,w,h,graphic(m));
  }
  function display(mode){
    return texture('screen:'+mode,512,310,(c,w,h)=>{
      c.fillStyle=mode==='slide'?'#dcecef':mode==='cam'?'#0b1b24':'#102238';c.fillRect(0,0,w,h);
      c.fillStyle='#284462';c.fillRect(0,0,w,25);
      for(let i=0;i<3;i++){c.fillStyle=['#fc9658','#e8d145','#62d0bf'][i];c.beginPath();c.arc(15+i*14,13,4,0,TAU);c.fill();}
      if(mode==='cam'){
        for(let k=0;k<4;k++){
          const a=8+k%2*252,b=30+Math.floor(k/2)*140;
          c.fillStyle='#235065';c.fillRect(a,b,243,133);
          c.fillStyle='#61959b';c.beginPath();c.moveTo(a,b+130);c.lineTo(a+85,b+58);c.lineTo(a+157,b+58);c.lineTo(a+240,b+130);c.fill();
          c.fillStyle='#143648';for(let j=0;j<5;j++)c.fillRect(a+16+j*45,b+20,13,30+rnd()*60);
          c.fillStyle='#ed5c4e';c.fillRect(a+7,b+6,12,6);
        }
      }else if(mode==='code'){
        c.fillStyle='#1c3454';c.fillRect(0,26,100,284);c.font='10px monospace';
        const syntax=['drawScene( renderer, camera );','if (t > time) { run(); }','let pos = state.position;','lights.forEach(activate);','requestAnimationFrame(tick);','// NIGHT SHIFT • main.js','const color = 0x8fc9a2;'];
        for(let i=0;i<20;i++){
          c.fillStyle='#94b4d9';c.fillText(i+'  '+choose(['src/assets','app.ts','index','main.js','scene','shader']),8,41+i*13);
          c.fillStyle=choose(['#ffc582','#5be3f6','#63b6ff','#bab1fe','#b6f681']);c.fillText(choose(syntax),117+Math.floor(rnd()*6)*12,41+i*13);
        }
        c.fillStyle='#3879c1';c.fillRect(0,298,w,12);
      }else{
        c.fillStyle='#428797';c.fillRect(24,48,178,225);
        for(let j=0;j<11;j++){c.fillStyle=j%2?'#efb257':'#53bca6';c.fillRect(222+j*24,271,15,-50-rnd()*160);}
        c.fillStyle='#f8db94';c.font='bold 35px Arial';c.fillText('87.4%',47,152);
        c.fillStyle='#b5dcde';for(let i=0;i<6;i++)c.fillRect(44,184+i*10,80+rnd()*50,3);
      }
    },.78);
  }
  function screen(g,x,y,z,w,mode,rot=0){
    const p=G(g,x,y,z,rot),h=w*.61;
    B(p,0,0,0,w+.055,h+.06,.055,black);face(p,0,0,.035,w,h,display(mode));
    B(p,w*.42,-h*.5-.017,.032,.053,.014,.009,'cyanGlow');
  }
  function books(g,x,z,w,h=3.3,rot=0){
    const a=G(g,x,0,z,rot),depth=.49,n=Math.max(2,Math.round(w/1.42)),rows=Math.round(h/.53),dh=h/rows;
    B(a,0,h*.5,0,w,h,.12,brown);
    for(let i=0;i<=n;i++)B(a,-w/2+i*w/n,h/2,.20,.074,h,depth,oak);
    for(let i=0;i<=rows;i++){
      B(a,0,i*dh+.035,.22,w,.07,depth,oak);
      if(i===rows||i===Math.floor(rows/2))B(a,0,i*dh-.012,.39,w-.12,.019,.032,'warm');
    }
    // The narrow volumes are painted on a common map, backed by projecting shelf edges.
    const bookmap=texture('volumes'+rows,1024,1024,(p,W,J)=>{
      p.fillStyle='#38281f';p.fillRect(0,0,W,J);
      for(let j=0;j<rows;j++){
        const y=(j+1)*J/rows-8;
        for(let a=0;a<W;){
          const b=12+rnd()*20,k=(.50+.35*rnd())*J/rows;
          const body=choose(['#763625','#d29851','#385155','#48546a','#76402f','#c76443','#587867','#f1d6a2','#c5ae82','#5d4533']);
          p.fillStyle=body;p.fillRect(a,y-k,b-2,k);
          p.fillStyle='#ecdbb2';p.fillRect(a+2,y-k+10,b-5,3);p.fillRect(a+2,y-13,b-5,3);
          if(rnd()<.65)p.fillRect(a+b*.37,y-k+22,3,k*.33);
          p.fillStyle='#281a142e';p.fillRect(a+b*.74,y-k,b*.22,k);
          a+=b+(rnd()<.05?27:0);
        }
      }
    },.15);
    face(a,0,h/2,.349,w-.065,h,bookmap);
    for(let i=0;i<rows;i++){
      const xx=(rnd()-.5)*(w-.75);
      for(let j=0;j<4;j++) B(a,xx+j*.113-.18,i*dh+.07+dh*.34,.344,.101,dh*.68,.126,choose(inks));
    }
    S(a,0,.006,.2,w+.3,.94);
    const f=floors.indexOf(g);
    for(let i=0;i<n;i++){
      const xx=(i+.5)*w/n-w*.5;
      if(f>=0)localGlow(f,x+xx*Math.cos(rot)+.59*Math.sin(rot),2.6,z-xx*Math.sin(rot)+.59*Math.cos(rot),1.32,2.25,0xffb95a,.81);
      C(a,xx,h-.086,.39,.082,.082,.044,'warm');
    }
  }
  function pot(g,x,z,t=1,y=0){
    const p=G(g,x,y,z); S(p,0,.015,0,1.068*t,.942*t);
    studio(p,'planter',0,0,0).scale.setScalar(t);
    R(p,0,.48*t,0,0,1.46*t,0,.033*t,brown);
    // Curved, ribbed leaves on an ascending spray rather than a column of ellipsoids.
    const foliage=G(p,0,0,0,x*.6+z);
    foliage.scale.setScalar(t);
    leafSpray(foliage,0,.56,0,1+(Math.abs(x*33)%1)*.15,x<-5?2:1);
  }
  function pendant(g,x,z,y=3.12,r=.29){
    g=ceilings[floors.indexOf(g)]||g;
    const f=ceilings.indexOf(g);
    y=Math.min(y,2.90)-.18;
    halo(g,x,y-.11,z+.08,1.38);
    localGlow(f,x,y-.08,z,1.93,3.82,0xffdc9f,1.64,1);
    localGlow(f,x,y-.19,z,.88,.67,0xffcb79,.52);
    C(g,x,3.829,z,.116,.12,.085,black,12);
    R(g,x,3.89,z,x,y+.279,z,.011,black);
    studio(g,'pendant',x,y,z).scale.set(r/.29,1,r/.29);
  }
  function mug(parent,x,y,z,m=white){
    S(parent,x,y+.002,z,.29,.29);
    studio(parent,'ceramic',x,y,z,m,Math.sin(x+z)*.57);
  }
  function lamp(g,x,y,z){
    C(g,x,y+.02,z,.16,.17,.04,brass);
    R(g,x,y,z,x-.15,y+.47,z,.022,brass);R(g,x-.15,y+.47,z,x+.14,y+.68,z,.021,brass);
    C(g,x+.14,y+.59,z,.09,.19,.18,black);
    C(g,x+.14,y+.49,z,.18,.18,.024,'warm');
    halo(g,x+.14,y+.47,z,.61);
    localGlow(floors.indexOf(g),x+.14,y+.49,z,.87,.97,0xffce75,2.42,1);
  }
  function table(g,x,z,w,d,h=.82,m=oak){
    S(g,x,.006,z,w+.72,d+.88);
    rounded(g,x,h-.06,z,w,.12,d,m);
    B(g,x,h-.143,z,w-.20,.068,d-.19,brown);
    for(const dx of [-1,1])for(const dz of [-1,1])B(g,x+dx*(w/2-.14),(h-.12)/2,z+dz*(d/2-.14),.09,h-.12,.09,black);
  }
  function chair(g,x,z,rot=0,m=blue,wheels=false){
    const a=G(g,x,0,z,rot);
    S(a,0,.017,0,1.197,1.172);
    studio(a,wheels?'taskChair':'bistroChair',0,0,0,m);
  }
  function desk(g,x,z,mode='code'){
    chair(g,x,z,0,black,true);
    const y=.83,a=z+.91;
    for(const s of [-1,1]){
      const mx=x-.18+.485*s;
      B(g,mx,y+.018,a+.19,.32,.035,.23,black);
      B(g,mx,y+.153,a+.2,.058,.32,.058,steel);
      screen(g,mx,y+.366,a+.21,.865,s===1?'slide':mode,PI+s*.13);
      // A slim secondary status display on the back of each monitor.
      B(g,mx,y+.375,a+.25,.17,.03,.026,steel,s*.13);
    }
    B(g,x,y+.035,a-.20,.63,.038,.22,black);
    for(let j=0;j<3;j++)B(g,x,y+.06,a-.25+j*.055,.55,.008,.017,steel);
    E(g,x+.47,y+.043,a-.21,.074,.042,.099,black);
    mug(g,x-1,y,a-.18);B(g,x+.88,y+.022,a-.12,.39,.03,.32,'paper',.1);
  }
  function sofa(g,x,z,w,m=terracotta,rot=0){
    const a=G(g,x,0,z,rot);S(a,0,.012,0,w+.6,1.7);
    rounded(a,0,.218,0,w-.06,.24,1.042,m);
    rounded(a,0,.68,-.464,w-.087,.857,.166,m);
    for(const s of [-1,1]){
      studio(a,'armPad',s*(w/2-.114),.468,0,m);
      for(const t of [-1,1]){
        C(a,s*(w/2-.182),.058,.391*t,.049,.042,.116,brass);
        S(a,s*(w/2-.182),.007,.391*t,.389,.365);
      }
    }
    const seats=Math.round((w-.45)/1.08),b=(w-.461)/seats;
    for(let i=0;i<seats;i++){
      const xx=(i-(seats-1)/2)*b;
      studio(a,'seatPad',xx,.429,.086,m).scale.x=b-.003;
      studio(a,'backPad',xx,.838,-.304,m).scale.x=b-.003;
    }
    for(const s of [-1,1]){
      const p=studio(a,'throw',s*(w/2-.532),.818,.046,s===-1?inks[0]:white);
      p.rotation.x=-.225;p.rotation.z=s*.264;
    }
  }
  function wall(g,x,z,d){
    B(g,x,1.9,z,.046,3.8,d,'glass');
    for(let k of [-1,0,1])B(g,x,1.92,z+d*.5*k,.083,3.84,.084,black);
    for(let y of [.09,3.77])B(g,x,y,z,.091,.095,d,black);
    for(let y of [1.30,1.35])B(g,x,y,z,.05,.018,d,'paper');
  }
  function plaster(g,x,w,c){
    B(g,x,1.93,-4.81,w,3.86,.12,c);
    B(g,x,.08,-4.708,w,.16,.077,brown);
    B(g,x,3.70,-4.701,w,.106,.089,brass);
    B(g,x,3.644,-4.694,w-.11,.033,.06,'warm');
  }
  function papers(g,x,y,z){
    for(let i=0;i<3;i++)B(g,x+.013*i,y+.013*i,z,.475,.012,.33,i===1?inks[3]:'paper',rnd()*.4-.2);
  }
  function rug(g,x,z,w,d,c){
    B(g,x,.01,z,w,.018,d,c);
    for(let k of [-1,1])for(let j of [0,.09])B(g,x,.021,z+k*(d*.5-.11-j),w-.18,.005,.017,white);
  }
  function downlights(g,xx,z){
    g=ceilings[floors.indexOf(g)]||g;
    for(let x of xx){
      B(g,x,3.845,z,1.93,.064,.51,steel);
      B(g,x,3.805,z,1.83,.029,.427,'whiteGlow');
    }
  }
  function bar(g,x,z,w){
    S(g,x,.017,z,w+.33,1.32);
    B(g,x,.535,z,w,1.07,1.04,brown);
    for(let k=.07;k<w;k+=.137)B(g,x-w/2+k,.53,z+.527,.078,.913,.048,oak);
    B(g,x,1.087,z,w+.16,.095,1.22,'marble');
    B(g,x,1.015,z+.546,w-.05,.038,.027,'warm');
    B(g,x,.061,z+.55,w-.06,.081,.02,brass);
    if(floors.indexOf(g)>=0)for(let k=-1;k<=1;k++)localGlow(floors.indexOf(g),x+w*.31*k,1.3,z+.64,1.83,1.43,0xffbe68,.66);
  }
  function espresso(g,x,y,z){
    studio(g,'espresso',x,y,z);
    for(const s of [-1,1]){
      mug(g,x+s*.294,y+.183,z+.138);
      mug(g,x+s*.289,y+.731,z-.008);
    }
  }
  function coffeeBar(g,x,w){
    plaster(g,x,w+.17,oak);
    for(let j=0;j<3;j++){
      let y=1.83+j*.55;
      B(g,x,y,-4.435,w-.12,.063,.47,brown);
      B(g,x,y-.041,-4.259,w-.18,.021,.027,'warm');
      for(let i=0;i<w*2.75;i++){
        const u=x-w/2+.26+i*.335;
        if(i%3===0)C(g,u,y+.158,-4.40,.096,.078,.236,white);
        else{
          const h=.19+.15*rnd();
          C(g,u,y+.035+h*.5,-4.40,.091,.091,h,choose(inks),18);
          B(g,u,y+.036+h*.51,-4.306,.096,.095,.012,'paper');
          for(const k of [-1,1])B(g,u,y+.036+h*.51+.019*k,-4.296,.063,.009,.006,brass);
          C(g,u,y+.05+h,-4.40,.099,.099,.035,brass);
        }
      }
    }
    bar(g,x,-3.96,w);
    if(g===floors[5]){
      for(let i=0;i<2;i++)studio(g,'grinder',x-1.94+.52*i,1.137,-3.80);
      for(let i=0;i<4;i++){
        const a=x-.92+i*.309;
        C(g,a,1.342,-3.866,.122,.117,.409,i%2?'enamel':brown,24);
        C(g,a,1.553,-3.866,.129,.129,.032,brass,24);
        B(g,a,1.347,-3.745,.125,.108,.013,white);
        B(g,a,1.358,-3.737,.092,.01,.004,brass);
      }
    }else espresso(g,x-.57,1.135,-3.87);
    for(let i=0;i<5;i++)C(g,x+.51,1.14+i*.034,-3.78,.18,.135,.034,white);
    C(g,x+1.03,1.31,-3.78,.14,.119,.338,steel);
    for(let k=0;k<5;k++)R(g,x+1.03,1.36,-3.78,x+.94+k*.045,1.68,-3.78,.012,brown);
  }
  const vents=[], flames=[], leds=[];
  // 01 • Lobby. The round front door is a glass drum with a slowly rotating cross.
  let g=floors[0];
  plaster(g,-4.31,6.65,night);
  for(let j=0;j<2;j++)for(let i=0;i<3;i++)screen(g,-6.15+i*1.52,1.62+j*.98,-4.678,1.395,'cam');
  for(let i=0;i<8;i++)B(g,-.92+i*.251,1.88,-4.69,.128,3.76,.28,oak);
  plaque(g,-4.63,3.21,-4.658,4.31,.38,'SECURITY     /     01','','#20323d','#ffcc7f',1);
  S(g,-4.48,.009,1.52,5.31,1.66);
  B(g,-4.48,.525,1.47,4.83,1.05,1.01,'marble');
  B(g,-4.48,.128,1.986,4.706,.051,.032,'warm');
  B(g,-4.48,1.06,1.47,4.93,.091,1.117,brass);
  plaque(g,-4.48,.589,1.995,2.83,.4,'I N S I D E','','#2d3438','#ffdd98',.7);
  screen(g,-5.566,1.425,1.33,.798,'cam',PI);
  B(g,-5.55,1.225,1.327,.065,.31,.055,black);
  lamp(g,-3.1,1.11,1.245);papers(g,-4.01,1.121,1.506);
  for(const x of [-5.8,-4.43,-3.06])pendant(g,x,1.61,3.03,.26);
  pot(g,-7.14,2.87,1.22);pot(g,-1.576,1.58,.88);
  sofa(g,4.73,-3.05,3.68,leather);
  plaster(g,4.56,5.73,brown);
  plaque(g,4.52,2.234,-4.68,4.6,1.32,'INSIDE','B U I L D I N G   •   0 1','#483022','#ffd292',1.32);
  S(g,3.74,.01,1.13,3.48,1.25);
  B(g,3.74,.466,1.15,3.08,.931,.84,oak);B(g,3.74,.954,1.15,3.2,.074,.92,'marble');
  plaque(g,3.76,.53,1.58,2.05,.354,'PICK UP   →','','#1d403f','#ffe6ad');
  for(let i=0;i<3;i++){
    const xx=2.85+i*.665;
    B(g,xx,1.226,1.11,.482,.488,.36,i%2?0xbd7940:0xd9a25d,.02*i);
    B(g,xx,1.238,1.3,.182,.117,.013,white);
    for(let s of [-1,1])R(g,xx+s*.11,1.436,1.12,xx,1.574,1.12,.016,brown);
  }
  pot(g,6.258,1.26,1.21);downlights(g,[.067,3,5.99],-.9);
  const round=G(g,.22,0,2.23), blades=dynamic(G(round));
  for(let y of [.048,3.3]){
    C(round,0,y,0,1.256,1.256,.08,brass,32);
    C(round,0,y+.05,0,1.18,1.18,.047,steel,32);
  }
  C(round,0,3.235,0,1.135,1.135,.055,'warm',32);
  for(const j of [1,2,3,4,5,6,7,13,14,15,16,17,18,19]){
    const a=j*TAU/24;
    B(round,1.226*Math.sin(a),1.67,1.226*Math.cos(a),.327,3.14,.026,'glass',a);
  }
  C(blades,0,1.65,0,.054,.054,3.2,brass);
  for(let k=0;k<4;k++){
    const a=G(blades,0,0,0,k*PI/2);
    B(a,0,1.65,.577,.034,3.123,1.139,'glass');
    B(a,0,1.65,1.121,.062,3.18,.052,brass);
    B(a,0,1.148,.619,.063,.047,1.111,brass);
  }
  // 02 • Bookshop and pâtisserie.
  g=floors[1];
  books(g,-4.1,-4.59,7.21,3.47);books(g,-7.63,-.12,6.39,3.51,PI/2);
  rug(g,-3.82,.62,4.77,3.28,0x9d573d);
  chair(g,-4,-.35);chair(g,-2.46,-.35,0,leather);chair(g,-4.15,1.77,PI,leather);
  table(g,-3.55,.699,3.82,1.15);
  for(let i=0;i<8;i++)B(g,-2.43,.839+i*.054,.62,.598,.046,.416,choose(inks),rnd()*.365-.22);
  for(let i=0;i<2;i++)B(g,-4.123+.36*i,.852,.672,.354,.039,.48,'paper').rotation.z=(i-.5)*.182;
  mug(g,-4.911,.82,.482);
  pendant(g,-4.43,.78,2.86);pendant(g,-2.58,.78,2.86);
  pot(g,-6.56,2.813,.911);pot(g,-.79,2.66,1.01);
  coffeeBar(g,3.763,6.44);
  plaque(g,3.667,3.348,-4.09,4.68,.615,'BREAD   &   BOOKS','','#423024','#ffdf9a',1.21);
  const pastryCase=G(g,3.67,0,1.22);
  pastryCase.scale.y=.83;
  bar(pastryCase,0,0,5.522);
  for(let j=0;j<2;j++){
    let y=1.155+j*.385;
    B(pastryCase,0,y,.015,5.366,.029,1.041,steel);
    B(pastryCase,0,y+.015,.554,5.36,.03,.032,'warm');
    for(let i=0;i<11;i++){
      let xx=-2.394+i*.475;
      for(let k=0;k<2;k++){
        let zz=-.184+k*.443,co=choose([0xf4be61,0xe99c37,0xb75e20,0xf5ce84]);
        if(i%3===0){
          C(pastryCase,xx,y+.088,zz,.176,.135,.143,co);
          C(pastryCase,xx,y+.174,zz,.154,.179,.044,white);
          E(pastryCase,xx+.027,y+.214,zz,.044,.045,.042,terracotta);
        }else{
          E(pastryCase,xx,y+.119,zz,.207,.112,.145,co);
          R(pastryCase,xx-.09,y+.202,zz+.033,xx+.108,y+.199,zz-.021,.016,white);
        }
      }
    }
  }
  B(pastryCase,0,1.542,.567,5.416,.77,.029,'glass');B(pastryCase,0,1.943,.014,5.43,.039,1.12,'glass');
  for(const x of [-2.715,-.905,.905,2.715])B(pastryCase,x,1.55,.555,.041,.814,.043,brass);
  B(pastryCase,0,1.951,.569,5.46,.045,.066,brass);
  for(let x of [1.496,3.66,5.833])pendant(g,x,1.066,3.16,.355);
  // 03 • Fitness and yoga.
  g=floors[2];
  plaster(g,-4.21,6.988,0xe3ceae);art(g,-5.876,2.24,-4.66,2.37,1.76,1);art(g,-2.67,2.24,-4.66,2.78,1.76,4);
  wall(g,-1.144,-1.146,6.75);
  for(let i=0;i<3;i++){
    let x=-6.233+1.833*i;
    B(g,x,.03,1.6,1.226,.055,2.49,[0x967092,0x397499,0x3c9085][i]);
    B(g,x,.064,.571,1.075,.011,.043,white);
    C(g,x,.15,2.747,.132,.132,1.164,inks[3]).rotation.z=PI/2;
    pendant(g,x,.21,3.199,.216);
  }
  pot(g,-6.817,-2.152,.874);
  for(let i=0;i<3;i++){
    const t=G(g,.034+i*1.582,0,-.306,-.09);
    S(t,0,.008,0,1.966,3.981);studio(t,'runner',0,0,0);
    screen(t,0,1.42,-.963,.521,'slide');rounded(t,0,.334,1.436,1.029,.039,.048,terracotta);
  }
  plaster(g,3.489,7.948,night);
  plaque(g,2.841,2.28,-4.62,5.47,1.894,'KEEP MOVING','S T U D I O     /     0 3','#1c303e','#ffe1ac',1);
  downlights(g,[.43,3.43,6.06],.15);
  const rack=G(g,5.742,0,-1.382,-PI/2);
  for(let j=0;j<2;j++){
    B(rack,0,.41+.49*j,0,4.13,.076,.502,steel);
    for(let i=0;i<7;i++){
      let u=-1.741+i*.576,y=.618+.49*j;
      studio(rack,'freeWeight',u,y-.019,0).scale.set(1,.87+.026*i,.87+.026*i);
    }
  }
  for(let sign of [-1,1])B(rack,1.935*sign,.47,0,.12,.931,.443,black);
  pot(g,6.075,2.85,1.09);S(g,1.24,.004,2.09,1.013,1.026);S(g,2.121,.004,2.185,.713,.734);E(g,1.24,.39,2.09,.39,.39,.39,0x496bbb);E(g,2.121,.284,2.185,.284,.284,.284,terracotta);
  // 04 • Engineering studio and blinking server racks.
  g=floors[3];
  plaster(g,2.018,9.349,0xc5c2b1);
  art(g,1.336,2.024,-4.659,4.21,2.31,'plan');art(g,5.31,2.023,-4.659,2.249,2.31,3);
  for(let j=0;j<3;j++){
    const x=-6.677+j*1.31;
    B(g,x,1.618,-3.713,1.206,3.236,1.205,black);
    for(let i=0;i<13;i++){
      const y=.249+i*.223;
      B(g,x,y,-3.075,1.087,.173,.08,i%2?0x202930:0x314352);
      B(g,x-.216,y,-3.021,.493,.035,.012,black);
      for(let k=0;k<3;k++)B(g,x+.161+k*.118,y,-3.024,.061,.033,.016,k===1?'cyanGlow':i%2?glow:steel);
    }
    const li=dynamic(G(g,x-.19,2.274,-3.008));
    B(li,0,0,0,.396,.038,.041,'cyanGlow');leds.push(li);
  }
  B(g,-5.472,1.9,-2.401,4.767,3.8,.059,'glass');
  for(let u of [-7.631,-5.492,-3.144])B(g,u,1.912,-2.399,.082,3.82,.089,black);
  wall(g,-3.13,-3.58,2.39);
  for(const x of [-2.5,3.5]){
    table(g,x,.56,5.428,1.24,.83,white);
    B(g,x,.974,1.151,5.38,.355,.073,0x5b7d83);
    B(g,x,1.145,1.201,5.326,.026,.027,steel);
    B(g,x,.471,.9,5.199,.353,.084,steel);
    for(let s of [-1,1]){
      desk(g,x+s*1.5,-.35);
      const a=x+s*1.5;
      // The circulation side has a small shared progress display.
      screen(g,a-.55,1.153,1.249,.825,s===-1?'code':'slide');
    }
  }
  for(const x of [-2.5,3.5]){
    const cabinet=G(g,x+.09,0,1.61);
    B(cabinet,0,.37,0,.79,.725,.65,oak);
    for(let i=0;i<3;i++){
      B(cabinet,0,.135+i*.221,.33,.72,.182,.045,white);
      B(cabinet,0,.176+i*.221,.364,.28,.017,.022,steel);
    }
    pot(cabinet,0,0,.38,.745);
  }
  pot(g,-7.255,-1.133,.97);pot(g,6.396,-2.969,1.032);pot(g,3.514,.459,.34,.829);
  downlights(g,[-5.52,-2.71,.151,3.01,5.83],1.132);
  // 05 • Recreation room.
  g=floors[4];
  plaster(g,-4.263,6.929,0xe9cfaa);
  // The low lounge partition carries the sign. Store games in the recess behind it.
  books(g,-4.452,-4.592,5.894,2.958);
  sofa(g,-4.092,-1.022,4.649,blue);rug(g,-3.975,.937,5.568,3.766,0xb26b48);
  table(g,-4.06,1.054,3.099,1.218,.485,brown);
  mug(g,-4.84,.488,1.19);mug(g,-3.275,.488,.966,inks[1]);papers(g,-4.11,.506,1.079);
  pot(g,-6.894,2.038,1.15);pot(g,-.372,-1.492,1.24);books(g,2.264,-4.545,4.279);
  for(let i=0;i<5;i++)R(g,5.103+i*.237,.074,-4.273,5.16+i*.237,2.843,-4.144,.029,oak);
  for(let y of [.168,1.945])B(g,5.626,y,-4.182,1.496,.114,.27,brown);
  const pool=G(g,3.3,0,1.1);
  S(pool,0,.013,0,5.348,3.216);
  for(let sx of [-1,1])for(let sz of [-1,1]){
    C(pool,sx*1.794,.384,sz*.72,.14,.102,.746,brown);C(pool,sx*1.794,.076,sz*.72,.119,.121,.122,brass);
  }
  B(pool,0,.749,0,4.245,.314,2,brown);B(pool,0,.909,0,4.189,.042,1.936,0x177247);
  for(let s of [-1,1]){
    B(pool,0,.948,.974*s,4.302,.154,.143,brown);B(pool,2.087*s,.948,0,.143,.154,2,brown);
    for(let i=-1;i<=1;i++)C(pool,2.014*i,1.022,.878*s,.095,.093,.028,black);
  }
  const playShot=makeBilliards(pool);
  for(let i=-3;i<=3;i++)for(const s of [-1,1])C(pool,i*.506,1.027,s*.989,.023,.023,.012,'paper',8);
  for(const x of [-5.47,-2.947,2.136,3.328,4.52])pendant(g,x,.985,x>0?2.741:3.03,.341);
  // 06 • Library café.
  g=floors[5];
  books(g,-4.182,-4.618,7.05,3.568);books(g,-7.625,-.41,6.076,3.544,PI/2);
  coffeeBar(g,3.493,6.637);
  bar(g,3.568,-.681,5.906);
  for(let x of [1.151,2.14,3.129]){
    C(g,x,.354,.391,.044,.061,.711,black);
    C(g,x,.056,.391,.292,.285,.089,brass);
    C(g,x,.747,.391,.298,.296,.105,leather);
    mug(g,x+.53,1.142,-.412);
  }
  for(let x of [1.842,3.385,4.928])pendant(g,x,-.584,2.854,.297);
  pot(g,6.083,-.696,.48,1.14);
  const register=G(g,1.126,1.15,-.728);
  B(register,0,.122,0,.156,.263,.127,black);screen(register,0,.283,0,.55,'slide',.053);
  plaque(g,3.332,3.354,-4.102,3.315,.593,'COMMONS   CAFÉ','','#233a37','#ffdda7',1.35);
  table(g,-3,.703,3.57,1.373,.824,brown);
  for(let i of [-4,-2]){
    chair(g,i,-.35,0,leather);chair(g,i,1.827,PI,blue);
    mug(g,i+.246,.83,.544);papers(g,i-.252,.84,.854);
    pendant(g,i,.63,2.679,.376);
  }
  pot(g,-6.439,2.89,1.17);pot(g,-.235,-2.531,1.275);
  // 07 • Conference table and director's office.
  g=floors[6];
  plaster(g,-3.431,8.791,white);
  art(g,-3.375,1.95,-4.668,4.582,2.14,'chart');
  screen(g,-7.606,2.044,-.529,2.747,'slide',PI/2);
  wall(g,1.5,-1.426,6.874);
  books(g,2.863,-4.593,2.17);
  plaster(g,5.531,3.184,brown);
  art(g,5.607,2.134,-4.66,2.505,1.872,2);
  rug(g,-3.129,.868,7.444,4.598,0x48616a);
  table(g,-3,.744,5.704,1.529,.836,brown);
  B(g,-3,.842,.744,5.37,.023,1.383,'glass');
  B(g,-3,.863,.744,4.075,.03,.165,black);
  for(let x of [-5,-3,-1]){
    chair(g,x,-.35,0,black,true);chair(g,x,1.922,PI,black,true);
    papers(g,x,.881,.245);papers(g,x-.038,.885,1.261);
    mug(g,x+.448,.861,.269);
  }
  C(ceilings[6],-3,3.081,.809,1.257,1.257,.093,brass,36).scale.z*=.51;
  C(ceilings[6],-3,3.024,.809,1.207,1.207,.041,'warm',36).scale.z*=.52;
  for(let x of [-3.804,-2.196])R(ceilings[6],x,3.075,.809,x,3.89,.809,.016,black);
  pot(g,-6.991,2.679,1.121);pot(g,.139,-3.839,1.121);
  table(g,4.309,.662,3.624,1.279,.846,brown);
  B(g,4.309,.466,1.121,3.484,.668,.073,brown);
  B(g,4.309,.725,1.167,3.346,.026,.024,brass);
  chair(g,4.3,-.35,0,leather,true);
  B(g,4.27,.87,.574,.844,.042,.58,steel);
  B(g,4.27,1.141,.841,.844,.542,.045,steel).rotation.x=.178;
  screen(g,4.27,1.14,.813,.736,'code',PI);
  lamp(g,5.716,.849,.736);papers(g,3.146,.865,.528);mug(g,4.994,.848,.372);
  pot(g,6.592,-2.753,1.04);pendant(g,4.52,.606,3.061,.363);
  // 08 • Quiet break room.
  g=floors[7];
  books(g,-4.471,-4.646,5.811,3.338);coffeeBar(g,1.598,4.003);
  sofa(g,-3.7,.10,4.36,0x2f5e76);rug(g,-3.76,1.253,5.291,3.585,0x475f6b);
  table(g,-3.8,2.623,2.703,.896,.516,brown);
  mug(g,-3.056,.517,2.56);papers(g,-4.174,.541,2.683);
  pot(g,-6.52,.256,1.32);pot(g,-1.041,-1.275,1.03);
  for(let x of [-5.276,-3.542,-1.808])pendant(g,x,.09,2.864,.286);
  // A back-lit cabinet with painted bottle labels.
  const vendor=G(g,4.576,0,-3.942);
  B(vendor,0,1.31,0,1.613,2.62,1.181,blue);
  B(vendor,-.14,1.654,.61,1.136,1.528,.078,black);
  const drinks=texture('vending',512,640,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#8bffff');grad.addColorStop(1,'#225568');c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){
      let x=11+84*i,y=24+j*158;
      const col=choose(['#db7a39','#c93421','#208875','#f0c956','#467cbb']);
      c.fillStyle=col;c.fillRect(x+14,y+11,30,20);c.fillRect(x+4,y+29,49,94);
      c.fillStyle='#fff1d6';c.fillRect(x+14,y,30,11);c.fillRect(x+5,y+58,46,36);
      c.fillStyle='#254754';c.font='bold 14px Arial';c.fillText(choose(['T','JUICE','MILK','POP','ICE']),x+7,y+82,43);
      c.fillStyle='#103748';c.fillRect(x-11,y+124,84,10);
    }
  },.72);
  face(vendor,-.14,1.659,.663,1.047,1.416,drinks);
  B(vendor,-.14,.46,.607,.885,.326,.065,black);
  B(vendor,.583,1.474,.618,.211,.56,.086,black);
  B(vendor,.583,1.582,.667,.142,.11,.019,'cyanGlow');
  B(vendor,0,2.563,.621,1.402,.052,.031,'whiteGlow');
  B(g,6.213,1.311,-3.983,1.38,2.622,1.206,steel);
  for(let y of [.788,2.104])B(g,6.213,y,-3.343,1.347,y<1?1.522:1.034,.091,white);
  for(let y of [1.144,1.827])B(g,5.758,y,-3.262,.056,.442,.079,brass);
  const copier=G(g,4.7,0,.497);
  S(copier,0,.012,0,2.124,1.56);
  B(copier,0,.508,0,1.573,1.016,.928,steel);
  for(let j=0;j<3;j++){
    B(copier,0,.214+j*.269,.485,1.429,.239,.061,white);
    B(copier,0,.24+j*.269,.528,.37,.045,.032,black);
  }
  B(copier,0,1.088,0,1.54,.294,.88,black);
  B(copier,-.09,1.329,0,1.693,.25,1.009,white);
  B(copier,-.274,1.526,-.023,1.027,.164,.761,steel);
  B(copier,-.169,1.61,-.024,.684,.046,.532,'paper',.066);
  B(copier,-.874,.963,.286,.834,.051,.524,white);
  B(copier,.496,1.316,.543,.352,.173,.056,'cyanGlow');
  const status=dynamic(G(copier,.18,1.311,.526));
  B(status,0,0,0,.069,.071,.034,orange);leds.push(status);
  downlights(g,[1.34,4.787],-.719);
  // 09 • Design studio. Samples and mock-ups replace office partitions.
  g=floors[8];
  plaster(g,-4.014,7.257,white);plaster(g,3.547,7.743,0xc6b39a);
  art(g,3.565,2.038,-4.629,5.369,2.948,'studio');
  for(let j=0;j<3;j++)art(g,-6.223+j*2.021,2.134,-4.621,1.688,2.231,j+1);
  books(g,-7.62,-1.845,4.541,3.441,PI/2);
  table(g,-2.507,.634,5.469,1.327,.831,oak);
  for(let x of [-4,-1]){
    chair(g,x,-.35,0,blue,true);
    lamp(g,x-.943,.833,.825);mug(g,x+.578,.837,.468);
    B(g,x,.865,.444,.799,.042,.533,steel);
    B(g,x,1.113,.72,.804,.511,.034,sky).rotation.x=.253;
    B(g,x,1.106,.681,.737,.452,.013,night).rotation.x=.253;
    for(let j=0;j<6;j++)B(g,x-.478+j*.183,.854,1.09,.162,.022,.244,inks[j],-.141);
    pendant(g,x,.799,3.115,.342);
  }
  pot(g,-6.367,2.47,1.24);pot(g,6.413,-3.433,1.17);
  const easel=G(g,5.257,0,.858,-.396);
  for(let k of [-1,1])R(easel,.799*k,.017,.239,.133*k,2.95,-.256,.047,oak);
  R(easel,0,.028,-.969,0,2.77,-.139,.042,brown);
  B(easel,0,.824,.128,1.995,.104,.323,brown);
  art(easel,0,1.814,.076,1.655,1.795,5);
  table(g,5.315,-2.051,2.391,.797,1.076,oak);
  papers(g,4.737,1.104,-2.049);
  for(let i=0;i<8;i++)B(g,5.238+.128*i,1.103,-2.064,.12,.032,.386,inks[i],.101);
  S(g,5.197,.006,3.167,2.293,2.102);E(g,5.197,.368,3.167,.863,.367,.736,terracotta);
  E(g,5.197,.647,2.817,.756,.539,.395,terracotta).rotation.x=-.237;
  downlights(g,[2.01,5.025],-.753);
  // RF • Terrace lights and planting form the upper silhouette.
  g=floors[9];
  const treeInk=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,side:THREE.DoubleSide});
  function tree(x,z,h){
    const a=G(g,x,0,z);
    B(a,0,.269,0,1.478,.538,1.479,black);
    B(a,0,.543,0,1.397,.05,1.397,brown);
    C(a,0,1.516,0,.074,.137,2.07,brown);
    const crown=new THREE.InstancedMesh(leafTuft(),treeInk,96);
    const sprig=new THREE.Object3D(),ink=new THREE.Color();
    let slot=0;
    function branch(x,y,z,s,color,angle,tilt){
      sprig.position.set(x,y,z);
      sprig.rotation.set(.05,angle,tilt,'YXZ');
      sprig.scale.set(s,s*.85,s);sprig.updateMatrix();
      crown.setMatrixAt(slot,sprig.matrix);
      crown.setColorAt(slot++,ink.setHex(color).multiplyScalar(1.34));
    }
    for(let j=0;j<7;j++){
      const th=j*2.4,reach=.51+.5*rnd(),u=Math.sin(th)*reach,v=Math.cos(th)*reach;
      const t=h-.31+rnd()*.468;
      R(a,0,1.416+rnd()*.501,0,u,t,v,.045,brown);
      for(let k=0;k<4;k++){
        const bx=u+.61*(rnd()-.5),by=t+.53*(rnd()-.5),bz=v+.61*(rnd()-.5),s=.461+rnd()*.2;
        const color=choose(greens);
        R(a,u,t,v,bx,by,bz,.017,brown);
        branch(bx,by,bz,s,color,th+k,.23);
        branch(bx-.11,by+.064,bz+.135,s*.82,color,th+k+2.14,-.62);
        branch(bx+.093,by-.077,bz-.106,s*.69,greens[(k+1)%4],th-k,.75);
      }
      if(j%2===0)E(a,u*.806,t-.42,v*.806,.042,.042,.042,glow);
    }
    for(let k=0;k<12;k++){
      const a=k*2.39996,r=Math.sqrt(k/12)*.79;
      branch(Math.cos(a)*r,h+.465-r*.47,Math.sin(a)*r,.614,greens[k%4],a,.55);
    }
    crown.castShadow=true;crown.receiveShadow=true;
    a.add(crown);
    C(a,0,.586,0,.228,.286,.1,glow);
  }
  tree(-6.434,-3.16,3.331);tree(5.696,-3.383,3.11);tree(-6.537,2.391,2.766);
  function bench(x,z,w,rot){
    const a=G(g,x,0,z,rot);S(a,0,.01,0,w+.42,1.143);
    for(let k of [-1,1]){
      B(a,k*(w*.5-.206),.225,0,.107,.45,.562,black);
      B(a,k*(w*.5-.206),.733,-.277,.083,.657,.099,black);
    }
    for(let j=0;j<4;j++)B(a,0,.451,-.247+.164*j,w,.102,.146,oak);
    for(let j=0;j<3;j++)B(a,0,.657+j*.167,-.254,w,.135,.087,oak);
  }
  for(const x of [-6.8,-4.92,3.6,6.4]){
    const z=3.64;
    B(g,x,.22,z,1.75,.44,.78,black);
    for(let j=0;j<12;j++)E(g,x+(j%6-2.5)*.225,.5+.088*(j%3),z+(j<6?.13:-.13),.256,.235,.226,greens[j%4]);
    for(const s of [-1,1]){C(g,x+s*.625,.89,z,.036,.036,.91,brass);E(g,x+s*.625,1.36,z,.092,.14,.092,glow);halo(g,x+s*.625,1.36,z,.94)}
  }
  bench(-2,0,3.851,0);bench(5.567,.136,2.818,-PI/2);
  rug(g,-2,1.952,4.801,2.987,night);
  const fire=G(g,-2,0,2.198);
  S(fire,0,.04,0,2.574,2.574);
  C(fire,0,.279,0,1.076,.966,.529,black,32);C(fire,0,.562,0,1.091,1.091,.061,brass,32);
  C(fire,0,.589,0,.974,.974,.028,0x402529,32);C(fire,0,.612,0,.691,.691,.042,orange,24);
  const firelight=dynamic(G(fire));
  for(let j=0;j<10;j++){
    const a=j*2.4,b=rnd()*.512;
    const flame=C(firelight,b*Math.sin(a),.907,b*Math.cos(a),.005,.142,.533+(j%3)*.122,j%3?glow:orange,7);
    flame.rotation.z=(rnd()-.5)*.46;flames.push(flame);
  }
  // HVAC intake with two independent fans.
  for(let x of [-4.16,-2.595]){
    B(g,x,.524,-3.719,1.365,1.048,1.36,steel);
    for(let j=0;j<7;j++)B(g,x,.201+j*.105,-3.025,1.163,.045,.046,black);
    C(g,x,1.053,-3.714,.588,.588,.048,black,20);
    const fan=dynamic(G(g,x,1.103,-3.714));vents.push(fan);
    C(fan,0,0,0,.119,.128,.064,steel);
    for(let i=0;i<4;i++){
      let a=i*PI/2;
      B(fan,.311*Math.sin(a),0,.311*Math.cos(a),.168,.043,.43,steel,a+.283);
    }
  }
  for(let k=0;k<2;k++){
    const span=k?5.32:6.42,offset=k?3.945:-3.293;
    B(g,offset,.286,-4.448,span,.577,.595,black);
    for(let j=0;j<12;j++)E(g,offset-span/2+span*(j+.5)/12,.735+rnd()*.184,-4.441,.373,.342,.316,choose(greens));
  }
  for(let x of [.304,3.999])B(g,x,.977,-3.022,.098,1.949,.099,black);
  B(g,2.151,1.922,-3.022,5.086,1.43,.19,black);
  plaque(g,2.151,1.911,-2.91,4.949,1.299,'I N S I D E','B U I L D I N G','#112130','#ffd387',2.19);
  for(const side of [-1,1]){
    let x=side*6.68;
    R(g,x,.336,-3.395,x,2.894,-3.395,.034,black);
    R(g,x,.336,3.186,x,2.894,3.186,.034,black);
    for(let i=0;i<12;i++){
      const u=i/12,v=(i+1)/12;
      let y=2.89-.518*Math.sin(u*PI);
      R(g,x,y,-3.395+u*6.581,x,2.89-.518*Math.sin(v*PI),-3.395+v*6.581,.012,black);
      E(g,x,y-.084,-3.395+u*6.581,.063,.091,.063,glow);
    }
  }
  const animateAccents=furnish(floors,{B,C,E,R,G,S,PI,inks,choose,rnd,glow,orange,brass,black,oak,brown,white,blue,steel,night,leather,terracotta,dynamic,texture,face,plaque,art,screen,books,pot,pendant,mug,lamp,table,chair,desk,sofa,wall,plaster,papers,rug,bar,espresso});
  const beacon=dynamic(G(g,6.68,3.022,3.186));
  E(beacon,0,0,0,.122,.13,.121,orange);
  return function updateRooms(seconds,tHours){
    blades.rotation.y=seconds*.49;
    animateAccents(seconds,tHours);playShot(seconds,tHours);
    for(let i=0;i<vents.length;i++)vents[i].rotation.y=seconds*(i?3.87:4.33);
    for(let i=0;i<flames.length;i++){
      let f=flames[i],s=.883+.235*Math.sin(seconds*(6+i*.41)+i)+.14*Math.sin(seconds*12.7+i);
      f.scale.y=(.533+(i%3)*.122)*s;
      f.position.y=.629+.5*f.scale.y;
    }
    for(let i=0;i<leds.length;i++)leds[i].visible=Math.sin(seconds*(4+i*1.231)+i)>.01;
    beacon.visible=seconds%2<.37;
  };
}
