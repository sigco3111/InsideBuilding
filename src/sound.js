// No audio context or buffers are allocated until the user turns sound on.
function buildSound() {
  let ctx, master, street, ventilation, rain, mixroom, enabled=false;
  let weather=0, hour=18, inside=false, suspendHandle=0, lastMix='';
  const sampleRate=22050, tau=2*Math.PI;
  let seed=917;
  function noise() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2147483648-1;
  }
  function ease(param,value,lag=.32) {
    param.setTargetAtTime(value,ctx.currentTime,lag);
  }
  function layer(duration,fill,low,high) {
    const buf=ctx.createBuffer(2,Math.floor(sampleRate*duration),sampleRate);
    for(let channel=0;channel<2;channel++){
      const data=buf.getChannelData(channel);
      fill(data,channel);
      // Blend the last few milliseconds into the start for seamless looping.
      const n=720;
      for(let i=0;i<n;i++){
        const k=(1-Math.cos(Math.PI*i/n))*.5;
        data[i]=data[data.length-n+i]*(1-k)+data[i]*k;
      }
    }
    const source=ctx.createBufferSource(), volume=ctx.createGain();
    source.buffer=buf; source.loop=true;
    source.loopEnd=(buf.length-720)/sampleRate;
    volume.gain.value=0;
    const hp=ctx.createBiquadFilter(), lp=ctx.createBiquadFilter();
    hp.type='highpass'; hp.frequency.value=low; hp.Q.value=.6;
    lp.type='lowpass'; lp.frequency.value=high; lp.Q.value=.58;
    source.connect(hp).connect(lp).connect(volume).connect(mixroom.effects);
    source.start();
    return {gain:volume.gain,cutoff:lp.frequency};
  }
  function prepare() {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try {
      ctx=new Audio({latencyHint:'interactive'});
      master=ctx.createGain();
      master.gain.value=0;
      const ceiling=ctx.createDynamicsCompressor();
      ceiling.threshold.value=-6;ceiling.knee.value=4;ceiling.ratio.value=12;
      ceiling.attack.value=.003;ceiling.release.value=.29;
      master.connect(ceiling).connect(ctx.destination);
      mixroom=nightMix(ctx,master);
      street=layer(19.7,(data,channel)=>{
        let low=0,mid=0;
        for(let i=0;i<data.length;i++){
          const t=i/sampleRate, d=t-5.7-channel*.44, e=t-15.3+channel*.35;
          const pass=1/(1+d*d*1.6)+.68/(1+e*e*2.7);
          const white=noise();
          low+=.049*(white-low); mid+=.32*(white-mid);
          data[i]=low*(1.17+.39*pass)+mid*pass*.58;
        }
      },42,955);
      ventilation=layer(6.4,(data,channel)=>{
        let air=0;
        for(let i=0;i<data.length;i++){
          const t=i/sampleRate;
          air+=(noise()-air)*.17;
          data[i]=air*.62+.026*Math.sin(tau*114*t+.53*channel)+.018*Math.sin(tau*57*t);
        }
      },47,560);
      rain=layer(8.7,data=>{
        for(let i=0;i<data.length;i++)data[i]=noise()*.31;
        // Small damped transients on glass, irregularly spaced across the stereo field.
        for(let n=0;n<232;n++){
          const k=Math.floor((noise()+1)*.5*(data.length-970));
          const freq=1950+noise()*970, amp=.061+.047*noise(), fall=105+noise()*43;
          for(let i=0;i<950;i++){
            const t=i/sampleRate;
            data[k+i]+=amp*Math.exp(-t*fall)*Math.sin(tau*t*(freq+5100*t));
          }
        }
      },745,5800);
      document.addEventListener('visibilitychange',sync);
      return true;
    }catch{
      if(ctx && ctx.state!=='closed')ctx.close().catch(()=>{});
      ctx=null;
      return false;
    }
  }
  function update(rainAmount,hours,indoors,lift) {
    weather=Math.round(Math.min(1,Math.max(0,rainAmount))*50)/50;
    hour=Math.round(hours*12)/12;
    inside=!!indoors;
    if(!ctx||!enabled)return;
    if(lift&&$('lobby').open){
      mixroom.update(-1,132,true,lift,true,false,false,false,-1);
    }else if(lift){
      const occupied=focused<0||sim.people.some(p=>p.active&&p.floor===focused);
      const chatting=!!conversation||!!selected?.exchange;
      const jogging=focused===2&&sim.people.some(p=>p.active&&p.floor===2&&p.pose==='jog');
      mixroom.update(focused,seconds,paused||!!document.querySelector('dialog[open]'),lift,occupied,jogging,chatting,!!selected?.inCar,outsideIndex);
    }
    const key=weather+'|'+hour+'|'+inside;
    if(key===lastMix)return;
    lastMix=key;
    const late=Math.min(1,Math.max(0,(hour-21.5)/3.5));
    ease(street.gain,(inside?.058:.112)*(1-.39*late));
    ease(street.cutoff,inside?425:1190);
    ease(ventilation.gain,inside?.068:.013);
    ease(rain.gain,weather*(inside?.053:.101));
    ease(rain.cutoff,inside?2960:6600);
  }
  function sync() {
    if(!ctx||ctx.state==='closed')return;
    clearTimeout(suspendHandle);
    if(enabled&&!document.hidden){
      ctx.resume().catch(()=>{});
      master.gain.cancelScheduledValues(ctx.currentTime);
      ease(master.gain,.838,.062);
      update(weather,hour,inside);
    }else{
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value,ctx.currentTime);
      master.gain.linearRampToValueAtTime(0,ctx.currentTime+.055);
      const suspend=()=>{
        if(!enabled||document.hidden)ctx.suspend().catch(()=>{});
      };
      if(document.hidden)suspend();
      else suspendHandle=setTimeout(suspend,242);
    }
  }
  function setEnabled(on) {
    enabled=!!on;
    if(enabled&&!ctx&&!prepare())enabled=false;
    sync();
    return enabled;
  }
  function tone(hz,offset,level,length,slide=1) {
    const osc=ctx.createOscillator(), env=ctx.createGain(), t=ctx.currentTime+offset;
    osc.type='sine';
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(hz*slide,t+length);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(level,t+.005);
    env.gain.exponentialRampToValueAtTime(.00001,t+length);
    osc.connect(env).connect(mixroom.effects);
    osc.start(t); osc.stop(t+length+.01);
    osc.onended=()=>{osc.disconnect();env.disconnect()};
  }
  function click(success=false) {
    if(!enabled||!ctx||ctx.state==='closed'||document.hidden)return;
    if(success){
      tone(659.25,0,.062,.68);
      tone(987.77,.118,.046,.81);
    }else tone(815,0,.031,.061,.68);
  }
  return {setEnabled,update,click,volumes:()=>mixroom?.volumes()};
}
