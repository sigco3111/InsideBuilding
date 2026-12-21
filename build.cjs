const fs=require('fs'), path=require('path');
const home=__dirname;
process.chdir(home);
const resolver=id=>require.resolve(id);
const esbuild=require(resolver('esbuild'));
const resolution=path.dirname(path.dirname(path.dirname(resolver('three'))));
const read=f=>fs.readFileSync(f,'utf8');
const b64=f=>fs.readFileSync(f).toString('base64');
if (JSON.parse(read(path.join(resolution,'three/package.json'))).version!=='0.170.0') throw Error('Three.js 0.170.0 required');
fs.mkdirSync('build/atelier',{recursive:true});
const compiled=name=>fs.existsSync('build/'+name)?'build/'+name:'prebuilt/'+name;
const test=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(compiled('camera.wasm')))).exports;
let p=20,v=0;
for(let i=0;i<160;i++){
  v=test.spring_velocity(p,v,3,9,1/60);
  p=test.advance(p,v,1/60,-100,100);
}
if(Math.abs(p-3)>.001)throw Error('Damped target failed');
for(const hz of [24,60,144]){
 let x=0,u=0;
 for(let i=0;i<hz;i++){
   const next=test.follow_position(x,u,1,12,1/hz);
   u=test.follow_velocity(x,u,1,12,1/hz);
   if(!(next>=x&&next<=1.00001))throw Error('Invalid camera motion');
   x=next;
 }
 if(Math.abs(x-1)>.0002)throw Error('Camera failed to converge');
}
if(fs.statSync(compiled('ao.bin')).size!==97*61*4)throw Error('Rebuild ceiling irradiance with build.ps1');
const inspect=process.argv.includes('--inspect-rooms');
const bundleFiles=dir=>JSON.stringify(Object.fromEntries(fs.readdirSync(dir).sort().map(name=>[name,b64(path.join(dir,name))])));
const parts=fs.readFileSync('src/furniture.pack');
const furniture=JSON.parse(parts.toString('utf8',4,4+parts.readUInt32LE(0)));
for(const part of ['taskChair','runner','freeWeight','towerCore','grinder','espresso','planter','ceramic','backPad']){
 if(!furniture[part])throw Error('Missing Blender asset: '+part);
}
let code=['core','studio','lighting','architecture','figures','clothDetail','fabric','cast','wardrobe','vehicles','city','accents','interiors','visitors','transit','mocap','people','ambience','sound','render','lobby','play'].map(f=>read('src/'+f+'.js')).join('\n')
  .replace("JSON.parse('@AUDIO@')","gameMedia.audio")
  .replace('@FURNITURE@',b64('src/furniture.pack')).replace('@SURFACES@',bundleFiles('src/surfaces'))
  .replace("'@HEADS@'","gameMedia.heads").replace("'@OUTFITS@'","gameMedia.outfits").replace("'@MOCAP@'","gameMedia.mocap")
  .replace('@CAMERA@',b64(compiled('camera.wasm'))).replace('@VISIBILITY@',b64(compiled('ao.bin')));
if(inspect){
  code=code.replace('openLobby(false);requestAnimationFrame(loop);','proofRooms();')
    .replaceAll('requestAnimationFrame(loop);','')
    .replace('requestAnimationFrame(()=>requestAnimationFrame(startGame));','startGame();');
  code+='\n'+read('src/inspect.js');
}
// Reuse the integrated media from the checked-in game, without exporting
// individual character, motion or music files. Local replacements are optional.
const start='/* game media begin */', end='/* game media end */';
function mediaForBuild(){
  if(process.argv.includes('--local-media')){
    const fields={audio:JSON.parse(bundleFiles('src/audio')),heads:b64('src/portraits.pack'),outfits:b64('src/outfits.pack'),mocap:b64('src/mocap.bin')};
    return JSON.stringify(fields);
  }
  const game=read('index.html');
  const at=game.indexOf(start),stop=game.indexOf(end);
  if(at<0||stop<=at)throw Error('Restore index.html from the release before rebuilding.');
  return game.slice(at+start.length,stop);
}
const out=esbuild.buildSync({stdin:{contents:code,resolveDir:home,sourcefile:'inside.js'},target:'chrome112',nodePaths:[resolution],bundle:true,write:false,minify:true,format:'iife',legalComments:'none',charset:'utf8'}).outputFiles[0].text;
const runtime='(function(gameMedia){'+out+'})('+start+mediaForBuild()+end+');';
const page=read('src/page.html').replace('/* UI */',()=>read('src/style.css')).replace('/* GAME */',()=>runtime.replace(/<\/script/gi,'<\\/script')).replace('<!-- LICENSE -->',()=> '<!--\n'+read(path.join(resolution,'three/LICENSE'))+'\n-->');
const target=inspect?'build/rooms.html':'Inside Building.html';
fs.writeFileSync(target,page);
console.log(target,Buffer.byteLength(page),'bytes');
