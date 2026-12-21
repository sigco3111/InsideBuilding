// Simplify the fitted triangle topology without welding across UV seams.
const path=require('node:path'),fs=require('node:fs');
const {MeshoptSimplifier}=require(require.resolve('meshoptimizer',{paths:[__dirname,path.resolve(__dirname,'../build/mesh-tools')]}));
(async()=>{
 await MeshoptSimplifier.ready;
 for(const file of ['portraits','outfits']){
  const target=path.resolve(__dirname,'../src/'+file+'.pack');
  const data=fs.readFileSync(target),offset=4+data.readUInt32LE(0);
  const manifest=JSON.parse(data.toString('utf8',4,offset));
  const pieces=[];let size=0;
  function read([start,n],T){return new T(data.buffer,data.byteOffset+offset+start,n/T.BYTES_PER_ELEMENT)}
  function write(view){
    const block=Buffer.from(view.buffer,view.byteOffset,view.byteLength);
    const address=[size,block.length];
    pieces.push(block,Buffer.alloc((-block.length)&3));size+=(block.length+3)&~3;
    return address;
  }
  for(const [key,m] of Object.entries(manifest)){
    const pos=Float32Array.from(read(m.pos,Int16Array),x=>x/m.scale);
    const idx=Uint32Array.from(read(m.idx,Uint16Array));
    for(const [k,v] of Object.entries(m))if(Array.isArray(v)&&!['mid','low'].includes(k))m[k]=write(read(v,Uint8Array));
    for(const [level,fraction] of [['mid',.29],['low',.071]]){
      const [indices]=MeshoptSimplifier.simplify(idx,pos,3,3*Math.floor(idx.length*fraction/3),.07);
      m[level]=write(Uint16Array.from(indices));
    }
  }
  const header=Buffer.from(JSON.stringify(manifest));
  const len=Buffer.alloc(4),pad=Buffer.alloc((-header.length)&3,32);
  len.writeUInt32LE(header.length+pad.length);
  fs.writeFileSync(target,Buffer.concat([len,header,pad,...pieces]));
  console.log(file,fs.statSync(target).size);
 }
})().catch(e=>{console.error(e);process.exitCode=1})
