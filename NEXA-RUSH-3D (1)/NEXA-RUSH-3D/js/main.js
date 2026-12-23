const $=id=>document.getElementById(id),panel=$('panel');let LAPS=3,health=3,step=0,held=0,goal=2;
const SKINS=[['Factory',null,0],['Ruby',0xc4123f,300],['Gold',0xd9a520,900],['Emerald',0x0f9d63,500],['Violet',0x6a35d9,600],['Pearl',0xf4f1ff,700],['Midnight',0x080a14,800]];
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true})}catch(e){panel.textContent='WebGL is unavailable on this device or browser.';throw e}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(65,1,.1,900);loadMap(scene,data.map);let champ={race:0,pts:[0,0,0,0,0,0]},fps=0,fpsT=0;
const env=new THREE.Scene();env.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,12),new THREE.MeshBasicMaterial({color:0xa9cdf0,side:THREE.BackSide})));
for(const [x,y,z,c] of[[0,30,0,0xffffff],[-30,8,-10,0xfff0dd],[30,8,10,0x6090ff]]){const l=new THREE.Mesh(new THREE.BoxGeometry(18,4,18),new THREE.MeshBasicMaterial({color:c}));l.position.set(x,y,z);env.add(l)}
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(env).texture;
const touch=window.matchMedia?.('(pointer:coarse)').matches,head={x:0,z:-1};
const sun=new THREE.DirectionalLight(0xfff6e6,2.3);sun.shadow.mapSize.set(1024,1024);
for(const k of['left','bottom'])sun.shadow.camera[k]=-30;for(const k of['right','top'])sun.shadow.camera[k]=30;
scene.add(sun,sun.target,new THREE.HemisphereLight(0xe4f2ff,0x8a8070,1.2));
const keys={},map={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ShiftLeft:'nitro',ShiftRight:'nitro',Space:'drift'};
let state='menu',cars=[],me,mode='race',time=0,wait=0,lapStart=0,hood=false,finished=0;
function setup(count,mine=data.car){
  cars.forEach(c=>{scene.remove(c.mesh);const used=new Set();c.mesh.traverse(o=>{if(o.geometry){if(!o.geometry.userData.keep)o.geometry.dispose();used.add(o.material)}});used.forEach(m=>m.dispose())});
  cars=[];const others=[0,1,2,3,4,5].filter(i=>i!=mine).slice(0,count);
  [...others,mine].forEach((type,i)=>{
    const c={type,mesh:makeCar(type,type==mine?SKINS[data.skin][1]:null),s:-8-i*6,d:i%2?4:-4,v:0,line:(i%3-1)*5,skill:.93+i*.02,nitro:60,lap:0,done:0};
    scene.add(c.mesh);cars.push(c);
  });
  me=cars[cars.length-1];cars.forEach(draw);
}
function draw(c){const p=track(c.s,c.d);c.mesh.position.set(p.x,0,p.z);c.mesh.rotation.y=p.yaw-(c.turn||0)}
function show(title,buttons){
  $('ui').hidden=false;$('ui').className=state;panel.className='';panel.innerHTML=icons(title);
  for(const [label,fn,on] of buttons){const b=document.createElement('button');b.innerHTML=icons(label);if(on)b.className='on';b.onclick=()=>{initAudio();beep(500,800,.08);fn()};panel.append(b)}
}
function screen(on){$('tip').hidden=true;for(const id of['hud','map','keys','touch'])$(id).hidden=!on}
const back=['Back',()=>menu()];
const PRICE=[0,1200,2000,2800,900,4000];
function menu(){
  state='menu';screen(false);loadMap(scene,data.map);setup(0);
  show(`<div class="wallet">💰 ${data.coins} · 🏆 ${data.wins}</div><p>${CARS[data.car][0]}</p>`,[[`▶ LEVEL ${data.stage}`,()=>start('level'),true],['∞ Endless',()=>start('endless')],['🏁 Quick race',()=>start('race')],['🏆 Championship',()=>{champ={race:0,pts:[0,0,0,0,0,0]};start('champ')}],['🛣 Free drive',()=>start('free')],['🗺 '+MAPS[data.map][0],tracks],['⏱ Time trial',()=>start('trial')],['🚗 Garage',()=>garage()],['🎨 Skin shop',shop],['🎓 Tutorial',()=>start('tutorial')],['⚙ Settings',settings]]);
  panel.className='grid';sponsorBanner(panel);
}
function tracks(){
  loadMap(scene,data.map);quality();setup(0);
  show('<p>Choose a track</p>',[...MAPS.map((x,i)=>[x[0],()=>{data.map=i;save();tracks()},data.map==i]),back]);
}
function shop(){
  setup(0);
  show(`<div class="wallet">💰 ${data.coins}</div><p>Paint skins work on every car.</p>`,[...SKINS.map(([name,,cost],i)=>[data.skins.includes(i)?`${name} ✓`:`${name} · 💰${cost}`,()=>{
    if(!data.skins.includes(i)){if(data.coins<cost)return beep(200,120,.2);data.coins-=cost;data.skins.push(i)}
    data.skin=i;save();shop()},data.skin==i]),back]);
}
function garage(sel=data.car){
  setup(0,sel);const own=data.owned.includes(sel),c=CARS[sel],cost=PRICE[sel];
  const list=CARS.map((x,i)=>[`${x[0]} ${data.owned.includes(i)?'✓':'· 💰'+PRICE[i]}`,()=>{if(data.owned.includes(i)){data.car=i;save()}garage(i)},i==sel]);
  if(!own)list.unshift([data.coins>=cost?`Buy ${c[0]} for ${cost}`:`Need ${cost-data.coins} more coins`,()=>{if(data.coins>=cost){data.coins-=cost;data.owned.push(sel);data.car=sel;save();beep(600,1500,.3,'sine')}garage(sel)}]);
  show(`<div class="wallet">💰 ${data.coins}</div><p>${c[0]}: ${Math.round(c[9]*3.6)} km/h, acceleration ${Math.round(c[10]*100)}</p>`,[...list,back]);
}
function settings(){show('<p>Settings</p>',[
  [`Sound: ${data.sound?'on':'off'}`,()=>{data.sound=!data.sound;save();settings()}],
  [`Graphics: ${data.auto?'auto':data.quality}`,()=>{if(data.auto){data.auto=false;data.quality='low'}else if(data.quality=='high')data.auto=true;else data.quality=data.quality=='low'?'medium':'high';save();quality();settings()}],
  [`Rivals: ${['easy','normal','hard'][data.level]}`,()=>{data.level=(data.level+1)%3;save();settings()}],back])}
function help(){show(`<p>Finish ${LAPS} laps first. Steer against the bends, brake or drift in tight corners, and use nitro on straights. Drifting refills nitro.<br><br>WASD or arrows, Shift nitro, Space drift, C camera, P or Esc pause.</p>`,[back])}
function start(m){
  if(touch)document.documentElement.requestFullscreen?.()?.catch(()=>{});
  mode=m;loadMap(scene,m=='champ'?champ.race:data.map);quality();const n=data.stage;LAPS=m=='level'?(n<4?1:2):m=='tutorial'||m=='free'?999:m=='champ'?2:3;goal=n<6?2:1;
  setup(m=='champ'||m=='race'||m=='endless'?5:m=='level'?Math.min(5,1+Math.ceil(n/2)):0);
  if(m=='endless')cars.slice(0,-1).forEach((c,i)=>{c.traffic=true;c.s=90+i*48;c.d=[-5,0,5][Math.floor(Math.random()*3)];c.v=22});
  for(const k in keys)keys[k]=false;time=0;lapStart=0;finished=0;health=3;step=0;held=0;wait=m=='tutorial'||m=='free'?0:3;resume();
}
const STEPS=[['up','Hold W to drive','Your car drives by itself!',()=>me.v>20],['left','Hold A to go left','Hold ◀ to go left',()=>keys.left],
  ['right','Hold D to go right','Hold ▶ to go right',()=>keys.right],['down','Hold S to slow down','Hold Brake to slow down',()=>keys.down],
  ['nitro','Hold Shift for nitro','Hold Nitro to go fast',()=>me.boost],['drift','Hold Space and A to drift','Hold Drift and ◀ together',()=>keys.drift&&(keys.left||keys.right)]];
function teach(dt){
  me.nitro=100;if(STEPS[step][3]())held+=dt;
  if(held<.8)return;held=0;step++;beep(700,1400,.25,'sine');
  if(step==STEPS.length)over();
}
let shownTip=-1;
function tip(){
  const on=mode=='tutorial'&&state=='play';$('tip').hidden=!on;
  for(const b of document.querySelectorAll('[data-k]'))b.classList.toggle('glow',on&&b.dataset.k==STEPS[step]?.[0]);
  if(on&&STEPS[step]&&shownTip!==step){shownTip=step;$('tip').querySelector('p').innerHTML=icons(STEPS[step][touch?2:1])}
  if(!on)shownTip=-1;
}
function resume(){state='play';$('ui').hidden=true;screen(true);document.activeElement.blur()}
function pause(){if(state!='play')return;state='pause';$('touch').hidden=true;show('<p>Paused</p>',[['Resume',resume,true],['Restart',()=>start(mode)],['Main menu',menu]])}
const fmt=t=>t?`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`:'none';
const place=()=>1+(me.done?finished:cars.filter(c=>c!=me&&(c.done||c.s>me.s)).length);
function over(){
  const pos=place(),n=data.stage;state='over';screen(false);
  let reward=100,title='Time trial complete',again='Play again';
  if(mode=='tutorial'){reward=data.tutorial?0:200;data.tutorial=true;title='You learned to drive!'}
  if(mode=='race'){reward=Math.round([500,350,250,180,120,80][pos-1]*[.8,1,1.3][data.level]);title=`You finished ${pos} of ${cars.length}`;if(pos==1)data.wins++}
  if(mode=='endless'){const d=Math.max(0,me.s|0);reward=d/10|0;data.endless=Math.max(d,data.endless);title=`You drove ${d} m`}
  if(mode=='level'){const won=pos<=goal;reward=won?150+n*50:50;title=won?`Level ${n} cleared!`:`Level ${n}: finish top ${goal}. Try again`;again=won?'Next level':'Retry';if(won)data.stage=Math.min(10,n+1)}
  if(mode=='champ'){
    [...cars].sort((a,b)=>(a.done||1e9-a.s)-(b.done||1e9-b.s)).forEach((c,i)=>champ.pts[c.type]+=[10,8,6,4,2,1][i]);
    const table=champ.pts.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]),last=champ.race==3,rank=1+table.findIndex(x=>x[1]==me.type);
    reward=last?[1500,900,600,300,200,100][rank-1]:150;again=last?'New championship':'Next race';
    title=`${last?`Champion standing: ${rank} of 6`:`Round ${champ.race+1}: finished ${pos}`}<br>`+table.map(([p,i])=>`${i==me.type?'You':CARS[i][0]} ${p}`).join('<br>');
    champ=last?{race:0,pts:[0,0,0,0,0,0]}:{race:champ.race+1,pts:champ.pts};
  }
  data.coins+=reward;save();
  const next=fn=>()=>{fn();adBreak({type:'next',name:'race_end',beforeAd:pause})},m=mode;
  show(`<div class="wallet">+${reward} coins · total ${data.coins}</div><p>${title}</p>`,[m=='tutorial'?['▶ Play level '+data.stage,()=>start('level'),true]:[again,next(()=>start(m)),true],['Main menu',next(menu)]]);
  if(reward)adBreak({type:'reward',name:'double_coins',beforeReward:showAd=>{if(state!='over')return;const b=document.createElement('button');b.textContent=`Watch ad for +${reward} coins`;b.onclick=()=>{b.remove();showAd()};panel.append(b)},adViewed:()=>{data.coins+=reward;save()},adDismissed:()=>{}});
}
function drive(c,dt){
  const [,,,,,,,,,top,acc]=CARS[c.type],p=track(c.s,c.d);let target,side;
  if(c==me){
    const boost=keys.nitro&&c.nitro>0,drift=keys.drift&&c.v>20;
    const gas=keys.up||touch&&!keys.down;target=keys.down?-10:gas?(boost?top*1.25:top):0;
    c.v+=(target-c.v)*Math.min(1,dt*(keys.down?1.4:gas?acc*(boost?1.8:1):.35));
    c.steer=(c.steer||0)+((!!keys.right-!!keys.left)-(c.steer||0))*(1-Math.exp(-dt*(keys.left||keys.right?7:12)));const steer=c.steer;c.boost=boost;
    side=steer*(drift?19:14)*Math.min(1,Math.abs(c.v)/20)*(1-Math.max(0,c.v-50)/150);
    c.turn=steer*(drift?.35:.1);
    c.nitro=Math.max(0,Math.min(100,c.nitro+(boost?-25:drift&&Math.abs(steer)>.3?15:3)*dt));
    side-=p.k*c.v*c.v*(drift?.15:.4);
  }else{
    const corner=Math.abs(track(c.s+45,0).k);
    target=c.traffic?22:Math.min(top*c.skill*(mode=='level'?.82+data.stage*.022:[.86,.94,1][data.level]),Math.sqrt([22,28,36][data.level]/(corner+.0001)));
    let want=c.traffic?c.d:c.line;
    for(const o of cars){const gap=o.s-c.s;if(o!=c&&gap>0&&gap<18&&Math.abs(o.d-c.d)<3){want=o.d>0?o.d-5:o.d+5;if(gap<6)target=Math.min(target,o.v)}}
    c.v+=(target-c.v)*Math.min(1,dt*acc);
    side=Math.max(-8,Math.min(8,(want-c.d)*2));
  }
  c.d+=side*dt;
  if(Math.abs(c.d)>HALF){c.d=Math.sign(c.d)*HALF;c.v*=1-dt*1.2}
  c.s+=c.v*dt;
  const u=c.mesh.userData;u.wheels?.forEach(w=>w.rotation.x-=c.v*dt/.47);u.front?.forEach(w=>w.rotation.y=-(c.steer||0)*.35);
  u.flames?.forEach(f=>{f.visible=!!c.boost;f.scale.z=.8+Math.random()*.5});
}
function update(dt){
  if(wait>0){wait-=dt;return}
  time+=dt;cars.forEach(c=>drive(c,dt));
  for(const o of cars){
    if(o==me)continue;const gap=o.s-me.s,side=o.d-me.d;
    if(Math.abs(gap)<4.6&&Math.abs(side)<2.2){
      if(o.traffic){health--;o.s=Math.max(...cars.filter(c=>c.traffic).map(c=>c.s))+48;me.v*=.35;beep(150,40,.4,'sawtooth',.25);navigator.vibrate?.(150);continue}const push=(side>=0?1:-1)*(2.2-Math.abs(side))/2;o.d+=push;me.d-=push;if(gap>0&&me.v>o.v){me.v=o.v*.92;o.v+=3;beep(150,40,.25,'sawtooth',.2)}}
  }
  for(let i=0;i<cars.length-1;i++)for(let j=i+1;j<cars.length-1;j++){const a=cars[i],b=cars[j],x=b.d-a.d;if(Math.abs(b.s-a.s)<4.6&&Math.abs(x)<2.2){const p=(x>=0?1:-1)*dt*4;a.d-=p;b.d+=p}}
  if(mode=='tutorial')return teach(dt);
  if(mode=='free')return;
  if(mode=='endless'){
    for(const c of cars)if(c.traffic&&c.s<me.s-20){c.s=Math.max(me.s+180,...cars.filter(o=>o.traffic).map(o=>o.s+48));c.d=[-5,0,5][Math.floor(Math.random()*3)]}
    if(health<=0)over();return;
  }
  for(const c of cars)if(!c.done&&c.s>=LAPS*LEN){c.done=time;if(c!=me)finished++}
  const lap=Math.floor(me.s/LEN);
  if(lap>me.lap){me.lap=lap;const t=time-lapStart;lapStart=time;if(!data.best||t<data.best){data.best=t;save()}beep(700,1400,.3,'sine')}
  if(me.done)over();
}
let hudT=0;
function hud(){
  if(performance.now()-hudT<80)return;hudT=performance.now();
  const kmh=Math.round(Math.abs(me.v)*3.6);
  const info=mode=='free'?`Free drive · ${MAPS[mapId][0]}`:mode=='endless'?`${icons('♥'.repeat(Math.max(0,health)))}<br>Distance ${Math.max(0,me.s|0)} m · Best ${data.endless} m`:mode=='tutorial'?`Step ${step+1} of ${STEPS.length}`:`${mode=='level'?`Level ${data.stage}: finish top ${goal}<br>`:''}${mode=='champ'?`Round ${champ.race+1}/4<br>`:''}${mode!='trial'?`Position ${place()}/${cars.length} · `:''}Lap ${Math.min(LAPS,Math.max(1,me.lap+1))}/${LAPS} · ${time.toFixed(1)}s`;
  $('stats').innerHTML=`${wait>0?'<big>'+Math.ceil(wait)+'</big><br>':''}<big>${kmh}</big> km/h · Gear ${me.v<0?'R':Math.min(6,1+Math.floor(kmh/55))}<br>${info}<br>Nitro <meter max="100" value="${me.nitro}"></meter>`;
  const x=$('map').getContext('2d');x.clearRect(0,0,150,150);x.strokeStyle='#aab';x.lineWidth=4;x.beginPath();
  PTS.forEach((p,i)=>x[i?'lineTo':'moveTo'](75+p.x*MS,75+p.z*MS));x.closePath();x.stroke();
  for(const c of cars){const p=track(c.s,c.d);x.fillStyle=c==me?'#35a2ff':'#ff9d2e';x.fillRect(72+p.x*MS,72+p.z*MS,6,6)}
}
let autoQ=touch||(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4?'low':'medium';
function quality(){
  const q=data.auto?autoQ:data.quality;camera.far=q=='low'?420:900;if(q=='low'&&scene.fog){scene.fog.near=90;scene.fog.far=400}renderer.setPixelRatio(q=='low'?.65:q=='medium'?1:Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=sun.castShadow=q!='low';
  scene.traverse(o=>{for(const m of[].concat(o.material||[]))m.needsUpdate=true});resize();
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?85:65;camera.updateProjectionMatrix()}
let last=performance.now();
renderer.setAnimationLoop(now=>{
  if(now-last<15)return; // cap near 60 FPS
  const dt=Math.max(0,Math.min((now-last)/1000,.05));last=now;
  if(data.auto&&state=='play'){fps++;fpsT+=dt;if(fpsT>3){if(fps/fpsT<28&&autoQ!='low'){autoQ=autoQ=='high'?'medium':'low';quality()}fps=fpsT=0}}
  if(state=='play'){update(dt);if(state=='play'){cars.forEach(draw);hud()}}
  tip();
  engineSound(Math.abs(me.v),state=='play',keys.nitro&&me.nitro>0);
  const at=me.mesh.position,p=track(me.s,me.d),w=innerWidth,h=innerHeight,k=1-Math.exp(-dt*10);
  if(state=='menu'){const a=now/6000;camera.setViewOffset(w,h,w>h?-w*.18:0,w>h?0:h*.22,w,h);camera.position.set(at.x+Math.sin(a)*7.5,2.4,at.z+Math.cos(a)*7.5);camera.lookAt(at.x,.7,at.z)}
  else{camera.clearViewOffset();const b=hood?-.6:-9;head.x+=(p.tx-head.x)*k;head.z+=(p.tz-head.z)*k;
    camera.position.set(at.x+head.x*b,hood?1.9:3.9,at.z+head.z*b);camera.lookAt(at.x+head.x*12,1,at.z+head.z*12)}
  sun.position.set(at.x-20,35,at.z+15);sun.target.position.copy(at);
  renderer.render(scene,camera);
});
addEventListener('keydown',e=>{
  if(['KeyP','Escape'].includes(e.code)&&!e.repeat)return state=='pause'?resume():pause();
  if(e.code=='KeyC'&&!e.repeat)hood=!hood;
  if(map[e.code]&&state=='play'){keys[map[e.code]]=true;e.preventDefault()}
});
addEventListener('keyup',e=>{keys[map[e.code]]=false});
for(const b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{initAudio();b.releasePointerCapture?.(e.pointerId);keys[b.dataset.k]=true};b.onpointerenter=e=>{if(e.buttons)keys[b.dataset.k]=true};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{keys[b.dataset.k]=false}}
document.querySelector('[data-a=pause]').onclick=pause;document.querySelector('[data-a=cam]').onclick=()=>{hood=!hood};
addEventListener('resize',resize);addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('tip').querySelector('button').onclick=()=>{data.tutorial=true;save();menu()};
for(const b of document.querySelectorAll('[data-k]'))if(/[◀▶]/.test(b.textContent))b.innerHTML=icons(b.textContent);
quality();menu();if(!data.tutorial)start('tutorial');
