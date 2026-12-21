// Regulars are inspectable just like the main cast. Coordinates match the stool,
// chair, treadmill or counter they are using. End times are minutes past 18:00.
const regulars=[
 // floor, name, role, x, z, facing, activity, until, companion or departure
 [1,'Junhyuk Kim','Office worker',-3.559,2.642,176,'check',230],
 [1,'Suyeon Park','Visitor',-2.419,2.903,-118,'chat',220],
 [1,'Kyungmi Song','Pastry chef',6.392,2.253,5,'serve',265],
 [1,'Hyunwoo Lee','Waiting customer',2.492,2.184,151,'phone',168],
 [1,'Jian Kwon','Night shift worker',4.37,-3.019,12,'browse',338],
 [2,'Haneul Kang','Essayist',-5.05,2.616,3,'write',253],
 [2,'Ajin Ryu','Graphic designer',-2.723,2.616,-8,'write',301],
 [2,'Geonwoo Oh','Reading group member',-4.15,1.77,174,'browse',256],
 [2,'Semi Lim','Bookseller',-2.46,-.35,-11,'discuss',207],
 [2,'Jaemin Yoo','Dessert shopper',2.312,2.536,164,'check',189],
 [2,'Hayoung Shin','Regular customer',3.58,2.44,-148,'chat',231],
 [2,'Munkyung Kang','Librarian',-6.419,-1.281,-89,'browseShelf',258],
 [3,'Yuri Shim','Pilates student',-6.233,1.6,6,'class',172],
 [3,'Iju Yoon','Yoga student',-2.567,1.6,-7,'stretchMat',203],
 [3,'Junho Ko','Running club member',.043,-.249,175,'jog',216],
 [3,'Chaewon Yang','Running club member',3.204,-.166,175,'jog',210],
 [3,'Jungwoo Koo','Gym member',.356,3.132,27,'drinkSeat',198],
 [3,'Narae Choi','Fitness coach',5.116,-1.114,86,'coach',195],
 [4,'Euijin Kang','Frontend developer',-1,-.35,1,'write',332],
 [4,'Sua Park','Server engineer',5,-.35,-4,'write',398],
 [4,'Inwoo Jung','Product designer',2.171,1.916,5,'write',307],
 [4,'Raon Yoon','Data analyst',4.927,1.916,-15,'discuss',261],
 [4,'Hana Jin','UX researcher',1.173,2.856,90,'explain',283],
 [4,'Jaehyun Sung','Tech lead',5.925,2.856,-90,'discuss',321],
 [4,'Taemin Kang','Aquarist',-3.308,3.276,-84,'check',181],
 [5,'Hyunseo Cha','Board game club member',-5.235,3.012,90,'cards',238],
 [5,'Dongwon Kim','Board game club member',-2.467,3.012,-90,'cards',250],
 [5,'Yeji Do','Game designer',-4.83,-1.028,9,'drinkSeat',263],
 [5,'Insu Kang','Game programmer',-3.417,-1.028,-14,'discuss',256],
 [5,'Jaehun Lee','Pool club member',.312,1.767,79,'chat',228],
 [5,'Hyerim Moon','Pool club member',5.711,2.752,-114,'phone',212],
 [6,'Seol Han','Publishing planner',-2,-.35,-16,'browse',292],
 [6,'Siyoung Kim','Book club member',-4,1.827,160,'discuss',228],
 [6,'Minwoo Chu','Translator',-2,1.827,-156,'browse',252],
 [6,'Dongyeon Lee','Barista',1.965,-1.924,9,'serve',282],
 [6,'Jiwoo Joo','Architect',1.419,2.391,81,'drinkSeat',318],
 [6,'Juho Seo','Illustrator',3.938,2.783,-99,'discuss',296],
 [6,'Sol Han','Freelancer',-2.609,3.278,94,'discuss',243],
 [6,'Eunchae Ryu','Student',-.441,3.113,-86,'drinkSeat',224],
 [7,'Seokjin Kim','Strategic planner',-5,-.35,19,'write',233],
 [7,'Seohyun Lee','Project lead',-5,1.922,155,'discuss',220],
 [7,'Jisu Min','Marketing manager',-3,1.922,181,'listenIn',240],
 [7,'Sunghyun Jang','Accountant',-1,1.922,-162,'write',213],
 [7,'Somin Yeo','Planning associate',2.747,3.416,90,'explain',274],
 [7,'Kyunghyun Yoon','Investment analyst',5.747,3.416,-90,'browse',277],
 [7,'Sungjae Yoo','Head of planning',4.421,1.913,155,'phone',191],
 [8,'Minji Ahn','Event planner',-4.648,.1,15,'drinkSeat',289],
 [8,'Taehee Shin','Editorial designer',-3.277,.1,-24,'discuss',273],
 [8,'Subin Chae','Writer',2.244,3.211,90,'browse',307],
 [8,'Jiho Kim','Accounting associate',6.04,3.211,-90,'write',287],
 [8,'Seonjae Jang','Operations manager',-.924,2.44,93,'phone',209],
 [8,'Eunbi Kwon','Marketer',4.373,-2.452,178,'check',196],
 [9,'Jisung Kim','Motion designer',-4,-.35,1,'write',284],
 [9,'Yeseul Shin','Visual designer',-5.187,2.331,3,'write',303],
 [9,'Jihun Yang','Art director',-3.139,2.38,1,'write',347],
 [9,'Jieun Oh','Colorist',1.449,2.818,90,'explain',274],
 [9,'Seungwoo Kim','Interior designer',3.657,2.818,-90,'discuss',264],
 [9,'Eunhee Jeon','Painter',5.044,1.786,165,'paintCanvas',281],
 [10,'Eunyoung Na','Photo club member',-2.704,0,6,'drinkSeat',248],
 [10,'Jiwon Baek','Building designer',5.61,-.504,-83,'drinkSeat',215],
 [10,'Jiwoon Jung','Sightseer',5.61,.773,-102,'discuss',231],
 [10,'Junyoung Ha','Ad planner',-3.459,3.779,-56,'chat',264],
 [10,'Sihyun Bae','Office worker',-4.254,4.532,129,'phone',262],
 [10,'Jinyoung Yoo','Regular customer',1.404,-1.366,44,'chat',182],
 [10,'Yeowoon Park','Travel writer',2.354,-.841,-117,'check',201]
];
const visitorActions={
 check:['check','📝','Looking around','What should I get?/I’ll come earlier next time.'],
 phone:['phone','📱','Checking messages','We said we’d meet here./Let me know when you arrive!'],
 chat:['talk','💬','Chatting','Tell me more about that./Let’s all come together next time.'],
 serve:['work','🥐','Preparing an order','Almost ready./Enjoy it while it’s warm.'],
 browse:['book','📖','Reading a book','I love this part./I wonder what happens in the sequel.'],
 browseShelf:['reach','📚','Shelving books','This goes with the new releases./Someone put this in the wrong spot.'],
 write:['type','💻','Working on a draft','One more pass./Better save first.'],
 discuss:['discuss','💬','Talking','I hadn’t thought of that./Wait, what happened next?'],
 explain:['brief','✏️','Explaining an idea','Take a look here./There are two ways to do this.'],
 listenIn:['listen','🗒️','Listening','I should write that down./Oh, that could work.'],
 class:['balance','🌿','Practicing balance','Eyes on one spot./Slow and steady.'],
 stretchMat:['lunge','🧘','Stretching','Shoulders down./That feels good.'],
 jog:['jog','👟','Running on the treadmill','One more lap!/Heavy legs, clear head.'],
 drinkSeat:['sip','☕','Taking a sip','I’ll sit down for a minute./Best seat in the house.'],
 coach:['reach','💪','Putting equipment away','Light weights on the left./All set for tomorrow’s class.'],
 cards:['cards','🃏','Playing cards','Which card should I play?/Keep a straight face.'],
 paintCanvas:['paint','🎨','Painting','A little blue in the shadows./How does it look from back here?'],
 wander:['stand','🌙','Out for a walk','The city looks different from here./A few more minutes of fresh air?']
};
const visitorCoats=[0x486785,0xf0ddbd,0x862e28,0x216c6a,0x263346,0xd49055,0x3e567c,0xb2bcca,0x31688c,0x594a62,0xb9432d];
// Cast by scene, so people at the same table have contrasting silhouettes.
const visitorCuts=[
 'side pony bun wave bob','wave bob side pony crop bob bun',
 'bun pony crop pony wave bob','side bun crop wave bob side crop',
 'wave side bob crop wave pony','bob bun side crop wave side crop bob',
 'side bob bun crop pony wave side','bob side pony crop wave bun',
 'wave pony side bob crop bun','bob pony wave side bun crop bob'
].join(' ').split(' ');
function visitorProfile([floor,name,role,x,z,angle,act],j){
 const style=visitorCuts[j%visitorCuts.length];
 const pigments=[0x241920,0x493328,0x1c1b22,0x77432a,0x302326,0x523634,0x342a28,0x2c2730,0x6b4437,0x251f21];
 return [name,role,visitorCoats[(j*7+floor)%visitorCoats.length],[0x232d40,0x231c27,0x403537,0xb69268,0x425567][(j+floor)%5],style,pigments[Math.floor(wardrobeSample(j,49)*pigments.length)]];
}

// Build walkability from the furniture before static batching. Flood from the exit
// with a cost for squeezing between objects. The first, seated cell can be blocked.
const departureRoutes=[];
function planDepartures(){
 const s=.16,n=101,d=63,length=n*d;
 const index=(x,z)=>clamp(Math.round(z/s)+31,0,d-1)*n+clamp(Math.round(x/s)+50,0,n-1);
 const world=i=>[(i%n-50)*s,(Math.floor(i/n)-31)*s];
 const bounds=new THREE.Box3();
 levels.forEach((root,f)=>{
   const blocks=new Uint8Array(length);
   root.updateWorldMatrix(true,true);
   function visit(o){
     if(o.userData.dynamic||o.userData.trim)return;
     if(o.isMesh&&!o.material.transparent){
       const geom=o.geometry;
       if(!geom.boundingBox)geom.computeBoundingBox();
       bounds.copy(geom.boundingBox).applyMatrix4(o.matrixWorld);
       const a=bounds.min,b=bounds.max;
       if(a.y-H*f<1.61&&b.y-H*f>.14&&b.x-a.x>.036&&b.z-a.z>.036){
         for(const [margin,v] of [[.255,3],[.142,15],[.029,65]]){
           const i0=index(a.x-margin,a.z-margin),i1=index(b.x+margin,b.z+margin);
           for(let x=i0%n;x<=i1%n;x++)for(let j=i0-i0%n;j<=i1;j+=n)blocks[j+x]=Math.max(blocks[j+x],v);
         }
       }
     }
     for(const child of o.children)visit(child);
   }
   visit(root);
   const price=new Float64Array(length).fill(Infinity), next=new Int32Array(length).fill(-1);
   const exit=f?index(7.34,-3.44):index(1.99,4.89),queue=[exit],queued=new Uint8Array(length);
   price[exit]=0;
   for(let p=0;p<queue.length;p++){
     const at=queue[p];queued[at]=0;
     for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
       const j=at+dx+dz*n;
       if(j<0||j>=length||j%n<2||j%n>=n-2||j<n||j>=length-n)continue;
       const cost=price[at]+(dx&&dz?1.414:1)+blocks[j];
       if(cost>=price[j])continue;
       next[j]=at;price[j]=cost;
       if(!queued[j]){queue.push(j);queued[j]=1}
     }
   }
   departureRoutes.push((x,z)=>{
     const route=[];
     let i=index(x,z),last=0;
     while(next[i]!==-1){
       const turn=next[i]-i;
       if(last&&turn!==last)route.push(world(i));
       last=turn;i=next[i];
     }
     route.push(world(exit));
     return route;
   });
 });
}
const visits={
 'Junhyuk Kim':[[88,-4.581,2.659,183,'phone',1.21],[123,-3.081,2.644,162,'check',1.21],[134,-1.723,2.381,38,'chat',1.34],[156,-3.417,2.286,168,'check',1.96]],
 'Kyungmi Song':[[74,5.223,2.092,-5,'serve',1.29],[89,6.836,2.126,-5,'look',1.61],[126,5.422,2.112,-6,'serve',1.439],[134,6.427,2.164,-12,'serve',1.115],[198,5.663,2.198,-1,'check',1.042]],
 'Munkyung Kang':[[98,-6.503,-2.949,179,'browseShelf',1.527],[126,-6.28,-.483,-85,'browseShelf',2.346],[152,-6.284,-3.344,171,'browseShelf',2.455],[197,-6.254,.864,-78,'check',3.38]],
 'Jaemin Yoo':[[109,1.129,2.349,175,'check',1.212],[131,2.816,2.435,144,'chat',1.581],[164,2.255,2.262,183,'check',.746]],
 'Narae Choi':[[104,5.065,-2.487,91,'coach',1.207],[131,5.042,-.245,-87,'chat',2.133],[149,5.013,-2.361,91,'coach',1.837],[177,5.116,-.553,-86,'look',1.814]],
 'Jaehun Lee':[[89,.495,2.313,132,'chat',.889],[127,.318,.029,82,'look',2.25],[133,.47,2.541,91,'chat',2.276],[153,.355,1.03,93,'look',1.46],[196,.148,2.311,53,'chat',1.125]],
 'Dongyeon Lee':[[92,1.033,-2.165,0,'serve',1.069],[130,2.961,-2.351,177,'bar',1.922],[142,1.011,-1.932,2,'serve',1.867],[167,2.173,-2.336,177,'bar',1.126]],
 'Sungjae Yoo':[[124,5.413,2.024,-117,'phone',1.184],[155,3.376,1.775,121,'chat',1.918],[177,4.791,2.016,-186,'phone',1.342]],
 'Eunbi Kwon':[[103,6.074,-2.511,187,'check',1.246],[129,4.469,-2.475,175,'check',1.535],[144,3.071,-2.232,-99,'chat',1.554],[162,4.452,-2.408,182,'check',1.316]],
 'Yeowoon Park':[[111,3.37,-1.673,-92,'check',1.482],[131,2.48,-.655,-126,'chat',1.206],[154,3.484,-1.757,112,'phone',1.463]]
};
function visitSchedule(schedule,first,people){
 // Stagger departures at each merge onto the spiral. Equal descent speeds keep
 // the reserved gap all the way down to the lobby and out of the door.
 const terraceTimes=[36.8,65.6,94.5,107.5];
 const departures=[],ascents=terraceTimes.map(t=>t+6.4+1.27);
 // Reserve merges that were already scheduled for staff and returning customers.
 for(const p of people)if(p.path)p.path.forEach((b,i)=>{
   if(b.mode==='stair'&&b.f<p.path[i-1].f)departures.push(b.t+b.f*descentTime);
   if(b.mode==='stair'&&b.f>p.path[i-1].f)ascents.push(b.t-b.f*climbTime);
 });
 const arrivals=terraceTimes.map((at,j)=>{
   let arrival=at+6.4+1.27+9*climbTime+1.31+4.61+26+j*3.5+5.13+1.26+9*descentTime;
   while(departures.some(other=>Math.abs(other-arrival)<1.08))arrival+=.37;
   departures.push(arrival);return arrival;
 });
 const sharedRide={'Junho Ko':[232,238],'Inwoo Jung':[308,316]};
 regulars.forEach(([floor,name,,x,z,yaw,activity,end],j)=>{
   const f=floor-1,way=departureRoutes[f](x,z);
   let t=Math.max(0,end-127-j*9%104);
   if(name==='Euijin Kang')t=11;
   const entering=name==='Euijin Kang'||!visits[name]&&f!==0&&floor!==10&&j%4===2&&t>8&&t<101;
   let path;
   if(entering){
     // Arrive on foot all the way from the pavement. If already part way up
     // at 18:00, begin on that tread instead of appearing in a doorway.
     const run=f*climbTime;
     let entry=t-run;
     if(entry>=0&&entry<=8)entry=entry<4?-1.13:8.37;
     while(ascents.some(other=>Math.abs(other-entry)<1.16))entry+=entry<0?-1.21:1.21;
     ascents.push(entry);t=entry+run;
     if(entry>8){
       path=schedule(first+j,0,7.285,6.47,180,'off').act(entry-8,'wander')
         .go(entry-1.29,7.301,-3.45).landing(entry);
     }else{
       const start=Math.max(0,f-t/climbTime),pt=stairPos(start);
       path=schedule(first+j,start,pt.x,pt.z,0,'stroll');
     }
     path.stair(t,f);
     let xx=spiralX-spiralRadius,zz=spiralZ;
     for(const [u,v] of [...way].reverse()){
       t+=Math.hypot(xx-u,zz-v)/1.36;
       path.go(t,u,v,0,'wander');xx=u;zz=v;
     }
     path.go(t+Math.max(.38,Math.hypot(xx-x,zz-z)/1.13),x,z,yaw,activity);
   }else path=schedule(first+j,f,x,z,yaw,activity);
   // Short pauses and shop-floor errands play between arrival and closing.
   const circuit=visits[name];
   if(circuit){
     for(const [at,px,pz,angle,task,duration] of circuit){
       path.hold(at).go(at+duration,px,pz,angle,task);
     }
     path.hold(end-6).go(end-3,x,z,yaw,activity);
   }
   const speed=1.24+j%6*.056;
   let distance=0,fromX=x,fromZ=z;
   for(const [u,v] of way){
     distance+=Math.hypot(fromX-u,fromZ-v);
     fromX=u;fromZ=v;
   }
   const ride=sharedRide[name];
   t=ride?ride[0]-8.51-distance/speed:end;
   if(f>0&&!ride){
     const arrival=end+distance/speed+1.28+f*descentTime;
     while(departures.some(minute=>Math.abs(minute-arrival-(t-end))<1.12))t+=.29;
     departures.push(arrival+t-end);
   }
   path.hold(t);
   // Multi-stage work, conversations and reading use hand props specific to each pose.
   let xx=x,zz=z;
   for(const [u,v] of way){
     t+=Math.hypot(xx-u,zz-v)/speed;
     path.go(t,u,v,0,'wander');xx=u;zz=v;
   }
   if(ride){
     path.go(t+3.79,7.287,.805,90,'waiting').ride(ride[0],ride[1],0,'waiting',.305)
       .go(ride[1]+5.85,7.561,4.87).go(ride[1]+7.42,7.45,6.61,0,'off');
   }else if(f>0){
     path.landing(t+=1.28);
     path.stair(t+=f*descentTime,0).go(t+=1.31,7.343,-3.45).go(t+=6.14,7.35,4.11).go(t+=1.83,7.22,6.46,0,'off');
   }else path.go(t+=1.19,1.963,6.41,0,'off');
 });
 // The spiral is also a route to dinner and the terrace, even before closing time.
 for(let j=0;j<4;j++){
   const p=schedule(first+regulars.length+j,0,7.28,5.39,180,'off');
   let t=terraceTimes[j];
   p.act(t,'wander').go(t+=6.4,7.32,-3.46).landing(t+=1.27);
   p.stair(t+=9*climbTime,9);
   p.go(t+=1.31,7.23,-3.41).go(t+=4.61,7.32,1.34+j*.68,j%2?41:-28,'wander')
    .hold(t=arrivals[j]-9*descentTime-5.13-1.26).go(t+=5.13,7.321,-3.44).landing(t+=1.26)
    .stair(t+=9*descentTime,0).go(t+=1.34,7.353,-3.44).go(t+=7.39,7.45,6.42,0,'off');
 }
}
