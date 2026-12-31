import {AA_CROC_LENGTH,aaMotion} from './crocodile-aa-motion.mjs?v=cdv-unified-20261231-85';
// Yaman.serhan CC BY snake + custom articulated rig; Animal Animator CC BY
// Darter Dragonfly native flight clips; Mint CC0 crocodile
// adapted to a locally authored 16-bone rig. No authority/damage in this module.
import {bakeDragonflyWingPhases,createDragonflyFlock} from './animal-swarm-instancing.mjs?v=cdv-unified-20261231-84';
const NAMES={snake:'yaman-snake-rig.glb',scarab:'animalanimator-dragonfly-swarm.glb',crocodile:'animalanimator-nile-crocodile-mobile.glb'};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function createAnimalCharmerVfx(T,{root,renderer,camera,mobile,loader,cloneRig,textures,enabled,ground,bounds,createDust}){
 const no=()=>{};if(!enabled)return {prepare:async()=>true,launch:no,move:no,resolve:no,event:no,update:no,clear:no,dispose:no,inspect:()=>({active:[],projectiles:[]})};
 const group=new T.Group();group.name='Encantador · fauna mágica';root.add(group);
 let models=null,readyPromise=null,wingPhases=null;const summons=new Map(),projectiles=new Map(),shotPool=[],retiring=new Set(),dirt=[];
 const forward=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0),q=new T.Vector3(),v=new T.Vector3(),xAxis=new T.Vector3(1,0,0);
 const matSet=new Set(),sharedGeometry=new Set();
 const dust=createDust?.();
 const clipFor=(clips,name)=>clips.find(c=>new RegExp(name,'i').test(c.name))??clips[0];
 function normalised(gltf,name,size,mode='creature'){
  const group=new T.Group(),holder=new T.Group(),body=cloneRig(gltf.scene);holder.add(body);group.add(holder);
  body.updateMatrixWorld(true);const box=new T.Box3().setFromObject(body),measure=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),scale=name==='crocodile'?AA_CROC_LENGTH/measure.z:size/(name==='scarab'||name==='snake'?Math.max(measure.x,measure.z):measure.y);
  body.position.sub(new T.Vector3(center.x,box.min.y,center.z));holder.scale.setScalar(scale);if(name==='scarab')holder.rotation.y=-Math.PI/2;
  let materials=[];body.traverse(n=>{if(!n.isMesh)return;n.frustumCulled=false;n.castShadow=name!=='scarab'&&mode!=='shot';n.receiveShadow=mode!=='shot';const prev=Array.isArray(n.material)?n.material:[n.material];const next=prev.map(m=>{const a=m.clone();if(mode==='shot'){a.color?.set(0x20dd85);a.emissive?.set(0x0cbb65);if('emissiveIntensity'in a)a.emissiveIntensity=.36;a.transparent=true;a.opacity=.85;a.depthWrite=false;}
   else if(name==='snake'){a.color?.lerp(new T.Color(0x95ab78),.08);a.emissive?.set(0x143321);if('emissiveIntensity'in a)a.emissiveIntensity=.12;}
   else if(name==='scarab'){a.color?.lerp(new T.Color(0x83a262),.13);a.emissive?.set(0x16402c);if('emissiveIntensity'in a)a.emissiveIntensity=.11;}
   else {/* preserve original Animal Animator materials */}
   materials.push(a);matSet.add(a);return a;});n.material=Array.isArray(n.material)?next:next[0];});
  const mixer=new T.AnimationMixer(body),clips=gltf.animations,actions={idle:mixer.clipAction(clipFor(clips,name==='scarab'?'06_Flight_RealSpeed':name==='crocodile'?'^Idle_Bask_Gape$':'SnakeIdle')),walk:mixer.clipAction(clipFor(clips,name==='scarab'?'06_Flight_RealSpeed':name==='crocodile'?'^Walk_HighWalk$':mode==='shot'?'SnakeProjectile':'SnakeWalk')),attack:mixer.clipAction(clipFor(clips,name==='scarab'?'06_Flight_RealSpeed':name==='crocodile'?'^Bite_Lunge$':'SnakeAttack'))};if(name==='snake')actions.bind=mixer.clipAction(clipFor(clips,'SnakeBind'));
  let current=null;
  function play(phase,rate=1,offset=0){const next=actions[phase]??actions.idle;if(current!==next){current?.fadeOut(.12);next.reset().fadeIn(.12).play();next.time=offset%Math.max(.001,next.getClip().duration);current=next;}next.setEffectiveTimeScale(rate);}
  play('idle');group.visible=false;
  return {group,holder,body,mixer,materials,play,sampleNative(phase,t){if(name!=='crocodile')return;const a=actions[phase];if(a){a.time=clamp(t,0,a.getClip().duration);mixer.update(0);}}};
 }
 function clearRig(o){o.mixer.stopAllAction();o.mixer.uncacheRoot(o.body);o.group.removeFromParent();for(const m of o.materials){m.dispose();matSet.delete(m);}}
 function newShot(){
  const r=normalised(models.snake,'snake',1.25,'shot');group.add(r.group);r.holder.rotation.x=0;r.holder.position.y=-.02;r.play('walk',2.6);
  const tailGeo=new T.BufferGeometry();const count=mobile?9:15,vertices=new Float32Array(count*6),uv=new Float32Array(count*4),idx=[];for(let i=0;i<count;i++){uv.set([0,i/(count-1),1,i/(count-1)],i*4);if(i<count-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  tailGeo.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));tailGeo.setAttribute('uv',new T.BufferAttribute(uv,2));tailGeo.setIndex(idx);
  const mat=new T.ShaderMaterial({uniforms:{fade:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.NormalBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float fade;varying vec2 u;void main(){float a=pow(max(0.,sin(u.x*3.14159)),1.4)*pow(1.-u.y,.65)*fade;gl_FragColor=vec4(mix(vec3(.03,.48,.16),vec3(.18,.90,.42),1.-u.y),a);}'});
  const tail=new T.Mesh(tailGeo,mat);tail.frustumCulled=false;tail.visible=false;group.add(tail);sharedGeometry.add(tailGeo);matSet.add(mat);
  const glow=new T.Sprite(new T.SpriteMaterial({map:textures.glow,color:0x47ffc0,opacity:.25,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));r.group.add(glow);glow.scale.setScalar(.68);glow.position.set(0,.1,.05);matSet.add(glow.material);
  return {...r,tail,mat,vertices,count,id:null,hist:[],heading:forward.clone(),position:new T.Vector3(),age:0,fade:0,phase:'idle'};
 }
 const camPos=new T.Vector3(),tangent=new T.Vector3(),side=new T.Vector3(),eye=new T.Vector3();
 function drawShot(r){
  if(!r.hist.length)return;camera?.getWorldPosition(camPos);
  for(let i=0;i<r.count;i++){const u=i/(r.count-1),j=Math.min(r.hist.length-1,i),p=r.hist[j];tangent.copy(r.hist[Math.max(0,j-1)]).sub(r.hist[Math.min(r.hist.length-1,j+1)]);if(tangent.lengthSq()<.0001)tangent.copy(r.heading);eye.copy(camPos).sub(p);side.crossVectors(tangent,eye);if(side.lengthSq()<.0001)side.crossVectors(tangent,up);if(side.lengthSq()<.0001)side.copy(xAxis);side.normalize().multiplyScalar(.17*(1-u));side.addScaledVector(up,.045*Math.sin(r.age*13+u*9)*(1-u));
   q.copy(p).addScaledVector(side,-1);r.vertices.set(q.toArray(),i*6);q.copy(p).add(side);r.vertices.set(q.toArray(),i*6+3);}
  r.tail.geometry.attributes.position.needsUpdate=true;r.mat.uniforms.fade.value=r.phase==='flight'?.8:r.fade/.22;
 }
 function clearShot(r){projectiles.delete(r.id);r.id=null;r.group.visible=r.tail.visible=false;r.hist.length=0;}
 function launch(id,p,d){let r=shotPool.find(x=>x.id==null);if(!r){r=newShot();shotPool.push(r);}r.id=id;r.phase='flight';r.age=0;r.fade=0;r.position.copy(p);r.heading.copy(d).normalize();r.group.position.copy(p);r.group.quaternion.setFromUnitVectors(forward,r.heading);r.group.visible=r.tail.visible=true;r.hist=[p.clone()];projectiles.set(id,r);drawShot(r);}
 function move(id,p,d,age){const r=projectiles.get(id);if(!r)return;r.age=age;r.position.copy(p);r.heading.copy(d).normalize();r.group.position.copy(p);r.group.quaternion.setFromUnitVectors(forward,r.heading);if(p.distanceToSquared(r.hist[0])>.014){r.hist.unshift(p.clone());if(r.hist.length>r.count)r.hist.pop();}drawShot(r);}
 function resolve(id,kind){const r=projectiles.get(id);if(!r)return;r.phase=kind;r.fade=.22;r.group.visible=false;drawShot(r);}
 const ringGeo=new T.RingGeometry(.84,1,50);sharedGeometry.add(ringGeo);
 function makeRing(color=0x65ffc1){const m=new T.MeshBasicMaterial({color,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});matSet.add(m);const ring=new T.Mesh(ringGeo,m);ring.rotation.x=-Math.PI/2;group.add(ring);ring.visible=false;return ring;}
 function burst(p,size,sand=true){const ring=makeRing(sand?0xb69c6d:0x66ffae);ring.position.copy(p).setY(ground+.06);ring.visible=true;
  const sprites=[],count=mobile?7:13;for(let i=0;i<count;i++){const m=new T.SpriteMaterial({map:textures.smoke,color:sand?0xb8a77f:0x68c98d,opacity:.0,transparent:true,depthWrite:false});matSet.add(m);const s=new T.Sprite(m);s.position.copy(p);group.add(s);sprites.push(s);}dirt.push({ring,sprites,p:p.clone(),age:0,size});
  if(sand)dust?.play?.(p,size);
 }
 function clearDirt(r){r.ring.removeFromParent();r.ring.material.dispose();matSet.delete(r.ring.material);for(const p of r.sprites){p.removeFromParent();p.material.dispose();matSet.delete(p.material);}}
 function newBind(){
  class Helix extends T.Curve{getPoint(t,p=new T.Vector3()){const a=t*Math.PI*5.0;return p.set(Math.cos(a)*.46,.06+t*.84,Math.sin(a)*.46);}}
  const geom=new T.TubeGeometry(new Helix(),60,.048,5,false);sharedGeometry.add(geom);const mat=new T.MeshBasicMaterial({color:0x75edaf,transparent:true,opacity:.83,depthWrite:false,blending:T.AdditiveBlending});matSet.add(mat);const m=new T.Mesh(geom,mat);group.add(m);m.visible=false;return m;
 }
 function spawn(e){
  let rigs,radius,flock=null;if(e.kind==='swarm'){rigs=[];flock=createDragonflyFlock(T,wingPhases,group,{mobile,camera,bounds,ground});radius=1.35;}
  else{rigs=[normalised(e.kind==='cobra'?models.snake:models.crocodile,e.kind==='cobra'?'snake':'crocodile',e.kind==='cobra'?5.7:1.68)];radius=e.kind==='cobra'?1.55:2.5;}
  const r={id:e.id,kind:e.kind,rigs,flock,phase:'emerge',age:0,phaseAge:0,position:e.position.clone(),direction:e.direction.clone(),target:null,ring:makeRing(),bind:e.kind==='cobra'?newBind():null,radius,retire:0,opacity:1};
  for(const rig of rigs){group.add(rig.group);rig.group.visible=true;rig.group.position.copy(e.position);rig.group.position.y-=r.kind==='cobra'?1.1:r.kind==='crocodile'?1.3:.5;}
  r.ring.position.copy(e.position).setY(ground+.04);r.ring.visible=e.kind!=='swarm';summons.set(r.id,r);if(e.kind!=='swarm')burst(e.position,radius,true);return r;
 }
 function event(phase,e){if(!models)return;if(phase==='spawn'){spawn(e);return;}const r=summons.get(e.id);if(!r)return;
  if(phase==='end'){summons.delete(r.id);r.retire=.40;retiring.add(r);if(r.bind)r.bind.visible=false;burst(r.position,r.radius*.65,false);return;}
  if(phase==='contact'){burst(e.point,r.kind==='crocodile'?1.0:.52,false);return;}
  if(phase==='hurt'){r.flash=.14;return;}
  if(phase==='frame'){r.phase=e.phase;r.age=e.age;r.phaseAge=e.phaseAge;r.position.copy(e.position);r.direction.copy(e.direction);r.target=e.targetPosition?.clone();r.emerge=e.emerge;
   r.ring.position.copy(e.position).setY(ground+.035);
   r.ring.material.opacity=r.kind==='swarm'?0:e.phase==='emerge'?.68*(1-smooth(e.phaseAge/e.emerge)):0;r.ring.scale.setScalar(r.kind==='swarm'?1.55:.75+r.radius*smooth(e.phaseAge/e.emerge));r.ring.visible=r.ring.material.opacity>.01;
   const rise=e.phase==='emerge'?smooth(e.phaseAge/e.emerge):1;
   if(r.kind==='swarm'){r.lastFrame=e;r.flock.update(e,rise);}
   else{const x=r.rigs[0],under=r.kind==='cobra'?1.30:1.30;x.group.position.copy(e.position);x.group.position.y-=(1-rise)*under;if(e.phase==='retreat')x.group.position.y-=smooth(e.phaseAge/.75)*under*.8;x.group.rotation.y=Math.atan2(e.direction.x,e.direction.z);if(r.kind!=='crocodile')x.play(e.phase==='bind'&&r.kind==='cobra'?'bind':(e.phase==='strike'||e.phase==='ridden-strike')?'attack':(e.phase==='pursue'||e.phase==='ridden-walk')?'walk':'idle',(e.phase==='pursue'||e.phase==='ridden-walk')?(r.kind==='cobra'?1.25:.87):1);
    if(r.kind==='crocodile'){const m=aaMotion(e),mode=m.mode;x.play(mode,1);x.nativeSample={mode,time:m.time};x.sampleNative(mode,m.time);}if(e.phase==='strike'&&r.kind!=='crocodile'){const k=r.kind==='cobra'?.45:.75;const u=e.phaseAge/(r.kind==='cobra'?.38:.58);const lunge=Math.sin(Math.PI*clamp(u*.66))*k;x.group.position.addScaledVector(e.direction,lunge);}
   }
   if(r.bind){r.bind.visible=false;if(r.bind.visible){r.bind.position.copy(r.target);r.bind.rotation.y=e.age*.72;}}
  }
 }
 function release(r){r.flock?.dispose();for(const x of r.rigs)clearRig(x);r.ring.removeFromParent();r.ring.material.dispose();matSet.delete(r.ring.material);if(r.bind){r.bind.removeFromParent();r.bind.geometry.dispose();sharedGeometry.delete(r.bind.geometry);r.bind.material.dispose();matSet.delete(r.bind.material);}}
 function update(dt){for(const r of projectiles.values()){if(r.phase==='flight')r.mixer.update(dt);else{r.fade-=dt;if(r.fade<=0)clearShot(r);else drawShot(r);}}
  for(const r of summons.values()){for(const x of r.rigs){x.mixer.update(dt);if(x.nativeSample)x.sampleNative(x.nativeSample.mode,x.nativeSample.time);}}
  for(const r of [...retiring]){r.retire-=dt;if(r.retire<=0){retiring.delete(r);release(r);}else{if(r.flock&&r.lastFrame)r.flock.update(r.lastFrame,1,Math.max(.02,r.retire/.40));for(const x of r.rigs){x.group.scale.setScalar(Math.max(.02,r.retire/.40));}}}
  for(let i=dirt.length-1;i>=0;i--){const r=dirt[i];r.age+=dt;const u=r.age/.86;if(u>=1){clearDirt(r);dirt.splice(i,1);continue;}r.ring.scale.setScalar(r.size*(.55+u*1.45));r.ring.material.opacity=(1-u)**2*.58;for(let j=0;j<r.sprites.length;j++){const a=j*2.399963,s=r.sprites[j];s.position.copy(r.p).add(new T.Vector3(Math.cos(a)*r.size*(.25+u*.8),.10+u*(.90-u),Math.sin(a)*r.size*(.25+u*.8)));s.scale.setScalar((.35+u*.65)*r.size*.65);s.material.opacity=Math.sin(Math.PI*u)*.55;}}
  dust?.update?.(dt);
 }
 async function prepare(){if(!readyPromise)readyPromise=(async()=>{models=Object.fromEntries(await Promise.all(Object.entries(NAMES).map(async ([n,file])=>[n,await loader.loadAsync(new URL('../assets/models/animal-charmer/'+file,import.meta.url).href)])));wingPhases=bakeDragonflyWingPhases(T,models.scarab,cloneRig,{phases:6});await dust?.prepare?.();if(renderer&&camera){const stage=new T.Scene(),examples=[normalised(models.snake,'snake',5.7),normalised(models.crocodile,'crocodile',1.68)];for(const x of examples){x.group.visible=true;stage.add(x.group);}try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);}finally{for(const x of examples)clearRig(x);stage.clear();}}return true;})();return readyPromise;}
 return {prepare,launch,move,resolve,event,update,clear(){for(const r of projectiles.values())clearShot(r);for(const r of [...summons.values(),...retiring])release(r);summons.clear();retiring.clear();for(const r of dirt)clearDirt(r);dirt.length=0;dust?.clear?.();},dispose(){for(const r of [...summons.values(),...retiring])release(r);for(const r of dirt)clearDirt(r);for(const x of shotPool)clearRig(x);for(const g of sharedGeometry)g.dispose();for(const m of matSet)m.dispose();dust?.dispose?.();wingPhases?.dispose();group.removeFromParent();},inspect:()=>({ready:!!models,active:[...summons.values()].map(r=>({id:r.id,kind:r.kind,phase:r.phase,position:r.position.toArray(),rigs:r.flock?.cap??r.rigs.length,flock:r.flock?.inspect(),bind:r.bind?.visible??false})),projectiles:[...projectiles.values()].map(r=>({id:r.id,position:r.position.toArray(),phase:r.phase,trail:r.hist.length}))})};
}
