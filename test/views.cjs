// Take deterministic offline views from a separate inspection build.
const fs=require('fs'),path=require('path');
const {pathToFileURL}=require('url');
const {chromium}=require('playwright-core');
(async()=>{
 const dir=path.resolve(__dirname,'../build');
 const cases=JSON.parse(fs.readFileSync(path.resolve(process.argv[2]),'utf8'));
 const url=pathToFileURL(path.join(dir,process.argv[3]||'rooms.html')).href;
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-extensions']});
 const context=await browser.newContext({offline:true});
 try{
 for(const [name,search,width,height] of cases){
   const page=await context.newPage();
   const problems=[];
   page.on('console',m=>{if(m.type()==='error'){problems.push(m.text());console.error(m.text().slice(0,1430))}});
   page.on('pageerror',e=>{problems.push(e.message);console.error(e.message)});
   await page.setViewportSize({width:width-16,height:height-95});
   await page.goto(url+'?q=ULTRA&'+search,{waitUntil:'load'});
   await page.waitForSelector('[data-report]',{state:'attached',timeout:30000});
   const report=await page.locator('[data-report]').evaluate(el=>({...el.dataset}));
   console.log(name,JSON.stringify(report));
   await page.screenshot({path:path.join(dir,name+'.png')});
   await page.close();
   if(problems.length)throw new Error(problems.join('\n'));
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
