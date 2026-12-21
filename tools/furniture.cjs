// Generate a second index stream for distant views without changing the UV charts.
const fs=require('node:fs'),path=require('node:path');
const {MeshoptSimplifier:opt}=require(require.resolve('meshoptimizer',{paths:[__dirname,path.join(__dirname,'../build/mesh-tools')]}));
(async()=>{
 await opt.ready;
 const file=fs.readFileSync('build/atelier/parts.bin'), base=4+file.readUInt32LE(0);
 const manifest=JSON.parse(file.toString('utf8',4,base)), blocks=[file.subarray(base)];
 let size=file.length-base;
 for(const parts of Object.values(manifest))for(const shape of Object.values(parts)){
   const [v,n]=shape.vertices,[start,bytes]=shape.faces;
   const pos=new Float32Array(n/14*3);
   for(let i=0;i<n/14;i++)for(let axis=0;axis<3;axis++)pos[3*i+axis]=file.readInt16LE(base+v+i*14+axis*2)/7500;
   const idx=Uint32Array.from(new Uint16Array(file.buffer,file.byteOffset+base+start,bytes/2));
   const [low]=opt.simplify(idx,pos,3,Math.floor(idx.length*.18/3)*3,.049);
   if(low.length<12||low.length>idx.length*.95){shape.low=shape.faces;continue}
   const raw=Buffer.from(Uint16Array.from(low).buffer),pad=Buffer.alloc(-raw.length&3);
   shape.low=[size,raw.length];size+=raw.length+pad.length;blocks.push(raw,pad);
 }
 const header=Buffer.from(JSON.stringify(manifest)),fill=Buffer.alloc(-header.length&3,32),len=Buffer.alloc(4);
 len.writeUInt32LE(header.length+fill.length);
 fs.writeFileSync('src/furniture.pack',Buffer.concat([len,header,fill,...blocks]));
})().catch(e=>{console.error(e);process.exitCode=1});
