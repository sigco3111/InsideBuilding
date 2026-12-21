// Small repeated parts share geometry and are batched in the containing room.
const leafInk=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.68,side:THREE.DoubleSide,vertexColors:true});
function leafSpray(g,x,y,z,size,pattern=0){
 const stem=group(g,x,y,z);stem.scale.setScalar(size);
 const blade=geo('curved-leaf'+pattern,()=>{
   const data=[],tri=[],colors=[],a=new THREE.BufferGeometry();
   for(let k=0;k<=6;k++){
     const t=k/6,r=.155*Math.pow(Math.sin(t*Math.PI),.75)+.003;
     for(let i=0;i<3;i++){
       data.push((i-1)*r,1.05*t-t*t*.82+(i===1?.016:0),t*.726);
       const v=(i===1?.97:i===0?.86:.59)*(.59+.52*t);
       const c=new THREE.Color([0x59933e,0x47834b,0x578844][pattern]).multiplyScalar(v);
       colors.push(c.r,c.g,c.b);
       if(k&&i<2){const j=3*k+i;tri.push(j-3,j,j-2,j-2,j,j+1)}
     }
   }
   a.setAttribute('position',new THREE.Float32BufferAttribute(data,3));a.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
   a.setIndex(tri);a.computeVertexNormals();return a;
 });
 const n=pattern===0?10:19;
 for(let j=0;j<n;j++){
   const t=j/n,a=2.4*j+x+z, len=pattern===0?.56+t*.42:.86+.18*Math.sin(2*j);
   const start=pattern===0?0:t*(pattern===1?.72:1);
   const node=group(stem,0,start,0,a);
   model(node,blade,0,0,0,len*(pattern===2?.6:1),len,len,leafInk).rotation.x=.23-.97*t;
   if(j%3===0)rod(node,0,-.04,0,0,.178,.094,.012,0x76873c);
 }
}
function makeBilliards(pool){
 const balls=group(pool);balls.userData.dynamic=true;
 const paint=[0xfffcde,0xf5b926,0xad231f,0x1445ab,0x401d73,0x10814a,0xe68227,0x14121c,0xf2eed4,0xc91c22,0xf9c847,0x163877];
 const points=[[.04,.58],[.12,-.13],[-.46,-.42],[.89,.62],[-.86,.15],[1.56,-.6],[.91,-.54],[-1.44,.37],[-1.1,-.63],[1.66,.26],[.13,-.67],[-1.6,-.08]];
 const moving=[];
 for(const [i,[x,z]] of points.entries()){
   const b=group(i<2?balls:pool,x,.998,z);
   ball(b,0,0,0,.069,.069,.069,paint[i]);
   ball(b,-.015,.051,.038,.025,.015,.018,0xffffec);
   shade(b,0,-.089,0,.2,.22);
   if(i<2)moving.push(b);
 }
 return (seconds,h)=>{
   // Shared time curve with the player's forward stroke, collision and rail bounce.
   const t=(h-18)*60,active=t<73||t>=85&&t<123||t>=137&&t<176;
   const cycle=active?seconds%8:0;
   const forward=smooth(cycle,2.02,2.44),rebound=smooth(cycle,2.42,3.22);
   const drift=1-Math.pow(1-clamp((cycle-2.42)/1.85,0,1),2);
   const settle=1-smooth(cycle,6,7.96);
   moving[0].position.set(.04+settle*(forward*.049-rebound*.481),.998,.58+settle*(-.58*forward+.14*rebound));
   moving[1].position.set(.12+1.22*drift*settle,.998,-.13-Math.min(.68,drift*1.74,1.36-drift*1.07)*settle);
 };
}

function furnish(floors,helpers){
 const {B,C,E,R,G,S,PI,inks,choose,rnd,glow,orange,brass,black,oak,brown,white,blue,steel,night,leather,terracotta,dynamic,texture,face,plaque,art,screen,books,pot,pendant,mug,lamp,table,chair,desk,sofa,wall,plaster,papers,rug,bar,espresso}=helpers;
 let f,g;
 const ticks=[],ivory=0xffdfab,amber=0xffb252;
 const room=i=>{f=i-1;g=floors[f]};
 const light=(x,y,z,r,h,power=1,color=ivory,direction=0)=>localGlow(f,x,y,z,r,h,color,power,direction);
 function pendantRow(z,xs,y=2.74,r=.28){for(const x of xs)pendant(g,x,z,y,r)}
 function lantern(a,x,y,z){
   C(a,x,y+.019,z,.123,.135,.038,brass);
   C(a,x,y+.137,z,.092,.122,.226,'warm',10);
   C(a,x,y+.26,z,.084,.092,.029,brass);
   halo(a,x,y+.152,z,.79);
 }
 function pile(a,x,y,z,num=3,rot=0){
   S(a,x,y-.019,z,.801,.496);
   const p=G(a,x,y,z,rot);
   for(let i=0;i<num;i++){
     const book=G(p,0,i*.067,0,rnd()*.19-.09),m=choose(inks);
     B(book,0,.034,0,.461,.056,.288,0xe7dbb8);
     for(let s of [0,.059])B(book,0,.005+s,0,.48,.01,.303,m);
     B(book,0,.034,.15,.48,.067,.015,m);B(book,.083,.039,.159,.11,.013,.004,0xf5cd7b);
   }
 }
 function openBook(a,x,y,z,yaw){
   const p=G(a,x,y,z,yaw);
   for(let s of [-1,1]){
     const sheet=G(p,.123*s,.038,0);sheet.rotation.z=s*.136;
     B(sheet,0,0,0,.253,.04,.344,white);
     B(sheet,0,-.022,0,.259,.012,.354,0x85402f);
     for(let j=-3;j<=3;j++)B(sheet,0,.022,j*.034,.172-(j===3?.05:0),.003,.007,0x845840);
   }
 }
 function planter(a,x,y,z,scale=.8){
   const p=G(a,x,y,z);p.scale.setScalar(scale);
   C(p,0,.19,0,.238,.168,.376,0xf1d9a6);
   C(p,0,.385,0,.25,.239,.06,0x9e6845);
   C(p,0,.419,0,.21,.211,.02,brown);
   leafSpray(p,0,.42,0,.76);
 }
 function flowers(a,x,y,z){
   S(a,x,y-.02,z,.424,.422);
   C(a,x,y+.103,z,.092,.105,.206,0xa3c8b5);
   for(let k=0;k<6;k++){
     const px=x+.113*Math.sin(2.4*k),pz=z+.093*Math.cos(2.4*k),h=y+.315+(k%3)*.066;
     R(a,x,y+.142,z,px,h,pz,.008,0x466743);
     E(a,px,h,pz,.05,.046,.044,[0xffdeb0,0xdf8256,0xf5ac38][k%3]);
     for(let j=0;j<4;j++)E(a,px+.049*Math.cos(j*1.57),h+.009,pz+.049*Math.sin(j*1.57),.034,.037,.035,[0xffdeba,0xdc7146,0xffb548][k%3]);
     E(a,px,h+.044,pz,.032,.017,.034,0xa1532b);
   }
 }
 function water(a,x,y,z){
   C(a,x,y+.115,z,.055,.062,.23,0x669ea3);
   C(a,x,y+.256,z,.033,.052,.056,0x7aabb5);
   C(a,x,y+.301,z,.028,.028,.045,steel);
   C(a,x,y+.114,z,.064,.064,.078,0xe7e2c1);
 }
 function laptop(a,x,y,z,ang,mode='code'){
   const p=G(a,x,y,z,ang);
   rounded(p,0,.034,0,.833,.051,.51,steel);
   B(p,0,.063,.002,.739,.009,.273,black);
   for(let j=0;j<4;j++)B(p,0,.071,j*.054-.088,.684,.009,.017,0xa9b6c3);
   B(p,0,.062,.193,.251,.01,.096,0xb8c2d1);
   const lid=G(p,0,.064,-.229);lid.rotation.x=-.17;
   rounded(lid,0,.254,0,.833,.514,.041,black);
   face(lid,0,.262,.027,.783,.456,monitorMap(mode));
   B(lid,0,.247,-.027,.075,.064,.013,'whiteGlow',.18);
 }
 function monitorMap(mode){
   return texture('notebook-'+mode,512,300,(c,w,h)=>{
     const light=mode!=='code';
     c.fillStyle=light?'#e6f3f5':'#13243e';c.fillRect(0,0,w,h);
     c.fillStyle=light?'#35969a':'#295488';c.fillRect(0,0,91,h);c.fillRect(0,0,w,24);
     for(let j=0;j<9;j++){
       c.fillStyle='#b5dee0';c.fillRect(12,40+j*26,62,8);
       if(light){c.fillStyle=j%2?'#faba43':'#52b9c2';c.fillRect(120+42*j,257,32,-45-rnd()*161)}
       else for(let k=0;k<2;k++){c.fillStyle=choose(['#7ce8ff','#ffc286','#e599c9','#83d9bd']);c.fillRect(109+36*rnd(),35+(j*2+k)*14,44+rnd()*279,5)}
     }
   },1.21);
 }
 function pencils(a,x,y,z){
   C(a,x,y+.082,z,.087,.072,.164,0x3d5667);
   for(let i=0;i<6;i++)R(a,x,y+.052,z,x+.104*Math.sin(i*1.82),y+.289+.106*rnd(),z+.101*Math.cos(i*1.82),.012,inks[i]);
 }
 function dish(a,x,y,z,cake=false){
   S(a,x,y-.02,z,.563,.582);
   C(a,x,y+.026,z,.194,.131,.042,'paper',20);
   if(cake){
     C(a,x,y+.112,z,.123,.119,.154,0xda8846);
     C(a,x,y+.177,z,.126,.131,.072,'cream');
     E(a,x+.011,y+.235,z,.043,.039,.043,0xcd3036);
   }else{
     studio(a,'croissant',x,y+.039,z,'cream',Math.sin(x+z)*.65);
   }
 }
 function setting(a,x,y,z,angle,coffee=false){
   const p=G(a,x,y,z,angle);
   dish(p,0,0,0,coffee);
   mug(p,.297,.004,-.093,coffee?0x45726c:white);
   R(p,-.234,.014,-.123,-.234,.014,.116,.012,steel);
   E(p,-.234,.022,.126,.027,.013,.049,steel);
 }
 function bistro(x,z,r,yaw,m=oak){
   const a=G(g,x,0,z,yaw);
   S(a,0,0,0,2*r+1,2*r+1);
   C(a,0,.068,0,.304,.373,.088,black,16);
   C(a,0,.45,0,.062,.09,.73,black);
   C(a,0,.785,0,r-.026,r-.07,.065,brass,24);
   C(a,0,.842,0,r,r,.08,m,48);
   C(a,0,.782,0,r+.006,r-.034,.043,brown,48);
   for(let s of [-1,1]){
     chair(a,s*(r+.377),0,-s*PI/2,s<0?leather:0x375366);
     setting(a,s*r*.568,.885,0,s*PI/2,s===1);
   }
   flowers(a,0,.884,-.034);return a;
 }
 function pinboard(a,x,y,z,w,h,rot=0){
   const p=G(a,x,y,z,rot);
   B(p,0,0,0,w+.12,h+.13,.064,brown);
   const map=texture('mapping'+f,1024,512,(c,w,h)=>{
     c.fillStyle='#dbd2c0';c.fillRect(0,0,w,h);
     c.lineWidth=3;c.font='bold 36px Arial';c.fillStyle='#284445';c.fillText(['STUDIES','BOOK  FAIR','STUDIO','SPRINT   12','LEAGUE','BOOK  CLUB','IDEAS','WEEKLY','MOODBOARD'][f],34,57);
     for(let i=0;i<24;i++){
       const x=64+i%6*154+rnd()*65,y=99+Math.floor(i/6)*111+rnd()*27;
       if(i%6!==5){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+65,y-98,x+125,y+137,x+170,y+15);c.strokeStyle='#ac9c8d';c.stroke()}
       c.save();c.translate(x,y);c.rotate((rnd()-.5)*.32);
       c.fillStyle=choose(['#d8a62d','#bd564a','#b9b1a0','#5a9386','#d3b438','#789dbe']);c.fillRect(-28,0,78,55);
       c.fillStyle='#654c44';c.fillRect(-24,6,46,6);for(let k=0;k<4;k++)c.fillRect(-24,19+k*7,23+36*rnd(),2);
       c.restore();
     }
   },.035);
   face(p,0,0,.042,w,h,map);B(p,0,-h*.52,.07,w*.7,.044,.122,steel);
   for(let i=0;i<3;i++)B(p,i*.256,-h*.52+.05,.102,.195,.043,.045,inks[i]);
 }
 function panel(x,z,w,h=3.78,m=0xe0c8a9){
   B(g,x,h*.5,z,w,h,.128,m);
   B(g,x,.094,z+.089,w,.184,.086,brown);
   B(g,x,h-.161,z+.097,w,.153,.107,brown);
   B(g,x,h-.27,z+.123,w-.075,.029,.055,'warm');
   for(const side of [-1,1])B(g,x+side*w*.5,h*.5,z,.076,h,.186,black);
 }
 function pictureLamp(x,z,y=3.27){
   R(g,x,y,z,x,y+.041,z+.364,.029,brass);
   C(g,x,y-.052,z+.336,.076,.168,.191,black,14);
   C(g,x,y-.154,z+.337,.159,.142,.034,'warm');
   halo(g,x,y-.14,z+.382,.891);
   light(x,y-.122,z+.24,1.37,3.12,.916,0xffd08c,1);
 }
 function floorLamp(x,z){
   C(g,x,.063,z,.246,.266,.093,black,16);R(g,x,.062,z,x,1.94,z,.026,brass);
   C(g,x,1.918,z,.267,.43,.467,lit(0xf0b86d,.34),18);
   C(g,x,1.679,z,.428,.427,.032,brass,18);
   C(g,x,1.662,z,.399,.399,.039,'warm',18);
   E(g,x,2.201,z,.069,.097,.069,brass);halo(g,x,1.774,z,1.55);
   light(x,1.829,z,1.92,2.4,.95,0xffbe66);
 }
 function boardStand(x,z,rot,theme){
   const a=G(g,x,0,z,rot);
   for(const s of [-1,1])R(a,.529*s,.015,.157,.087*s,2.236,-.19,.041,oak);
   R(a,0,.042,-.666,0,2.13,-.124,.042,brown);
   B(a,0,.642,.112,1.243,.068,.19,brown);
   art(a,0,1.333,.062,1.048,1.228,theme);
   B(a,0,2.06,-.055,.305,.071,.167,brass);
   S(a,0,0,0,1.366,1.026);
 }
 function pendantBar(x,z,w){
   const a=ceilings[f];
   for(const s of [-1,1])R(a,x+s*w*.343,3.82,z,x+s*w*.343,2.704,z,.013,black);
   B(a,x,2.701,z,w,.105,.23,black);B(a,x,2.631,z,w-.037,.048,.203,'whiteGlow');
   for(const s of [-1,0,1])light(x+s*w*.333,2.592,z,1.667,3.09,1.38,0xffebcc,1);
 }
 function sweets(x,z,w,yaw){
   const a=G(g,x,0,z,yaw);
   bar(a,0,0,w);
   for(let j=0;j<2;j++){
     const height=1.141+j*.344;
     B(a,0,height,0,w,.036,.831,white);
     B(a,0,height+.046,.424,w,.077,.049,brass);
     B(a,0,height+.073,.45,w-.041,.016,.014,'warm');
     const n=Math.floor(w/.451);
     for(let i=0;i<n;i++){
       const xx=(i+.5)*w/n-w/2;
       dish(a,xx,height+.026,.094,(i+j)%2===0);
       E(a,xx,height+.141,-.234,.177,.106,.119,[0xb76931,0xecaf5c,0xd19256][i%3]);
       B(a,xx,height+.126,.4,.218,.097,.023,'paper').rotation.x=-.31;
       B(a,xx,height+.129,.415,.131,.022,.009,0x5e3724);
     }
   }
   B(a,0,1.497,.466,w,.743,.031,'glass');B(a,0,1.869,.02,w,.035,.916,'glass');
   for(const s of [-1,1]){
     B(a,s*w*.492,1.502,.461,.046,.775,.066,brass);
     B(a,0,1.862,s*.447,w,.064,.048,brown);
   }
   light(x,1.567,z,w*.71,1.32,.77,0xffbd68);
 }
 // A fresh-water display with individually swimming fish, bubbles and small plants.
 function aquarium(x,z,w){
   const a=G(g,x,0,z);
   const sea=texture('water',768,480,(c,W,J)=>{
     const grad=c.createLinearGradient(0,0,0,J);
     for(const [n,col] of [[0,'#29ddff'],[.25,'#02539a'],[.77,'#061e52'],[1,'#0b736f']])grad.addColorStop(n,col);
     c.fillStyle=grad;c.fillRect(0,0,W,J);
     for(let i=0;i<15;i++){
       const x=rnd()*W;c.fillStyle='#85fffd16';c.beginPath();c.moveTo(x,0);c.lineTo(x+49,0);c.lineTo(x-85,J);c.lineTo(x-191,J);c.fill();
     }
     for(let i=0;i<190;i++){
       c.strokeStyle='#a2fbff52';c.lineWidth=1.8;c.beginPath();c.arc(rnd()*W,rnd()*J,1+5*rnd(),0,TAU);c.stroke();
     }
   },.54);
   S(a,0,.01,0,w+.64,1.4);
   B(a,0,.452,0,w,.886,1.08,brown);
   for(let k=-1;k<=1;k++)B(a,k*w*.323,.486,.548,w*.31,.732,.029,oak);
   B(a,0,.901,0,w+.05,.117,1.116,black);B(a,0,2.945,0,w+.08,.147,1.12,black);
   face(a,0,1.916,-.488,w,1.944,sea);
   for(const s of [-1,1]){
     B(a,w*.5*s,1.91,0,.021,2,1.074,'glass');
     B(a,w*.5*s,1.909,.528,.063,2,.062,black);
   }
   B(a,0,1.915,.52,w,1.96,.032,'glass');B(a,0,2.847,0,w-.087,.033,1,'cyanGlow');
   B(a,0,.957,0,w,.056,1.028,0x97b0a1);
   for(let i=0;i<41;i++){
     const u=(rnd()-.5)*(w-.36),v=(rnd()-.5)*.671;
     E(a,u,1.02,v,.156,rnd()*.119+.06,.117,choose([0x455857,0x7f7c5c,0xd8caa6]));
     if(i%7===0)leafSpray(a,u,1.03,v,.38+.23*rnd());
   }
   const shoal=dynamic(G(a));
   for(let k=0;k<9;k++){
     const fish=G(shoal,0,0,(rnd()-.5)*.45), color=choose([0xf29c39,0xffe0ab,0xf45f39,0x48dddb]);
     E(fish,0,0,0,.134,.074,.043,color);
     E(fish,-.037,0,0,.028,.081,.046,0xffe4ac);
     const tail=E(fish,-.142,0,0,.053,.083,.019,color);
     for(let s of [-1,1])E(fish,.078,.019,s*.035,.018,.018,.011,night);
     const offset=rnd()*TAU,rate=.31+.21*rnd();
     ticks.push(t=>{
       const p=t*rate+offset;
       fish.position.x=Math.sin(p)*(w/2-.259);
       fish.position.y=1.46+(k%4)*.315+.079*Math.sin(1.9*p);
       fish.rotation.y=Math.atan2(.226*Math.sin(p),Math.cos(p));
       tail.rotation.y=.69*Math.sin(t*9.8+offset);
     });
   }
   light(x,1.92,z+.446,2.4,2.47,1.049,0x23d4ff);
 }

 // Lobby • mullions, a side pastry window and the inhabited strip near the street.
 room(1);
 const shop=G(ceilings[0],0,0,4.985);
 for(let x of [-7.8,-6.15,-4.44,-2.78,-1.23,1.69,3.31,5.05,6.59,7.93]){
   B(shop,x,1.943,0,.087,3.884,.14,black);
   B(shop,x,.223,.073,.089,.396,.038,brass);
 }
 for(const [x,w] of [[-4.52,6.55],[4.82,6.21]]){
   B(shop,x,3.079,0,w,.104,.117,black);
   B(shop,x,.153,0,w,.285,.127,brown);
   B(shop,x,3.41,0,w,.53,.026,'glass');
   B(shop,x,3.137,.088,w,.039,.027,glow);
 }
 for(let i=0;i<2;i++){
   const x=-7.08+i*.732;
   for(let j=0;j<5;j++){
     B(g,x,.44+j*.48,4.013,.668,.38,.269,choose(inks));
     B(g,x,.459+j*.48,4.162,.516,.158,.028,'paper');
   }
 }
 books(g,-6.644,3.68,2.231,3.241);
 // The entrance remains open between the bays, leaving a clear cleaning route.
 B(shop,.22,3.348,.018,2.844,.661,.284,black);
 plaque(shop,.22,3.347,.186,2.62,.52,'I N S I D E','','#1b2c34','#ffc874',1.33);
 for(const x of [-.91,1.33]){
   B(shop,x,1.526,.052,.058,3.07,.067,brass);
   B(shop,x,1.509,.092,.035,2.894,.036,'warm');
 }
 sweets(5.789,3.429,2.71,0);
 plaque(ceilings[0],5.765,2.817,3.704,2.773,.711,'BREAK & PLAY','','#583725','#ffd78c',2.31);
 for(const x of [4.594,6.919])R(ceilings[0],x,3.8,3.704,x,3.12,3.704,.025,black);
 pendantRow(2.12,[2.541,3.705],2.824,.239);
 planter(g,-5.916,1.114,1.815,.54);flowers(g,-2.509,1.109,1.644);
 C(g,-2.887,1.154,1.845,.109,.127,.088,brass);
 E(g,-2.887,1.215,1.845,.039,.042,.039,black);
 floorLamp(2.371,-2.63);
 table(g,4.494,-1.546,2.45,.804,.465,brown);pile(g,4.181,.469,-1.594);flowers(g,5.155,.469,-1.53);
 water(g,-5.067,1.109,1.482);
 pictureLamp(-4.762,-4.483);pictureLamp(3.278,-4.562);
 light(.21,2.796,2.631,2.56,3.794,1.55,0xffd194,1);
 light(3,1,4.762,2.469,3.573,.92,0xffc382);
 light(-3,1,4.742,2.591,3.573,.85,0xffc382);
 // Bookshop • long communal bench, illuminated corner counter, price cards.
 room(2);
 table(g,-3.855,3.554,4.21,1.041,.821,brown);
 for(const x of [-5.05,-2.723]){
   chair(g,x,2.616,0,0x364a59,true);
   laptop(g,x,.823,3.631,PI+.137,x<-3?'code':'data');
   mug(g,x+.587,.826,3.402);papers(g,x-.563,.835,3.768);
   lamp(g,x-.739,.82,3.354);
 }
 pile(g,-3.905,.826,3.413,5,.24);planter(g,-4.069,.822,3.864,.39);
 pendantRow(3.489,[-5.133,-2.709],2.785,.257);
 pile(g,-2.35,.822,.592,1);openBook(g,-3.152,.824,.695,PI);
 boardStand(-.254,1.297,.41,3);
 // Return display wraps around the counter's right end.
 sweets(6.145,2.889,2.21,PI/2);
 for(let i=0;i<6;i++){
   const xx=1.415+i*.89;
   B(g,xx,1.109,1.716,.247,.143,.034,'paper').rotation.x=-.18;
   B(g,xx,1.114,1.739,.149,.027,.009,brown);
 }
 for(let j=0;j<2;j++)for(let x of [1.19,2.067,2.94,3.817,4.694,5.571,6.448])
   B(g,x,.954+j*.328,1.693,.039,.042,.039,brass);
 for(let x of [1.214,6.078])R(g,x,1.606,1.693,x,1.654,1.693,.031,black);
 B(g,3.676,1.647,1.697,5.367,.033,.028,'warm');
 panel(3.54,-1.88,6.14,3.77,0x855335);
 for(let j=0;j<3;j++){
   B(g,3.553,.99+j*.672,-1.669,5.976,.091,.41,oak);
   B(g,3.553,1.041+j*.672,-1.479,5.922,.025,.046,glow);
   for(let k=0;k<11;k++){
     const a=G(g, .949+k*.521,1.069+j*.672,-1.562);
     if((k+j)%3){
       C(a,0,.154,0,.142,.126,.311,choose(inks));
       C(a,0,.332,0,.143,.153,.051,brass);
       B(a,0,.153,.142,.19,.122,.021,white);
     }else{
       for(let p=0;p<3;p++)E(a,(p-1)*.115,.173,.016,.076,.25,.08,0xe0a35e).rotation.z=(p-1)*.203;
       B(a,0,.07,.016,.385,.148,.268,brown);
     }
   }
 }
 plaque(g,3.56,3.111,-1.764,5.845,.589,'PÂTISSERIE   •   BAKERY','','#4a2b1c','#ffda96',1.21);
 pictureLamp(1.263,-1.462,3.046);pictureLamp(5.766,-1.462,3.046);
 light(4.073,1.339,1.738,3.12,1.992,.734,0xffc069);
 pot(g,.079,-1.617,.95);
 // Gym • a moving treadmill belt, kettlebells and a towel bench.
 room(3);
 for(let i=0;i<3;i++){
   const unit=G(g,.034+i*1.582,0,-.306,-.09);
   const belt=dynamic(G(unit));
   for(let j=0;j<6;j++)B(belt,0,.404,-1.323+j*.438,.818,.006,.032,0x767c85);
   ticks.push((t,h)=>{belt.position.z=h<21.6&&i!==1?(t*(1.56+i*.138))%.438:0});
   for(let s of [-1,1])B(unit,s*.485,.399,.012,.025,.024,2.81,0xc8b069);
   water(unit,-.466,1.417,-.983);
   light(.08+i*1.56,1.48,-.72,1.373,1.611,.74,0x83dfff);
 }
 S(g,-.121,.004,3.104,2.256,.801);
 for(let x of [-.95,.82]){
   B(g,x,.186,3.114,.094,.37,.397,black);
   B(g,x,.036,3.114,.194,.064,.503,black);
 }
 rounded(g,-.123,.422,3.114,2.182,.144,.525,0x635044);
 for(let j=0;j<3;j++)rounded(g,-.608,.534+j*.058,3.1,.526,.08,.451,j===1?0x567378:white);
 water(g,-.131,.495,3.131);
 for(let k=0;k<4;k++){
   const x=3.159+k*.55;
   E(g,x,.187,3.418,.181,.183,.169,[0xb94536,0x335970,0xc58436,0x324344][k]);
   for(let s of [-1,1])R(g,x+s*.106,.295,3.418,x+s*.095,.463,3.418,.024,black);
   R(g,x-.115,.463,3.418,x+.115,.463,3.418,.026,black);
   S(g,x,0,3.418,.491,.49);
 }
 boardStand(-7.125,-.489,.541,6);
 art(g,-7.735,2.276,1.199,1.736,1.198,4,PI/2);
 pictureLamp(-5.813,-4.525);pictureLamp(-2.852,-4.525);
 for(let x of [-6.238,-4.414,-2.609])water(g,x-.602,.067,2.071);
 pendantBar(2.996,2.059,4.931);
 // Developer studio • aquarium and the whiteboard workshop in the foreground.
 room(4);
 aquarium(-5.497,3.367,3.316);
 table(g,3.549,2.856,3.98,1.216,.831,oak);
 for(let s of [-1,1]){
   const x=3.549+1.378*s;
   chair(g,x,1.916,0,0x3d5066);
   laptop(g,x,.834,2.976,PI+.211*s,s===1?'data':'code');
   mug(g,x-.41,.835,2.698);
   chair(g,3.549+2.376*s,2.856,-s*PI/2,leather);
   papers(g,3.549+1.643*s,.847,3.131);
 }
 pile(g,3.42,.837,2.544,3,.061);planter(g,3.748,.836,3.214,.37);pencils(g,3.083,.839,3.208);
 for(let x of [-3.647,-.45,2.649,5.613])water(g,x,.84,.359);
 pinboard(g,-1.047,2.122,-1.589,3.437,1.799);
 for(let x of [-2.42,.324])R(g,x,0,-1.614,x,3.28,-1.614,.038,black);
 boardStand(-1.881,2.677,-.104,6);
 pendantBar(3.473,2.832,3.312);pendantRow(1.366,[-4.769,-1.858],2.917,.245);
 pictureLamp(-1.242,-1.571,3.149);pictureLamp(2.283,-4.565);
 light(-5.617,1.824,-2.88,3.212,2.59,1.14,0x619fff);

 // Games lounge • a shared card game and a wall of framed prints.
 room(5);
 panel(-3.91,-2.416,5.979,3.76,0xbb916d);
 plaque(g,-4.943,2.073,-2.319,3.111,1.739,'KEEP MOVING','G A M E S     /     0 5','#74503d','#ffdfa6',1.51);
 art(g,-2.193,2.143,-2.296,1.756,1.773,4);
 pictureLamp(-4.659,-2.304);pictureLamp(-2.175,-2.304);
 floorLamp(-6.906,-.659);
 table(g,-3.851,3.012,1.992,1.132,.798,oak);
 for(const s of [-1,1]){
   chair(g,-3.851+s*1.384,3.012,-s*PI/2,s>0?0x455369:leather);
   mug(g,-3.851+s*.632,.807,3.383);
   for(let i=0;i<3;i++){
     const z=2.689+i*.185;
     B(g,-3.852+s*.588,.814,z,.236,.017,.146,'paper',-.126);
     B(g,-3.852+s*.588,.825,z,.197,.011,.109,0x9d3a2c,-.126);
   }
 }
 for(let i=0;i<6;i++){
   const xx=-4.19+.14*i,zz=3.074+.192*Math.cos(i);
   B(g,xx,.816,zz,.144,.018,.232,'paper',i*.23);
   E(g,xx,.828,zz,.041,.005,.043,i%2?0xdd4832:black);
 }
 lantern(g,-3.814,.804,2.617);pendantRow(3.067,[-3.848],2.789,.347);
 boardStand(6.263,-1.377,-.397,1);
 pot(g,6.123,1.071,.941);
 light(3.289,1.694,1.414,2.322,1.824,.619,0xffebbe);
 // Library café • a second, lower row of tables and an espresso service.
 room(6);
 bistro(2.679,2.587,.897,-.154,brown);
 bistro(-1.525,3.196,.71,.077,oak);
 pendantRow(2.713,[2.702,-1.534],2.778,.315);
 openBook(g,-3.784,.834,.388,PI);pile(g,-2.979,.832,.733,4,.14);
 flowers(g,-2.734,.831,1.147);
 lamp(g,-4.447,.827,.907);water(g,-1.643,.833,.811);
 floorLamp(-6.377,-1.54);
 for(let k=0;k<3;k++){
   const x=4.885+.323*k;
   C(g,x,1.388,-.664,.142,.141,.483,choose(inks));
   C(g,x,1.652,-.664,.149,.149,.054,brass);
   B(g,x,1.389,-.522,.141,.116,.022,'paper');
 }
 espresso(g,3.017,1.141,-.849);
 sweets(5.946,2.071,1.579,-.19);
 for(let i=0;i<4;i++)C(g,1.842,1.17+i*.042,-.897,.171,.128,.042,white);
 panel(-3.975,-2.391,5.615,3.78,brown);
 books(g,-4.127,-2.326,5.262,3.534);
 pictureLamp(-5.59,-1.853);pictureLamp(-2.667,-1.853);
 pictureLamp(2.427,-4.047,3.032);pictureLamp(4.818,-4.047,3.032);
 // Conference • dense notebook setup, speakerphone and a small visitors' parlor.
 room(7);
 for(let x of [-5,-3,-1]){
   laptop(g,x+.044,.881,.447,PI-.104,x===-3?'data':'code');
   water(g,x-.544,.881,1.262);
   if(x!==-3)laptop(g,x-.064,.887,1.014,.113,x===-1?'data':'code');
 }
 C(g,-3,.926,.904,.208,.233,.087,black,18);
 C(g,-3,.972,.904,.104,.102,.016,'cyanGlow',16);
 pencils(g,-2.414,.874,1.211);
 panel(-3.791,-1.937,5.374,3.776,0xeee1c8);
 pinboard(g,-3.777,2.094,-1.846,4.792,2.101);
 pictureLamp(-5.418,-1.819,3.424);pictureLamp(-2.111,-1.819,3.424);
 floorLamp(-6.65,-.489);
 pot(g,.073,1.825,.728);
 pendantRow(1.02,[-5.271,-.744],2.998,.223);
 // Keep the front aisle at z=2.6 free for the director.
 table(g,4.236,3.412,2.283,.729,.817,oak);
 chair(g,2.747,3.416,PI/2,0x2b5256);
 chair(g,5.747,3.416,-PI/2,leather);
 pile(g,4.261,.822,3.424,5);setting(g,3.435,.825,3.469,0);openBook(g,4.992,.822,3.396,PI/2);
 pendantRow(3.426,[4.279],2.847,.326);
 pictureLamp(5.272,-4.591);
 light(4.364,.974,.825,2.368,2.186,.822,ivory);
 // Lounge • glow from an enclosed ethanol fireplace, comfortable armchair and a print station.
 room(8);
 panel(-3.912,-1.627,5.736,3.754,0xe7d6b5);
 pinboard(g,-3.984,2.232,-1.534,4.675,1.978);
 pictureLamp(-5.117,-1.527,3.462);pictureLamp(-2.889,-1.527,3.462);
 floorLamp(-.975,.149);
 rounded(g,-5.316,.898,.18,.49,.518,.284,0xd59738).rotation.z=-.22;
 rounded(g,-2.138,.839,.13,.509,.48,.327,blue).rotation.z=.21;
 flowers(g,-3.912,.521,2.681);pile(g,-4.796,.523,2.522,2);
 const hearth=G(g,.243,0,2.939);
 S(hearth,0,.008,0,2.621,2.581);
 C(hearth,0,.233,0,.869,.962,.451,black,32);
 C(hearth,0,.481,0,.928,.885,.086,brass,32);
 C(hearth,0,.525,0,.847,.839,.028,0x3d2419,32);
 C(hearth,0,.539,0,.588,.582,.025,orange,24);
 model(hearth,geo('windscreen',()=>new THREE.CylinderGeometry(.813,.813,.685,36,1,true)),0,.868,0,1,1,1,'glass');
 light(.257,.977,2.941,2.423,1.871,2.14,0xff9433);
 for(let k=0;k<13;k++){
   const x=.394*Math.sin(k*2.4),z=.37*Math.cos(k*2.4);
   E(hearth,x*1.79,.568,z*1.759,.104,.063,.086,choose([0x5a4141,0x26191a,0x62413f]));
 }
 // Reading counter by the windows.
 table(g,4.142,3.239,3.062,.847,.826,brown);
 for(let s of [-1,1]){
   chair(g,4.142+s*1.898,3.211,-s*PI/2,s<0?blue:leather);
   mug(g,4.143+s*.938,.834,3.013);
 }
 laptop(g,4.949,.831,3.323,PI/2,'data');openBook(g,3.314,.835,3.36,-PI/2);planter(g,4.273,.831,3.112,.41);
 pendantRow(3.205,[3.422,4.953],2.722,.237);
 boardStand(6.211,-1.438,-.432,1);
 const paper=dynamic(G(g,3.826,1.021,.747));
 B(paper,0,0,0,.419,.018,.339,'paper');for(let i=0;i<7;i++)B(paper,0,.011,-.133+i*.036,.306,.006,.01,0x54677a);
 ticks.push((t,h)=>{const jam=h>=22+5/60&&h<22+35/60;paper.position.x=3.83-(jam?.1+.022*Math.sin(t*4.1):.24*(t%2)*.5);paper.rotation.z=jam?.26+.053*Math.sin(t*4.1):.032});

 // Design • two hands-on workstations at the front, swatch wall and paint supplies.
 room(9);
 for(let x of [-4,-1]){
   pile(g,x-.526,.837,.358,x===-4?4:2,.21);
   pencils(g,x+.939,.836,.76);B(g,x+.924,.859,1.066,.362,.043,.196,0x435663,.15);
 }
 const print=G(g,-4.188,0,3.311,.024);
 table(print,0,0,3.632,1.126,.826,oak);
 for(let i of [-1,1]){
   chair(print,i*1.024,-.955,0,i<0?leather:0x37586c,true);
   const screenSet=G(print,i*1.021,.834,.206,-.134*i);
   B(screenSet,0,.026,0,.497,.046,.244,black);
   R(screenSet,0,.039,0,0,.434,0,.043,steel);
   screen(screenSet,0,.511,0,1.05,i===-1?'slide':'code');
   face(screenSet,0,.516,-.038,.987,.585,monitorMap(i===-1?'data':'code'),PI);
   B(print,i*1.022,.862,-.295,.591,.043,.172,black);
   mug(print,i*1.574,.836,-.219);
 }
 planter(print,.066,.835,.211,.394);pile(print,-.089,.836,-.247,4);
 pendantBar(-4.101,3.319,3.29);
 boardStand(-1.368,3.056,.342,7);
 table(g,2.553,2.804,1.61,1.075,.829,brown);
 for(let i of [-1,1]){
   chair(g,2.553+i*1.104,2.818,-i*PI/2,i<0?0xc58c4b:0x685651);
   papers(g,2.559+i*.43,.839,2.774);mug(g,2.553+i*.549,.832,3.159);
 }
 pencils(g,2.571,.842,2.543);
 for(let i=0;i<6;i++)B(g,2.412+i*.085,.87,2.973,.073,.025,.32,inks[i],i*.107);
 pendantRow(2.822,[2.574],2.708,.328);
 pictureLamp(2.22,-4.477,3.564);pictureLamp(4.916,-4.475,3.564);
 pictureLamp(-4.49,-4.458,3.415);
 pot(g,6.389,2.992,1.175);
 for(let k=0;k<5;k++){
   const x=5.969+k*.074,z=1.68+.055*(k%2);
   R(g,x,.089,z,x+.076*k,1.046+rnd()*.4,z-.229,.047,white);
 }
 C(g,6.139,.314,1.654,.265,.211,.602,0xb78550);
 // Roof • planted borders, cushions, café lights and the warmth of the fire.
 room(10);
 for(let x of [-3.343,-2.564,-1.554,-.766]){
   rounded(g,x,.55,-.004,.734,.113,.571,0xeac598);
   rounded(g,x,.826,-.183,.739,.465,.139,x<-2?0xc27235:0xe3cbab).rotation.x=-.161;
 }
 table(g,4.213,.116,1.194,2.442,.51,brown);
 pile(g,4.223,.519,-.559,3);flowers(g,4.071,.517,.277);
 lantern(g,4.54,.517,.951);mug(g,4.498,.517,.175);
 for(const [x,z,ang] of [[-4.652,1.448,1.194],[.691,2.71,-1.623]]){
   const sofaSeat=G(g,x,0,z,ang);
   sofa(sofaSeat,0,0,1.543,0xa1623a);rounded(sofaSeat,0,.691,.057,1.064,.289,.796,0xdfbf84);
 }
 for(let x of [-6.407,-5.123,3.555,6.324]){
   for(let i=0;i<5;i++)leafSpray(g,x+(i-2)*.245,.591,3.726+.19*Math.sin(i),.459+.239*rnd());
   light(x,1.016,3.61,1.69,1.64,1.175,amber);
 }
 for(let i=0;i<3;i++){
   const [x,z,y]=[[-6.434,-3.16,3.331],[5.696,-3.383,3.11],[-6.537,2.391,2.766]][i];
   for(let j=0;j<43;j++){
     const a=j*2.4,d=.59+rnd()*.747,v=y-.442+rnd()*1.086;
     const xx=x+d*Math.sin(a),zz=z+d*Math.cos(a);
     leafSpray(g,xx,v,zz,.301+rnd()*.259);
     if(j%5===2){E(g,xx,v-.08,zz,.044,.066,.042,'warm');halo(g,xx,v-.088,zz,.513)}
   }
   light(x,1.313,z,1.987,2.984,3.35,0xffc05a,-1);
 }
 for(let i=0;i<2;i++){
   const x=i?6.67:-6.69;
   R(g,x,2.836,2.1,x,3.553,-2.196,.026,black);R(g,x,.578,-2.195,x,3.553,-2.195,.03,black);
 }
 for(let i=0;i<32;i++){
   const px=i=>i*13.36/32-6.68,py=i=>3.54-.341*Math.sin(i*PI/32);
   R(g,px(i),py(i),-2.194,px(i+1),py(i+1),-2.194,.017,black);
   E(g,px(i),py(i)-.075,-2.194,.056,.089,.055,'warm');
   if(i%3===0)halo(g,px(i),py(i)-.088,-2.147,.761);
 }
 light(-2,1.035,2.193,3.785,2.731,2.082,0xff9234);
 light(4.261,1.075,.636,2.944,2.453,1.218,0xffbe77);
 light(-3.49,1.76,-.867,3.11,2.647,.779,ivory);
 for(let j=0;j<18;j++){
   const a=j*2.4;
   E(g,-2+.801*Math.sin(a),.637,2.192+.824*Math.cos(a),.119,.085,.098,0x483339);
 }
 // The deep window bays are visible even when the next slab hides the far wall.
 for(const i of [2,3,5,6,7,8,9]){
   room(i);
   const corner=G(g,-7.435,0,3.892,PI/2);
   if(i===3||i===5){
     pot(g,-7.195,4.059,i===5?.893:1.032);
     if(i===3){
       S(g,-3.807,0,3.879,3.73,.79);
       for(let j=0;j<2;j++){
         const y=.174+.39*j;
         B(g,-3.904,y,3.925,2.792,.073,.412,black);
         for(let k=0;k<6;k++){
           let x=-5.027+.448*k;
           R(g,x-.131,y+.166,3.925,x+.131,y+.166,3.925,.029,steel);
           for(const s of [-1,1])C(g,x+.116*s,y+.161,3.925,.112,.112,.108,j===0?0x293341:0x4a4950,10).rotation.z=PI/2;
         }
       }
       for(let x of [-5.223,-2.573])B(g,x,.342,3.925,.08,.657,.467,steel);
     }
   }else if(i===6||i===7){
     const h=i===6?2.283:2.654;
     books(corner,0,-.126,1.683,h);
     planter(corner,-.34,h+.072,.035,.562);pile(corner,.343,h+.079,.036,3);
     light(-6.914,1.741,3.865,1.471,2.152,1.067,0xffb85c);
   }else{
     table(corner,0,0,1.765,.716,.791,brown);
     pile(corner,.421,.796,.006,4);
     if(i===8){
       laptop(corner,-.312,.797,.011,-.017,'data');chair(corner,-.164,.832,PI,0x36415b,true);
       mug(corner,.204,.801,.189);
     }else{
       lamp(corner,-.595,.798,.006);planter(corner,-.058,.8,-.097,.576);
       light(-7.222,1.215,4.358,1.23,1.383,1.194,0xffcb79);
     }
   }
   if(i!==6&&i!==7){
     const p=G(g,-7.459,0,3.618);
     R(p,0,3.79,0,0,2.78,0,.018,black);
     C(p,0,2.817,0,.063,.108,.157,brass);
     E(p,0,2.657,0,.129,.152,.129,'whiteGlow');
     halo(p,0,2.624,.038,1.13);
     light(-7.382,2.612,3.626,1.721,3.013,1.828,0xffc16d,1);
   }
 }
 room(6);
 const nook=G(g,-4.68,0,3.145,1.004);
 sofa(nook,0,0,1.57,0x2e6662);pile(nook,.273,.566,.206,2);
 floorLamp(-5.258,2.175);
 room(8);
 pot(g,-5.815,3.948,.712);
 room(9);
 pinboard(g,-5.051,2.269,-1.719,2.762,1.883);
 for(const dx of [-1,1])R(g,-5.051+dx*1.223,0,-1.765,-5.051+dx*1.223,3.264,-1.765,.026,brown);
 pictureLamp(-4.99,-1.713,3.399);
 room(4);
 B(g,-7.796,1.863,.782,.143,3.726,2.701,brown);
 art(g,-7.682,2.088,.674,2.29,1.621,'plan',PI/2);
 const shelf=G(g,-7.298,0,.966,PI/2);
 table(shelf,0,0,2.313,.776,.924,white);
 pile(shelf,-.623,.929,0,4);pencils(shelf,.683,.931,.076);planter(shelf,.107,.932,.038,.386);
 light(-7.357,1.921,1.177,1.86,2.467,1.015);
 room(5);
 for(let j=0;j<2;j++)for(let k=0;k<2;k++)art(g,-7.746,1.431+j*.973,.726+k*1.183,.972,.737,2+j*2+k,PI/2);
 room(1);
 // Shiny stone skirting at the street frontage and a brass menu at the threshold.
 for(const s of [-1,1]){
   B(ceilings[0],3.75*s,3.718,5.016,7.429,.184,.322,black);
   B(ceilings[0],3.75*s,3.616,5.037,7.241,.046,.188,brass);
 }
 art(g,-7.811,2.176,-2.867,2.454,1.635,4,PI/2);
 pot(g,-7.072,-2.337,1.091);chair(g,-5.626,.215,0,0x2d3c46,true);
 light(-7.193,2.352,-2.774,2.489,2.874,.79,0xffcd83);
 const menu=G(g,2.506,-.286,5.779,.138);
 for(const side of [-1,1]){
   R(menu,.368*side,0,.261,.368*side,1.319,-.052,.029,oak);
   R(menu,.369*side,0,-.283,.368*side,1.319,-.052,.029,oak);
 }
 B(menu,0,.762,.092,.826,1.137,.066,oak).rotation.x=-.181;
 const board=G(menu,0,.76,.144);board.rotation.x=-.181;
 plaque(board,0,0,0,.713,1.054,'CAFÉ','OPEN  •  24H','#153335','#fff2c4',.26);
 for(let x of [-6.141,-3.056,1.685,3.358,6.679]){
   C(ceilings[0],x,3.036,5.231,.094,.14,.148,black);
   C(ceilings[0],x,2.962,5.231,.131,.121,.045,'warm');
   halo(ceilings[0],x,2.938,5.261,.883);
   light(x,2.943,5.231,1.591,3.92,1.471,0xffb85c,1);
 }
 for(let i=0;i<9;i++){
   room(i+1);
   const wallBay=liftSightlines[i],lobby=G(wallBay,7.964,0,1.889,PI/2);
   B(lobby,0,1.857,0,.417,3.711,.107,black);
   B(lobby,0,1.287,.089,.181,.488,.059,brass);
   for(let j=0;j<2;j++)E(lobby,0,1.195+j*.194,.122,.046,.042,.013,j?'warm':steel);
   plaque(lobby,0,2.661,.077,.381,.551,String(i+1).padStart(2,'0'),'','#152639','#ffc879',1.176);
   B(g,8.093,3.552,.493,.241,.152,2.269,brass);
   B(g,8.123,3.464,.496,.247,.034,2.21,'warm');
   light(8.331,2.711,.549,1.85,3.112,1.29,0xffca83,1);
   if([1,3,4,5,6,8].includes(i)){
     B(wallBay,7.921,.228,3.531,.124,.422,2.933,black);
     B(wallBay,7.934,.465,3.529,.217,.057,2.963,oak);
     B(wallBay,7.962,2.978,3.536,.106,.073,2.898,brass);
     for(let dx of [-1,1])B(wallBay,7.932,1.724,3.514+dx*.934,.072,2.491,.069,black);
   }
   for(const x of [-5.919,-2.758,2.016,5.483]){
     const a=ceilings[i],z=3.649;
     C(a,x,3.594,z,.116,.142,.213,black);
     C(a,x,3.479,z,.128,.121,.024,'warm');
     halo(a,x,3.431,z+.022,.788);
     light(x,3.458,z,1.451,4.328,.681,0xffc26f,1);
   }
 }
 // Layered, tapered tongues of flame with independent sway, glowing cores and embers.
 const fireMat=new THREE.ShaderMaterial({
   side:THREE.DoubleSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,forceSinglePass:true,
   uniforms:{t:{value:0}},
   vertexShader:`precision highp float;
     varying vec2 uv0; uniform float t;
     void main(){
       uv0=uv;
       vec3 p=position;
       p.x+=.069*uv.y*uv.y*sin(7.2*t+11.2*uv.y);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
     }`,
   fragmentShader:`precision highp float;
     varying vec2 uv0; uniform float t;
     void main(){
       float v=uv0.y;
       float x=2.0*uv0.x-1.0+.11*sin(13.0*v-5.1*t);
       float width=1.0-v+.057*sin(7.0*v-6.0*t);
       float flame=(1.0-smoothstep(-.16,.062,abs(x)-width))*smoothstep(.0,.08,v)*(1.0-smoothstep(.36,1.0,v));
       gl_FragColor=vec4(mix(vec3(4.7,2.36,.24),vec3(2.5,.254,.012),v*1.21),flame);
     }`
 });
 for(const [i,x,y,z,s] of [[7,.243,.549,2.939,.819],[9,-2,.633,2.195,1.078]]){
   const fire=dynamic(G(floors[i],x,y,z));fire.scale.setScalar(s);
   for(let j=0;j<7;j++){
     const angle=j*2.4,r=(j%4)*.093;
     const tongue=model(fire,geo('flame',()=>new THREE.PlaneGeometry(1,1,1,8)),r*Math.sin(angle),.41,r*Math.cos(angle),.54,.82,1,fireMat,angle);
     ticks.push(t=>{
       const scale=.82+.237*Math.sin(t*6.719+angle)+.122*Math.cos(j+t*10.13);
       tongue.position.y=scale*.5;tongue.scale.y=scale;
     });
   }
   const glow=halo(fire,0,.354,.142,2.479);
   ticks.push(t=>glow.scale.setScalar(2.31+.15*Math.sin(t*5.51)+.21*Math.cos(11.22*t)));
 }
 for(let i=0;i<9;i++){
   // Reflect warm edge light onto the landing, where a person waits for the lift.
   localGlow(i,7.494,1.928,.649,1.789,2.326,0xffc783,.799);
   localGlow(i,-7.41,1.72,2.748,1.55,2.778,0x80baed,.435);
   localGlow(i,-3.27,1.65,3.227,4.25,3.41,0xffd29e,.34);
   localGlow(i,3.16,1.84,2.854,4.47,3.23,0xffdfb5,.291);
 }
 return (t,h)=>{fireMat.uniforms.t.value=t;for(const tick of ticks)tick(t,h)};
}
