// All staff share the same joint convention: local +Z is forward and the hip is the origin.
function buildPeople(parent) {
  const pi=Math.PI, rad=pi/180, {sin, cos, max, min, abs}=Math;
  const clamp=v=>min(1,max(0,v)), mix=(a,b,x)=>a+(b-a)*x;
  const events=[
    ['Just One More Edit','9F · 18:08–18:37','A junior designer was packing up when her team lead stopped by. Just one tiny change, she said.'],
    ['Dinner at Last','1F · 19:32–19:58','The smell drifts out of a paper bag in the lobby. The engineering team finally gets its fried chicken.'],
    ['Urgent Briefing','7F · 20:05–20:45','The order of tomorrow’s presentations has changed. The empty meeting room fills up again.'],
    ['Wide Awake','4F · 21:30–22:05','His head sinks toward the keyboard. A little chime jolts him awake. The build is done.'],
    ['The Last Sheet','8F · 22:05–22:35','The copier swallowed the last page of the presentation. One gentle tug and it came loose.'],
    ['Two on the Roof','RF · 22:40–23:25','One watched the lights on the bridge. The other spotted a tiny star just above them.'],
    ['The Last Lights','9F → 1F · 00:00–01:45','A flashlight winds down the stairs. The night guard checks each floor for lights left on.'],
    ['Five More Minutes','8F · 00:37–02:00','Someone has fallen asleep in the warm lounge. Only the vending machine is still glowing.']
  ].map(([title,hint,description])=>({title,hint,description}));
  const navy=0x253451, ink=0x202332, darkHair=0x271e20, chestnut=0x573427, linen=0xeee8db;
  // Name, position, shirt, pants, hair style, hair pigment, shoes.
  const profiles=[
    ['Gicheol Han','Night guard',0x385071,navy,'cap',0x78757a],
    ['Doyun Lee','Courier',0xf29a26,ink,'helmet',darkHair],
    ['Subin Jang','Baker',linen,0xa16445,'bun',chestnut],
    ['Jihun Moon','Book editor',0x55777a,0xbda789,'side',darkHair],
    ['Areum Seo','Yoga instructor',0xe3573d,0x253b54,'pony',chestnut],
    ['Taeo Song','Trainer',0x3e6092,0x292f38,'crop',darkHair],
    ['Sunwoo Park','Software engineer',0x94b0d0,navy,'side',darkHair],
    ['Sohee Kwon','Developer',0xe4ad5d,0x3a4155,'bob',chestnut],
    ['Minjae Yoon','Junior developer',0x366b91,0x2e3948,'wave',darkHair],
    ['Jiho Son','Service planner',0x315651,0xb6a282,'crop',darkHair],
    ['Dain Song','Brand designer',0xb34537,0x37394c,'bob',0x442622],
    ['Ruri Choi','Barista',linen,0x333e43,'pony',darkHair],
    ['Jaehyun Oh','Researcher',0x6a7fa9,0x544438,'wave',chestnut],
    ['Jinyoung Gong','Director',0x344667,ink,'side',0x615957],
    ['Gaeun Yoo','Planning manager',0xc38452,0x343145,'bun',darkHair],
    ['Eunho Jung','Operations specialist',0xe5e1d5,0x30405c,'side',darkHair],
    ['Harin Kim','Junior designer',0x7295b6,0x253b57,'bob',darkHair],
    ['Yujeong Bae','Design lead',0x814636,ink,'bun',chestnut],
    ['Yerin Nam','Illustrator',0xf3d9ab,0x437778,'pony',chestnut],
    ['Junseo Ko','Photographer',0x395f76,0xcdb18c,'wave',darkHair],
    ['Insuk Ahn','Cleaner',0x308682,0x243958,'bun',0x484047],
    ['Sion Lim','Product manager',0xd4683c,0x263d5a,'crop',darkHair]
  ];
  const firstGuest=profiles.length;
  profiles.push(...regulars.map(visitorProfile));
  for(const [i,name] of ['Younghoon Ryu','Jungmin Kwon','Seunghee Cho','Jaehee Yoon'].entries())
    profiles.push(visitorProfile([1,name,'Visitor'],i+7));
  const firstCaller=profiles.length;
  profiles.push(...callers);
  function flashlight(root) {
    const mount=group(root,.24,1.09,.45);
    mount.rotation.x=.37;
    rod(mount,0,0,-.12,0,0,.13,.047,ink);
    rod(mount,0,0,.1,0,0,.17,.073,'steel');
    rod(mount,0,0,.17,0,0,.18,.065,'whiteGlow');
    const material=new THREE.ShaderMaterial({
      uniforms:{phase:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
      blending:THREE.AdditiveBlending,
      vertexShader:`varying vec2 vUv; varying vec3 vNormal, vView;
      void main(){
        vec4 v = modelViewMatrix * vec4(position,1.0);
        vUv=uv; vNormal=normalize(normalMatrix*normal); vView=-v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
      fragmentShader:`precision highp float; uniform float phase;
      varying vec2 vUv; varying vec3 vNormal,vView;
      void main(){
        float facing=abs(dot(normalize(vNormal),normalize(vView)));
        float dust=fract(sin(dot(floor(vUv*vec2(52.0,125.0)+vec2(0.0,phase*3.0)),vec2(12.9898,78.233)))*43758.5453);
        float intensity = smoothstep(0.0,.12,vUv.y)*(.03+.32*pow(vUv.y,2.0))*(.8+.2*dust)*smoothstep(.0,.52,facing);
        gl_FragColor=vec4(vec3(1.6,1.18,.62),intensity);
      }`
    });
    const beam=new THREE.Mesh(new THREE.ConeGeometry(.58,2.9,28,1,true),material);
    beam.rotation.x=-pi/2; beam.position.z=1.63; mount.add(beam);
    const pool=group(root,.24,.018,3.08);
    for(let j=0;j<3;j++){
      const light=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({
        transparent:true,opacity:.1+j*.045,color:0xffcf8a,depthWrite:false,blending:THREE.AdditiveBlending}));
      light.rotation.x=-pi/2; light.scale.set(.54-j*.12,.95-j*.22,1); pool.add(light);
    }
    return {mount,pool,material};
  }
  function makeCharacter(data,id) {

    const guest=id>=firstGuest,spec=regulars[id-firstGuest],regular=spec?.[6]??(id>=firstCaller?'check':undefined);
    const floor=spec?.[0]??([1,1,2,2,3,3,4,4,4,5,5,6,6,7,7,8,9,9,9,10,1,1][id]??1);
    const figure=dressResident(parent,data,id,floor,regular);
    const {root,torso,limbs,stature}=figure;
    root.userData.personId=id;
    const p={id,guest,regular,...figure,active:true,height:1.78*stature,event:-1,floor:0,fatigue:0,state:'',thought:'',icon:''};
    const right=limbs[1].hand, left=limbs[0].hand;
    if(id===0)p.torch=flashlight(root);
    if(id===1||id===7||id===21){
      const bag=id===1?0xe9981e:id===7?0x385447:0x2c3846;
      const pack=group(torso,0,.287,-.193);
      const trim=pigment(bag,.56);
      rounded(pack,0,0,0,.316,.388,.184,bag);
      rounded(pack,0,-.064,-.103,.268,.164,.046,trim);
      rounded(pack,0,.003,-.127,.252,.009,.009,linen);
      rounded(pack,.081,-.01,-.134,.013,.039,.006,'bronze');
      for(const s of [-1,1]){
        rod(torso,.116*s,.474,-.143,.121*s,.534,-.022,.017,bag);
        rod(torso,.121*s,.534,-.022,.124*s,.44,.102,.017,bag);
        rod(torso,.124*s,.44,.102,.158*s,.193,.03,.015,bag);
      }
      if(id===1)pack.scale.set(1.17,1.12,1.46);
    }
    if(id===1||id===8){
      const parcel=p.parcel=group(root,0,1,.418);
      box(parcel,0,-.106,0,.431,.282,.268,0xd98d48);
      box(parcel,0,-.048,0,.443,.063,.275,0xb34127);
      for(const s of [-1,1])rod(parcel,.126*s,.03,0,0,.142,0,.012,0x89402b);
    }
    if([3,10,11,12,15,19].includes(id)||regular==='drinkSeat'){
      const cup=p.cup=group(right,-.061,-.067,.018);
      cup.scale.set(.74,.862,.74);
      cyl(cup,0,.01,0,.068,.049,.146,linen,12);
      cyl(cup,0,.014,0,.07,.063,.062,0x597d68,12);
      cyl(cup,0,.089,0,.072,.072,.017,ink,12);
    }
    if(id===3||regular==='browse'){
      const book=p.book=group(torso,0,.271,.397);
      for(const s of [-1,1]) {
        const page=group(book,.112*s,0,.017,-.16*s);
        box(page,0,0,0,.22,.266,.029,0xbb5c43);
        box(page,0,.006,-.016,.212,.253,.017,linen);
      }
      book.rotation.x=-.58;
    }
    if(id===5){
      p.weights=[];
      for(const {hand} of limbs){
        const weight=group(hand,0,-.075,0);
        p.weights.push(weight);
        rod(weight,-.155,0,0,.155,0,0,.024,'steel');
        for(const s of [-1,1])rod(weight,.087*s,0,0,.155*s,0,0,.093,ink);
      }
    }
    if(id===9){
      p.cue=group(root,0,1.012,.22);
      rod(p.cue,.252,.083,-.49,-.061,-.055,1.076,.016,0xf1c780);
      rod(p.cue,.252,.083,-.49,.152,.038,.01,.023,0x754b2a);
    }
    if([13,14,16,17,18].includes(id)){
      p.folder=group(left,0,-.081,.042);
      box(p.folder,0,0,0,.201,.286,.035,id===17?0xf3b941:linen);
      box(p.folder,0,.052,.023,.152,.029,.011,id===18?0xd2402b:navy);
    }
    if(id===20){
      const cart=p.cart=group(root,0,0,.876);
      box(cart,0,.24,0,.577,.088,.688,'steel');
      for(const s of [-1,1]) {
        rod(cart,.218*s,.25,-.325,.218*s,.994,-.423,.022,'steel');
        for(const z of [-.239,.239])rod(cart,.211*s,.106,z,.271*s,.106,z,.103,ink);
      }
      rod(cart,-.273,.994,-.423,.273,.994,-.423,.036,ink);
      box(cart,.058,.53,.035,.452,.525,.528,0x254963);
      box(cart,.058,.805,.035,.486,.062,.574,0x367594);
      box(cart,.058,.555,.302,.309,.069,.012,0xffb746);
      rod(cart,-.223,.297,.19,-.31,1.551,.311,.021,0xb5ccbd);
      cyl(cart,.139,.949,.055,.057,.053,.227,0xf7992f);
      cyl(cart,.139,1.084,.055,.036,.038,.05,linen);
      box(cart,-.065,.892,-.056,.208,.076,.228,0xfecd46);
    }
    if(regular==='phone'||regular==='check'||id===7){
      const cell=p.cell=group(right,0,-.015,.066);
      rounded(cell,0,0,0,.102,.19,.021,ink);
      box(cell,0,0,-.013,.09,.159,.008,0x9acfd8);
      box(cell,0,.033,-.019,.069,.034,.003,'paper');
      box(cell,0,-.023,-.019,.056,.021,.003,'cyanGlow');
    }
    if(regular==='cards'){
      const cards=p.cards=group(left,.014,-.011,.058);
      for(let i=-1;i<=1;i++){
        const card=group(cards,i*.062,.05-.01*abs(i),i*.009);
        card.rotation.z=-i*.271;
        rounded(card,0,0,0,.117,.163,.01,linen);
        box(card,0,0,.008,.102,.137,.009,0x983f32);
        ball(card,0,0,-.009,.021,.026,.006,i===1?navy:0xb12226);
      }
    }
    if(regular==='paintCanvas'||id===18){
      p.brush=group(right);
      rod(p.brush,0,-.133,0,0,.229,.116,.012,0xd5a858);
      rod(p.brush,0,.229,.116,0,.279,.133,.021,0xe46d39);
    }
    if(regular==='serve'){
      p.tray=group(torso,0,.274,.467);
      box(p.tray,0,.005,0,.527,.029,.316,'walnut');
      for(let j of [-1,1]){
        cyl(p.tray,j*.123,.084,0,.066,.062,.14,linen);
        cyl(p.tray,j*.123,.16,0,.07,.068,.014,ink);
      }
    }
    return p;
  }
  const people=profiles.map(makeCharacter);
  // One minute of in-game time is one second at normal speed. Keyframes make a scrub
  // deterministic, including people in transit and the lift's doors.
  const actions={
    watch:['stand','🔑','On lobby duty','Here comes the evening rush./Did everyone return their passes?'],
    patrol:['patrol','🔦','Checking the lights','Better check the window locks./Anyone left on this floor?',6],
    drop:['carry','🍗','Delivering dinner','You’re all still here?/Two orders of chicken, right?',1],
    pickup:['talk','🍗','Picking up dinner','Half spicy, half plain!/The elevator’s going to smell amazing.',1],
    pack:['carry','🥡','Carrying dinner','Better hurry before it gets cold.'],
    bake:['work','🥐','Arranging pastries','Three loaves left./Time to prep tomorrow’s dough.'],
    read:['book','📖','Reading','Just one more page./I should copy that line down.'],
    yoga:['yoga','🌿','Teaching yoga','A long, slow breath out./My shoulders are tense again.'],
    curls:['weights','💪','Doing curls','Three more!/Is my left arm weaker?'],
    coding:['type','💻','Writing code','Just need the tests to pass./The bug’s gone. How?'],
    compile:['type','💻','Preparing a release','One last look at the logs./Will this version work?'],
    nod:['doze','💤','Fighting sleep','I was coding in my dreams…/Oh! The build is done.',3],
    exit:['phone','🏠','Leaving on time','I’m leaving on time today!/I might just catch that bus.'],
    aim:['cue','🎱','Lining up a shot','A little off the edge./Sink this and I take the lead.'],
    cheer:['talk','👏','Watching pool','A little to the left!/There’s no way that goes in.'],
    bar:['coffee','☕','Brewing coffee','Last orders!/Maybe the nutty roast.'],
    coffee:['coffee','☕','Having coffee','How many cups is that today?/That smell wakes me right up.'],
    note:['type','✏️','Revising the slides','Back to the first slide./One more chart?'],
    report:['brief','💬','Urgent Briefing','Let’s start with the chart./The speaking order has changed.',2],
    listen:['listen','💡','In a meeting','I’ll rearrange tomorrow’s schedule./Let’s go with that plan.',2],
    print:['work','📄','Making copies','Twenty copies, double-sided./This copier takes forever.'],
    jam:['jam','📄','Clearing a paper jam','Of course it’s the last page…/Easy now. Don’t tear.',4],
    finish:['type','🎨','Revising a design','Is this color better?/I’ll call this one Final_Final.'],
    caught:['hesitate','💬','Stopped on the way out','My bag was already packed…/Another revision?',0],
    request:['talk','💬','Requesting an edit','Just this one spot./Got a minute?',0],
    critique:['talk','💬','Reviewing a design','Could we brighten the background?/This version really stands out.'],
    sigh:['sigh','💭','Working late','How late do the taxis run?/Looks like dinner at my desk.'],
    stretch:['stretch','🙌','Stretching','Ouch, my shoulders…/Time to stretch my wrists too.'],
    yawn:['sigh','🥱','Stifling a yawn','My eyes won’t stay open./No more coffee tonight.'],
    glimpse:['listen','💭','Daydreaming','Where did I leave my umbrella?/When would I get home if I left now?'],
    palette:['paint','🎨','Choosing colors','Just a little orange in the red./What color is a sunset?'],
    rest:['sit','🌙','Taking a break','Nice breeze tonight./Let’s look out at the horizon.'],
    stars:['point','✨','Stargazing','See that star above the bridge?/You can still see stars here.',5],
    night:['stand','🌃','Admiring the view','The river’s full of bridge lights./The cars look smaller than stars.',5],
    clear:['cart','🧹','Cleaning the floor','The whole hallway shines./I need to oil these wheels.'],
    sofa:['sleep','💤','Napping on the sofa','Five more minutes…/I thought I’d gone home…',7],
    stroll:['stand','🚶','Taking a stroll','Stairs today!/Just one more floor.'],
    look:['stand','💭','Thinking','It’s finally quiet./Is it that late already?'],
    waiting:['stand','↕️','Waiting for the elevator','Any second now./Which floor is it on?'],
    off:['stand','','Off duty','That’s it for today.']
  };
  Object.assign(actions,visitorActions);
  const liftTrips=[];
  function schedule(id,f,x,z,yaw,action) {
    const path=people[id].path=[{t:0,f,x,z,yaw,action}];
    const last=()=>path[path.length-1];
    function append(t,next,mode='walk'){
      const previous=last();
      if(t<previous.t)throw new Error('Invalid schedule for '+profiles[id][0]);
      if(t===previous.t)Object.assign(previous,next);
      else path.push({...previous,t,...next,mode});
      return chain;
    }
    const chain={
      hold:(t)=>append(t,{}),
      act:(t,act,angle=last().yaw)=>append(t,{action:act,yaw:angle}),
      go:(t,px,pz,angle=last().yaw,act='look')=>append(t,{x:px,z:pz,yaw:angle,action:act}),
      ride:(start,end,dest,act='waiting',lane=0,via=null)=>{
        const cart=id===20;
        // Approach from the lobby, cross the open threshold, turn to face the doors.
        append(start-3.1,{yaw:90,action:act});
        append(start-1.21,{x:cart?8.819:9.23,z:.5+lane,yaw:cart?90:-69+lane*29,action:act},'board');
        append(start,{});
        if(via){
          const [stop,arrive,resume]=via;
          liftTrips.push({id,start,end:arrive,from:last().f,to:stop});
          append(arrive,{f:stop},'lift');
          append(resume,{},'through');
          start=resume;
        }
        liftTrips.push({id,start,end,from:last().f,to:dest});
        append(end,{f:dest,action:act},'lift');
        append(end+.819,{yaw:cart?90:-90});
        return append(end+2.534,{x:7.305,z:.5+lane,yaw:-90,action:act},'alight');
      },
      landing:(t,act='stroll')=>{
        const pt=stairPos(last().f);
        return append(t,{x:pt.x,z:pt.z,action:act});
      },
      stair:(t,dest,act='stroll')=>{
        const pt=stairPos(dest);
        return append(t,{x:pt.x,z:pt.z,f:dest,action:act},'stair');
      }
    };
    return chain;
  }
  const guard=schedule(0,0,-4.6,.4,0,'watch').hold(323).go(324,-4.6,-.8).go(329,1.732,-.8)
    .go(333,1.732,4.25).go(337,7.3,4.25).go(340,7.3,.5,90,'waiting')
    .ride(345,357,8).act(360,'patrol',180).go(362.82,7.31,-3.45,90,'patrol').landing(364.13,'patrol');
  for(let f=8;f>=1;f--){
    const t=364.13+(8-f)*12.15;
    // Pause at each landing to inspect the floor before switching off its lights.
    guard.stair(t+10.94,f-1,'patrol').act(t+11.12,'patrol',-108).hold(t+12.15);
  }
  guard.go(462.7,7.3,-3.45,0,'patrol').go(465.4,7.3,.123,-90,'patrol').go(466.6,5.8,.088,-90,'patrol')
    .go(468,4.5,-.82).go(475,-4.6,-.82).go(476,-4.6,.4,0,'watch');
  schedule(1,0,5.4,5.5,193,'off').act(85,'pack').go(88,4.052,3.9,180,'pack')
    .go(92,3.6,2.3,72,'drop').act(118,'look',145).go(120,4.25,4.25,0)
    .go(122,4.25,5.6,0,'off');
  schedule(2,1,4,0,4,'bake').hold(60).go(62,5.12,.05,-5,'bake').hold(118)
    .go(120,3.87,.03,19,'bake').hold(229).go(232,5.34,0,-22,'bake')
    .hold(263).go(265,7.3,.05).go(268,7.3,-3.45).landing(269).stair(280.24,0)
    .go(281.6,7.3,-3.45).go(288.8,7.3,5.5,0,'off');
  schedule(3,1,-4,-.35,0,'read').act(73,'rest').act(81,'read').act(159,'rest')
    .act(170,'read').act(231,'rest').act(234,'read').act(323,'rest');
  schedule(4,2,-4.4,1.6,0,'yoga').act(42,'look').act(49,'yoga').act(101,'look')
    .act(104,'yoga').act(137,'look').go(138.3,-3.464,2.62).go(139.9,-1.82,3.258).go(141,-1.82,4.403).go(149,7.3,4.403)
    .go(155,7.3,-3.45).landing(156).stair(178.48,0).go(179.86,7.3,-3.45).go(186.91,7.3,5.5,0,'off');
  schedule(5,2,4.4,2,9,'curls').act(52,'look').act(56,'curls').act(105,'look')
    .act(113,'curls').act(181,'look').go(182.18,5.21,2.445).go(184,5.218,4.25).go(186,7.3,4.25)
    .go(192,7.3,-3.45).landing(193).stair(215.48,0).go(216.86,7.3,-3.45).go(223.91,7.3,5.5,0,'off');
  schedule(6,3,-4,-.35,0,'coding').act(53,'sigh').act(58,'compile').act(173,'coding')
    .act(210,'nod').act(245,'compile').act(289,'sigh').act(301,'coding').act(365,'compile').act(428,'coding');
  schedule(7,3,-1,-.35,0,'exit').hold(3).go(4,.5,-.35).go(8,.5,4.25).go(13,7.3,4.25)
    .go(16,7.3,.5,90,'exit').ride(20,26,0,'exit')
    .go(31.5,7.3,4.25).go(33,5.55,5.55,0,'off');
  schedule(8,3,2,-.35,0,'compile').hold(51).go(52,.5,-.35).go(56,.5,4.25).go(62,7.3,4.25)
    .go(65,7.3,.5,90,'waiting').ride(70,76,0)
    .go(80,7.3,2.58).go(83,4.97,2.58,-104,'look').act(92,'pickup')
    .act(118,'pack',85).go(121,7.3,2.58,180,'pack').go(123,7.3,.5,90,'pack')
    .ride(129,135,3,'pack').go(141,7.3,4.25,-90,'pack')
    .go(146,.5,4.25,180,'pack').go(150,.5,-.35).go(152,2,-.35,0,'coding').act(223,'compile')
    .act(348,'sigh').go(350,.5,-.35).go(354,.5,4.25).go(359,7.3,4.25).go(362,7.3,.5,90,'waiting')
    .ride(370,378,7).go(381.4,7.3,1.5)
    .go(390,-3.7,1.5).go(392,-3.7,.1,0,'rest').act(397,'sofa');
  schedule(9,4,3.3,2.95,180,'aim').act(73,'look',-68).act(85,'aim',180).act(123,'look',-90)
    .act(137,'aim',180).act(176,'look',90).go(177,3.3,4.25).go(180,7.3,4.25)
    .go(185,7.3,-3.45).landing(186).stair(230.96,0).go(232.34,7.3,-3.45).go(239.39,7.3,5.55,0,'off');
  schedule(10,4,-1.2,2.729,110,'cheer').hold(29).go(31,-1.207,4.25).go(39,7.3,4.25)
    .go(44,7.3,-3.45).landing(45).stair(56.9,5).go(58.22,7.3,-3.45).go(61.5,7.3,.4)
    .go(64.3,4,.4,182,'coffee').act(114,'look').act(123,'coffee').act(189,'look')
    .go(191,7.3,.4).go(194,7.3,-3.45).landing(195).stair(251.2,0).go(252.54,7.3,-3.45)
    .go(259.72,7.3,5.5,0,'off');
  schedule(11,5,4,-2,4,'bar').hold(33).go(35,5.15,-2.05,-18,'bar').hold(53)
    .go(55,4,-2,0,'bar').act(122,'coffee').act(135,'bar').hold(231).go(233,3.32,-2,16,'bar')
    .hold(287).go(291,7.3,-2).go(293,7.3,-3.45).landing(294).stair(350.2,0)
    .go(351.56,7.3,-3.45).go(358.72,7.3,5.5,0,'off');
  schedule(12,5,-4,-.35,0,'note').act(73,'rest').act(92,'note').act(235,'sigh')
    .hold(244).go(246,-5.4,-.35).go(250,-5.4,4.25).go(260,7.3,4.25).go(263,7.3,.5,90,'waiting')
    .ride(268,277,9).go(280.4,6.84,1.13,14,'stars')
    .go(283,5.82,3.05,-21,'stars').act(325,'look',-68).go(329,7.3,-.4)
    .go(332,7.3,-3.45).landing(333).stair(434.16,0).go(435.54,7.3,-3.45).go(442.59,7.3,5.5,0,'off');
  schedule(13,6,4.3,-.35,0,'note').act(54,'rest').act(64,'note').hold(109)
    .go(111,2.2,-.35).go(114,2.2,2.6).go(116,.7,2.6).go(119,.7,-.35)
    .go(121,-1,-.35,0,'rest').act(125,'listen').act(165,'rest')
    .go(168,.7,-.35).go(171,.7,2.6).go(173,2.2,2.6).go(176,2.2,-.35).go(178,4.3,-.35,0,'note')
    .act(246,'rest').act(254,'note').act(310,'rest');
  schedule(14,6,-3,-.35,0,'note').act(76,'rest').act(84,'note').act(125,'report')
    .act(165,'note').act(199,'sigh').act(204,'note').hold(272)
    .go(273,-3,-1.25).go(276,.7,-1.25).go(280,.7,4.25).go(286,7.3,4.25).go(292,7.3,-3.45).landing(293)
    .stair(360.44,0).go(361.83,7.3,-3.45).go(368.95,7.3,5.5,0,'off');
  schedule(15,7,1.7,-2.4,174,'coffee').hold(53).go(57,1.7,1.5).go(60,4.7,1.5,180,'print')
    .hold(116).go(119,1.7,1.5).go(123,1.7,-2.4,180,'coffee').hold(209).go(213,1.7,1.5)
    .go(216,4.7,1.5,180,'print').act(245,'jam').act(275,'print').hold(318)
    .go(321,7.3,1.5).go(325,7.3,-3.45).landing(326).stair(404.68,0)
    .go(406,7.3,-3.45).go(413,7.3,5.5,0,'off');
  schedule(16,8,-1,-.35,0,'finish').act(8,'caught',29).act(37,'sigh',0)
    .act(48,'finish').act(140,'rest').act(156,'finish').act(293,'sigh').act(306,'finish')
    .hold(338).go(340,.65,-.35).go(344,.65,4.25).go(349,7.3,4.25)
    .go(355,7.3,-3.45).landing(356).stair(445.92,0).go(447.30,7.3,-3.45).go(454.35,7.3,5.55,0,'off');
  schedule(17,8,3.5,1.4,-120,'look').hold(5).go(8,.63,-.35,-94,'request').act(37,'look',99)
    .go(39,2,-.35,171,'look').go(42,2.12,-3.15,95,'critique').act(72,'look',123)
    .go(75,2,1.4,50,'look').hold(143).go(147,2.12,-3.14,91,'critique').act(198,'look',83)
    .go(201,1.972,-.35).go(202.41,.645,1.01).go(205,.645,4.25).go(209,7.3,4.25).go(215,7.3,-3.45).landing(216)
    .stair(305.92,0).go(307.29,7.3,-3.45).go(314.36,7.3,5.5,0,'off');
  schedule(18,8,3.5,-3.25,180,'palette').act(42,'look',-105).act(72,'palette',180)
    .act(147,'look',-92).act(198,'palette',180).hold(278).go(280,3.5,-1.7,8,'look')
    .hold(299).go(301,3.5,-3.25,180,'palette');
  schedule(19,9,-1,0,0,'rest').hold(62).go(63,-1,.75).go(65,1,.75).go(69,4.5,3.1,4,'coffee')
    .hold(151).go(155,1,.75).go(157,-1,.75).go(158,-1,0,0,'rest').hold(272)
    .go(273,-1,.75).go(275,1,.75).go(279,4.5,3.1,6,'look').act(280,'night')
    .act(325,'coffee',11).hold(342).go(346,1,.75).go(348,-1,.75).go(349,-1,0,0,'rest');
  const cleaner=schedule(20,0,-4.5,4.25,90,'clear');
  // The cleaner wheels the cart along the clear corridor and takes it upstairs.
  for(let j=0;j<13;j++){
    const start=j*24;
    cleaner.go(start+10,5.52,4.25,90,'clear').act(start+11,'clear',-90)
      .go(start+22,-5.2,4.25,-90,'clear').act(start+24,'clear',90);
  }
  cleaner.go(321.9,7.3,4.25,180,'clear').go(324.8,7.3,.5,90,'clear')
    .ride(329,333.8,2,'clear').act(337.6,'clear',0).go(341,7.3,4.25,-90,'clear').hold(346);
  for(let j=0;j<5;j++){
    const t=346+j*26;
    cleaner.go(t+12,-5.2,4.25,-90,'clear').act(t+13,'clear',90)
      .go(t+25,5.6,4.25,90,'clear').act(t+26,'clear',-90);
  }
  // A regular walker trains on the full spiral and takes a breather at the ends.
  const commuter=schedule(21,0,7.3,-3.45,90,'stroll').landing(1.36);
  let minute=1.36;
  for(let leg=0;leg<4;leg++){
    commuter.stair(minute+=9*(leg%2?descentTime:climbTime),leg%2?0:9);
    commuter.go(minute+=1.39,7.36,-3.45,-67,'look').hold(minute+=4.6).landing(minute+=1.32);
  }
  commuter.go(minute+1.38,7.39,-3.45,0).go(minute+8.49,7.34,6.415,0,'off');
  passengerSchedule(schedule,firstCaller);
  visitSchedule(schedule,firstGuest,people);
  const liftAt=liftTimetable(liftTrips);
  const seatPoses=new Set(['type','book','doze','sit','sigh','hesitate','listen','brief','stretch','sip','discuss','cards']);
  function seatAt(node){
    return seatPoses.has(actions[node.action][0]);
  }
  const journeys=[];
  // Put a landing node on the correct side of the handrail before calculating
  // distance. Passengers going up and down can meet on different walking lines.
  for(const person of people){
    let cycles=(person.id*.617)%1;
    const path=person.path;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      if(b.mode==='stair'){
        const radius=b.f>a.f?1.365:1.898;
        for(let j=i-1;j>=0&&path[j].f===a.f&&path[j].x>8.31;j--){
          const pt=stairPos(a.f,radius);
          path[j].x=pt.x;path[j].z=pt.z;
        }
        for(let j=i;j<path.length&&path[j].f===b.f&&path[j].x>8.31;j++){
          const pt=stairPos(b.f,radius);
          path[j].x=pt.x;path[j].z=pt.z;
        }
        journeys.push({person,kind:'stair',start:a.t,end:b.t,from:a.f,to:b.f});
      }else if(b.mode==='lift'&&a.mode!=='through'){
        const finish=path[i+1]?.mode==='through'?path[i+2]:b;
        journeys.push({person,kind:'lift',start:a.t-4.07,end:finish.t+2.535,from:a.f,to:finish.f});
      }
    }
    path.forEach((node,index)=>{
      const prev=path[index-1]||node;
      const len=Math.hypot(node.x-prev.x,node.z-prev.z);
      node.moved=len>.001||node.mode==='stair';
      node.heading=node.mode==='stair'?(node.f<prev.f?pi:0)+TAU*node.f:len>.001?Math.atan2(node.x-prev.x,node.z-prev.z):node.yaw*rad;
      if(node.mode==='stair')cycles=Math.sign(node.f-prev.f)*node.f*treads*.5+.25;
      else if(len>.001){
        node.span=walkSpan(person,len/(node.t-prev.t));
        cycles+=len/(person.stature*node.span);
      }
      node.cycles=cycles;
    });
    person.journeys=journeys.filter(j=>j.person===person);
  }
  journeys.sort((a,b)=>a.start-b.start);
  // Metres per complete gait cycle, in the local coordinates of this skeleton.
  // Shorter steps at low speeds keep a shopper from walking in slow motion.
  function walkSpan(p,speed){
    return min(1.358,max(.52,.411+.622*speed/p.stature+(p.id*19%11-5)*.013));
  }
  const street=streetPeople.map((plan,j)=>{
    const data=visitorProfile([1,'',''],j+9);
    data[2]=plan.coat;
    const id=130+j;
    const figure=dressResident(parent,data,id,1,'');
    const actor={...figure,plan,id,seat:plan.position?1:0,floor:0,regular:'',stride:0,active:true};
    if(plan.position){
      actor.root.position.copy(plan.position);actor.root.rotation.y=plan.angle;
      actor.pose=id%3?'discuss':'listen';
    }else actor.span=walkSpan(actor,plan.rate);
    return actor;
  });
  // Each group shares a clock. At a table, only one person has the floor.
  // Everyone reconstructs the same turn, eyeline and response on a time seek.
  const tables=[
    [1,8],[16,17,18],[22,23],[29,30],[31,32],[43,44,45],[47,48],[49,50],
    [53,54,55],[57,58],[59,60],[13,14,62,63],[65,66],[68,69],[77,78],[81,82],
    [83,84],[85,86],[130,131,132],[133,134],[135,136,137]
  ].map((ids,i)=>{
    const members=ids.map(n=>n<130?people[n]:street[n-130]).filter(Boolean);
    for(const p of members)p.dialogue={};
    return {members,available:[],offset:i*7.192,rate:.892+(i*7%11)*.023};
  });
  const envelope=(t,start,peak,hold,end)=>smooth(t,start,peak)-smooth(t,hold,end);
  const lengths=[3.91,2.47,4.63,3.22,2.98,4.25];
  const period=lengths.reduce((a,b)=>a+b);
  const social=new Set(['talk','brief','hesitate','listen','discuss','cards']);
  function converseAtTables(seconds){
    for(const {members,available,offset,rate} of tables){
      available.length=0;
      for(const p of members){
        p.exchange=null;
        if(!p.active||p.walking||p.riding||p.inCar)continue;
        if(!social.has(p.pose)&&!['book','sip','check','phone','carry'].includes(p.pose)&&
            !(p.id===18&&p.pose==='stand'))continue;
        available.push(p);
      }
      const count=available.length;
      if(count<2||!available.some(p=>social.has(p.pose)))continue;
      let t=(seconds*rate+offset)%period,turn=0;
      while(turn<lengths.length-1&&t>=lengths[turn])t-=lengths[turn++];
      const duration=lengths[turn],u=t/duration,who=turn%count;
      const speaker=available[who],next=available[(who+1)%count],previous=available[(who+count-1)%count];
      const out=smooth(u,.80,.968),intensity=envelope(t,.16,.46,duration-.54,duration-.16);
      for(const p of available){
        const speaking=p===speaker,target=speaking?next:speaker;
        const {x,z}=p.root.position,rot=p.root.rotation.y;
        if(p.root.position.distanceToSquared(target.root.position)>24)continue;
        const bearing=actor=>{
          const pos=actor.root.position;
          const delta=Math.atan2(pos.x-x,pos.z-z)-rot;
          return max(-1.45,min(1.45,Math.atan2(sin(delta),cos(delta))));
        };
        // Head turns trail the eyes. The speaker first acknowledges the last
        // voice, then passes attention to the person about to answer.
        const d=p.exchange=p.dialogue;
        d.yaw=bearing(target);
        if(count>2){
          if(speaking)d.yaw=mix(bearing(previous),d.yaw,smooth(u,.37,.68));
          else if(p!==next)d.yaw=mix(d.yaw,bearing(next),out);
        }
        d.pitch=Math.atan2((p.stature-target.stature)*.72+.35*(target.seat-p.seat),
          max(.6,p.root.position.distanceTo(target.root.position)));
        const key=p.id*9+turn*5;
        const accent=.22+.039*(key%8);
        const pulse=envelope(u,accent-.16,accent,accent+.071,accent+.28);
        const echo=envelope(u,.60,.717,.736,.938);
        d.main=p.folder||p.pose==='cards'?1:['sip','phone','check'].includes(p.pose)||p.id%6===0?-1:1;
        d.speaks=speaking?intensity:0;
        // Separate the first emphasis from the afterthought. Hands settle
        // between phrases and the second gesture needn't repeat the first.
        d.sweep=d.speaks*(.085+(.64+.036*(key%6))*pulse+(.29+.053*(key%5))*echo);
        d.beat=sin(TAU*(u*2.35+.19))*d.sweep;
        d.other=d.speaks*(key%4===0?.46*echo:.115*pulse);
        d.open=d.speaks*(key%3===2?.38:.92)*pulse+d.speaks*.53*echo;
        d.across=d.speaks*(echo-pulse)*((key%2?1:-1)*.083);
        d.glance=envelope(u,.08,.21,.294,.42)*(key%3===1?.85:.09);
        // One-shot head takes come back to rest before the turn changes.
        // Vary the response and latency even for two people sharing a sofa.
        d.nod=speaking?.065*pulse-.032*echo:0;
        d.reply=!speaking&&(key+p.id)%4!==1?((key+3*p.id)%11===1?'headShake':'agree'):null;
        if(d.reply){
          const elapsed=min(duration*.78,mocapDuration(d.reply)*(.81+.049*(key%5)));
          d.progress=clamp((t-duration*(.86+.022*(key%6))+elapsed)/elapsed);
        }
        d.smile=(.15+.15*(key%5))*envelope(u,.27,.535,.725,.985);
        d.sip=!speaking&&key%3!==0?envelope(u,.012,.3,.45,.711):0;
        d.listen=speaking?0:envelope(u,.025,.247,.72,.965);
        if(p.guest&&p.event<0&&['brief','listen','discuss','sip'].includes(p.pose)){
          const drinking=p.pose==='sip'&&d.sip>.25;
          p.state=drinking?'Taking a sip':speaking?'Speaking':'Listening';
          p.icon=drinking?'☕':speaking?'💬':'💭';
        }
      }
    }
  }
  function animateStreet(t){
    for(const p of street){
      const {root,plan}=p;
      if(plan.position){
        animate(p,p.pose,t,false,false,false,false);
      }else{
        const v=(plan.phase+t*plan.rate)%38;
        const pos=(9.5-abs(v-19))*plan.dir;
        const u=smooth(v,18.53,19.47)-smooth(v,37.53,38)-1+smooth(v,0,.47);
        const angle=(plan.dir>0?0:pi)+u*pi;
        const offset=.342*cos(angle);
        root.position.set(plan.vertical?12.76+offset:pos+1.3,plan.ground,
          plan.vertical?pos+1.04:9.27+offset);
        root.rotation.y=plan.vertical?angle:pi*.5-angle;
        p.stride=(plan.phase+t*plan.rate)/(p.span*p.stature);
        animate(p,'walk',t,true,false,false,false);
      }
    }
  }
  const inversePelvis=new THREE.Quaternion(),socket=new V();
  const shoulderFrame=new THREE.Quaternion(),reachGoal=new V();
  const wristFrame=new THREE.Quaternion(),palmFrame=new THREE.Quaternion(),palmEuler=new THREE.Euler();
  // Solve a 3D two-link arm with its elbow pushed slightly outwards. The
  // endpoints are fixed in seat coordinates so that leaning over a drawing
  // doesn't push the listener's wrists down through the desk.
  function restOrGesture(p,limb,d,lounger,cupChair,phase){
    const {body,torso,stature}=p,{s:side,upper,elbow,hand,fingers}=limb;
    const lead=d.main===side,lift=lead?d.sweep:d.other,accent=lead?d.beat:0;
    const open=lead?d.open:.64*d.other;
    const table=p.plan?.778:cupChair?.739:p.floor===4?.807:.835;
    const height=lounger?body.position.y+.092:(table+.052)/stature;
    const relaxed=(p.id%2?side:-side);
    const y=height+(lounger?.283:.233)*lift+.021*accent+.004*relaxed;
    const reach=(lounger?.305+.116*lift:.454-.057*lift)+.021*accent+.023*relaxed;
    const lateral=side*((lounger?.139:.151)-.035*open)+(lead?d.across:0);
    const yaw=torso.rotation.y*(lounger?.85:.41),c=cos(yaw),s=sin(yaw);
    shoulderFrame.multiplyQuaternions(body.quaternion,torso.quaternion);
    reachGoal.set(lateral*c+reach*s,y-body.position.y,reach*c-lateral*s)
      .applyQuaternion(wristFrame.copy(shoulderFrame).invert()).sub(upper.position);
    const radius=Math.hypot(reachGoal.x,reachGoal.z);
    const a=-elbow.position.y,b=-hand.position.y;
    const fore=-Math.acos(max(-1,min(.998,(reachGoal.lengthSq()-a*a-b*b)/(2*a*b))));
    const down=a+b*cos(fore),forward=-b*sin(fore);
    const spread=side*min(.139+.086*lift+.033*relaxed,Math.asin(min(1,.86*radius/down)));
    const x=sin(spread)*down,z=Math.sqrt(max(0,radius*radius-x*x));
    const arm=Math.atan2(forward,cos(spread)*down)-Math.atan2(z,-reachGoal.y);
    const turn=Math.atan2(reachGoal.x,reachGoal.z)-Math.atan2(x,z);
    upper.rotation.set(arm,turn,spread,'YXZ');
    elbow.rotation.x=fore;
    // Rotate the palm last. A palm-up accent shows an open hand while the
    // back of the resting hand stays uppermost on the tabletop.
    const pitch=-pi*.5+.073-.378*lift+.079*accent;
    const twist=side*(-1.29+2.28*open+.045*sin(phase*2.19+side));
    palmFrame.setFromEuler(palmEuler.set(pitch,yaw-side*(.19+.14*open),0,'YXZ'));
    wristFrame.copy(shoulderFrame).multiply(upper.quaternion).multiply(elbow.quaternion).invert();
    hand.quaternion.copy(wristFrame).multiply(palmFrame);
    hand.rotateY(twist);
    fingers.rotation.z=-side*(.186-.128*lift+.032*sin(phase*1.352+side));
  }
  // Solve the bend from wrist to shoulder in the torso's frame. The cup lip
  // meets the moving mouth at the top of the arc, regardless of shoulder width.
  const rim=new V(),cupGoal=new V(),wristGoal=new V();
  const cupRotation=new THREE.Quaternion(),gripRotation=new THREE.Quaternion();
  const cupEuler=new THREE.Euler();
  function holdCup(p,arm,sip,bend,phase){
    const {upper,elbow,hand}=arm,{head,cup}=p;
    const tilt=-bend-.49*smooth(sip,.46,1);
    const yaw=head.rotation.y*sip;
    cupRotation.setFromEuler(cupEuler.set(tilt,yaw,0,'YXZ'));
    rim.set(0,.033,.094).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
    cupGoal.set(0,-.084,.052).applyQuaternion(cupRotation).add(rim);
    wristGoal.set(.128,.339+.009*sin(phase),.37).lerp(cupGoal,sip);
    wristGoal.z+=.061*sin(pi*sip);
    gripRotation.setFromEuler(cupEuler.set(-1.914-.979*sip,yaw-.21*(1-sip),0,'YXZ'));
    wristGoal.sub(rim.copy(cup.position).applyQuaternion(gripRotation)).sub(upper.position);
    const run=Math.hypot(wristGoal.x,wristGoal.z),drop=-wristGoal.y;
    const fore=-Math.acos(max(-1,min(1,(run*run+drop*drop-.299**2-.256**2)/(2*.299*.256))));
    const pitch=-Math.atan2(run,drop)-Math.atan2(.256*sin(fore),.299+.256*cos(fore));
    upper.rotation.set(pitch,Math.atan2(wristGoal.x,wristGoal.z),0,'YXZ');
    elbow.rotation.x=fore;
    hand.quaternion.multiplyQuaternions(upper.quaternion,elbow.quaternion).invert().multiply(gripRotation);
    cup.quaternion.copy(gripRotation).invert().multiply(cupRotation);
  }
  function animate(p,pose,s,walking,stairs,carry,patrol){
    const {body,torso,head,limbs,id,root}=p;
    const seated=seatPoses.has(pose);
    const sleeping=pose==='sleep',phase=s*(.94+(id*13%9)*.017)+id*4.79,breathe=sin(phase*2.25),beat=sin(phase*1.17);
    const running=pose==='jog', balance=pose==='yoga'||pose==='balance',stretch=pose==='lunge';
    const steps=running||walking;
    const gait=running?phase*1.413:p.stride;
    const effort=walking?p.effort??1:1;
    const step=steps?cos(gait*2*pi)*effort:0;
    const d=p.exchange;
    // Clocked poses are sampled by signed route distance, so reversing the
    // time slider yields the very same heel strike and exchange of glances.
    const clip=running?'run':walking?(id%17===10?'catwalk':id%2?'walkAlt':'walk'):seated?'sit':'idle';
    const motion=sampleMocap(clip,steps?gait:phase/mocapDuration(clip));
    const reply=d?.reply?sampleMocap(d.reply,d.progress):null;
    const response=reply?(d.reply==='agree'?.78:.326):0;
    const strideWeight=steps?effort*(stairs?.68:running?.82:clamp((p.span-.27)/.79)*.61+.39):0;
    const seatMotion=seated&&!sleeping?p.seat:0;
    const drift=steps?strideWeight:seated?.88*seatMotion:sleeping?0:1;
    const sip=pose==='sip'||pose==='coffee'?d?d.sip:smooth(sin(phase*.782),.14,.92):0;
    const converse=!!d||social.has(pose);
    const cue=pose==='cue',strike=smooth(s%8,1.918,2.078)-smooth(s%8,2.67,3.36);
    const gesture=smooth(sin(phase*1.18)+.4*sin(phase*2.94),-.68,.94);
    const lean=smooth(sin(phase*.93),.31,.98);
    const drowsy=pose==='doze'?Math.pow((phase%6)/6,1.7):0;
    const working=pose==='type'||pose==='work';
    const lounger=seated&&((p.floor===7&&root.position.x<0)||p.floor===4&&root.position.z<0||p.floor===0&&root.position.z<0);
    const cupChair=seated&&p.floor===9&&root.position.x>4;
    const leanBase=pose==='jam'?.389+.105*beat:cue?.692+.115*strike:working?.154+.041*breathe:
      d?(seated?(lounger?-.062:.062)+.031*sin(phase*.763)+.092*d.speaks+.057*d.listen-.104*sip+.043*d.beat:.038+.043*d.speaks):
      pose==='book'?.137:pose==='sigh'?.269:pose==='doze'?.14+drowsy*.61:running?.227:stairs?p.slope>0?.137:.038:walking?.059:converse?.046+.083*gesture:
      pose==='cards'?.121+lean*.204:stretch?.176:pose==='reach'?.079+.159*gesture:0;
    const bend=leanBase+drift*motion.spine.x+(reply?response*reply.spine.x:0);
    const flat=walking&&!stairs;
    const load=steps?0:seated?.013*sin(phase*.824):.011*sin(phase*.79)+.008*beat;
    const shift=steps?mix(.019*sin(gait*TAU-.119)*effort,motion.side*strideWeight,.82):
      load+drift*motion.side;
    body.rotation.set(motion.hip.x*drift,
      motion.hip.y*drift,
      sleeping?pi*.485:motion.hip.z*drift-.77*load);
    inversePelvis.copy(body.quaternion).invert();
    let pelvis=mix(.941,running?.891+.85*motion.bob:stairs?.841-.021*step*step:
      flat?.915+.76*motion.bob:stretch?.865:cue?.907:.941,effort);
    if(flat){
      // During stance, subtract exactly the route distance from the foot's
      // forward offset. Roll around the rear edge of the heel, then the toe.
      for(const limb of limbs){
        const f=gait+(limb.s>0?0:.5),cycle=f-Math.floor(f);
        const leg=motion.limbs[limb.s>0?1:0];
        const lift=envelope(cycle,.571,.708,.724,.974);
        const heel=1-smooth(cycle,0,.117)+smooth(cycle,.837,1);
        const toe=envelope(cycle,.391,.641,.677,.859);
        // The capture controls toe-off and clearance in free swing. The
        // contact phase is solved against the floor, not the donor's shoes.
        const pitch=effort*mix(.69*toe-.186*heel,leg.foot,.34*lift);
        const pivot=pitch>0?.184:-.073;
        const roll=soleHeight*sin(pitch)+pivot*(1-cos(pitch));
        socket.copy(limb.hip.position).applyQuaternion(body.quaternion);
        limb.pitch=pitch;
        limb.dz=((.252-cycle+smooth(cycle,.567,.974))*p.span)*effort+roll-socket.z;
        limb.dx=limb.hip.position.x-socket.x-shift-limb.s*.026*effort+leg.abduct*.19*lift;
        limb.up=soleHeight*cos(pitch)+pivot*sin(pitch)+lift*(.022+.031*leg.knee)*effort-socket.y;
        const reach=Math.sqrt(max(0,(legA+legB-.005)**2-limb.dz**2-limb.dx**2));
        pelvis=min(pelvis,limb.up+reach);
      }
    }
    const seatedY=(lounger?.566:cupChair?.469:.494)/p.stature+.101;
    // The sofa is deeper than a dining chair. Sit on its leading cushion
    // with room for the calves to clear the upholstery, even on a short frame.
    const edge=lounger?(.364+.06*abs(sin(root.rotation.y)))/p.stature:cupChair?.117:seated&&p.floor===2?.083:0;
    body.position.set(balance?.082:shift,sleeping?.767/p.stature:mix(pelvis,seatedY,p.seat)+seatMotion*motion.bob,
      edge*p.seat+(steps?0:drift*motion.forward));
    const turnBody=d?d.yaw*(seated?.363:.47)+.036*beat-.078*d.main*d.sweep+(reply?reply.spine.y*response:0):0;
    torso.rotation.set(bend+.014*breathe+(p.seat>0&&p.seat<1?.267*sin(p.seat*pi):0),
      drift*motion.spine.y+(steps?0:d?turnBody:pose==='hesitate'?.49:cue?-.29:converse?.161*beat:pose==='reach'?.23*gesture:beat*.05),
      drift*motion.spine.z+(stretch?-.526*sin(phase*.55):balance?.07*beat:d?.047*d.main*d.sweep+.015*breathe:0));
    head.rotation.set(working?.189+.046*beat:pose==='doze'?.31+drowsy*.52:pose==='book'?.29:
      pose==='point'?-.27:pose==='sigh'?.32:converse?.038+.123*gesture*sin(phase*4.32):
      sip?-.17*sip:pose==='phone'||pose==='check'?.351:pose==='jam'?.23:cue?-.364:running?-.175:stairs?p.slope>0?.062:.254:pose==='cards'?.21:.04*beat,
      (pose==='hesitate'?.43:pose==='listen'?-.65:pose==='brief'?.3:cue?.25:0)+.122*sin(phase*.93)+(working?.23*lean:converse?.19*beat:0),
      sleeping?.21:converse?.085*beat:.032*sin(phase*1.33));
    const lookAway=d?d.glance:0;
    if(d){
      const attention=(1-sip)*drift*.43;
      head.rotation.set(d.pitch-bend+.152*lookAway+.028*beat+d.nod-.139*sip+attention*motion.head.x,
        (d.yaw-torso.rotation.y)*.843+.05*sin(phase*1.36)-.186*d.main*lookAway+attention*motion.head.y,
        -.056*d.main*d.listen+.032*sin(phase*1.63)+.035*d.beat+attention*motion.head.z);
      if(reply){
        const reaction=response*(1-sip);
        head.rotation.x+=reaction*reply.head.x;
        head.rotation.y+=reaction*reply.head.y;
        head.rotation.z+=reaction*reply.head.z;
      }
    }else if(steps){
      head.rotation.y=(p.anticipate||0)+.053*sin(phase*.93)+motion.head.y*drift;
      head.rotation.z+=motion.head.z*drift;
      head.rotation.x+=motion.head.x*drift+.015*step*step;
    }else if(seated&&!sleeping){
      head.rotation.x+=motion.head.x*.33*seatMotion;
      head.rotation.y+=motion.head.y*.28*seatMotion;
      head.rotation.z+=motion.head.z*.27*seatMotion;
    }
    p.height=sleeping?1.03:body.position.y*p.stature+p.stature*(.85-.26*bend);
    const tick=(s+id*.879)%(8.13+(id*7%13)*.21);
    const flick=t=>envelope(t,0,.051,.075,.183);
    const blink=sleeping||drowsy>.27?1:max(flick(tick),flick(tick-2.661-(id%6)*.265),id%4===1?flick(tick-.287):0);
    const voice=d?d.speaks:pose==='talk'||pose==='brief'||pose==='point'?gesture:0;
    const speech=voice*smooth(sin(phase*5.51)+.44*sin(phase*2.68),-.979,-.288)*
      clamp(.426+.313*sin(phase*24.71)+.223*sin(phase*33.85)+.166*sin(phase*12.19));
    const gazeX=.097*Math.tanh(6*sin(phase*2.593))+(d?.39*d.yaw-.48*d.main*lookAway:(p.anticipate||0));
    const gazeY=.074*Math.tanh(5*sin(phase*1.783))-(d?.61*lookAway:working?.22:stairs?.35:0);
    p.emote(s,speech,d?d.smile:converse?.235:.037,gazeX,gazeY,blink);
    if(p.tail)p.tail.rotation.set(.235+.039*beat+(steps?.125*step:0),0,steps?.125*step:.031*beat);
    if(p.satchel)p.satchel.rotation.x=.16+(steps?.17*step:.022*beat);
    p.root.userData.headHeight=p.height;
    p.contact.visible=!sleeping;
    p.contact.position.y=stairs?(Math.round(root.position.y/stairRise)*stairRise-root.position.y)/p.stature:0;
    p.contact.scale.z=stairs?.49:1;
    for(const limb of limbs){
      const {s:side,hip,knee,ankle,upper,elbow,hand,fingers}=limb;
      const right=side>0,swing=step*side;
      const track=motion.limbs[right?1:0];
      let thigh=-.03,lower=.057,foot=0,abduct=0;
      ankle.rotation.y=0;
      if(steps){
        // On stairs the support foot is planted on an integer tread. The other
        // passes it along an arc. Solve both knee angles from the ankle target.
        const g=gait+(right?0:.5),cycle=g-Math.floor(g),plant=running?.365:.5;
        const arc=clamp((cycle-plant)/(1-plant));
        const ease=smooth(arc,.032,.968);
        let dz,up,angle=0,dx=flat?limb.dx:-body.position.x;
        if(stairs){
          const delta=cycle<.5?.5-cycle*2:2*ease-.5-arc;
          const forward=(p.radius-side*.089*p.slope)*sin(delta*TAU/treads);
          const rise=delta*p.slope*stairRise;
          dz=(forward-.047)/p.stature;
          up=(rise+.126*sin(pi*arc))/p.stature;
          angle=delta*TAU/treads*p.slope;
          foot=.276*sin(pi*arc);
        }else if(running){
          dz=.362*(cycle<plant?1-2*cycle/plant:2*ease-1);
          const flight=sin(pi*arc);
          up=flight*(.247+.074*track.knee);
          foot=flight*(.503+.379*track.foot);
        }else{
          dz=limb.dz;
          up=limb.up-soleHeight;
          foot=limb.pitch;
        }
        if(stairs){dz*=effort;foot*=effort;up*=effort}
        if(!flat){
          socket.copy(hip.position).applyQuaternion(body.quaternion);
          dz-=socket.z;up-=socket.y;dx+=hip.position.x-socket.x;
        }
        const vertical=pelvis-soleHeight-up,drop=Math.hypot(vertical,dx);
        abduct=Math.atan2(dx,vertical);
        const cosine=(drop*drop+dz*dz-legA*legA-legB*legB)/(2*legA*legB);
        lower=Math.acos(max(-1,min(.99999,cosine)));
        thigh=-Math.atan2(dz,drop)-Math.atan2(legB*sin(lower),legA+legB*cos(lower));
        ankle.rotation.y=angle;
      }else if(balance&&right){
        thigh=-.99-.278*beat;lower=1.98;
      }else if(stretch){
        thigh=-.322;lower=.457;
      }else if(sleeping){
        thigh=right?-.59:-.19;lower=right?.97:.32;foot=.28;
      }else if(cue){thigh=side*.186-.16;lower=.325}
      if(p.seat>0){
        // Stagger the feet beneath a seat, without sending either sole
        // underground for shorter characters or leaving a tall one floating.
        const offset=(id%2?side:-side)*(.045+.014*(id%5));
        const z=(lounger?.492+.46*offset:.396+offset)+.009*sin(phase*.393+side);
        const drop=seatedY-soleHeight;
        const bendKnee=Math.acos(max(-1,min(1,(drop**2+z**2-legA**2-legB**2)/(2*legA*legB))));
        const flex=-Math.atan2(z,drop)-Math.atan2(legB*sin(bendKnee),legA+legB*cos(bendKnee));
        thigh=mix(thigh,flex,p.seat);
        lower=mix(lower,bendKnee,p.seat);
      }
      hip.rotation.set(thigh,0,balance&&right?.53:stretch||cue?.305*side:
        seated?(.06+id%4*.028)*side+.38*track.abduct*seatMotion:steps?abduct:.045*side,'ZXY');
      if(steps)hip.quaternion.premultiply(inversePelvis);
      knee.rotation.x=lower;ankle.rotation.set(foot-thigh-lower,ankle.rotation.y,-abduct);
      let arm=.061+.049*beat+.067*side,fore=-.232+.06*sin(phase*1.68+side),spread=.084,turn=0,twist=0,wrist=0,tilt=0,curl=.155+.078*beat;
      if(clip==='idle'){
        arm=mix(arm,track.arm,.46);fore=mix(fore,track.fore,.63);
        spread=mix(spread,track.spread,.51);turn=track.turn*.56;
        twist=side*(.131+.045*sin(phase*.87));
      }
      if(p.inCar&&!carry&&p.id!==20&&side===-1){arm=-.096;fore=-.757;turn=.47;}
      if(walking){
        const push=side*cos(gait*TAU-.294)*effort;
        arm=mix(.068,track.arm,strideWeight);
        fore=mix(-.226,track.fore,strideWeight)-.023*sin(phase*1.25);
        turn=track.turn*strideWeight;
        spread=mix(.096,track.spread,strideWeight)+.013*beat;
        if(!carry&&!patrol&&pose!=='cart'){
          twist=side*(.166+.096*push);tilt=.073*push;
          wrist=.066*side*sin(gait*TAU-.794);
        }
        if(stairs&&right&&id%3!==1){
          const rail=smooth(sin(phase*.54),-.89,.43);
          arm=mix(arm,.034+.021*swing,rail);
          fore=mix(fore,p.slope>0?-1.335:-.884,rail);
          spread=mix(spread,.254,rail);
          turn*=1-rail;
        }
      }
      if(running){arm=track.arm;fore=track.fore;turn=track.turn;spread=track.spread}
      if(working||pose==='doze'||pose==='book'){
        const typing=.082*sin(phase*(right?12.3:10.1)+side)*(.19+.81*gesture);
        arm=pose==='book'?-.55:pose==='work'?-.613:-.866+.065*sin(phase*3+side);
        fore=pose==='book'?-1.623:pose==='work'?-.84:-.95+typing;
        spread=.018;turn=-side*(.121+.041*beat);
        if(p.regular==='serve'){arm=-.504;fore=-1.183;turn=0}
      }
      if(pose==='weights'){arm=-.153;fore=-1.34-1.079*sin(phase*2.3+side*1.55)}
      if(balance){
        arm=-.047;fore=-.239;
        spread=pose==='balance'?1.53+.16*sin(phase*.848):2.138+.755*sin(phase*.89);
      }
      if(stretch){arm=-.196;fore=-.18;spread=right?2.783+.107*beat:.284}
      if(pose==='stretch'){arm=-.08;fore=-.31;spread=2.62+.11*beat}
      if(pose==='paint'||pose==='reach'){
        arm=right?-1.513-.484*gesture+.123*beat:-.212;fore=right?-.311-.431*lean:-1.04;
        spread=right?.104+.12*sin(phase*2.448):.068;
        turn=right?-.214+.36*sin(phase*1.49):0;
      }
      if(cue){
        arm=right?.59-.462*strike:-1.63;fore=right?-1.653-.086*beat:-.221;spread=.074;
      }
      if(pose==='jam'){
        arm=-1.134+.163*beat;fore=-1.094+.401*sin(phase*4.1+side*.25);spread=.072;
      }
      if(seated&&['sit','listen','sigh','discuss','brief','sip'].includes(pose)){
        arm=-.153-.026*beat;fore=-1.118+.102*beat;spread=.082;turn=-side*.239;
      }
      if(!d&&['talk','brief','hesitate','point','discuss'].includes(pose)&&right){
        arm=pose==='point'?-1.94:-.256-.692*gesture;fore=pose==='point'?-.181:-.731-.831*gesture+.213*sin(phase*3.41);
        spread=.093+.174*gesture;turn=-.192+.232*sin(phase*1.23);
        twist=gesture*1.16;
      }
      if(pose==='cards'){
        arm=right?-.37-.79*lean:-.37;fore=right?-1.59+.76*lean:-1.787;
        turn=-.294*side;spread=.059;
      }
      if(d&&!carry&&pose!=='book'&&pose!=='cards'&&!(p.folder&&!right)&&
          !(right&&['phone','check','sip'].includes(pose))){
        // Independent arm timing. The lead hand opens on a stressed syllable;
        // the free hand stays close to the tabletop while the other answers.
        if(seated){
          restOrGesture(p,limb,d,lounger,cupChair,phase);
          if(right&&p.cup)p.cup.visible=false;
          if(right&&p.cell)p.cell.visible=false;
          if(right&&p.brush)p.brush.visible=false;
          if(!right&&p.cards)p.cards.visible=false;
          continue;
        }
        const lead=d.main===side,lift=lead?d.sweep:d.other,point=lead?d.beat:0;
        arm=-.09-.634*lift;fore=-.317-1.674*lift+.131*point;
        spread=.074+.112*lift;turn=-side*(.104+.294*lift);
        twist=side*.878*lift;
        tilt=side*(.065+.291*point);
        curl=.25-.196*lift+.067*sin(phase*1.352+side);
      }
      if((pose==='phone'||pose==='check'||pose==='sigh')&&right){
        arm=pose==='sigh'?-.948:-.562-.099*beat;fore=pose==='sigh'?-2.01:-1.713-.249*beat;turn=-.443;spread=.055;
      }
      if(sleeping){arm=right?.32:-.32;fore=right?-1.04:-1.56;spread=right?.075:.047}
      if(pose==='cart'||carry){arm=-.449;fore=-.991;turn=carry?-side*.149:0;spread=0}
      if(patrol&&right){arm=-.38;fore=-1.17;spread=.039}
      upper.rotation.set(arm,turn,side*spread,'YXZ');elbow.rotation.x=fore;
      hand.rotation.set(wrist,twist,tilt);
      const gripping=carry||running||pose==='weights'||pose==='cart'||right&&['check','phone','sip','coffee','paint','patrol'].includes(pose);
      fingers.rotation.z=-side*(gripping?1.24:walking?.35+.091*swing:curl);
      if(right&&p.cup){
        p.cup.visible=pose==='coffee'||pose==='sip';
        if(p.cup.visible)holdCup(p,p.limbs[1],sip,bend,phase);
      }
      if(right&&p.cell){p.cell.visible=pose==='check'||pose==='phone';p.cell.rotation.x=-arm-fore-bend-.456}
      if(!right&&p.cards){p.cards.visible=pose==='cards';p.cards.rotation.x=-arm-fore-bend-.492}
      if(right&&p.brush){p.brush.visible=pose==='paint';p.brush.rotation.x=-arm-fore-bend+.877}
    }
    if(p.tray){p.tray.visible=pose==='work';p.tray.rotation.x=-bend;p.tray.position.y=.263+beat*.039}
    if(p.book){
      p.book.rotation.x=-.497+.097*beat;p.book.rotation.y=.117*sin(phase*.713);
      p.book.position.y=.337+.016*breathe;
    }
    if(p.folder)p.folder.visible=['talk','brief','paint','hesitate'].includes(pose);
    if(p.book)p.book.visible=pose==='book';
    if(p.parcel)p.parcel.visible=carry;
    if(p.weights)for(const weight of p.weights)weight.visible=pose==='weights';
    if(p.cue){p.cue.visible=pose==='cue';p.cue.position.z=.009+.192*strike+.045*beat;p.cue.position.y=1.063/p.stature;}
    if(p.torch){
      const {mount,pool,material}=p.torch;
      mount.visible=pool.visible=patrol;
      mount.rotation.y=.25*sin(phase*2.39);pool.position.x=.24+2.6*sin(mount.rotation.y);
      material.uniforms.phase.value=s;
    }
  }
  const shiftSeed=Math.floor(Math.random()*97);
  function update(tHours,seconds){
    const t=min(480,max(0,(tHours-18)*60+1e-6)),lift=liftAt(t);
    for(const p of people){
      const {path,root}=p;
      let k=0;
      while(k+1<path.length&&path[k+1].t<=t)k++;
      const a=path[k], b=path[k+1]||a;
      const u=a===b?0:clamp((t-a.t)/(b.t-a.t));
      const moving=b!==a&&(a.x!==b.x||a.z!==b.z||a.f!==b.f);
      const riding=moving&&b.mode==='lift', stairs=moving&&b.mode==='stair',walking=moving&&!riding;
      const level=riding?lift.level:mix(a.f,b.f,u);
      p.transit=p.journeys.find(j=>t>=j.start&&t<j.end);
      p.riding=riding;p.boarding=walking&&b.mode==='board';p.alighting=walking&&b.mode==='alight';
      p.inCar=p.transit?.kind==='lift'&&t>=p.transit.start+2.86&&t<=p.transit.end-1.716;
      // A new shift varies the small unscripted moments, but revisiting a time
      // during the same shift always restores the same pose and thought.
      let action=a.action;
      if(!moving&&p.guest){
        const interval=(t+p.id*2.721)%(17+p.id%11);
        if(action==='write'&&interval<2.7)action=p.id%3?'stretch':'glimpse';
        else if(action==='discuss'&&interval<6.48)action='listenIn';
        else if(action==='explain'&&interval<5.102)action='glimpse';
        else if(action==='chat'&&interval<3.17)action='look';
        else if(action==='paintCanvas'&&interval<4.56)action='look';
        else if(action==='browseShelf'&&interval<5.211)action='check';
      }
      if(!moving&&['coding','compile','note','finish'].includes(action)){
        const m=t+p.id*7.317+shiftSeed;
        const pick=(Math.floor(m/23)*7+p.id*11+shiftSeed)%9;
        if(m%23<2.95&&pick<4)action=['stretch','glimpse','stretch','yawn'][pick];
      }
      const [act,icon,label,thought,event=-1]=actions[action];
      const patrol=p.id===0&&t>=360&&t<465,carry=act==='carry';
      const pose=walking?(p.id===20?'cart':'walk'):act;
      p.floor=Math.round(level);
      p.walking=walking;p.onStairs=stairs;
      p.effort=walking?min(a.moved&&a.mode===b.mode?1:smooth(t-a.t,0,.244),
        path[k+2]?.moved&&path[k+2].mode===b.mode?1:smooth(b.t-t,0,.244)):1;
      p.active=root.visible=a.action!=='off';
      p.fatigue=Math.round(min(99,max(2,9+(p.id*11)%23+t*.146+sin(p.id+t*.06)*4-
        (p.id===0?29:0)-(act==='sleep'?(t-397)*.49:0))));
      p.event=patrol?6:moving||act==='patrol'?-1:event;
      const mark=f=>f===9?'RF':(Math.round(f)+1)+'F';
      const trip=p.transit;
      p.state=trip?.kind==='lift'?(p.boarding?'Boarding':p.alighting?'Stepping out':b.mode==='through'?'Stopping':p.inCar?'Elevator':'Waiting for the elevator')+' · '+mark(trip.from)+' → '+mark(trip.to):
        stairs?(patrol?'Patrol':'Spiral stairs')+' · '+(b.f>a.f?'Going up':'Going down')+' → '+mark(b.f):walking&&p.id!==20?'Walking':label;
      p.icon=patrol?'🔦':trip?.kind==='lift'?'↕️':walking&&p.id!==20?'🚶':icon;
      const alternatives=thought.split('/');
      p.thought=riding?'The doors should open soon.':stairs&&!patrol?'Almost there.':
        walking&&p.id!==20&&!patrol&&!carry?'Time for a quick break.':alternatives[(Math.floor(t/7)+shiftSeed+p.id)%alternatives.length];
      if(!p.active)continue;
      let yaw=a.yaw*rad;
      p.slope=Math.sign(b.f-a.f);
      if(stairs){
        p.radius=p.slope<0?1.898:1.365;
        root.position.copy(stairPos(level,p.radius));
        yaw=level*TAU+(p.slope<0?pi:0);
        p.stride=(level*p.slope*treads+.5)*.5;
      }else{
        const x=mix(a.x,b.x,u),z=mix(a.z,b.z,u);
        const deck=a.action==='jog'?.411:['class','stretchMat','yoga'].includes(a.action)?.058:0;
        const nextDeck=b.action==='jog'?.411:['class','stretchMat','yoga'].includes(b.action)?.058:0;
        const height=deck>nextDeck?mix(deck,nextDeck,smooth(t-a.t,.16,.638)):mix(deck,nextDeck,smooth(t-b.t,-.61,-.13));
        root.position.set(x,level*H+height,z);
        if(walking)yaw=b.heading;
        if(p.id===20&&p.alighting)yaw=pi/2;
        p.stride=mix(a.cycles,b.cycles,u);
        p.span=b.span;
      }
      const prev=path[k-1]||a;
      let from=a.moved?a.heading:prev.yaw*rad;
      if(p.id===20&&a.mode==='alight')from=pi/2;
      if(!riding){
        const duration=min(stairs?.44:walking?.325:p.inCar?.733:.435,(b===a?.55:b.t-a.t)*.87);
        yaw=from+Math.atan2(sin(yaw-from),cos(yaw-from))*smooth(t-a.t,0,duration);
      }
      p.anticipate=0;
      if(walking&&!stairs){
        const next=path[k+2];
        const lead=next?.moved&&next.mode==='walk'?next.heading:b.heading;
        const delta=lead-b.heading;
        const ahead=b.heading+Math.atan2(sin(delta),cos(delta))*smooth(t-b.t,-.348,0);
        p.anticipate=max(-.51,min(.51,Math.atan2(sin(ahead-yaw),cos(ahead-yaw))*.416));
      }
      p.seat=seatAt(a)?1:0;
      if(walking){
        p.seat=seatAt(a)?1-smooth(t-a.t,0,.32):seatAt(b)?smooth(t-b.t,-.367,0):0;
      }
      if(!walking&&seatAt(a)&&!a.moved&&k>0&&!seatAt(path[k-1]))p.seat=smooth(t-a.t,0,.367);
      root.rotation.y=yaw;
      p.pose=pose;p.carry=carry;p.patrol=patrol;
    }
    converseAtTables(seconds);
    animateStreet(seconds);
    for(const p of people)if(p.active)animate(p,p.pose,seconds,p.walking,p.onStairs,p.carry,p.patrol);
    // At crossings a walker gives way laterally. Do not push seated people
    // out of a chair or move anyone inside the lift. No time history is used,
    // so dragging the clock back yields the same footfall and position.
    for(const p of people){
      if(!p.active||!p.walking||!p.guest||p.inCar||p.boarding||p.alighting)continue;
      const pos=p.root.position;
      const yaw=p.root.rotation.y,xx=cos(yaw),zz=-sin(yaw);
      for(const other of people){
        if(!other.active||p===other||Math.abs(p.floor-other.floor)>1)continue;
        const a=other.root.position,dx=pos.x-a.x,dz=pos.z-a.z;
        if(abs(dx)>.68||abs(dz)>.68||abs(a.y-pos.y)>.67)continue;
        const forward=dx*zz-dz*xx,lateral=dx*xx+dz*zz;
        const fade=1-smooth(abs(forward),.17,.665);
        const gap=.474-abs(lateral);
        if(fade<=0||gap<=0)continue;
        const sign=abs(lateral)>.024?Math.sign(lateral):(p.id<other.id?1:-1);
        const shift=fade*gap*sign*(other.walking&&other.guest?.61:1);
        pos.x+=shift*xx;pos.z+=shift*zz;
        if(p.onStairs){
          const r=Math.hypot(pos.x-spiralX,pos.z-spiralZ);
          const ratio=min(2.057,max(1.238,r))/r;
          pos.x=spiralX+(pos.x-spiralX)*ratio;pos.z=spiralZ+(pos.z-spiralZ)*ratio;
        }
      }
    }
    lift.guardLevel=people[0].root.position.y/H;
    lift.lightsOffAbove=t<360?9:t>=465?0:Math.ceil(lift.guardLevel);
    return lift;
  }
  update(18,0);
  return {people,events,update,journeys};
}
