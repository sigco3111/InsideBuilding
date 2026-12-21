// The title uses the actual night scene, with a clock independent of the journal.
const lobby=$('lobby'),reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const verticalMenu=matchMedia('(max-aspect-ratio: 11/10)');
let returnView=null,previewTime=0,previewFrame=-Infinity,padState=0;
const menuButtons=[$('begin'),$('how'),$('audioChoice')];
function stepMenu(direction){
 lobby.classList.add('navigating');
 const current=menuButtons.indexOf(document.activeElement);
 menuButtons[(Math.max(0,current)+direction+menuButtons.length)%menuButtons.length].focus();
}
function pollMenuPad(){
 if(!navigator.getGamepads||!window.isSecureContext)return;
 let pad;
 try{pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==='standard')}
 catch{return} // Embedded browsers may restrict access to gamepads.
 if(!pad){padState=0;return}
 const up=pad.buttons[12].pressed||pad.buttons[14].pressed||pad.axes[1]<-.6||pad.axes[0]<-.6;
 const down=pad.buttons[13].pressed||pad.buttons[15].pressed||pad.axes[1]>.6||pad.axes[0]>.6;
 const state=up?1:down?2:pad.buttons[0].pressed?3:pad.buttons[1].pressed?4:0;
 const pressed=state&&state!==padState;padState=state;
 if($('guide').open){
   if(pressed&&state>=3)$('guide').close();
   else if(up||down)$('guide').scrollTop+=up?-9:9;
 }else if(pressed){
   if(up||down)stepMenu(up?-1:1);
   else if(state===3)(menuButtons.find(b=>b===document.activeElement)||$('begin')).click();
   else if(returnView)$('begin').click();
   else $('begin').focus();
 }
}
function openLobby(resuming){
 if(lobby.open||lost)return;
 if(resuming){
   returnView={selected,focused,enabled:controls.enabled,near:camera.near,
     target:controls.target.clone(),position:camera.position.clone()};
   selected=null;focused=-1;
 }
 controls.enabled=false;camera.near=.15;camera.updateProjectionMatrix();
 previewTime=0;previewFrame=-Infinity;lastShadow=-1;
 lobby.classList.remove('navigating');
 $('toast').hidden=true;
 $('begin').querySelector('span').textContent=resuming?'Continue':'Start Game';
 document.body.classList.add('waiting');
 lobby.showModal();
}
function setupLobby(startAudio,closeMixer){
 const dust=lobby.querySelector('.embers');
 for(let i=1;i<=46;i++){
   const mote=document.createElement('b'),size=.8+(i*13%17)/8;
   Object.assign(mote.style,{left:(i*37.71%100)+'%',top:(i*13.49%105)+'%',
     height:size+'px',width:size+'px',animationDelay:-(i*3.73%15)+'s',animationDuration:10+(i%9)+'s'});
   dust.append(mote);
 }
 $('logo').onclick=()=>{closeMixer();openLobby(true)};
 $('how').onclick=()=>modal('guide');
 $('begin').onclick=()=>{
   if(!lobby.open||lost)return;
   lobby.close();document.body.classList.remove('waiting');
   if(returnView){
     const v=returnView;
     selected=v.selected;focused=v.focused;controls.enabled=v.enabled;
     controls.target.copy(v.target);camera.position.copy(v.position);
     camera.near=v.near;camera.updateProjectionMatrix();camera.lookAt(v.target);
     returnView=null;
     sim.update(hour,seconds);
   }else focusLevel(-1,reducedMotion.matches);
   lastShadow=-1;lastInfo=0;frameCount=0;
   startAudio();
   lastNow=fpsTime=performance.now();
   canvas.tabIndex=-1;canvas.focus({preventScroll:true});
 };
 lobby.oncancel=e=>{e.preventDefault();if(returnView)$('begin').click()};
 lobby.onpointerdown=()=>lobby.classList.remove('navigating');
 lobby.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   const index=menuButtons.indexOf(document.activeElement);
   if(e.key==='Tab'||e.key.startsWith('Arrow')){
     e.preventDefault();
     const back=e.shiftKey||e.key==='ArrowLeft'||e.key==='ArrowUp';
     stepMenu(back?-1:1);
   }else if(e.repeat)e.preventDefault();
   else if(e.key.toLowerCase()==='m')$('audioChoice').click();
   else if(e.key==='?')$('how').click();
   else if(index<0&&(e.key==='Enter'||e.key===' ')){e.preventDefault();$('begin').click()}
 });
 window.addEventListener('resize',()=>{previewFrame=-Infinity});
}
function drawLobby(now){
 // Render the preview at most 30 times a second. Never advance the player's
 // clock, flight, weather, or discoveries while the menu is open.
 if(now-previewFrame<32)return;
 pollMenuPad();
 if(!lobby.open)return;
 if(Number.isFinite(previewFrame)&&!reducedMotion.matches)
    previewTime+=Math.min(.1,(now-previewFrame)/1000);
 previewFrame=now;
 const portrait=verticalMenu.matches;
 const angle=.724+.09*Math.sin(previewTime*.112),tilt=.241+.012*Math.sin(previewTime*.154);
 const height=portrait?Math.max(80.5,29/camera.aspect):Math.max(51.5,45/camera.aspect);
 const distance=height/(2*Math.tan(camera.fov*Math.PI/360));
 const right=new V(Math.cos(angle),0,-Math.sin(angle));
 const offset=new V(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt));
 const up=new V().crossVectors(offset,right);
 controls.target.set(1.06,portrait?18.2:19.13,0)
   .addScaledVector(right,portrait?0:-height*camera.aspect*.204)
   .addScaledVector(up,portrait?-height*.173:0);
 camera.position.copy(controls.target).addScaledVector(offset,distance);
 camera.lookAt(controls.target);camera.updateMatrixWorld();
 const t=132+previewTime%90,h=18+t/60;
 const lift=sim.update(h,t);
 drawBuilding(h,t,0,lift);
 Sound.update(0,h,false,lift);
}
