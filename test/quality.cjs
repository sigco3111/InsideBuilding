// Profile the actual presented game with a slow horizontal drag and a tap
// through each quality preset. No game globals or debug hooks in production.
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('url');
const dir=path.resolve('build/atelier');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-extensions','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url()));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 try{
   await p.addInitScript(()=>{
     const raf=window.requestAnimationFrame.bind(window);
     const data=window.profile={cpu:[],gpu:[],active:false};
     let last=0,ext,gl,waiting=[];
     window.requestAnimationFrame=fn=>raf(t=>{
       if(!gl&&document.getElementById('world')){
         gl=document.getElementById('world').getContext('webgl2');
         if(!gl)return fn(t);
         ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
         const id=gl.getExtension('WEBGL_debug_renderer_info');
         data.device=id?gl.getParameter(id.UNMASKED_RENDERER_WEBGL):'private';
         data.extensions=['EXT_disjoint_timer_query_webgl2','EXT_color_buffer_float','OES_texture_float_linear','EXT_texture_filter_anisotropic'].filter(x=>gl.getExtension(x));
         data.samples=gl.getParameter(gl.MAX_SAMPLES);
       }
       if(!gl||!data.active)return fn(t);
       if(last&&t>last&&t-last<400)data.cpu.push(t-last);last=t;
       let q=null;
       if(ext){
         if(gl.getParameter(ext.GPU_DISJOINT_EXT)){for(const old of waiting)gl.deleteQuery(old);waiting=[]}
         while(waiting.length&&gl.getQueryParameter(waiting[0],gl.QUERY_RESULT_AVAILABLE)){
           const old=waiting.shift();
           data.gpu.push(gl.getQueryParameter(old,gl.QUERY_RESULT)*1e-6);gl.deleteQuery(old);
         }
         if(waiting.length<12&&!gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)){
           q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
         }
       }
       try{return fn(t)}finally{if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);waiting.push(q)}}
     });
   });
   const results={version:browser.version(),measurements:[]};
   await p.goto(pathToFileURL(path.resolve('Inside Building.html')).href);
   await p.locator('#load').waitFor({state:'hidden',timeout:90000});
   await p.locator('#begin').click();
   await p.waitForTimeout(1650);
   async function sample(scene){
     const quality=await p.locator('#quality').innerText();
     await p.mouse.move(620,441);await p.mouse.down();
     await p.evaluate(()=>{profile.active=true;profile.cpu=[];profile.gpu=[]});
     for(let i=0;i<56;i++){await p.mouse.move(620+2*i,441+i*.21);await p.waitForTimeout(19)}
     await p.mouse.up();
     await p.waitForTimeout(680);
     const r=await p.evaluate(()=>{
       profile.active=false;
       const dist=vals=>{
         const v=vals.filter(x=>Number.isFinite(x)&&x>0&&x<1000).sort((a,b)=>a-b);
         return [v.length,...[.5,.95].map(q=>v.length?Number(v[Math.floor(v.length*q)].toFixed(2)):null)];
       };
       return {...profile,cpu:dist(profile.cpu.slice(1)),gpu:dist(profile.gpu.slice(10)),size:[world.width,world.height]};
     });
     results.measurements.push({scene,quality,...r});
     console.log(scene,quality,r.cpu,r.gpu,r.size);
     await p.screenshot({path:path.join(dir,scene+'-'+quality+'.png')});
   }
   await sample('building');
   await p.keyboard.press('6');await p.waitForTimeout(1600);await sample('reading');
   await p.locator('#graphics').click();await p.waitForTimeout(2350);await sample('reading');
   await p.locator('#graphics').click();await p.waitForTimeout(1400);await sample('reading');
   await p.locator('#graphics').click();
   await p.keyboard.press('0');await p.waitForTimeout(1650);
   for(const [width,height] of [[390,844],[844,390],[1024,600]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(600);
     await p.locator('#mixer').click();await p.screenshot({path:path.join(dir,'controls-'+width+'.png')});await p.keyboard.press('Escape');
   }
   fs.writeFileSync(path.join(dir,'timings.json'),JSON.stringify({...results,errors},null,2));
   console.log(results.measurements[0].device,results.measurements[0].extensions);
   assert.deepEqual(errors,[]);
 }finally{console.log('errors',errors);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
