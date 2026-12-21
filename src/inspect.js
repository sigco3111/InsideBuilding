// Offline visual regression fixture. Never included in the game.
function proofRooms(){
 const sheet=document.createElement('canvas');
 const query=new URLSearchParams(location.search);
 const single=query.has('f');
 const w=single?innerWidth:Math.floor(innerWidth/2),h=single?innerHeight:Math.floor(innerHeight/5);
 sheet.width=innerWidth;sheet.height=innerHeight;
 const out=sheet.getContext('2d');
 document.body.classList.add('clean');
 sheet.style.cssText='display:block !important;position:fixed;inset:0;z-index:999;width:100%;height:100%;';
 document.body.appendChild(sheet);
 const assertions=new Set();
 const rigSamples=new Map(),turns=new Set();
 const headcounts=[],crossings=[];
 let collisions=0;
 if(!query.has('fast')){
 let hinges=0;
 for(const person of sim.people)person.root.traverse(o=>{
   if(!o.isSkinnedMesh)return;
   hinges+=o.userData.cast?4:1;
   const {position,skinWeight:w}=o.geometry.attributes;
   for(let i=0;i<w.count;i++){
     const sum=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i);
     if(!(Math.abs(sum-1)<1e-5)||!Number.isFinite(position.getX(i)+position.getY(i)+position.getZ(i)))
       throw Error('Bad hinge on '+person.name);
   }
 });
 if(hinges!==4*sim.people.length)throw Error('Missing skinning');
 sheet.setAttribute('data-hinges',hinges);
 const observed=new Set(),doors=new Set(),riders=new Set(),last=new Map();
 let fastest=0,stairsPerSecond=0,closest=10,worst='',gapAt='',worstLift=0,prevLift=0;
 for(let i=0;i<=1920;i++){
   const lift=sim.update(18+i/240,i/4);
   worstLift=Math.max(worstLift,Math.abs(lift.level-prevLift)*H*4);prevLift=lift.level;
   if(lift.open>.00001&&Math.abs(lift.level-Math.round(lift.level))>.00001)throw Error('Doors between floors');
   if(!Number.isFinite(lift.level)||lift.level<0||lift.level>9.01)throw Error('Elevator out of bounds');
   if(i%240===0)headcounts.push(sim.people.filter(p=>p.active).length);
   for(const p of sim.people){
     if(!p.active)continue;
     if(!Number.isFinite(p.root.position.lengthSq()+p.height))throw Error('Invalid actor transform: '+p.name);
     for(const limb of p.limbs){
       const posture=limb.upper.rotation.x+limb.hip.rotation.x+limb.knee.rotation.x+limb.ankle.rotation.x+
         limb.elbow.rotation.x+limb.hand.rotation.x+limb.fingers.rotation.z+p.head.rotation.x;
       if(!Number.isFinite(posture))throw Error('Invalid joint '+p.name+' @ '+i/4);
     }
     if(!rigSamples.has(p.id)){
       const mat=p.head.children[0].children[0].material;
       if(!mat.userData.face)throw Error('Missing animated face on '+p.name);
       rigSamples.set(p.id,mat.uuid);
     }
     if(p.event>=0)assertions.add(p.event);
     const v=p.root.position;
     if(p.transit){
       const key=p.id+'/'+p.transit.start;
       const before=last.get(p.id);
       if(before&&i===before.i+1){
         const speed=v.distanceTo(before.pos)*4;
         if(!p.riding&&!before.riding&&speed>fastest){fastest=speed;worst=[p.id,i/4,speed.toFixed(2)].join('/')}
       }
       last.set(p.id,{i,pos:v.clone(),riding:p.riding});
       if(p.onStairs){
         const r=Math.hypot(v.x-spiralX,v.z-spiralZ);
         if(r<1.2||r>2.1)throw Error('Outside spiral');
         stairsPerSecond=Math.max(stairsPerSecond,Math.abs(p.transit.to-p.transit.from)*treads/(p.transit.end-p.transit.start));
         observed.add(key);
         for(const other of sim.people){
           if(!other.onStairs||!other.active||p.id<=other.id)continue;
           const d=other.root.position.distanceTo(v);
           if(d<closest){closest=d;gapAt=[p.id,other.id,i/4,d.toFixed(3)].join('/')}
         }
       }
       if(p.riding){
         if(Math.abs(v.y-lift.level*H)>1e-5||Math.hypot(v.x-9.25,v.z-.5)>.81)throw Error('Rider separated from lift');
         riders.add(key);
       }
       if((p.boarding||p.alighting)&&v.x>7.93&&v.x<8.65){
         if(lift.open<.99||Math.abs(v.y-lift.level*H)>.002)throw Error('Door crossing blocked '+p.id+' at '+i/4);
         doors.add(key+(p.boarding?'in':'out'));
       }
     }
     if(p.guest){
       for(const other of sim.people){
         if(other.id>=p.id||!other.active||p.floor!==other.floor)continue;
         if(p.root.position.distanceToSquared(other.root.position)<.28*.28){
           collisions++;
           if(crossings.length<6)crossings.push([p.name,other.name,i/4].join('/'));
         }
       }
     }
   }
   const [left,right]=[77,78].map(k=>sim.people[k]);
   if(left.exchange&&right.exchange){
     if(left.exchange.speaks*right.exchange.speaks>0)throw Error('Overlapping turns');
     if(left.exchange.speaks>.5)turns.add(left.id);
     if(right.exchange.speaks>.5)turns.add(right.id);
   }
 }
 if(new Set(rigSamples.values()).size!==sim.people.length||turns.size!==2)throw Error('Missing face or speaker');
 sheet.setAttribute('data-rigs',[rigSamples.size,...turns].join('/'));
 const flights=sim.journeys.filter(j=>j.kind==='stair').length;
 if(observed.size!==flights||riders.size!==sim.journeys.length-flights||doors.size!==2*riders.size)throw Error('Unobserved journey');
 sheet.setAttribute('data-trips',[observed.size,riders.size,doors.size,stairsPerSecond.toFixed(2),worst,gapAt,worstLift.toFixed(2)].join(','));
 if(assertions.size!==8)throw Error('Missing event');
 for(let i=0;i<8;i++){
   sim.update(18+eventTimes[i]/60,eventTimes[i]);
   if(!sim.people.some(p=>p.active&&p.event===i&&p.floor===eventFloors[i]))throw Error('Missing journal target '+i);
 }
 }
 paused=true;
 const t=+(query.get('t')||132);
 if(query.has('keys')){
   const press=key=>window.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true}));
   const result=[];
   for(const [key,kind] of [['e','lift'],['s','stair']]){
     seek(t);sim.update(hour,seconds);focusLevel(-1,true);
     playPause(true);press(key);
     const person=selected,leg=person?.transit;
     if(leg?.kind!==kind||paused||rate!==1)throw Error('Follow key '+key+' did not select '+kind);
     const begin=seconds,frames=Math.ceil(30*(leg.end-begin+.12));
     let maxOffset=0;
     for(let n=1;n<=frames;n++){
       seconds=begin+n/30;hour=18+seconds/60;
       sim.update(hour,seconds);moveCamera(1/30);
       if(selected!==person||focused!==person.floor)throw Error('Lost traveller '+key);
       if(n>30)maxOffset=Math.max(maxOffset,controls.target.distanceTo(person.root.position.clone().add(new V(0,.88,0))));
     }
     panel();
     if(focused!==leg.to||$('personName').textContent!==person.name||maxOffset>1.1)throw Error('Failed arrival '+key+' '+maxOffset);
     result.push([key,person.name,leg.from+1,leg.to+1,maxOffset.toFixed(2)].join('/'));
     press('Escape');
     if(selected||focused!==leg.to)throw Error('Failed to exit '+key);
   }
   sheet.setAttribute('data-keys',result.join(','));
   paused=true;document.body.classList.add('clean');
 }
 seek(t);
 if(query.has('rain'))wet=+ (isRaining=true);
 const quality=query.get('q')||'HIGH';
 setQuality(quality);
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 if(composer)composer.setSize(w,h);
 for(let i=0;i<(single?1:10);i++){
   const f=single?Number(query.get('f'))-1:9-i;
   focusLevel(f,true);
   if(query.has('chat')){
     sim.update(hour,seconds);
     for(let n=0;n<Number(query.get('chat'));n++)$('chat').click();
     if(!conversation)throw Error('No table selected');
     const [a,b]=conversation;
     for(let j=0;j<28;j++)moveCamera(1/30);
     if(query.has('face')){
       $('face').click();
       for(let j=0;j<28;j++)moveCamera(1/30);
     }
     paused=true;
     sheet.setAttribute('data-cast',[a,b,sim.people[a].state,sim.people[b].state,selected?.name].join('/'));
   }else if(query.has('follow')){
     sim.update(hour,seconds);followJourney(query.get('follow'));paused=true;
     const view=flight;
     controls.target.copy(view.end);camera.position.copy(view.goal).add(view.end);flight=null;
     controls.enabled=true;controls.update();
     sheet.setAttribute('data-follow',[selected.name,selected.state,seconds].join('/'));
   }else if(query.has('portrait')){
     sim.update(hour,seconds);
     const p=sim.people[+query.get('portrait')];
     selected=p;focused=p.floor;
     const center=p.head.localToWorld(new V(0,+query.get('level')||.048,0));
     const forward=p.head.getWorldDirection(new V());
     fly(center,+(query.get('d')||3.1),Math.atan2(forward.x,forward.z)+Number(query.get('turn')||.29),+(query.get('e')||.066),true);
     sheet.setAttribute('data-face',[p.id,p.name,p.state,p.floor,p.active,p.root.rotation.y].join('/'));
   }else if(query.has('person')){
     sim.update(hour,seconds);
     const p=sim.people[+query.get('person')];
     selected=p;focused=p.floor;
     const center=p.root.position.clone();
     center.y+=+(query.get('y')||.93);
     fly(center,+(query.get('d')||8.4),+(query.get('a')||.44),+(query.get('e')||.135),true);
   }else if(query.has('at')){
     const [x,y,z,d,a,e]=query.get('at').split(',').map(Number);
     fly(new V(x,y,z),d,a,e,true);
   }
   if(f>=0&&!single){
     const goal=new V(.12,f*H+1.02,.44);
     fly(goal,Math.max(25.6,54/camera.aspect)*lensFactor(),.271,.352,true);
   }
   renderer.info.autoReset=false;renderer.info.reset();
   lastNow=performance.now();loop(lastNow);
   out.drawImage(canvas,i%2*w,Math.floor(i/2)*h,w,h);
 }
 sheet.setAttribute('data-occupancy',headcounts.join(','));
 sheet.setAttribute('data-crossings',[collisions,...crossings].join(','));
 if(query.has('reel')){
   // Fixed simulation intervals for reproducible motion review at 24 fps.
   // Capture the actual WebGL framebuffer in the same turn as each draw.
   document.body.classList.add('clean');sheet.hidden=true;sheet.style.display='none';
   paused=false;
   window.renderReviewFrame=()=>{
     loop(lastNow+1000/24);
     return canvas.toDataURL('image/jpeg',.96).split(',')[1];
   };
 }
 sheet.setAttribute('data-report',[sim.people.length,sim.people.filter(p=>p.active).length,assertions.size,renderer.info.render.calls,renderer.info.render.triangles,mode].join(','));
}
