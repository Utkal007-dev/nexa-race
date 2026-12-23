let ctx,engine,gain;
function initAudio(){
  if(!ctx){ctx=new AudioContext();engine=ctx.createOscillator();gain=ctx.createGain();engine.type='sawtooth';gain.gain.value=0;engine.connect(gain).connect(ctx.destination);engine.start()}
  ctx.resume();
}
function engineSound(speed,on,boost){
  if(!ctx)return;
  engine.frequency.setTargetAtTime(45+speed*1.8+(boost?60:0),ctx.currentTime,.08);
  gain.gain.setTargetAtTime(on&&data.sound?.035:0,ctx.currentTime,.05);
}
function beep(from,to=from,time=.12,type='square',vol=.09){
  if(!ctx||!data.sound)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+time);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+time);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+time);
}
