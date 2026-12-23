// name, radius, wave1, freq1, wave2, freq2, x stretch, sky, ground
const MAPS=[['Metro City',260,55,3,30,2,1,0x8ec5f5,0x8d8f86],['Coastal Highway',300,40,2,25,5,1.3,0x8fc4e8,0xc9b98a],
 ['Mountain Circuit',240,45,4,28,7,1,0xa9bccb,0x3f5a3a],['Desert Highway',340,35,2,0,1,1,0xa6d4f7,0xd9ab68]];
const N=600,PTS=[],HALF=9;let LEN=0,MS=.2,world,mapId=-1;
function shape([,R,a,m,b,n,sx]){
  PTS.length=0;LEN=0;
  for(let i=0;i<N;i++){const t=i/N*Math.PI*2,r=R+a*Math.sin(m*t)+b*Math.cos(n*t);PTS.push({x:Math.cos(t)*r*sx,z:Math.sin(t)*r})}
  PTS.forEach((p,i)=>{const q=PTS[(i+1)%N];p.len=Math.hypot(q.x-p.x,q.z-p.z);p.tx=(q.x-p.x)/p.len;p.tz=(q.z-p.z)/p.len;p.s=LEN;LEN+=p.len});
  PTS.forEach((p,i)=>{const q=PTS[(i+1)%N];p.k=Math.atan2(p.tx*q.tz-p.tz*q.tx,p.tx*q.tx+p.tz*q.tz)/p.len});
  MS=70/Math.max(...PTS.map(p=>Math.max(Math.abs(p.x),Math.abs(p.z))));
}
function track(s,d){
  s=((s%LEN)+LEN)%LEN;let i=Math.min(N-1,Math.floor(s/LEN*N));
  while(PTS[i].s>s)i--;while(i<N-1&&PTS[i+1].s<=s)i++;
  const p=PTS[i],f=s-p.s;return{x:p.x+p.tx*f-p.tz*d,z:p.z+p.tz*f+p.tx*d,yaw:Math.atan2(-p.tx,-p.tz),tx:p.tx,tz:p.tz,k:p.k};
}
const mat=(color,o)=>new THREE.MeshStandardMaterial({color,roughness:.7,...o});
function ribbon(a,b,y,color){
  const v=[],ix=[];
  for(let i=0;i<=N;i++){const p=PTS[i%N];for(const d of[a,b])v.push(p.x-p.tz*d,y,p.z+p.tx*d);if(i<N){const n=i*2;ix.push(n,n+1,n+2,n+1,n+3,n+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat(color,{side:THREE.DoubleSide}));m.receiveShadow=true;world.add(m);
}
function facade(base,lit){
  const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');
  x.fillStyle=base;x.fillRect(0,0,128,256);
  for(let r=6;r<250;r+=14)for(let k=5;k<120;k+=15){x.fillStyle=Math.random()<.3?lit:'#3d5a7a';x.fillRect(k,r,10,9)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function loadMap(scene,id){
  if(id==mapId)return;mapId=id;
  if(world){scene.remove(world);world.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){m.map?.dispose();m.dispose()}})}
  world=new THREE.Group();scene.add(world);
  const map=MAPS[id];shape(map);scene.background=new THREE.Color(map[7]);scene.fog=new THREE.Fog(map[7],120,520);
  const unit=new THREE.BoxGeometry(1,1,1),cone=new THREE.ConeGeometry(.5,1,9),roofGeo=new THREE.ConeGeometry(.72,1,4).rotateY(Math.PI/4),ball=new THREE.SphereGeometry(.5,10,7),rock=new THREE.DodecahedronGeometry(.5);
  // instances are grouped by shape, material and map cell so off-screen cells are culled
  const bins=new Map(),o=new THREE.Object3D();
  const put=(geo,m,w,h,d,x,y,z,ry=0)=>{o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.set(0,ry,0);o.updateMatrix();
    const key=[geo.id,(Array.isArray(m)?m[0]:m).id,Math.floor(x/220),Math.floor(z/220)].join();if(!bins.has(key))bins.set(key,{geo,m,list:[]});bins.get(key).list.push(o.matrix.clone())};
  const add=(m,w,h,d,x,y,z,ry)=>put(unit,m,w,h,d,x,y,z,ry);
  const clear=(x,z,r)=>!PTS.some(p=>Math.hypot(p.x-x,p.z-z)<r);
  const white=mat(0xffffff),dark=mat(0x2b2f3a),lamp=mat(0xfff4dc),metal=mat(0xb8bfcc,{metalness:.8,roughness:.3}),trim=mat(0xd6d0c6),
    leaf=mat(0x2f6b3d),trunk=mat(0x5a4030),stone=mat(id==3?0xa8643c:0x6d7078),snow=mat(0xf4f6fa),sand=mat(0xdcae6c),
    red=mat(0xff3030,{emissive:0x991010}),green=mat(0x30ff70,{emissive:0x108830}),
    roofs=[0xb5483a,0x3f5f8a,0x6b4a3a].map(c=>mat(c)),paints=[0xf0e2c8,0xe8b4a0,0xbfd8d0].map(c=>mat(c));
  add(mat(map[8]),1400,1,1400,0,-.6,0);
  ribbon(-14,14,0,id==3?0xb89060:0x8b8a90);ribbon(-HALF-1,HALF+1,.03,0x3c3f46);
  for(const d of[-HALF,HALF])ribbon(d-.15,d+.15,.06,0xff9d2e);
  for(let s=0;s<LEN;s+=12){const t=track(s,0);for(const d of[-3,3]){const p=track(s,d);add(white,.2,.02,4,p.x,.07,p.z,t.yaw)}
    for(const d of[-10.6,10.6]){const p=track(s,d);add(metal,.2,.35,12.4,p.x,.8,p.z,t.yaw)}}
  for(let s=0;s<LEN;s+=48){const p=track(s,12.5);add(dark,.25,8,.25,p.x,4,p.z);add(lamp,1.2,.25,.5,p.x,8,p.z,p.yaw)}
  const mat1=mat(0x2378a8,{metalness:.5,roughness:.25});
  const house=(x,z,y,n)=>{add(paints[n%3],8,5,7,x,2.5,z,y);put(roofGeo,roofs[n%3],9,3,8,x,6.5,z,y);add(dark,8.2,1.4,3,x,2.6,z,y)};
  const tunnel=(from,len)=>{for(let s=from;s<from+len;s+=6){const t=track(s,0);for(const d of[-12.5,12.5]){const p=track(s,d);add(stone,2,8,6.4,p.x,4,p.z,t.yaw)}
    add(stone,27,1.5,6.4,t.x,8.7,t.z,t.yaw);add(lamp,1,.2,3,t.x,7.8,t.z,t.yaw)}};
  const walls=id?[]:[['#a9b8cc','#cfe8ff'],['#d2a58f','#e8f4ff'],['#5d9cc4','#d9f2ff'],['#e8e2d6','#bfe0ff']].map(([a,b])=>{const m=mat(0xffffff,{map:facade(a,b),metalness:.25});return[m,m,dark,dark,m,m]});
  // roadside
  for(let s=20,n=0;s<LEN;s+=id==3?40:22)for(const side of[-1,1]){
    n++;const p=track(s,side*(19+Math.random()*9)),x=p.x,z=p.z,y=p.yaw,r=Math.random();
    if(!clear(x,z,18))continue;
    if(id==0){
      if(n%5==0)house(x,z,y,n);
      else{const h=14+r*30;add(walls[n%4],11,h,11,x,h/2,z,y);for(let l=4;l<h;l+=7)add(trim,12,.3,12,x,l,z,y);add(walls[(n+1)%4],7,h*.4,7,x,h*1.2,z,y)}
    }else if(id==1){
      if(n%4==0)house(x,z,y,n);
      else{add(trunk,.5,7,.5,x,3.5,z);for(let a=0;a<3;a++)add(leaf,5,.2,1.1,x,7,z,a*1.05)}
    }else if(id==2){
      add(trunk,.6,2,.6,x,1,z);put(cone,leaf,4+r*2,7+r*4,4+r*2,x,5+r*2,z);
    }else{
      if(r<.5){add(leaf,.8,4+r*4,.8,x,2+r*2,z);add(leaf,2.6,.6,.6,x,2.5,z,y)}else put(rock,stone,3+r*5,2+r*4,3+r*4,x,1,z,r*6);
    }
  }
  // far scenery
  for(let n=0,tries=0;n<90&&tries<2000;tries++){
    const x=Math.random()*1100-550,z=Math.random()*1100-550,w=14+Math.random()*16;
    if(!clear(x,z,id==2?90:50))continue;n++;const h=Math.random();
    if(id==0){const t=25+h*h*90;add(walls[n%4],w,t,w,x,t/2,z);add(dark,w*.4,4,w*.4,x,t+2,z)}
    else if(id==1){if(x>0)add(mat1,80,.2,80,x*1.25,-.05,z);else house(x,z,h*6,n)}
    else if(id==2){const t=40+h*70;put(cone,stone,t*1.6,t,t*1.6,x,t/2-1,z);if(t>70)put(cone,snow,t*.45,t*.28,t*.45,x,t*.87,z)}
    else put(ball,sand,w*5,8+h*14,w*3,x,-1,z,h*6);
  }
  if(id==0){
    for(let s=40;s<LEN;s+=210){const p=track(s,-11.5);add(dark,.3,6,.3,p.x,3,p.z);add(dark,.7,1.9,.6,p.x,6.6,p.z,p.yaw);add(red,.35,.35,.7,p.x,7.2,p.z,p.yaw);add(green,.35,.35,.7,p.x,6,p.z,p.yaw)}
    tunnel(LEN*.62,90);
    for(const s of[LEN*.3,LEN*.85]){const t=track(s,0);add(dark,60,1.2,10,t.x,11,t.z,t.yaw);for(const d of[-16,16]){const p=track(s,d);add(trim,2,11,3,p.x,5.5,p.z,t.yaw)}}
  }
  if(id==2){tunnel(LEN*.2,100);tunnel(LEN*.7,70)}
  if(id==1)for(const s of[LEN*.35,LEN*.75])for(let i=0;i<90;i+=15){const t=track(s+i,0),h=8+Math.abs(45-i)/3;for(const d of[-12,12]){const p=track(s+i,d);add(roofs[0],.8,h,.8,p.x,h/2,p.z,t.yaw);add(roofs[0],.4,.4,15.5,p.x,h,p.z,t.yaw)}}
  const f=track(0,0);for(let i=-8;i<=8;i++){const p=track(0,i);add(i%2?white:dark,1,.02,2,p.x,.09,p.z,f.yaw)}
  for(const d of[-13,13]){const p=track(0,d);add(dark,1,9,1,p.x,4.5,p.z,f.yaw)}add(metal,27,1.5,1,f.x,9.5,f.z,f.yaw);
  bins.forEach(({geo,m,list})=>{const b=new THREE.InstancedMesh(geo,m,list.length);list.forEach((x,i)=>b.setMatrixAt(i,x));b.computeBoundingSphere();world.add(b)});
}
