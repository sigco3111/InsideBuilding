// Replay local controls in a fresh, offline Chrome profile. No saved journal is touched.
const {chromium}=require('playwright-core');
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const game=path.resolve(__dirname,'../Inside Building.html');
 const dir=fs.mkdtempSync(path.resolve(__dirname,'../build/view-'));
 console.log(dir);
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--disable-extensions']});
 try{
   const page=await browser.newPage({offline:true,viewport:{width:1280,height:800}});
   const issues=[],report=[];
   page.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
   page.on('pageerror',e=>issues.push(e.message));
   page.on('requestfailed',r=>issues.push(r.url()));
   const text=id=>page.locator('#'+id).innerText();
   const key=async k=>page.keyboard.press(k);
   const shot=async s=>{
      await page.screenshot({path:path.join(dir,s+'.png')});
      const row=[s,await text('clock'),await text('fps'),await text('task'),await text('personName'),await text('state')];
      report.push(row);console.log(row.join(' | '));
   };
   const settled=async()=>page.waitForTimeout(1250);
   await page.goto(pathToFileURL(game).href);
   await page.locator('#load').waitFor({state:'hidden',timeout:60000});
   await page.locator('#begin').click();
   await key('Space');await shot('start');
   await key('c');await settled();await shot('pair');
   assert.match(await text('task'),/Jieun Oh/);
   await key('f');await settled();await shot('close');
   assert.match(await text('personName'),/Jieun Oh|Seungwoo Kim/);
   assert.match(await text('face'),/Full view/);
   await page.locator('#face').click();await settled();
   assert.match(await text('face'),/Close-up/);
   await key('Escape');assert.equal(await page.locator('#person').isVisible(),false);
   await page.locator('#chat').click();await page.locator('#chat').click();await settled();
   assert.match(await text('task'),/Minji Ahn/);await shot('sofa');
   await key('s');await settled();await shot('stairs');assert.match(await text('personFloor'),/Spiral stairs/);
   await key('e');await settled();await shot('lift');assert.match(await text('state'),/Elevator|elevator|Boarding/);
   await key('0');await key('3');await settled();await shot('fitness');
   const tag=page.getByRole('button',{name:'Follow Areum Seo',exact:true});
   // Set a repeatable departure time with the game's own slider.
   const bar=page.locator('#scrub');
   const track=await bar.boundingBox();
   await page.mouse.click(track.x+7+(track.width-14)*141/480,track.y+track.height/2);
   await page.locator('#clock').filter({hasText:/20:2[1-8]/}).waitFor({timeout:12000});
   const box=await tag.boundingBox();
   await page.mouse.click(box.x+box.width/2,box.y+box.height+58);
   assert.equal(await text('personName'),'Areum Seo');
   await key('Space');await key('Escape');await settled();
   await tag.click();
   await key('f');await settled();await shot('yoga');
   assert.equal(await text('personName'),'Areum Seo');
   await page.setViewportSize({width:1024,height:600});
   await key('c');await settled();await shot('laptop');
   await key('v');await settled();await shot('auto');
   assert.equal(await page.locator('#pause').getAttribute('aria-label'),'Play');
   assert.equal(await page.locator('#street.on').count(),1);
   await key('Space');await key('r');await page.locator('#street').click();await settled();await shot('street');
   await key('v');await settled();await shot('skyline');
   await key('0');assert.equal(await page.locator('#street.on').count(),0);
   await page.reload();await page.locator('#load').waitFor({state:'hidden',timeout:60000});
   assert.equal(await page.locator('#person').isVisible(),false);
   await shot('restart');
   fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({report,issues},null,2));
   assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
