let ctx,gain,timer;
export async function toggle(btn){
 if(!ctx){
 ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
 for(let [freq,level,side] of [[420,.16,-.6],[2600,.025,.5],[850,.05,.22]]){
 let b=ctx.createBuffer(1,ctx.sampleRate*9,ctx.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain(),p=ctx.createStereoPanner();
 s.buffer=b;s.loop=true;f.frequency.value=freq;v.gain.value=level;p.pan.value=side;
 s.connect(f).connect(v).connect(p).connect(gain);s.start();
 let lfo=ctx.createOscillator(),amp=ctx.createGain();amp.gain.value=level*.29;lfo.frequency.value=.07+Math.random()*.11;lfo.connect(amp).connect(v.gain);lfo.start()
 }}
 const on=btn.getAttribute('aria-pressed')!=='true';
 if(on)await ctx.resume();
 btn.setAttribute('aria-pressed',String(on));gain.gain.setTargetAtTime(on?.68:0,ctx.currentTime,.18);
 clearTimeout(timer);
 function chirp(){
 const base=2200+Math.random()*1000;
 for(let i=0;i<3;i++){
 let s=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+.17*i;
 s.frequency.setValueAtTime(base,t);s.frequency.exponentialRampToValueAtTime(base*1.31,t+.05);s.frequency.exponentialRampToValueAtTime(base*.82,t+.14);
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.009,t+.038);v.gain.exponentialRampToValueAtTime(.00001,t+.14);
 s.connect(v).connect(gain);s.start(t);s.stop(t+.15)}
 timer=setTimeout(chirp,5500+Math.random()*11000)}
 if(on)timer=setTimeout(chirp,1100)
}
document.addEventListener('visibilitychange',()=>{if(ctx&&document.querySelector('#sound').ariaPressed==='true')document.hidden?ctx.suspend():ctx.resume()})
