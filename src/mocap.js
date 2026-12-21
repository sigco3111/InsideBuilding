// Fixed-point controls baked by tools/mocap.py. Whole cycles, not radians.
// Every sampled clip owns its own scratch pose. Consume before resampling it.
// Positive X is the Mixamo Left side on our +Z-forward character.
const mocapClips=(()=>{
 const bytes=decode('@MOCAP@'), packed=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2);
 const clips=Object.create(null);
 let i=0;
 for(const name of ['walk','walkAlt','run','idle','sit','agree','headShake','catwalk']){
   const count=packed[i++],duration=packed[i++]/1000;
   const pose={side:0,bob:0,forward:0,hip:new V(),spine:new V(),head:new V(),limbs:[{},{}]};
   clips[name]={count,duration,pose,data:packed.subarray(i,i+count*28),values:new Float32Array(28)};
   i+=count*28;
 }
 if(i!==packed.length)throw Error('Mocap data mismatch');
 return clips;
})();
function mocapDuration(name){return mocapClips[name].duration}
// Translation and XYZ torso/head eulers are centered offsets. Locomotion arms
// and legs are absolute local angles, with s*spread and a world-space shoe pitch.
// Sit is residual motion only. Nods and head shakes are one-shot additive clips.
function sampleMocap(name,cycle){
 const {count,pose,data,values:v}=mocapClips[name];
 const u=(name==='agree'||name==='headShake')?Math.max(0,Math.min(1,cycle)):cycle-Math.floor(cycle);
 const frame=u*count, i=Math.floor(frame), t=frame-i;
 const a=(i+count-1)%count*28,b=i%count*28,c=(i+1)%count*28,d=(i+2)%count*28;
 // Centred cubic interpolation keeps angular velocity continuous at wraparound.
 const t2=t*t,t3=t2*t;
 const wa=(-t3+2*t2-t)*.00005,wb=(3*t3-5*t2+2)*.00005;
 const wc=(-3*t3+4*t2+t)*.00005,wd=(t3-t2)*.00005;
 for(let k=0;k<28;k++)v[k]=data[a+k]*wa+data[b+k]*wb+data[c+k]*wc+data[d+k]*wd;
 pose.side=v[0];pose.bob=v[1];pose.forward=v[2];
 pose.hip.fromArray(v,3);pose.spine.fromArray(v,6);pose.head.fromArray(v,9);
 for(let j=0;j<2;j++){
   const l=pose.limbs[j],k=12+8*j;
   l.arm=v[k];l.turn=v[k+1];l.spread=v[k+2];l.fore=v[k+3];
   l.thigh=v[k+4];l.knee=v[k+5];l.abduct=v[k+6];l.foot=v[k+7];
 }
 return pose;
}
