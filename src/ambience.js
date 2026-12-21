// All sound in this module uses the audio clock. A recording's speed does not
// change when the player scrubs time or watches the simulation at 5x.
function nightMix(context,master){
 const ctx=context,loops=new Map(),clips=new Map(),active=new Set();
 const bus=out=>{const g=ctx.createGain();g.connect(out);return g};
 const music=bus(master),effects=bus(master),duck=bus(music),events=bus(effects);
 const sets=[
   {avenue:.33,office:.23},
   {cafe:.38,office:.11},
   {fitness:.31,stride:.41},
   {keys:.39,office:.26},
   {discussion:.28,office:.19},
   {cafe:.49,discussion:.09},
   {office:.34,discussion:.43},
   {office:.14,discussion:.35},
   {office:.25,pen:.31,keys:.11},
   {roof:.43,discussion:.15}
 ];
 const cues=[['clink'],['pages','clink'],['weights'],[],[],['steam','clink','spoon'],['pages'],['spoon','clink'],['pages'],[]];
 const stereo={keys:-.34,pen:.27,office:-.18,discussion:.19,stride:.37,fitness:-.19,cafe:-.27,avenue:.13,roof:0};
 const level=(param,value,lag=.26)=>param.setTargetAtTime(value,ctx.currentTime,lag);
 function volumes(){
   const gain=id=>Math.pow(Number($(id).value)/100,2);
   level(music.gain,gain('musicGain'),.035);level(effects.gain,gain('roomGain'),.035);
 }
 volumes();
 const files=JSON.parse('@AUDIO@');
 let loaded=false,prior='',lastRoom=-2,prevTime=-1,prevDoor=0,lastShot=-99;
 let nextCue=0,round=0;
 const pos=pan=>{const p=ctx.createStereoPanner();p.pan.value=pan;return p};
 const ready=Promise.all(Object.entries(files).map(async ([file,bytes])=>{
   const name=file.split('.')[0];
   const audio=await ctx.decodeAudioData(decode(bytes).buffer);
   if(name!=='music'&&!Object.hasOwn(stereo,name)){clips.set(name,audio);return}
   // Opus can reintroduce a small endpoint mismatch after the offline
   // crossfade. Correct just the DC offset around the join, post-decode.
   if(name!=='music')for(let ch=0;ch<audio.numberOfChannels;ch++){
     const pcm=audio.getChannelData(ch),end=pcm.length-1,span=Math.round(audio.sampleRate*.004);
     const offset=(pcm[0]-pcm[end])*.5;
     for(let j=0;j<span;j++){
       const shift=.5*offset*(1+Math.cos(Math.PI*j/span));
       pcm[j]-=shift;pcm[end-j]+=shift;
     }
   }
   const src=ctx.createBufferSource();src.buffer=audio;src.loop=true;
   const gain=bus(name==='music'?duck:effects);
   gain.gain.value=0;
   if(name==='music')src.connect(gain);
   else src.connect(pos(stereo[name])).connect(gain);
   loops.set(name,{gain:gain.gain,src});
 })).then(()=>{
   const at=ctx.currentTime+.025;
   for(const {src} of loops.values())src.start(at);
   loaded=true;prior='';
 }).catch(e=>{console.error(e);toast('Audio could not be loaded. Try opening the game in Chrome.')});
 function one(name,gain,pan,rate=1){
   if(!clips.has(name)||active.size>=4)return;
   const src=ctx.createBufferSource(),v=ctx.createGain(),p=pos(pan);
   v.gain.value=gain;src.buffer=clips.get(name);src.playbackRate.value=rate;
   src.connect(v).connect(p).connect(events);
   active.add(src);
   src.onended=()=>{active.delete(src);src.disconnect();p.disconnect();v.disconnect()};
   src.start();
 }
 function update(f,t,paused,lift,occupants,jogging,talking,onLift,street){
   if(!loaded)return;
   const inside=f>=0;
   const nearLift=onLift||Math.abs(f-lift.level)<.07;
   const room=inside?sets[f]:street===2?{roof:.42}:street>=0?{avenue:.48}:{roof:.16,avenue:.093};
   const now=ctx.currentTime,changed=lastRoom!==f;
   const moved=t-prevTime>0&&t-prevTime<.51;
   const quiet=paused||!occupants;
   const key=[f,quiet,talking,onLift,street,jogging,t>=345].join('/');
   if(prior!==key){
     prior=key;
     for(const [name,{gain}] of loops){
       if(name==='music'){level(gain,.55,.69);continue}
       const outdoor=name==='roof'||name==='avenue';
       let value=room[name]||0;
       if(!outdoor&&quiet)value*=paused?.19:0;
       if(outdoor&&t>345)value*=.61;
       if(name==='stride'&&!jogging)value=0;
       if(name==='discussion'&&talking&&!quiet)value=Math.max(.36,value);
       if(onLift)value*=.24;
       level(gain,value,.26);
     }
     level(duck.gain,inside&&!quiet?(talking||f===6?.57:.72):1,.4);
     level(events.gain,paused?0:1,.07);
   }
   if(changed||Math.abs(t-prevTime)>.51){
     for(const src of active)src.stop(now+.04);
     nextCue=now+(f===6?3.27:1.45);round=0;
   }
   if(!paused&&moved&&nearLift&&prevDoor<.07&&lift.open>=.07&&now-lastShot>1.6){
     one('doors',onLift?.43:.16,.59);lastShot=now;
   }
   if(inside&&!onLift&&!quiet){
     const options=cues[f];
     if(options.length&&now>=nextCue&&(f!==2||t<216)){
       const name=options[round%options.length],dir=name==='steam'||name==='spoon'?.37:-.26;
       const levels={steam:.15,pages:.133,weights:.207,clink:.234,spoon:.173};
       one(name,levels[name],dir,.955+.085*Math.random());
       nextCue=now+6.3+Math.random()*5.7;round++;
     }
     if(f===4&&moved&&(t<73||t>=85&&t<123||t>=137&&t<176)&&Math.floor((t-2.42)/8)>Math.floor((prevTime-2.42)/8)){
       one('pool',.58,.38,.96+.09*Math.random());
     }
   }
   prevTime=t;prevDoor=lift.open;lastRoom=f;
 }
 return {volumes,update,ready,effects};
}
