// Golden Sau VFX. OpenVFX atlas originals (Zlib) are sampled in world space;
// glyphs are color-graded gold. Chain Link by mrzombieuk (CC BY 3.0) is fitted
// to interlocking target-following 3D links. Original ankh and ripple geometry.
const ATLAS={
 bolt:{file:'projectile.rune-bolt',cols:6,rows:5,frames:28},trap:{file:'arcane.rune-trap',cols:7,rows:7,frames:48},draw:{file:'arcane.sigil-draw',cols:7,rows:7,frames:48},ward:{file:'arcane.boltbreaker-circle',cols:5,rows:5,frames:25}
};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function createSauVfx(T,{root,camera,renderer,loader,texLoader,textures,mobile=false,enabled=true,readActor=()=>null}){
 if(!enabled)return {prepareGpu:async()=>true,launch(){},move(){},resolve(){},event(){},hold(){},update(){},clear(){},inspect:()=>({enabled:false})};
 const group=new T.Group();group.name='Sau · gold rune magic';root.add(group);
 const maps={},load=[];
 for(const [id,a] of Object.entries(ATLAS)){load.push(new Promise(resolve=>{maps[id]=texLoader.load(new URL('../assets/vfx/sau/'+a.file+'.png',import.meta.url).href,()=>resolve(true),undefined,()=>resolve(false));maps[id].colorSpace=T.SRGBColorSpace;maps[id].generateMipmaps=false;maps[id].magFilter=maps[id].minFilter=T.LinearFilter;}));}
 const plane=new T.PlaneGeometry(1,1),torus=new T.TorusGeometry(1,.022,6,mobile?40:64),ringGeom=new T.RingGeometry(.975,1,64),gold=new T.MeshStandardMaterial({color:0xe6a340,metalness:.54,roughness:.24,emissive:0xf6a42a,emissiveIntensity:.72}),lightGold=new T.MeshBasicMaterial({color:0xffe9a1,transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending});
 const vsh='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const fsh=`uniform sampler2D atlas;uniform vec4 cell;uniform float opacity;varying vec2 vUv;void main(){vec4 c=texture2D(atlas,cell.xy+vUv*cell.zw);float m=max(c.r,max(c.g,c.b));float l=pow(m,.78);vec3 tint=mix(vec3(1.,.41,.025),vec3(1.,.80,.36),pow(l,2.));gl_FragColor=vec4(tint*l,c.a*opacity);#include <colorspace_fragment>
 }`.replace(';#include',';\n#include');
 function sheet(kind){const a=new T.Mesh(plane,new T.ShaderMaterial({uniforms:{atlas:{value:maps[kind]},cell:{value:new T.Vector4()},opacity:{value:0}},vertexShader:vsh,fragmentShader:fsh,transparent:true,depthWrite:false,side:T.DoubleSide,blending:kind==='bolt'?T.AdditiveBlending:T.NormalBlending,toneMapped:false}));a.frustumCulled=false;a.visible=false;group.add(a);return a;}
 function frame(mesh,kind,n,alpha=1,crop=null){const a=ATLAS[kind],i=clamp(Math.floor(n),0,a.frames-1),x=i%a.cols,y=Math.floor(i/a.cols),margin=.003;const c=crop??[0,0,1,1];mesh.material.uniforms.cell.value.set((x+c[0]+margin)/a.cols,1-(y+1-c[1]-margin)/a.rows,(c[2]-2*margin)/a.cols,(c[3]-2*margin)/a.rows);mesh.material.uniforms.opacity.value=alpha;mesh.visible=alpha>.005;}
 const axis=new T.Vector3(0,0,1),Y=new T.Vector3(0,1,0),scratch=new T.Vector3(),camInv=new T.Quaternion(),dummy=new T.Object3D();
 const flightPool=[],flights=new Map(),effects=new Map(),holds=new Map();
 const boltCoreGeo=new T.OctahedronGeometry(.075,0),glowMap=textures.glow;
 const maxFlights=mobile?14:24,trailCount=mobile?7:12;
 function makeBolt(){const mesh=sheet('bolt'),core=new T.Mesh(boltCoreGeo,lightGold.clone());core.visible=false;group.add(core);const trail=new T.InstancedMesh(torus,lightGold.clone(),trailCount);trail.count=0;trail.frustumCulled=false;group.add(trail);const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xffcb65,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));glow.visible=false;glow.scale.setScalar(.40);group.add(glow);return {mesh,core,trail,glow,id:null,age:0,p:new T.Vector3(),d:new T.Vector3(),history:[],fade:0,phase:'idle'};}
 for(let i=0;i<maxFlights;i++)flightPool.push(makeBolt());
 function drawBolt(r){
  const flying=r.phase==='flight';r.core.visible=r.glow.visible=flying;
  if(!flying){const fade=clamp(r.fade/.50);r.mesh.position.copy(r.p);r.mesh.quaternion.copy(camera.quaternion);r.mesh.scale.setScalar(1.3);frame(r.mesh,'bolt',12+(1-fade)*10,fade);r.trail.material.opacity=.68*fade;return;}
  r.core.position.copy(r.p);r.core.quaternion.setFromUnitVectors(axis,r.d);r.core.scale.set(.70,.70,2.6);
  r.glow.position.copy(r.p);r.mesh.quaternion.copy(camera.quaternion);
  const projected=scratch.copy(r.d).applyQuaternion(camInv.copy(camera.quaternion).invert()),angle=Math.atan2(projected.y,projected.x);
  const sheetFrame=5+Math.floor(r.age*24)%5,offset=.24+(sheetFrame-5)*.055;
  r.mesh.position.copy(r.p).addScaledVector(r.d,-offset);r.mesh.scale.setScalar(1.72);r.mesh.rotateZ(angle);frame(r.mesh,'bolt',sheetFrame,.92);
  r.trail.count=0;r.trail.material.opacity=.62;
  for(let i=0;i<Math.min(trailCount,r.history.length);i++){const h=r.history[i],s=clamp(1-i/trailCount);dummy.position.copy(h.p);dummy.quaternion.setFromUnitVectors(axis,h.d);dummy.rotateZ(i*.64+r.age*1.35);dummy.scale.setScalar(.09*(.44+s*.56));dummy.updateMatrix();r.trail.setMatrixAt(r.trail.count++,dummy.matrix);}
  r.trail.instanceMatrix.needsUpdate=true;
 }
 function releaseBolt(r){flights.delete(r.id);r.id=null;r.mesh.visible=r.core.visible=r.glow.visible=false;r.trail.count=0;r.history=[];}
 function launch(id,p,d){let r=flightPool.find(q=>q.id==null);if(!r){r=flightPool[0];releaseBolt(r);}Object.assign(r,{id,age:0,phase:'flight',history:[],fade:0});r.p.copy(p);r.d.copy(d).normalize();flights.set(id,r);drawBolt(r);}
 function move(id,p,d,age){const r=flights.get(id);if(!r)return;r.age=age;r.p.copy(p);r.d.copy(d).normalize();if(!r.history.length||r.history[0].p.distanceToSquared(p)>.14){r.history.unshift({p:p.clone(),d:r.d.clone()});if(r.history.length>trailCount)r.history.pop();}drawBolt(r);}
 function resolve(id,kind,p){const r=flights.get(id);if(!r)return;if(kind==='miss'){releaseBolt(r);return;}r.phase=kind;r.p.copy(p);r.fade=.50;drawBolt(r);}
 function halo(radius,color=0xeeb550){const m=new T.Mesh(ringGeom,new T.MeshBasicMaterial({color,transparent:true,opacity:.65,depthWrite:false,side:T.DoubleSide,blending:T.NormalBlending}));m.rotation.x=-Math.PI/2;m.scale.setScalar(radius);return m;}
 function makeAnkh(){
  const g=new T.Group(),loop=new T.Mesh(torus,gold);loop.scale.set(.045,.061,.045); // torus base tube is thin; use thicker ankh ring below
  loop.geometry=new T.TorusGeometry(.045,.010,7,26);loop.scale.set(1,1.28,1);loop.position.y=.07;g.add(loop);
  const stem=new T.Mesh(new T.BoxGeometry(.029,.112,.029),gold);stem.position.y=-.035;const cross=new T.Mesh(new T.BoxGeometry(.114,.022,.022),gold);cross.position.y=.006;g.add(stem,cross);return g;
 }
 function disposeAnkh(g){g.traverse(n=>{if(n.isMesh&&n.geometry!==torus&&n.geometry!==ringGeom)n.geometry.dispose();});g.removeFromParent();}
 function hold(owner,p,q,active){let a=holds.get(owner);if(!active||!p){if(a)a.visible=false;return;}if(!a){a=makeAnkh();for(const m of a.children)m.position.y+=.062;a.name='Ankh dourado na mão';group.add(a);holds.set(owner,a);}a.visible=true;a.position.copy(p);if(q)a.quaternion.copy(q);a.rotateZ(-Math.PI/2);}
 // Extract one authored link from its original public GLB. Its long direction
 // is Y; instances alternate 90 degrees around the chain tangent.
 let linkGeometry=null;
 const linkPromise=loader.loadAsync(new URL('../assets/models/sau/chain-link.glb',import.meta.url).href).then(g=>{let source=null;g.scene.traverse(n=>{if(!source&&n.isMesh)source=n;});if(!source)throw Error('Chain Link model unavailable');linkGeometry=source.geometry.clone();linkGeometry.computeBoundingBox();const b=linkGeometry.boundingBox,c=b.getCenter(new T.Vector3());linkGeometry.translate(-c.x,-c.y,-c.z);const h=b.max.y-b.min.y;linkGeometry.scale(1/h,1/h,1/h);return true;});
 function createEffect(phase,r){
  const g=new T.Group();group.add(g);g.name='Sau '+phase;
  const e={...r,g,phase,age:0,clock:r.start??0,ring:null,sheet:null,draw:null,ankh:null,chain:null};
  if(phase==='trap-create'){e.g.position.set(r.point.x,r.point.y+.035,r.point.z);e.ring=halo(r.radius);g.add(e.ring);e.sheet=sheet('trap');e.draw=sheet('draw');for(const m of [e.sheet,e.draw]){g.add(m);m.rotation.x=-Math.PI/2;}e.sheet.position.y=.014;e.sheet.scale.set(4.7,6.8,1);e.draw.position.y=.025;e.draw.scale.setScalar(3.2);}
  if(phase==='reflect-create'){e.ankh=makeAnkh();e.ankh.scale.setScalar(1.2);g.add(e.ankh);e.ring=halo(.73);e.ring.position.y=-.34;g.add(e.ring);}
  if(phase==='chains-create'){if(!linkGeometry){g.removeFromParent();return null;}const material=gold.clone();material.emissiveIntensity=.62;material.transparent=true;material.opacity=.86;material.depthWrite=false;e.chain=new T.InstancedMesh(linkGeometry,material,mobile?37:44);e.chain.frustumCulled=false;e.chain.count=0;g.add(e.chain);e.ring=halo(.66);g.add(e.ring);e.ring.position.y=.05;}
  effects.set(r.id,e);return e;
 }
 function deleteEffect(e){effects.delete(e.id);e.g.traverse(n=>{if(n.isMesh&&n.material!==gold&&n.material!==lightGold)n.material.dispose();});if(e.ankh)disposeAnkh(e.ankh);e.g.removeFromParent();}
 function event(phase,r){
  if(['trap-create','reflect-create','chains-create'].includes(phase)){createEffect(phase,r);return;}
  const e=effects.get(r.id);if(!e)return;e.phase=phase;
  if(phase==='trap-impact'){e.age=0;e.bound=r.bound;e.until=r.clock+.82;return;}
  if(phase==='reflect-impact'){e.age=0;e.point=r.point;e.origin=r.origin;e.until=r.clock+.68;e.ankh.visible=false;e.ring.visible=false;e.sheet=sheet('ward');e.g.add(e.sheet);e.sheet.scale.setScalar(2.25);const d=new T.Vector3(r.origin.x-r.point.x,r.origin.y-r.point.y,r.origin.z-r.point.z).normalize();e.g.position.set(r.point.x,r.point.y,r.point.z);e.g.quaternion.setFromUnitVectors(axis,d);const ripple=new T.Mesh(torus,lightGold.clone());ripple.material.opacity=.95;e.g.add(ripple);e.ripple=ripple;return;}
  if(phase==='trap-arm')return;
  if(phase.endsWith('-end'))deleteEffect(e);
 }
 function update(dt,clock){
  for(const r of flights.values())if(r.phase!=='flight'){r.fade-=dt;if(r.fade<=0)releaseBolt(r);else drawBolt(r);}
  for(const e of [...effects.values()]){
   e.age+=dt;
   if(e.phase==='trap-create'||e.phase==='trap-arm'||e.phase==='trap-impact'){
    const trigger=e.phase==='trap-impact';if(trigger&&clock>=e.until){deleteEffect(e);continue;}const u=clamp((clock-e.start)/.85),pulse=.7+.25*Math.sin(clock*5.5);
    e.ring.material.opacity=trigger?clamp((e.until-clock)/.7):u*(.42+.17*pulse);
    e.draw.material.uniforms.opacity.value=0;frame(e.draw,'draw',trigger?36:e.phase==='trap-arm'?29:Math.floor(u*30),trigger?.60:pulse*.78);
    frame(e.sheet,'trap',trigger?24+Math.floor(e.age*24):e.phase==='trap-arm'?9+Math.floor(clock*15)%19:Math.floor(u*12),trigger?clamp((e.until-clock)/.55)*.85:u*.59);
    if(trigger){e.ring.scale.setScalar(e.radius*(1+e.age*.30));e.sheet.scale.set(4.7*(1+e.age*.3),6.8*(1+e.age*.3),1);}
   }else if(e.phase==='reflect-create'){
    const a=readActor(e.owner);if(!a?.alive){deleteEffect(e);continue;}e.g.position.copy(a.position);e.g.position.y+=1.04;e.ankh.position.set(Math.cos(clock*2.3)*.45,.1+Math.sin(clock*3)*.05,Math.sin(clock*2.3)*.45);e.ankh.rotation.y=clock*2.3;e.ring.material.opacity=.52+.18*Math.sin(clock*5);
   }else if(e.phase==='reflect-impact'){
    if(clock>=e.until){deleteEffect(e);continue;}const u=clamp(e.age/.68);frame(e.sheet,'ward',8+u*16,1-u,[.44,.16,.55,.68]);e.ripple.scale.setScalar(.32+u*.84);e.ripple.material.opacity=(1-u)*.9;
   }else if(e.phase==='chains-create'){
    const a=readActor(e.target);if(!a?.alive){deleteEffect(e);continue;}e.g.position.copy(a.position);
    const u=clamp(e.age/.48),v=clamp((e.until-clock)/.35),N=e.chain.instanceMatrix.count,count=Math.max(0,Math.min(N,Math.floor(N*u))),phase=e.start*2.3+.6*(1-Math.exp(-e.age*5));
    const rad=t=>(.39+.045*Math.sin(Math.PI*t))*(1-.16*u),path=t=>{const angle=t*Math.PI*4.9+phase;return new T.Vector3(Math.cos(angle)*rad(t),.10+t*1.15,Math.sin(angle)*rad(t));};
    for(let i=0;i<count;i++){const t=i/(N-1),p=path(t),d=path(t+.004).sub(path(t-.004)).normalize();dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(Y,d);dummy.rotateY(i%2===0?Math.PI/2:0);dummy.scale.setScalar((mobile?.218:.190)*v);dummy.updateMatrix();e.chain.setMatrixAt(i,dummy.matrix);}e.chain.count=count;e.chain.instanceMatrix.needsUpdate=true;e.ring.material.opacity=.55*v;
   }
  }
 }
 function clear(){for(const r of flightPool)if(r.id!=null)releaseBolt(r);for(const e of [...effects.values()])deleteEffect(e);for(const a of holds.values())a.visible=false;}
 async function prepareGpu(){if(!(await Promise.all(load)).every(Boolean)||!await linkPromise)return false;if(!renderer)return true;const stage=new T.Scene();for(const k of Object.keys(maps))renderer.initTexture?.(maps[k]);const m=flightPool[0].mesh.clone(),l=new T.InstancedMesh(linkGeometry,gold,1);m.visible=l.visible=true;m.frustumCulled=l.frustumCulled=false;stage.add(m,l);try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);}finally{stage.clear();}return true;}
 return {prepareGpu,launch,move,resolve,event,hold,update,clear,inspect:()=>({enabled:true,flights:[...flights.values()].map(r=>({id:r.id,phase:r.phase,point:r.p.toArray(),trail:r.history.length})),effects:[...effects.values()].map(e=>({id:e.id,phase:e.phase,position:e.g.position.toArray(),links:e.chain?.count??0})),held:[...holds.values()].filter(a=>a.visible).length})};
}
