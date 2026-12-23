// name, paint, nose, hood, roof, tail heights, cabin front, cabin rear, spoiler, top m/s, accel
const CARS=[
 ['Coupe',0x2463d1,.65,.95,1.5,1.0,-.6,1.4,0,74,.55],
 ['Supercar',0xf07a22,.5,.75,1.3,.95,-.9,.9,1,82,.62],
 ['Muscle',0xb3262e,.9,1.1,1.6,1.05,-.2,1.3,0,77,.68],
 ['Racer',0xeef0f5,.5,.8,1.35,.9,-.7,.9,2,80,.7],
 ['Sedan',0x22252e,.75,1.0,1.65,1.1,-.8,1.5,0,72,.55],
 ['Hypercar',0x0fa39a,.4,.7,1.22,.85,-1.1,.7,2,86,.66]];
// smooth body lofted through cross-sections [z, half width, bottom, top]
function loft(parent,st,mat){
  const R=28,S=48,v=[],ix=[],n=st.length-1;
  for(let i=0;i<=S;i++){
    const u=i/S*n,k=Math.min(n-1,Math.floor(u)),f=u-k;
    const [z,w,b,t]=[0,1,2,3].map(j=>{const a=st[Math.max(0,k-1)][j],p=st[k][j],q=st[k+1][j],e=st[Math.min(n,k+2)][j];
      return .5*(2*p+(q-a)*f+(2*a-5*p+4*q-e)*f*f+(3*p-a-3*q+e)*f*f*f)});
    for(let r=0;r<R;r++){const g=r/R*Math.PI*2,x=Math.cos(g),y=Math.sin(g);
      v.push(Math.sign(x)*Math.abs(x)**.5*w,(b+t)/2+Math.sign(y)*Math.abs(y)**.65*(t-b)/2,z)}
  }
  for(let i=0;i<S;i++)for(let r=0;r<R;r++){const a=i*R+r,b=i*R+(r+1)%R;ix.push(a,b,a+R,b,b+R,a+R)}
  for(const [i,front] of[[0,1],[S,0]]){const c=v.length/3,z=v[i*R*3+2];v.push(0,(v[i*R*3+1]),z);
    for(let r=0;r<R;r++){const a=i*R+r,b=i*R+(r+1)%R;ix.push(c,front?b:a,front?a:b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.castShadow=true;parent.add(m);
}
function part(parent,m,geo,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o}
const std=(color,roughness,metalness,extra)=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
function makeCar(i,skin){
  const [,color,nose,hood,roof,tail,cf,cr,wing]=CARS[i],g=new THREE.Group();
  const paint=new THREE.MeshPhysicalMaterial({color:skin||color,roughness:.3,metalness:.6,clearcoat:1,clearcoatRoughness:.08});
  const glass=std(0x0a1220,.04,1),black=std(0x0c0d10,.7,.2),rim=std(0xd5dae4,.2,1);
  const red=std(0xff1828,.4,0,{emissive:0xff1828}),white=std(0xffffff,.3,0,{emissive:0xfff4d0});
  const box=(m,w,h,d,x,y,z)=>part(g,m,new THREE.BoxGeometry(w,h,d),x,y,z);
  loft(g,[[-2.32,.6,.42,nose-.18],[-2.05,.94,.32,nose],[-1.4,1.03,.3,hood],[cf,.97,.3,hood+.03],[.6,.97,.3,(hood+tail)/2+.05],[1.5,1.06,.32,tail+.04],[2.1,.98,.38,tail],[2.3,.75,.48,tail-.14]],paint);
  const mid=(cf+cr)/2+.2,low=hood-.25;
  loft(g,[[cf-.25,.6,low,hood],[cf+.5,.74,low,roof-.04],[mid,.76,low,roof+.03],[cr,.68,low,roof-.08],[cr+.6,.55,low,tail]],glass);
  loft(g,[[cf+.45,.45,roof-.12,roof-.02],[mid,.62,roof-.08,roof+.07],[cr,.45,roof-.18,roof-.04]],paint);
  g.userData.wheels=[];g.userData.front=[];
  for(const x of[-1,1]){
    box(white,.4,.08,.1,x*.5,nose-.14,-2.3);box(red,.6,.07,.1,x*.45,tail-.18,2.3);
    part(g,paint,new THREE.SphereGeometry(.14,12,8),x*1.05,hood+.14,cf).scale.set(1.3,.8,.9);
    part(g,rim,new THREE.CylinderGeometry(.09,.09,.24,10).rotateX(Math.PI/2),x*.42,.45,2.26);
    for(const z of[-1.45,1.45]){
      part(g,paint,new THREE.TorusGeometry(.53,.09,8,20,Math.PI).rotateY(Math.PI/2),x*1,.46,z);
      const steer=new THREE.Group(),w=new THREE.Group();steer.position.set(x*1.02,.46,z);steer.add(w);g.add(steer);
      part(w,black,new THREE.TorusGeometry(.32,.15,12,24).rotateY(Math.PI/2),0,0,0);
      part(w,black,new THREE.CylinderGeometry(.3,.3,.2,20).rotateZ(Math.PI/2),0,0,0);
      part(w,rim,new THREE.TorusGeometry(.27,.035,8,24).rotateY(Math.PI/2),x*.13,0,0);
      for(let a=0;a<5;a++)part(w,rim,new THREE.BoxGeometry(.05,.27,.07).translate(0,.13,0),x*.12,0,0).rotation.x=a*Math.PI*.4;
      g.userData.wheels.push(w);if(z<0)g.userData.front.push(steer);
    }
    if(wing)box(black,.08,wing*.22,.18,x*.6,tail+wing*.11,1.95);
  }
  if(wing)box(paint,2.1,.07,.42,0,tail+wing*.22,2);
  const fire=new THREE.MeshBasicMaterial({color:0x55bbff,transparent:true,opacity:.8});
  g.userData.flames=[-.42,.42].map(x=>{const f=part(g,fire,new THREE.ConeGeometry(.11,.9,10).rotateX(Math.PI/2),x,.45,2.8);f.visible=false;return f});
  return g;
}

// real GLB models replace the procedural placeholder once loaded (loaded only when first needed)
CARS[4][0]='Electric';
const MODELS={},cache={};
function loadModel(i){
  return cache[i]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`js/models/${i}.js`;s.onerror=no;
    s.onload=()=>{const bytes=Uint8Array.from(atob(MODELS[i]),c=>c.charCodeAt(0));delete MODELS[i];
      new GLTFLoader().parse(bytes.buffer,'',g=>{g.scene.traverse(o=>{if(o.geometry)o.geometry.userData.keep=true});ok(g.scene)},no)};
    document.head.append(s)});
}
const proceduralCar=makeCar;
makeCar=(i,skin)=>{
  const g=proceduralCar(i,skin);
  loadModel(i).then(src=>{
    const m=src.clone(),box=new THREE.Box3().setFromObject(src),s=4.6/(box.max.z-box.min.z);
    m.scale.setScalar(s);m.rotation.y=Math.PI;m.position.y=-box.min.y*s-.04;
    m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();if(skin)o.material.color.set(skin);o.castShadow=true}});
    const flames=g.userData.flames;g.clear();g.add(m,...flames);if(g.userData.shadow)g.add(g.userData.shadow);g.userData.wheels=g.userData.front=[];
  }).catch(e=>console.warn('Model failed, using simple car',e));
  return g;
};

// soft contact shadow under every car, so it sits on the road even when real shadows are off
let shadowGeo,shadowTex;
const modelCar=makeCar;
makeCar=(i,skin)=>{
  if(!shadowGeo){
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,8,64,64,64);
    r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(.55,'rgba(0,0,0,.6)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,128,128);
    shadowTex=new THREE.CanvasTexture(c);shadowGeo=new THREE.PlaneGeometry(3.1,5.6).rotateX(-Math.PI/2);shadowGeo.userData.keep=true;
  }
  const g=modelCar(i,skin),s=new THREE.Mesh(shadowGeo,new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
  s.position.y=.1;g.add(s);g.userData.shadow=s;return g;
};
