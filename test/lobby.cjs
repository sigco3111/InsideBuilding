const {chromium}=require('playwright-core');
const path=require('path'),fs=require('fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-extensions','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
 const dir=fs.mkdtempSync('build/menu-');console.log(dir);
 const errors=[];
 const p=await b.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}});
 const get=id=>p.locator('#'+id),key=k=>p.keyboard.press(k);
 const shot=async name=>{await p.waitForTimeout(420);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:94})};
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('requestfailed',r=>errors.push(r.url()));
 try{
   await p.goto(pathToFileURL(path.resolve('Inside Building.html')).href);
   assert.equal(await p.locator('html').getAttribute('lang'),'ko');
   assert.match(fs.readFileSync('Inside Building.html','utf8'),/[가-힣]/);
   await get('begin').waitFor({timeout:60000});await get('load').waitFor({state:'hidden'});
   assert.equal(await p.locator(':focus').getAttribute('id'),'begin');
   assert.equal(await get('controls').isVisible(),false);
   for(const [width,height] of [[1600,900],[390,844],[844,390],[1024,600],[768,768],[2560,1080],[320,568],[1280,720]]){
     await p.setViewportSize({width,height});await shot(String(width));
     for(const id of ['gameTitle','subtitle','begin','how','audioChoice']){
       const r=await get(id).boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+.3&&r.y+r.height<=height+.3,id+' '+width);
     }
   }
   console.log('layouts checked');
   await key('3');await key('Escape');assert.ok(await get('lobby').isVisible());
   assert.equal(await get('clock').textContent(),'20:12');
   await key('Tab');await key('Enter');await get('guide').waitFor({timeout:3500});
   await shot('guide');
   await key('Escape');await get('guide').waitFor({state:'hidden'});assert.ok(await get('lobby').isVisible());
   await key('ArrowRight');await key('Enter');assert.equal(await get('audioChoice').getAttribute('aria-pressed'),'false');
   await key('Tab');await key('Enter');await get('controls').waitFor({timeout:3500});await key('Space');
   assert.equal(await get('clock').textContent(),'20:12');assert.match(await get('sound').getAttribute('aria-label'),/소리 켜기/);
   await key('6');await p.waitForTimeout(1350);await shot('reading');
   const saved=await get('scrub').inputValue();
   await get('logo').click();await shot('continue');
   assert.match(await get('begin').innerText(),/이어 하기/);
   await get('how').tap();await get('guide').locator('.exit').tap();
   await get('begin').tap();await shot('resumed');
   assert.equal(await get('scrub').inputValue(),saved);assert.match(await get('task').innerText(),/북카페/);
   await key('l');await shot('journal');await key('Escape');
   await key('Escape');await key('Escape');await get('lobby').waitFor({timeout:3500});
   await key('Escape');await get('controls').waitFor({timeout:3500});
   await key('s');await p.waitForTimeout(1150);await key('Space');
   assert.equal(await get('pause').getAttribute('aria-label'),'재생');
   const traveller=await get('personName').innerText();
   const transitTime=await get('scrub').inputValue();
   assert.match(await get('personFloor').innerText(),/나선 계단/);
   await get('logo').click();await p.waitForTimeout(1350);await key('Enter');
   await p.waitForTimeout(350);assert.equal(await get('personName').innerText(),traveller);
   assert.equal(await get('scrub').inputValue(),transitTime);
   await shot('traveller');
   assert.match(await get('personFloor').innerText(),/나선 계단/);
   await p.setViewportSize({width:390,height:844});
   await p.reload();await get('begin').waitFor({timeout:60000});
   assert.equal(await get('audioChoice').getAttribute('aria-pressed'),'false');
   await get('how').tap();await shot('phone-guide');await get('guide').locator('.exit').tap();
   await get('audioChoice').tap();await get('begin').tap();await p.waitForTimeout(1200);
   await get('floors').getByRole('button',{name:/3층/}).tap();await p.waitForTimeout(1200);
   assert.match(await get('task').textContent(),/운동실/);await get('logo').tap();
   await get('begin').tap();await shot('phone-play');
   assert.deepEqual(errors,[]); console.log('PASS',await b.version());
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
