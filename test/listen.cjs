// Capture the final Web Audio bus in a fresh, offline browser profile.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('url');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-extensions','--mute-audio']});
 const dir='build/atelier';
 const errors=[];
 try{
   const p=await browser.newPage({offline:true,viewport:{width:1600,height:900}});
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   p.on('requestfailed',r=>errors.push(r.url()));
   await p.addInitScript(()=>{
     const connect=AudioNode.prototype.connect,decode=AudioContext.prototype.decodeAudioData;
     window.heard=0;window.tracks=[];
     AudioContext.prototype.decodeAudioData=async function(...args){
       const audio=await decode.apply(this,args);heard++;tracks.push(audio.duration);return audio;
     };
     AudioNode.prototype.connect=function(dest,...rest){
       if(dest===this.context.destination&&!window.rec){
         const ctx=this.context,stream=ctx.createMediaStreamDestination(),meter=ctx.createAnalyser();
         connect.call(this,stream);connect.call(this,meter);meter.fftSize=2048;
         const bins=new Float32Array(meter.fftSize);
         window.rec=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});
         window.blobs=[];rec.ondataavailable=e=>blobs.push(e.data);window.gainLog=[];
         window.clock=()=>ctx.currentTime;
         setInterval(()=>{meter.getFloatTimeDomainData(bins);gainLog.push(Math.sqrt(bins.reduce((a,b)=>a+b*b,0)/bins.length))},50);
       }
       return connect.call(this,dest,...rest);
     };
   });
   await p.goto(pathToFileURL(path.resolve('Inside Building.html')).href);
   await p.waitForSelector('#load',{state:'hidden',timeout:90000});
   const key=k=>p.keyboard.press(k);
   await p.locator('#begin').click();await p.waitForFunction(()=>heard===17,null,{timeout:20000});
   await p.waitForTimeout(700);
   await key('b');await p.waitForSelector('#mixPanel',{state:'visible'});
   await p.screenshot({path:dir+'/mixer.png'});
   await p.locator('#musicGain').focus();await key('Home');
   assert.equal(await p.locator('#musicLevel').innerText(),'0%');
   await key('ArrowRight');await key('End');
   assert.equal(await p.locator('#musicLevel').innerText(),'100%');
   for(let j=0;j<24;j++)await key('ArrowLeft');
   await key('Escape');await key('m');await p.waitForTimeout(470);
   assert.equal(await p.evaluate(()=>Math.max(...gainLog.slice(-3))),0);
   await key('m');await p.waitForTimeout(900);
   await key('h');
   await p.evaluate(()=>{
      const feed=document.querySelector('#world').captureStream(30);
      feed.addTrack(rec.stream.getAudioTracks()[0]);
      window.rec=new MediaRecorder(feed,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:11500000,audioBitsPerSecond:160000});
      rec.ondataavailable=e=>blobs.push(e.data);rec.start(1000);window.zero=clock();
   });
   const cues=[];
   for(const [k,d] of [['0',3],['7',6],['3',6],['6',7],['4',4],['2',4],['5',6],['8',4],['9',4],['c',5],['1',4],['roof',4],['e',5],['v',1.6],['Space',1],['r',3],['v',3],['v',3]]){
     const a=await p.evaluate(()=>[clock()-zero,gainLog.length]);
     if(k==='roof'){await key('h');await p.locator('#floors button').nth(1).click();await key('h')}else await key(k);
     await p.waitForTimeout(1000*d);
     const v=await p.evaluate(i=>Math.max(...gainLog.slice(i)),a[1]);
     console.log(k,a[0].toFixed(2),v.toFixed(4));assert.ok(v>.001);
     cues.push([k,a[0],v]);
   }
   const length=await p.evaluate(async()=>{
      await new Promise(resolve=>{rec.onstop=resolve;rec.stop()});
      window.bytes=new Uint8Array(await new Blob(blobs).arrayBuffer());return bytes.length;
   });
   const out=fs.openSync(dir+'/tour.webm','w');
   for(let offset=0;offset<length;offset+=1048576){
     const data=await p.evaluate(index=>{
       const b=bytes.subarray(index,index+1048576);
       let s='';for(let i=0;i<b.length;i+=0x4000)s+=String.fromCharCode(...b.subarray(i,i+0x4000));
       return btoa(s);
     },offset);
     fs.writeSync(out,Buffer.from(data,'base64'));
   }
   fs.closeSync(out);
   fs.writeFileSync(dir+'/cues.json',JSON.stringify({cues,errors,durations:await p.evaluate(()=>tracks)}));
   assert.deepEqual(errors,[]);
 }finally{console.log('console',errors);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
