// Run node build.cjs --inspect-rooms first. Uses the same clock and shaders as play.
const path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url'),{spawn}=require('node:child_process');
const {once}=require('node:events');
const cuts=[
 ['table','chat=1&t=133.7',118],
 ['reply','portrait=78&t=137.6&turn=.445&d=3.09',64],
 ['lounge','chat=2&t=134.5',82],
 ['walk','person=4&t=141.95&a=.31&d=7.93&y=.88&e=.123',97],
 ['spiral','person=21&t=131.12&d=8.4&a=1.52&e=.159&y=.88',60],
 ['market','t=131.5&rain=1&at=1.798,.23,12.29,16.6,1.14,.229',56],
 ['city','t=132.04&at=6,1.12,9,32,.595,.256',60],
 ['sky','t=135&at=5,35,-6,77,.809,.21',63]
];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-extensions']});
 const file=path.resolve(__dirname,'../build/rooms.html');
 const out=fs.mkdtempSync(path.resolve(__dirname,'../build/reel-'));
 console.log(out);
 const preview=process.argv.includes('--sample');
 const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}});
 const encoder=!preview&&spawn('ffmpeg',['-hide_banner','-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-an','-pix_fmt','yuv420p','-vcodec','libx264','-crf','16','-preset','fast','-movflags','+faststart',path.join(out,'Cast.mp4')],{windowsHide:true,stdio:['pipe','inherit','inherit']});
 try{
   for(const [name,view,count] of cuts){
     const page=await context.newPage();
     page.on('pageerror',e=>console.error(e));
     page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
     await page.goto(pathToFileURL(file).href+'?f=0&fast&reel&q=ULTRA&'+view);
     await page.waitForSelector('[data-report]',{state:'attached',timeout:75000});
     const start=Date.now();
     for(let i=0;i<(preview?1:count);i++){
       const frame=Buffer.from(await page.evaluate(()=>window.renderReviewFrame()),'base64');
       if(i===0||i===Math.floor(count/2)||i===count-1)fs.writeFileSync(path.join(out,name+'-'+i+'.jpg'),frame);
       if(encoder&&!encoder.stdin.write(frame))await once(encoder.stdin,'drain');
     }
     console.log(name,Date.now()-start);await page.close();
   }
 }finally{
   if(encoder){encoder.stdin.end();const [code]=await once(encoder,'exit');if(code)process.exitCode=1}
   await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
