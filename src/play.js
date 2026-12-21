const icons={
 mixer:'M5 4v8m0 5v3M12 4v3m0 5v8m7-16v8m0 5v3M2 12h6v5H2zM9 7h6v5H9zM16 12h6v5h-6z',
 street:'M3 10l2-5h14l2 5m-18 0h18l1 2v6H2v-6zm2 4h2m10 0h2M5 18v2m14-2v2',
 chat:'M4 3h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 14h6l5 4v-4a2 2 0 0 0 2-2V9M6 7h7m-7 3h4',
 stairs:'M3 20h18M3 17h5v-5h5V7h5V3h3M3 11l8-8',
 elevator:'M4 3h16v18H4zM8.5 16V8m-2.3 2.5L8.5 8l2.3 2.5M15.5 8v8m-2.3-2.5 2.3 2.5 2.3-2.5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 moon:'M20.8 13.6A9.1 9.1 0 0 1 10.4 3.2a9 9 0 1 0 10.4 10.4Z',
 rain:'M5 15a4 4 0 1 1 1-7 6.2 6.2 0 0 1 12 1 3.5 3.5 0 0 1 1 6M9 14l-2 5m6-4-2 6m6-7-2 5',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2M12 17h.1',
 close:'M5 5l14 14M5 19 19 5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 pause:'M8 5h2v14H8zm6 0h2v14h-2z',play:'M7 4v16l13-8z',
 home:'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5M8 12h8m-4-4v8',
 all:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 label:'M4 4h16a1 1 0 0 1 1 1v11H10l-5 4v-4H3V5zM8 10h.2M12 10h.2M16 10h.2'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const floorNames=['Lobby & Security','Books & Bakery','Fitness Studio','Engineering','Pool Lounge','Book Café','Meeting Rooms','Break Room','Design Studio','Rooftop Garden'];
const floorText=f=>f===9?'RF':(f+1)+'F';
const Sound=buildSound();
let hour=20.2,seconds=132,rate=1,paused=false,wet=0,isRaining=false,muted=true,showTags=false;
let sim,updateCity,animateInterior,drawPeople,moveLift,focused=-1,selected=null,flight=null,lost=false;
let lastNow=0,notifyId,lastInfo=0,frameCount=0,fpsTime=0;
// The player's log is independent of development playthroughs.
const keyName='InsideBuilding.players.nine.v1',discovered=new Set();
try{for(const n of JSON.parse(localStorage.getItem(keyName)||'[]'))if(Number.isInteger(n)&&n>=0&&n<8)discovered.add(n)}catch{}
const floorButtons=[],eventTimes=[18,105,150,225,255,300,363,435],eventFloors=[8,0,6,3,7,9,8,7];
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),tmp=new V();
const hitGeo=new THREE.CapsuleGeometry(.36,.99,4,8),hitMat=new THREE.MeshBasicMaterial(),targets=[];
function toast(msg,ms=2900){
 $('toast').textContent=msg;$('toast').hidden=false;clearTimeout(notifyId);notifyId=setTimeout(()=>$('toast').hidden=true,ms);
}
function updateLog(){
 $('score').textContent=$('count').textContent=discovered.size+' / 8';
 $('entries').replaceChildren();
 sim.events.forEach((e,i)=>{
   const btn=document.createElement('button'),found=discovered.has(i);
   if(found)btn.className='found';
   btn.innerHTML='<b>'+(found?'✓ ':'0'+(i+1)+' ')+e.title+'</b><small>'+e.hint+'</small>'+(found?'<span>'+e.description+'</span>':'');
   btn.title='Jump to this scene';
   btn.onclick=()=>{ $('book').close();seek(eventTimes[i]);focusLevel(eventFloors[i]);playPause(true);toast('Select the person marked in gold.'); };
   $('entries').append(btn);
 });
}
function discover(p){
 if(p.event<0||discovered.has(p.event))return;
 discovered.add(p.event);
 try{localStorage.setItem(keyName,JSON.stringify([...discovered]))}catch{}
 updateLog();Sound.click(true);
 toast(discovered.size===8?'Night Watcher · You found all eight stories!':'Story saved · '+sim.events[p.event].title,3600);
}
let closeFace=false,conversation=null,outsideIndex=-1;
function framing(portrait=false,pair=null){
 outsideIndex=-1;$('street').classList.remove('on');
 closeFace=portrait;conversation=pair;
 $('face').textContent=portrait?'Full view (F)':'Close-up (F)';
 $('chat').classList.toggle('on',!!pair);
}
function watchStreet(){
 const next=(outsideIndex+1)%3;
 framing();outsideIndex=next;
 selected=null;focused=-1;$('person').hidden=true;refreshButtons();lastShadow=-1;
 $('street').classList.add('on');
 if(next===0){
   // Frame a passing car in the nearest lane without skipping through the evening.
   const phase=clamp(8*Math.round((seconds+3.35)/8),8,480);
   seek(phase-3.35);playPause(true);
   fly(new V(1.798,.23,12.29),Math.max(16.6,22/camera.aspect),1.14,.229);
   toast('Street traffic · Space to play · V for the next view');
 }else if(next===1){
   fly(new V(6,1.12,9),Math.max(32,47/camera.aspect),.595,.256);
   toast('Outside the café · V for the skyline');
 }else{
   fly(new V(5,35,-6),Math.max(77,104/camera.aspect),.809,.21);
   toast('City lights · 0 for the full building');
 }
}
function inspect(p){
 if(!p.active)return;
 framing();
 selected=p;focused=p.floor;discover(p);
 $('person').hidden=false;panel();
 const center=p.root.position.clone();center.y+=.95;
 const atDesk=p.floor===3||p.floor===8,stair=p.onStairs,car=p.transit?.kind==='lift';
 const distance=Math.max(stair?9.2:car?8.55:8.08,8.9/camera.aspect)*lensFactor();
 fly(center,distance,stair?1.525:car?.098:atDesk?.83:.49,stair?.216:car?.127:atDesk?.467:.329);
 refreshButtons();
}
// Pairs are sampled at the current time, including the interval between turns.
// Keep the table in the frame instead of panning each time the speaker changes.
const conversations=[
 [77,78,2.55,1.12,2.82,6.17,.147,.193,3.12],
 [68,69,-3.91,1.18,.42,5.27,-.119,.129,2.49],
 [59,60,-1.53,1.1,3.18,6.52,-.155,.176,3.09],
 [47,48,-3.85,1.04,3.07,7.19,.103,.182,3.62],
 [49,50,-4.15,1.16,-.68,5.2,.13,.143,2.48],
 [57,58,2.68,1.15,2.59,7.22,.046,.174,3.48]
];
function watchTable(){
 const options=conversations.filter(([a,b])=>sim.people[a].active&&sim.people[b].active&&
    sim.people[a].exchange&&sim.people[b].exchange);
 if(!options.length){toast('The tables are quiet. Try earlier in the evening.');return}
 const pair=options[(options.indexOf(conversation)+1)%options.length];
 const [a,b,x,y,z,dist,angle,elev,width]=pair;
 const left=sim.people[a],right=sim.people[b];
 selected=null;focused=left.floor;framing(false,pair);$('person').hidden=true;
 refreshButtons();lastShadow=-1;
 $('task').textContent=floorText(focused)+' '+left.name+' · '+right.name;
 fly(new V(x,focused*H+y,z),Math.max(dist,(width+.5)/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect)),angle,elev);
 document.querySelector('[data-speed="1"]').click();
}
function portraitTarget(p){
 return p.head.localToWorld(new V(0,.048,.015));
}
function watchFace(){
 if(closeFace&&selected){inspect(selected);return}
 let p=selected;
 if(!p&&conversation){
   const [a,b]=conversation;
   p=sim.people[a].exchange?.speaks>0?sim.people[a]:sim.people[b];
 }
 if(!p)p=sim.people.find(p=>p.active&&p.floor===focused&&!p.onStairs)||
    sim.people.filter(p=>p.active).sort((a,b)=>b.floor-a.floor)[0];
 if(!p)return;
 inspect(p);framing(true);
 const center=portraitTarget(p),direction=p.head.getWorldDirection(new V());
 const angle=Math.atan2(direction.x,direction.z);
 fly(center,Math.max(3.09,1.76/camera.aspect),angle+(Math.sin(angle)>.1?-.367:.367),.089);
}
// Follow actual scheduled legs. E includes the wait and boarding sequence.
// S favours the closest side of the helix and leaves the clock alone when possible.
function followJourney(kind){
 const t=(hour-18)*60;
 const trips=sim.journeys.filter(j=>j.kind===kind);
 const current=selected?.transit;
 let chosen;
 if(kind==='stair'){
   const active=trips.filter(j=>j.start<=t&&j.end>t+1.6);
   const score=j=>{const v=j.person.root.position;return v.x+.55*v.z};
   chosen=current?.kind==='stair'?active[(active.indexOf(current)+1)%active.length]:
     active.sort((a,b)=>score(b)-score(a))[0];
   if(chosen===current)chosen=null;
 }else if(current?.kind!=='lift')chosen=trips.find(j=>j.start<=t&&j.end>=t);
 if(!chosen)chosen=trips.find(j=>j.start>t+.12)||trips[0];
 if(!chosen)return;
 if(kind==='lift'||t<chosen.start||t>chosen.end){
   seek(chosen.start+(kind==='stair'?.53:.001));
   sim.update(hour,seconds);
 }
 rate=1;playPause(false);
 document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',+b.dataset.speed===rate));
 inspect(chosen.person);
}
function panel(){
 const p=selected;if(!p)return;
 $('personFloor').textContent=floorText(p.floor)+' · '+(p.onStairs?'Spiral stairs':p.inCar?'Glass elevator':floorNames[p.floor]);
 $('personName').textContent=p.name;$('role').textContent=p.role;
 $('thought').textContent='“'+p.thought+'”';$('state').textContent=p.icon+' '+p.state;
 $('percent').textContent=p.fatigue+'%';$('bar').firstElementChild.style.width=p.fatigue+'%';
}
function lensFactor(){return Math.tan(11*Math.PI/180)/Math.tan(camera.fov*Math.PI/360)}
function frameDistance(){return Math.max(50.7,26.5/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360))}
function fly(target,d,angle,elev,now=false){
 const off=new V(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev)).multiplyScalar(d);
 controls.enabled=false;controls.enableDamping=false;controls.update();controls.enableDamping=true;
 if(now){controls.target.copy(target);camera.position.copy(off).add(target);controls.update();controls.enabled=true;flight=null;return}
 flight={t:0,from:controls.target.clone(),off:camera.position.clone().sub(controls.target),end:target,goal:off};
}
function refreshButtons(){
 floorButtons.forEach((b,i)=>b.classList.toggle('on',focused===i-1));
 $('task').hidden=focused<0||!!selected;
 if(focused>=0)$('task').textContent=floorText(focused)+' '+floorNames[focused];
}
function focusLevel(f,now=false){
 framing();
 selected=null;focused=f;$('person').hidden=true;
 if(f<0)fly(new V(1.06,17.88,0),frameDistance(),.708,.214,now);
 else fly(new V(.3,H*f+1.12,.44),Math.max(30.8,55.3/camera.aspect)*lensFactor(),.53,f===3?.52:.411,now);
 refreshButtons();lastShadow=-1;
}
const followVel=new V(),aimPoint=new V();
function moveCamera(dt){
 if(conversation&&!conversation.slice(0,2).every(id=>sim.people[id].exchange)){
   focusLevel(focused);
 }
 const distance=camera.position.distanceTo(controls.target);
 const faceMix=closeFace?1:smooth(5.98-distance,0,2.77);
 if(selected){
   if(!selected.active){focusLevel(-1);toast('They’ve left the building.');return}
   if(focused!==selected.floor){focused=selected.floor;refreshButtons();lastShadow=-1}
   aimPoint.copy(selected.root.position);aimPoint.y+=.88;
   if(faceMix>0)aimPoint.lerp(portraitTarget(selected),faceMix);
 }
 if(flight){
   const a=flight;a.t+=dt/.84;const s=smooth(a.t,0,1);
   if(selected)a.end.copy(aimPoint);
   controls.target.lerpVectors(a.from,a.end,s);
   camera.position.lerpVectors(a.off,a.goal,s).add(controls.target);
   if(s>=1){flight=null;controls.enabled=true;followVel.set(0,0,0)}
 }else if(selected){
   for(const k of ['x','y','z']){
     const x=controls.target[k],goal=aimPoint[k];
     const pos=dynamics.follow_position(x,followVel[k],goal,15,dt);
     followVel[k]=dynamics.follow_velocity(x,followVel[k],goal,15,dt);
     controls.target[k]=pos;camera.position[k]+=pos-x;
   }
 }
 controls.update();camera.updateMatrixWorld();
 // At portrait range cut away intervening walls and desktop screens.
 const rail=selected?.onStairs?Math.max(.15,distance-1.07):.15;
 const near=selected&&!flight?mix(rail,Math.max(.15,distance-.68),faceMix):.15;
 if(Math.abs(camera.near-near)>.0001){
   camera.near=near;camera.updateProjectionMatrix();
   if(occlusion)occlusion.uniforms.nf.value.x=near;
 }
}
function makeTargets(){
 for(const p of sim.people){
   const o=new THREE.Mesh(hitGeo,hitMat);o.userData.p=p;targets.push(o);
   const tip=document.createElement('button');tip.className='tag';tip.hidden=true;
   tip.onclick=()=>inspect(p);tip.setAttribute('aria-label','Follow '+p.name);$('labels').append(tip);p.tag=tip;
 }
}
function positionTags(){
 const used=[],liveEvents=new Set();
 for(const p of sim.people){
   const point=p.root.position,tip=p.tag;
   if(p.active&&p.event>=0&&!discovered.has(p.event))liveEvents.add(p.floor);
   const target=targets[p.id];
   target.position.copy(point);target.position.y+=p.height*.52;
   target.scale.setScalar(focused<0?1.39:1);target.scale.y=Math.max(.57,p.height/1.7);
   target.updateMatrixWorld();
   const event=p.event>=0&&!discovered.has(p.event);
   const inFocus=!conversation&&focused===p.floor;
   if((focused>=0&&p.floor!==focused&&!showTags)||!p.root.visible||(!event&&!showTags&&(!inFocus||p.guest))||p===selected){tip.hidden=true;continue}
   tmp.copy(point);tmp.y+=p.height+.27;tmp.project(camera);
   const x=(tmp.x*.5+.5)*innerWidth,y=(.5-tmp.y*.5)*innerHeight;
   const label=inFocus&&showTags&&!event?p.thought:p.name.split(' ')[0];
   const txt=(event?'✦':p.icon)+' '+label;
   if(tip.textContent!==txt){
     tip.textContent=txt;
     p.tagRadius=22+label.length*3.35;
   }
   const radius=Math.min(p.tagRadius,innerWidth*.39);
   if(tmp.z>1||tmp.z< -1||y<42||y>innerHeight-70||x<radius||x>innerWidth-radius||used.some(u=>Math.abs(u.x-x)<u.radius+radius&&Math.abs(u.y-y)<32&&(!event||u.event))){tip.hidden=true;continue}
   used.push({x,y,event,radius});
   tip.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-100%)';
   tip.classList.toggle('event',event);tip.hidden=false;
 }
 for(let i=0;i<10;i++)floorButtons[i+1].classList.toggle('has-event',liveEvents.has(i));
}
function pick(e){
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
 ray.setFromCamera(pointer,camera);
 const hits=ray.intersectObjects(targets.filter(o=>o.userData.p.root.visible),false);
 return hits[0]?.object.userData.p;
}
function playPause(stop){
 if(stop)updateClock();
 paused=stop;$('pause').innerHTML='<i>'+icon(stop?'play':'pause')+'</i>';
 $('pause').title=stop?'Play (Space)':'Pause (Space)';
 $('pause').setAttribute('aria-label',stop?'Play':'Pause');
 if(!stop&&hour>=26)seek(0);
}
function seek(minutes){
 hour=18+minutes/60;seconds=minutes;lastShadow=-1;updateClock();
 if(selected)focusLevel(selected.floor);
 if(minutes>=480)playPause(true);
}
function updateClock(){
 const m=Math.floor(hour*60+.0001);
 const pad=n=>('0'+n).slice(-2);
 $('clock').textContent=pad(Math.floor(m/60)%24)+':'+pad(m%60);
 $('phase').textContent=hour<19.5?'Dusk':hour<21.5?'Evening':hour<24?'Night':'Late night';
 $('scrub').value=(hour-18)*60;
 $('scrub').style.setProperty('--progress',(hour-18)*12.5+'%');
}
function modal(name){const dlg=$(name);if(dlg.open)dlg.close();else dlg.showModal()}
function zoom(value){
 if(flight)return;const offset=camera.position.clone().sub(controls.target).multiplyScalar(value);
 camera.position.copy(controls.target).add(offset);controls.update();
}
function weatherUI(){
 $('weather').innerHTML='<i>'+icon(isRaining?'rain':'moon')+'</i>';
 $('weather').title=(isRaining?'Turn off rain':'Turn on rain')+' (R)';
 $('weather').classList.toggle('on',isRaining);
}
function setupUI(){
 weatherUI();
 document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',+b.dataset.speed===rate));
 for(let i=-1;i<=9;i++){
   const btn=document.createElement('button');
   btn.dataset.tip=i===-1?'Overview':floorNames[i];
   btn.innerHTML=i===-1?'<i>'+icon('all')+'</i>':floorText(i);
   btn.setAttribute('aria-label',i<0?'Overview':floorText(i)+' '+floorNames[i]);
   btn.onclick=()=>focusLevel(i);floorButtons.push(btn);
   if(i===-1)$('floors').append(btn);else $('floors').insertBefore(btn,$('floors').children[1]||null);
 }
 for(const btn of document.querySelectorAll('[data-speed]'))btn.onclick=()=>{
   rate=+btn.dataset.speed;playPause(false);
   document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',b===btn));
 };
 $('scrub').oninput=e=>seek(+e.target.value);
 $('pause').onclick=()=>playPause(!paused);
 $('unfollow').onclick=()=>focusLevel(focused);
 $('stairs').onclick=()=>followJourney('stair');
 $('chat').onclick=watchTable;
 $('street').onclick=watchStreet;
 $('face').onclick=watchFace;
 $('elevator').onclick=()=>followJourney('lift');
 $('log').onclick=()=>modal('book');$('help').onclick=()=>modal('guide');
 document.querySelectorAll('dialog.glass').forEach(d=>{
   d.querySelector('.exit').onclick=()=>d.close();
   d.onclick=e=>{const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()};
 });
 $('graphics').onclick=()=>{setQuality(({HIGH:'ULTRA',ULTRA:'PERF',PERF:'HIGH'})[mode]);toast('Graphics · '+mode)};
 $('weather').onclick=()=>{
   isRaining=!isRaining;weatherUI();toast(isRaining?'Rain':'Clear skies',1600);
 };
 let soundWanted=true;
 try{
   soundWanted=localStorage.getItem('ibAudio')!=='off';
   for(const id of ['music','room']){
     const n=localStorage.getItem('ibVolume.'+id);
     if(n!==null&&Number.isFinite(+n))$(id+'Gain').value=n;
   }
 }catch{}
 function enableAudio(on){
   muted=!Sound.setEnabled(on);$('sound').innerHTML='<i>'+icon(muted?'mute':'sound')+'</i>';
   soundWanted=!muted;updateChoice();
   $('sound').title=(muted?'Unmute':'Mute')+' (M)';$('sound').setAttribute('aria-label',$('sound').title);
   try{localStorage.setItem('ibAudio',muted?'off':'on')}catch{}
 }
 $('sound').onclick=()=>enableAudio(muted);
 function openMixer(active){
   $('mixPanel').hidden=!active;
   $('mixer').classList.toggle('on',active);
   $('mixer').setAttribute('aria-expanded',String(active));
 }
 $('mixer').onclick=()=>openMixer($('mixPanel').hidden);
 $('mixClose').onclick=()=>openMixer(false);
 for(const id of ['music','room']){
   const range=$(id+'Gain'),value=$(id+'Level');
   value.textContent=range.value+'%';range.style.setProperty('--progress',value.textContent);
   range.oninput=()=>{
     value.textContent=range.value+'%';range.style.setProperty('--progress',value.textContent);
     try{localStorage.setItem('ibVolume.'+id,range.value)}catch{}
     if(muted)enableAudio(true);
     Sound.volumes();
   };
 }
 function updateChoice(){
   const b=$('audioChoice');
   b.setAttribute('aria-pressed',String(soundWanted));
   b.querySelector('i').innerHTML=icon(soundWanted?'sound':'mute');
   b.querySelector('span').textContent=soundWanted?'Sound on':'Sound off';
 }
 updateChoice();
 $('audioChoice').onclick=()=>enableAudio(!soundWanted);
 setupLobby(()=>{if(soundWanted)enableAudio(true)},()=>openMixer(false));
 document.addEventListener('pointerdown',e=>{
   if(!e.target.closest('#mixer,#mixPanel'))openMixer(false);
 },true);
 $('plus').onclick=()=>zoom(.77);$('minus').onclick=()=>zoom(1.3);$('home').onclick=()=>focusLevel(-1);
 $('tags').onclick=()=>{showTags=!showTags;$('tags').classList.toggle('on',showTags);toast(showTags?'Thoughts on':'Thoughts off',1400)};
 document.addEventListener('click',e=>{if(e.target.closest('button'))Sound.click()});
 let start;
 canvas.addEventListener('pointerdown',e=>start=e.button===0?[e.clientX,e.clientY]:null);
 canvas.addEventListener('pointerup',e=>{if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return;
  const p=pick(e);if(p)inspect(p);else if(selected)focusLevel(focused);start=null});
 canvas.addEventListener('pointermove',e=>{if(!e.buttons)canvas.style.cursor=pick(e)?'pointer':'grab'});
 canvas.addEventListener('dblclick',e=>{if(!pick(e)&&!selected)focusLevel(-1)});
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||document.querySelector('dialog[open]'))return;
  const key=e.key.toLowerCase();
  if(key==='b'||key==='escape'&&!$('mixPanel').hidden){openMixer($('mixPanel').hidden);return}
  if(/^[0-9]$/.test(key)){focusLevel(+key-1);return}
  if(key==='escape'){
    if(!document.body.classList.contains('clean')&&!selected&&focused===-1&&outsideIndex===-1){
      e.preventDefault();openLobby(true);return;
    }
    document.body.classList.remove('clean');focusLevel(selected?focused:-1);return
  }
  if(key==='h'){document.body.classList.toggle('clean');return}
  const cmd={' ':'pause',c:'chat',f:'face',v:'street',s:'stairs',e:'elevator',m:'sound',t:'tags',r:'weather',l:'log','?':'help','+':'plus','-':'minus'}[key];
  if(cmd){e.preventDefault();$(cmd).click()}
 });
 window.addEventListener('resize',resizeGame);
 new ResizeObserver(resizeGame).observe(canvas);
 document.addEventListener('visibilitychange',()=>{lastNow=performance.now()});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('message').textContent='Restoring graphics…';$('load').hidden=false});
 canvas.addEventListener('webglcontextrestored',()=>{try{sessionStorage.setItem('ibResume',JSON.stringify({hour,paused,rate,isRaining,mode}))}catch{}location.reload()});
 updateLog();makeTargets();updateClock();
}
function loop(now){
 if(lost)return;
 if(document.hidden){lastNow=now;requestAnimationFrame(loop);return}
 if($('lobby').open){
   drawLobby(now);
   $('load').hidden=true;
   requestAnimationFrame(loop);return;
 }
 const dt=clamp((now-lastNow)/1000,0,.05);
 const uiDelta=clamp((now-lastNow)/1000,0,.5);lastNow=now;
 const delta=paused||document.querySelector('dialog[open]')?0:dt*rate;
 if(hour<26){hour+=delta/60;seconds+=delta}
 if(hour>=26&&!paused){hour=26;playPause(true);toast('2 AM · Press Play to return to 6 PM.',4800)}
 wet=mix(wet,+isRaining,1-Math.exp(-dt*4));
 const lift=sim.update(hour,seconds);
 moveCamera(uiDelta);
 drawBuilding(hour,seconds,wet,lift);
 Sound.update(wet,hour,focused!==-1,lift);
 positionTags();
 if(now-lastInfo>100){
   lastInfo=now;updateClock();panel();
   if(!$('mixPanel').hidden)$('hearing').textContent=muted?'Muted · Press M to unmute':focused<0?'City at night · Traffic and wind':floorText(focused)+' '+floorNames[focused];
   $('stairs').classList.toggle('on',!!selected?.onStairs);
   $('elevator').classList.toggle('on',selected?.transit?.kind==='lift');
 }
 frameCount++;
 if(now-fpsTime>=750){$('fps').textContent=Math.round(1000*frameCount/(now-fpsTime))+' FPS';fpsTime=now;frameCount=0}
 if(!$('load').hidden)$('load').hidden=true;
 requestAnimationFrame(loop);
}
function drawBuilding(hour,seconds,wet,lift){
 const top=focused<0?9:selected?Math.max(focused,Math.ceil(selected.root.position.y/H-.03)):focused;
 levels.forEach((g,i)=>{
   g.visible=i<=top;
   ceilings[i].visible=i!==focused && i<=lift.lightsOffAbove;
   stairFlights[i].visible=i!==focused||!!selected;
 });
 for(const p of sim.people)p.root.visible=p.active&&p.floor<=top&&(!p.onStairs||stairFlights[Math.floor(p.root.position.y/H)]?.visible!==false);
 drawPeople();moveLift(lift.level,lift.open,top);animateInterior(seconds,hour);updateCity(hour,seconds,wet);
 updateSky(hour,seconds,wet,lift.lightsOffAbove);
 updateStudio();drawWorld(seconds);
}
async function startGame(){
 try{
  setupGL();initMaterials();
  await Promise.all([loadCast(),loadStudio()]);
  const city=group(scene);updateCity=buildCity(city);batchStatic(city);
  moveLift=buildShell();animateInterior=buildInteriors(levels);planDepartures();precomputeLighting();
  levels.forEach(batchStatic);ceilings.forEach(batchStatic);stairFlights.forEach(batchStatic);
  liftFrames.forEach(batchStatic);stairPlanters.forEach(batchStatic);liftSightlines.forEach(batchStatic);
  const actors=group(scene);sim=buildPeople(actors);drawPeople=batchActors(actors);
  try{
   const backup=JSON.parse(sessionStorage.getItem('ibResume'));
   if(backup){sessionStorage.removeItem('ibResume');hour=backup.hour;seconds=60*(hour-18);paused=backup.paused;isRaining=backup.isRaining;mode=backup.mode;rate=backup.rate||1}
  }catch{}
  registerStudio();bakeInteriorLight();setupUI();setQuality(mode);focusLevel(-1,true);playPause(paused);
  openLobby(false);requestAnimationFrame(loop);
 }catch(err){$('message').textContent=err.message;console.error(err)}
}
requestAnimationFrame(()=>requestAnimationFrame(startGame));
