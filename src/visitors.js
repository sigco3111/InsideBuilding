// Regulars are inspectable just like the main cast. Coordinates match the stool,
// chair, treadmill or counter they are using. End times are minutes past 18:00.
const regulars=[
 // floor, name, role, x, z, facing, activity, until, companion or departure
 [1,'김준혁','회사원',-3.559,2.642,176,'check',230],
 [1,'박수연','방문객',-2.419,2.903,-118,'chat',220],
 [1,'송경미','제과사',6.392,2.253,5,'serve',265],
 [1,'이현우','대기 중인 손님',2.492,2.184,151,'phone',168],
 [1,'권지안','야간 근무자',4.37,-3.019,12,'browse',338],
 [2,'강하늘','수필가',-5.05,2.616,3,'write',253],
 [2,'류아진','그래픽 디자이너',-2.723,2.616,-8,'write',301],
 [2,'오건우','독서 모임 회원',-4.15,1.77,174,'browse',256],
 [2,'임세미','서점 직원',-2.46,-.35,-11,'discuss',207],
 [2,'유재민','디저트를 사러 온 손님',2.312,2.536,164,'check',189],
 [2,'신하영','단골손님',3.58,2.44,-148,'chat',231],
 [2,'강문경','사서',-6.419,-1.281,-89,'browseShelf',258],
 [3,'심유리','필라테스 수강생',-6.233,1.6,6,'class',172],
 [3,'윤이주','요가 수강생',-2.567,1.6,-7,'stretchMat',203],
 [3,'고준호','러닝 동호회원',.043,-.249,175,'jog',216],
 [3,'양채원','러닝 동호회원',3.204,-.166,175,'jog',210],
 [3,'구정우','헬스장 회원',.356,3.132,27,'drinkSeat',198],
 [3,'최나래','운동 코치',5.116,-1.114,86,'coach',195],
 [4,'강의진','프런트엔드 개발자',-1,-.35,1,'write',332],
 [4,'박수아','서버 엔지니어',5,-.35,-4,'write',398],
 [4,'정인우','제품 디자이너',2.171,1.916,5,'write',307],
 [4,'윤라온','데이터 분석가',4.927,1.916,-15,'discuss',261],
 [4,'진하나','UX 연구원',1.173,2.856,90,'explain',283],
 [4,'성재현','개발 팀장',5.925,2.856,-90,'discuss',321],
 [4,'강태민','수족관 관리인',-3.308,3.276,-84,'check',181],
 [5,'차현서','보드게임 동호회원',-5.235,3.012,90,'cards',238],
 [5,'김동원','보드게임 동호회원',-2.467,3.012,-90,'cards',250],
 [5,'도예지','게임 디자이너',-4.83,-1.028,9,'drinkSeat',263],
 [5,'강인수','게임 개발자',-3.417,-1.028,-14,'discuss',256],
 [5,'이재훈','당구 동호회원',.312,1.767,79,'chat',228],
 [5,'문혜림','당구 동호회원',5.711,2.752,-114,'phone',212],
 [6,'한설','출판 기획자',-2,-.35,-16,'browse',292],
 [6,'김시영','독서 모임 회원',-4,1.827,160,'discuss',228],
 [6,'추민우','번역가',-2,1.827,-156,'browse',252],
 [6,'이동연','바리스타',1.965,-1.924,9,'serve',282],
 [6,'주지우','건축가',1.419,2.391,81,'drinkSeat',318],
 [6,'서주호','일러스트레이터',3.938,2.783,-99,'discuss',296],
 [6,'한솔','프리랜서',-2.609,3.278,94,'discuss',243],
 [6,'류은채','학생',-.441,3.113,-86,'drinkSeat',224],
 [7,'김석진','전략 기획자',-5,-.35,19,'write',233],
 [7,'이서현','프로젝트 팀장',-5,1.922,155,'discuss',220],
 [7,'민지수','마케팅 매니저',-3,1.922,181,'listenIn',240],
 [7,'장성현','회계사',-1,1.922,-162,'write',213],
 [7,'여소민','기획 담당자',2.747,3.416,90,'explain',274],
 [7,'윤경현','투자 분석가',5.747,3.416,-90,'browse',277],
 [7,'유성재','기획실장',4.421,1.913,155,'phone',191],
 [8,'안민지','행사 기획자',-4.648,.1,15,'drinkSeat',289],
 [8,'신태희','편집 디자이너',-3.277,.1,-24,'discuss',273],
 [8,'채수빈','작가',2.244,3.211,90,'browse',307],
 [8,'김지호','회계 담당자',6.04,3.211,-90,'write',287],
 [8,'장선재','운영 매니저',-.924,2.44,93,'phone',209],
 [8,'권은비','마케터',4.373,-2.452,178,'check',196],
 [9,'김지성','모션 디자이너',-4,-.35,1,'write',284],
 [9,'신예슬','시각 디자이너',-5.187,2.331,3,'write',303],
 [9,'양지훈','아트 디렉터',-3.139,2.38,1,'write',347],
 [9,'오지은','색 보정 전문가',1.449,2.818,90,'explain',274],
 [9,'김승우','인테리어 디자이너',3.657,2.818,-90,'discuss',264],
 [9,'전은희','화가',5.044,1.786,165,'paintCanvas',281],
 [10,'나은영','사진 동호회원',-2.704,0,6,'drinkSeat',248],
 [10,'백지원','건축 설계자',5.61,-.504,-83,'drinkSeat',215],
 [10,'정지운','구경 나온 사람',5.61,.773,-102,'discuss',231],
 [10,'하준영','광고 기획자',-3.459,3.779,-56,'chat',264],
 [10,'배시현','회사원',-4.254,4.532,129,'phone',262],
 [10,'유진영','단골손님',1.404,-1.366,44,'chat',182],
 [10,'박여운','여행 작가',2.354,-.841,-117,'check',201]
];
const visitorActions={
 check:['check','📝','둘러보는 중','뭘 살까?/다음엔 좀 더 일찍 와야지.'],
 phone:['phone','📱','메시지 확인 중','여기서 만나기로 했지./도착하면 알려 줘!'],
 chat:['talk','💬','이야기 중','그 얘기 좀 더 해 봐./다음엔 다 같이 오자.'],
 serve:['work','🥐','주문 준비 중','거의 다 됐어요./따뜻할 때 드세요.'],
 browse:['book','📖','독서 중','이 부분 참 좋다./후속편에서는 무슨 일이 생길까?'],
 browseShelf:['reach','📚','책 정리 중','이 책은 신간 코너로./누가 여기에 잘못 꽂았네.'],
 write:['type','💻','초안 작성 중','한 번만 더 읽어 보자./일단 저장부터 해야겠다.'],
 discuss:['discuss','💬','이야기 중','그건 생각 못 했네./잠깐, 그래서 어떻게 됐어?'],
 explain:['brief','✏️','아이디어 설명 중','여기 좀 봐요./두 가지 방법이 있어요.'],
 listenIn:['listen','🗒️','듣는 중','적어 둬야겠다./오, 그렇게 해도 되겠네.'],
 class:['balance','🌿','균형 잡기 연습 중','한 지점에 시선을 두자./천천히, 흔들리지 않게.'],
 stretchMat:['lunge','🧘','스트레칭 중','어깨에 힘을 빼자./시원하다.'],
 jog:['jog','👟','러닝머신에서 뛰는 중','한 바퀴만 더!/다리는 무거운데 머리는 맑네.'],
 drinkSeat:['sip','☕','한 모금 마시는 중','잠깐만 앉았다 가야지./여기가 명당이네.'],
 coach:['reach','💪','운동 기구 정리 중','가벼운 아령은 왼쪽에./내일 수업 준비 끝.'],
 cards:['cards','🃏','카드 게임 중','어떤 카드를 낼까?/표정 관리하자.'],
 paintCanvas:['paint','🎨','그림을 그리는 중','그림자에 파란색을 조금./멀리서 보면 어때?'],
 wander:['stand','🌙','산책 중','여기서 보니 도시가 다르네./바람을 조금 더 쐴까?']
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
