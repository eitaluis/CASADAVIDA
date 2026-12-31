// Actual approved owner-provided shabti assets, shared static sculpture and
// CC0 clip-baked rig. State authority is separate from scene presentation.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skeletonClone} from 'three/addons/utils/SkeletonUtils.js';
import {createArenaShabtiState,SHABTI_RULES,ARENA_SHABTI_POSITIONS,SHABTI_PEDESTAL,SHABTI_HEIGHT,canAwakenShabti,SHABTI_AWAKEN_ID} from './arena-shabti-state.mjs?v=cdv-unified-20261231-84';
export {SHABTI_RULES,ARENA_SHABTI_POSITIONS,SHABTI_PEDESTAL,SHABTI_HEIGHT,canAwakenShabti,SHABTI_AWAKEN_ID};
const ASSETS=Object.freeze({stone:new URL('../assets/models/shabti/ritual-shabti-terracotta-mini.glb',import.meta.url),living:new URL('../assets/models/shabti/training-shabti-terracotta.glb',import.meta.url)});
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
const seed=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const height=SHABTI_HEIGHT;
let sourcePromise=null;
function source(loader){return sourcePromise??=Promise.all([loader.loadAsync(ASSETS.stone.href),loader.loadAsync(ASSETS.living.href)]).catch(e=>{sourcePromise=null;throw e;});}
function normalizeMaterial(T,s){
 // Same limestone color, roughness and matte finish throughout all states.
 // Each source retains its own UV-correct original surface normal detail.
 const m=s.clone();m.color.set(0xe3cba9);m.roughness=.94;m.metalness=0;m.map=null;
 if(m.emissive)m.emissive.set(0);m.emissiveMap=null;return m;
}
// Actual triangle chunks of the approved baked sculpt, not generic cubes.
// Partition by local centroid, recenter each chunk for gravity and rotation.
function fragmentGeometry(T,mesh,scale){
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,index=g.index;
 const count=index?.count??p.count,bins=Array.from({length:16},()=>({p:[],n:[],uv:[],edges:new Map()}));
 for(let i=0;i<count;i+=3){
  const ids=[0,1,2].map(k=>index?.getX(i+k)??i+k);
  const x=ids.reduce((v,j)=>v+p.getX(j),0)/3,y=ids.reduce((v,j)=>v+p.getY(j),0)/3,z=ids.reduce((v,j)=>v+p.getZ(j),0)/3;
  const band=Math.max(0,Math.min(3,Math.floor(y*scale/height*4))),bin=bins[band*4+(x>=0?1:0)+(z>=0?2:0)];
  // Identify actual open cut edges by welded vertex position. Closing those
  // seams makes the original stone surfaces read as solid broken chunks.
  const key=j=>[p.getX(j),p.getY(j),p.getZ(j)].map(n=>Math.round(n*1e7)).join(',');
  for(let k=0;k<3;k++){const j=ids[k],l=ids[(k+1)%3],a=key(j),b=key(l),edge=a<b?a+'|'+b:b+'|'+a;if(bin.edges.has(edge))bin.edges.delete(edge);else bin.edges.set(edge,[j,l]);}
  for(const j of ids){bin.p.push(p.getX(j)*scale,p.getY(j)*scale,p.getZ(j)*scale);bin.n.push(n?.getX(j)??0,n?.getY(j)??1,n?.getZ(j)??0);bin.uv.push(uv?.getX(j)??0,uv?.getY(j)??0);}
 }
 return bins.filter(b=>b.p.length>=9).map(b=>{
  const center=new T.Vector3();for(let i=0;i<b.p.length;i+=3)center.add(new T.Vector3(...b.p.slice(i,i+3)));center.divideScalar(b.p.length/3);
  for(let i=0;i<b.p.length;i+=3){b.p[i]-=center.x;b.p[i+1]-=center.y;b.p[i+2]-=center.z;}
  for(const [j,k] of b.edges.values()){
   const a=new T.Vector3(p.getX(j)*scale,p.getY(j)*scale,p.getZ(j)*scale).sub(center),c=new T.Vector3(p.getX(k)*scale,p.getY(k)*scale,p.getZ(k)*scale).sub(center),normal=new T.Vector3().crossVectors(a,c).normalize();
   b.p.push(c.x,c.y,c.z,a.x,a.y,a.z,0,0,0);for(let i=0;i<3;i++)b.n.push(-normal.x,-normal.y,-normal.z);b.uv.push(0,0,0,0,0,0);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geometry.computeBoundingSphere();geometry.computeBoundingBox();return {geometry,center};
 });
}
function firstMesh(root){let found;root.traverse(n=>{if(!found&&n.isMesh)found=n;});return found;}
export function createArenaShabtis({T,root,scene=root,loader=new GLTFLoader(),positions=ARENA_SHABTI_POSITIONS,readActors=()=>[],readTargets=readActors,lineClear,canWalk,damageActor,groundImpact,onEvent=()=>{},onVisual=()=>{}}={}){
 const stage=new T.Group();stage.name='Casa da Vida · Shabtis de pedra';root.add(stage);
 const entries=new Map(),materials=new Set(),geometries=new Set(),ownedSkeletons=new Set();let loaded=false,disposed=false,clipBank=null,stoneSource=null,liveSource=null,stoneMaterial=null,liveMaterial=null,fragmentMaterial=null,fragments=[],lastError=null;
 const ringGeo=new T.RingGeometry(.92,1,40),chipGeo=new T.IcosahedronGeometry(1,0),lightEyeGeo=new T.SphereGeometry(.014,8,6);geometries.add(ringGeo);geometries.add(chipGeo);geometries.add(lightEyeGeo);
 const dummy=new T.Object3D(),pedestalGeo=new T.BoxGeometry(1,1,1);geometries.add(pedestalGeo);
 const plinthMat=new T.MeshStandardMaterial({color:0xe3cba9,roughness:.94}),lipMat=new T.MeshStandardMaterial({color:0xd1b89a,roughness:.96});
 materials.add(plinthMat);materials.add(lipMat);
 function makePedestal(s){
  const p=SHABTI_PEDESTAL,base=new T.Group();base.name='Pedestal de arenito '+s.id;base.position.set(s.home.x,s.home.y,s.home.z);base.rotation.y=s.yaw;stage.add(base);
  function block(name,a,b,c,x,y,z,mat){const m=new T.Mesh(pedestalGeo,mat);m.name=name;m.scale.set(a,b,c);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;base.add(m);}
  block('Sapata esculpida',p.width,.08,p.depth,0,.04,0,lipMat);
  block('Maciço de arenito',p.width-.10,p.height-.15,p.depth-.08,0,.08+(p.height-.15)/2,0,plinthMat);
  block('Cornija do pedestal',p.width,.07,p.depth,0,p.height-.035,0,plinthMat);
  block('Degrau inferior',p.width-.06,p.stepHeight,p.stepDepth,0,p.stepHeight/2,p.stepCenter,plinthMat);
  return base;
 }
 const contactRay=new T.Raycaster();
 function resolveContact(s,a){
  const e=entries.get(s.id);if(!e||s.state!=='stone')return null;
  e.holder.updateWorldMatrix(true,true);
  const origin=new T.Vector3(a.position.x,a.position.y+1.201,a.position.z),dx=s.position.x-origin.x,dz=s.position.z-origin.z,r=Math.hypot(dx,dz)||1;
  const tx=-dz/r,tz=dx/r;let best=null;
  for(const offset of [.0,.20,-.20,.40,-.40,.60,-.60]){
   const aim=new T.Vector3(s.position.x+tx*offset,origin.y,s.position.z+tz*offset);
   contactRay.set(origin,aim.sub(origin).normalize());
   const hit=contactRay.intersectObject(e.statue,true)[0];if(hit&&(!best||hit.distance<best.distance))best=hit;
  }return best?best.point:null;
 }
 const clipFor=a=>a.style==='combo'?'MeleeCombo':a.style==='high-strike'?'AirPunchCombo':a.style==='ground-punch'?'GroundFist':a.style==='ground-stomp'?'GroundStomp':a.style==='kick'?'kick':'punch_jab';
 function sampleStrike(s,a,age){
  const e=entries.get(s.id);if(!e)return null;makeLive(e);e.holder.position.set(s.position.x,s.position.y,s.position.z);e.holder.rotation.y=s.yaw;
  const dt=e.poseDt;e.poseDt=0;pose(e,clipFor(a),age/a.timeScale);e.poseDt=dt;e.holder.updateWorldMatrix(true,true);
  const limb=e.live.getObjectByName(a.style==='combo'?(a.limb??'hand_r'):a.style==='ground-stomp'?'foot_r':a.style==='high-strike'?(a.limb??'hand_l'):'hand_r');
  const p=limb?.getWorldPosition(new T.Vector3());if(p&&a.style==='high-strike'){const elbow=e.live.getObjectByName(a.limb==='hand_r'?'lowerarm_r':'lowerarm_l')?.getWorldPosition(new T.Vector3());if(elbow)p.addScaledVector(p.clone().sub(elbow).normalize(),.20);}
  return p?{x:p.x,y:p.y,z:p.z}:null;
 }
 const state=createArenaShabtiState({positions,readActors,readTargets,lineClear,resolveContact,canWalk,damageActor,sampleStrike,groundImpact,onEvent:e=>{
  const visual=entries.get(e.shabti?.id);if(e.type==='destroyed'&&visual)startFragments(visual,e.shabti);
  onEvent(e);onVisual(e);
 }});
 const ready=Promise.all([source(loader),fetch(new URL('../assets/animations/cdv-shabti-ground-fist.json',import.meta.url)).then(r=>r.json()),fetch(new URL('../assets/animations/cdv-shabti-ground-stomp.json',import.meta.url)).then(r=>r.json()),fetch(new URL('../assets/animations/cdv-shabti-melee-combo.json',import.meta.url)).then(r=>r.json()),fetch(new URL('../assets/animations/cdv-shabti-air-combo.json',import.meta.url)).then(r=>r.json())]).then(([[stone,living],fist,stomp,combo,high])=>{
  if(disposed)return false;stoneSource=stone.scene;liveSource=living.scene;
  clipBank=new Map(living.animations.map(c=>[c.name,c]));for(const data of [fist,stomp,combo,high]){const c=T.AnimationClip.parse(data);clipBank.set(c.name,c);}
  for(const id of ['sword_idle','walk_formal_loop','punch_jab','kick','MeleeCombo','AirPunchCombo','hit_chest','hit_knockback'])if(!clipBank.has(id))throw Error('Shabti missing original clip: '+id);
  const sm=firstMesh(stoneSource),lm=firstMesh(liveSource);if(!sm||!lm?.isSkinnedMesh)throw Error('Shabti original geometry/skin unavailable');
  const stoneScale=height/.1752;stoneMaterial=normalizeMaterial(T,sm.material,true);liveMaterial=normalizeMaterial(T,lm.material);materials.add(stoneMaterial);materials.add(liveMaterial);fragmentMaterial=stoneMaterial.clone();fragmentMaterial.side=T.DoubleSide;materials.add(fragmentMaterial);
  fragments=fragmentGeometry(T,sm,stoneScale);for(const f of fragments)geometries.add(f.geometry);
  for(const s of state.snapshot()){makePedestal(s);makeEntry(s,stoneScale);}
  loaded=true;sync(0);return true;
 }).catch(e=>{lastError=String(e?.message??e);if(!disposed)console.warn('[Casa da Vida Shabti]',lastError);return false;});
 function makeEntry(s,scale){
  const holder=new T.Group();holder.name=s.id;holder.position.set(s.position.x,s.position.y,s.position.z);holder.rotation.y=s.yaw;stage.add(holder);
  const statue=stoneSource.clone(true);statue.scale.setScalar(scale);
  statue.traverse(n=>{if(n.isMesh){n.material=stoneMaterial;n.castShadow=true;n.receiveShadow=true;}});
  holder.add(statue);
  const ringMaterial=new T.MeshBasicMaterial({color:0xddad5b,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false});materials.add(ringMaterial);
  const ring=new T.Mesh(ringGeo,ringMaterial);ring.rotation.x=-Math.PI/2;ring.position.y=.023;ring.visible=false;holder.add(ring);
  const chipsMaterial=new T.MeshStandardMaterial({color:0xc9a881,roughness:.95});materials.add(chipsMaterial);
  const sparks=new T.InstancedMesh(chipGeo,chipsMaterial,18);sparks.count=0;sparks.frustumCulled=false;sparks.visible=false;holder.add(sparks);
  const eyeMat=new T.MeshBasicMaterial({color:0xffd875,transparent:true,opacity:0,toneMapped:false});materials.add(eyeMat);
  const eyeGroup=new T.Group();holder.add(eyeGroup);eyeGroup.visible=false;
  // Use a surface ray against the real approved statue to anchor both eyes.
  holder.updateMatrixWorld(true);
  const ray=new T.Raycaster();
  for(const side of [-1,1]){
   const eye=new T.Mesh(lightEyeGeo,eyeMat);const local=new T.Vector3(side*.035*height,.922*height,.90);
   ray.set(holder.localToWorld(local),new T.Vector3(0,0,-1).applyQuaternion(holder.quaternion));
   const h=ray.intersectObject(statue,true)[0],p=h?holder.worldToLocal(h.point.clone()):new T.Vector3(side*.035*height,.922*height,.072*height);
   p.z+=.006;eye.position.copy(p);eye.scale.set(1.18,.56,.44);eyeGroup.add(eye);
  }
  // Original geometric rendering of the attested 'given life' signs:
  // conical bread (give) above ankh (life); Met educator guide p.50.
  // Sample the actual statue surface, not a billboard floating in front.
  const glyph=new T.Group();glyph.name='Hieróglifos · vida concedida';glyph.visible=false;holder.add(glyph);
  const glyphMat=new T.MeshBasicMaterial({color:0xffcf57,transparent:true,opacity:0,toneMapped:false,depthWrite:false});materials.add(glyphMat);
  const gy=height*.635,rayPoint=(x,y)=>{
   const pt=new T.Vector3(x,gy+y,.9);
   ray.set(holder.localToWorld(pt),new T.Vector3(0,0,-1).applyQuaternion(holder.quaternion));
   const h=ray.intersectObject(statue,true)[0],q=h?holder.worldToLocal(h.point.clone()):new T.Vector3(x,gy+y,.37);
   q.z+=.022;return q;
  };
  function stroke(coords){
   const pts=coords.map(([x,y])=>rayPoint(x,y));
   const geom=new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'centripetal'),Math.max(8,coords.length*3),.016,5,false);geometries.add(geom);
   glyph.add(new T.Mesh(geom,glyphMat));
  }
  // Bread sign outline; stylized from ancient sign form, not copied artwork.
  stroke([[-.16,.30],[-.09,.41],[0,.54],[.09,.41],[.16,.30],[0,.30],[-.16,.30]]);
  // Ankh loop with arms and vertical stem.
  const loop=[];for(let k=0;k<=20;k++){const a=k/20*Math.PI*2;loop.push([Math.sin(a)*.097,.15-Math.cos(a)*.14]);}
  stroke(loop);stroke([[-.18,.011],[0,.011],[.18,.011]]);stroke([[0,.02],[0,-.25]]);
  const e={holder,statue,ring,sparks,eyeGroup,eyeMat,glyph,glyphMat,live:null,mixer:null,action:null,clipId:null,priorAction:null,blendAge:0,poseDt:0,pieces:[],lastState:'stone',walkTime:0,idleTime:0};entries.set(s.id,e);
  return e;
 }
 function makeLive(e){
  if(e.live)return;
  const model=skeletonClone(liveSource);model.scale.setScalar(height);model.visible=false;
  model.traverse(n=>{if(n.isMesh){n.material=liveMaterial;n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;}if(n.isSkinnedMesh)ownedSkeletons.add(n.skeleton);});
  e.holder.add(model);e.live=model;e.mixer=new T.AnimationMixer(model);e.holder.updateMatrixWorld(true);
  const head=model.getObjectByName('Head')||model.getObjectByName('head');
  if(head){
   const glow=new T.Group();const ray=new T.Raycaster();model.visible=true;
   for(const side of [-1,1]){
    const eye=new T.Mesh(lightEyeGeo,e.eyeMat);const world=e.holder.localToWorld(new T.Vector3(side*.032*height,.916*height,1.10));
    ray.set(world,new T.Vector3(0,0,-1).applyQuaternion(e.holder.quaternion));
    const h=ray.intersectObject(model,true)[0];const p=h?head.worldToLocal(h.point.clone()):new T.Vector3(side*.032,.033,.055);p.z+=.004;
    eye.position.copy(p);eye.scale.set(.64,.32,.25);glow.add(eye);
   }
   model.visible=false;head.add(glow);e.liveEyes=glow;
  }
 }
 function pose(e,id,time,loop=false){
  const c=clipBank.get(id);if(!c||!e.mixer)return;
  if(e.clipId!==id){if(e.priorAction)e.priorAction.stop();e.priorAction=e.action;e.blendAge=0;e.action=e.mixer.clipAction(c);e.action.reset().play();e.action.enabled=true;e.action.paused=true;e.action.setLoop(T.LoopOnce,1);e.action.clampWhenFinished=true;e.clipId=id;}
  e.blendAge+=e.poseDt;const mix=smooth(e.blendAge/.10);e.action.setEffectiveWeight(e.priorAction?mix:1);if(e.priorAction){e.priorAction.setEffectiveWeight(1-mix);if(mix>=1){e.priorAction.stop();e.priorAction=null;}}
  e.action.time=loop?time%c.duration:Math.min(c.duration,Math.max(0,time));e.mixer.update(0);
 }
 function startFragments(e,s){
  for(const old of e.pieces)old.mesh.removeFromParent();e.pieces=[];
  // Real chunks of the supplied model. Their stable resting contact is
  // computed against the actual (rotated) geometry once, not an arbitrary Y.
  for(const [i,f] of fragments.entries()){
   const m=new T.Mesh(f.geometry,fragmentMaterial);m.name='Fragmento do Shabti original';m.position.copy(f.center);m.castShadow=true;m.receiveShadow=true;e.holder.add(m);
   const angle=i*2.399+seed(i+4)*.7,travel=1.22+seed(i+11)*.85;
   const restRot=new T.Euler((seed(i+31)-.5)*Math.PI*1.8,(seed(i+5)-.5)*Math.PI*1.8,(seed(i+9)-.5)*Math.PI*1.8);
   const q=new T.Quaternion().setFromEuler(restRot),v=new T.Vector3(),attr=f.geometry.attributes.position;let minY=Infinity;
   for(let j=0;j<attr.count;j++){v.fromBufferAttribute(attr,j).applyQuaternion(q);minY=Math.min(minY,v.y);}
   const land=new T.Vector3(),world=new T.Vector3();const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw);
   for(let k=0;k<12;k++){const a=angle+k*Math.PI/6;
    land.set(Math.cos(a)*travel+f.center.x*.40,s.home.y-s.position.y-minY+.025,Math.sin(a)*travel+f.center.z*.40);
    world.set(s.position.x+land.x*cy+land.z*sy,s.home.y,s.position.z-land.x*sy+land.z*cy);
    if((!canWalk||canWalk(world,.25))&&!state.pedestals().some(b=>world.x>b.minX-.18&&world.x<b.maxX+.18&&world.z>b.minZ-.18&&world.z<b.maxZ+.18))break;
   }
   const duration=.88+seed(i+18)*.50;
   e.pieces.push({mesh:m,start:f.center.clone(),land,restRot,duration,arc:.25+seed(i+3)*.62});
  }
 }
 function scatterFragments(e,s){
  const fade=smooth((s.age-(SHABTI_RULES.rubbleSeconds-SHABTI_RULES.rubbleFadeSeconds))/SHABTI_RULES.rubbleFadeSeconds);
  for(const f of e.pieces){
   const u=clamp(s.age/f.duration),h=1-Math.pow(1-u,1.5);
   f.mesh.position.lerpVectors(f.start,f.land,h);
   f.mesh.position.y=f.start.y+(f.land.y-f.start.y)*u*u+Math.sin(Math.PI*u)*f.arc;
   f.mesh.rotation.set(f.restRot.x*h,f.restRot.y*h,f.restRot.z*h);
   // Last two seconds sink into the sand gradually, instead of lingering forever.
   f.mesh.position.y-=fade*.70;f.mesh.scale.setScalar(1-fade);
   f.mesh.visible=fade<.995;
  }
 }
 function awakening(e,s){
  const u=clamp(s.age/SHABTI_RULES.awakeSeconds),pulse=Math.sin(Math.PI*u);
  e.glyph.visible=u<.58;e.glyphMat.opacity=Math.min(1,smooth(u*8)*1.2)* (1-smooth((u-.40)/.18));
  e.ring.visible=true;e.ring.scale.setScalar(.70+u*1.25);e.ring.material.opacity=pulse*.75;
  e.eyeMat.opacity=smooth(u*3);e.eyeGroup.visible=u<.52;
  e.sparks.material.color.setHex(0xe3cba9);e.sparks.visible=true;e.sparks.count=18;
  for(let i=0;i<18;i++){
   const angle=i*2.399,dist=.50+u*(1.0+seed(i+4)*.4);
   dummy.position.set(Math.cos(angle)*dist,.30+seed(i+2)*3.20+u*(.7+seed(i)*.45)-u*u*.8,Math.sin(angle)*dist);
   dummy.rotation.set(i*.7+u*5,i*.4,u*3);dummy.scale.setScalar((.055+.04*seed(i+12))*(1-u*.65));dummy.updateMatrix();e.sparks.setMatrixAt(i,dummy.matrix);
  }e.sparks.instanceMatrix.needsUpdate=true;
  if(u>=.58){makeLive(e);e.live.visible=true;e.statue.visible=false;pose(e,'sword_idle',(u-.58)*.55);}
  else e.statue.visible=true;
 }
 function sync(dt){
  if(!loaded)return;
  for(const s of state.snapshot()){
   const e=entries.get(s.id);if(!e)continue;e.poseDt=dt;
   e.holder.position.set(s.position.x,s.position.y,s.position.z);e.holder.rotation.y=s.yaw;
   e.ring.visible=false;e.sparks.visible=false;e.eyeGroup.visible=false;e.glyph.visible=false;e.eyeMat.opacity=0;
   e.statue.visible=s.state==='stone'||s.state==='dormant';
   if(e.live)e.live.visible=s.state==='ally'||s.state==='descending';
   if(s.state!=='rubble'&&s.state!=='reassembling'&&e.pieces.length){for(const f of e.pieces)f.mesh.removeFromParent();e.pieces=[];}
   if(s.state==='awakening')awakening(e,s);
   else if(s.state==='descending'){
    makeLive(e);e.statue.visible=false;e.live.visible=true;e.eyeMat.opacity=1;
    // Two foot strikes over the two treads, from the native locomotion cycle,
    // no teleport or independent animated displacement from authority.
    const walk=clipBank.get('walk_formal_loop');
    pose(e,'walk_formal_loop',s.age/SHABTI_RULES.descendSeconds*walk.duration,false);
   }
   else if(s.state==='ally'){
    makeLive(e);e.live.visible=true;e.eyeMat.opacity=1;
    if(s.hitAge<.34)pose(e,'hit_chest',s.hitAge);
    else if(s.attack){pose(e,clipFor(s.attack),(s.attack.reboundTime??s.attack.age)/(s.attack.timeScale??1));}
    else if(s.moving){e.walkTime+=dt*.64;pose(e,'walk_formal_loop',e.walkTime,true);}
    else {e.idleTime+=dt;pose(e,'sword_idle',e.idleTime,true);}
   }else if(s.state==='rubble'){
    if(!e.pieces.length)startFragments(e,s);
    scatterFragments(e,s);
   }else if(s.state==='reassembling'){
    if(!e.pieces.length){startFragments(e,s);scatterFragments(e,{...s,age:2});}
    if(e.lastState!=='reassembling')for(const f of e.pieces){f.from=f.mesh.position.clone();f.fromRot=f.mesh.rotation.clone();f.fromScale=f.mesh.scale.x;f.mesh.visible=true;}
    const u=smooth(s.age/SHABTI_RULES.rebuildSeconds),glow=Math.sin(Math.PI*u);
    for(const f of e.pieces){if(!f.from)continue;f.mesh.position.lerpVectors(f.from,f.start,u);f.mesh.position.y+=glow*.44;f.mesh.rotation.set(f.fromRot.x*(1-u),f.fromRot.y*(1-u),f.fromRot.z*(1-u));f.mesh.scale.setScalar(f.fromScale+(1-f.fromScale)*u);}
    e.ring.visible=true;e.ring.scale.setScalar(1.2+glow*.85);e.ring.material.opacity=.8*glow;e.glyph.visible=true;e.glyphMat.opacity=.95*glow;
    e.sparks.material.color.setHex(0xffd56a);e.sparks.material.emissive.setHex(0xc59124);e.sparks.visible=true;e.sparks.count=18;
    for(let i=0;i<18;i++){const a=i*2.399+u*8,rad=(1-u)*1.5+.32;dummy.position.set(Math.cos(a)*rad,.20+u*height*seed(i+16),Math.sin(a)*rad);dummy.rotation.set(u*i,i,u*5);dummy.scale.setScalar((.035+.03*seed(i+12))*glow);dummy.updateMatrix();e.sparks.setMatrixAt(i,dummy.matrix);}e.sparks.instanceMatrix.needsUpdate=true;
   }else if(e.pieces.length){for(const f of e.pieces)f.mesh.removeFromParent();e.pieces=[];}
   // Real contact feedback: fire glows around the solid sculpture, other
   // impacts throw dust/chips. Bounded instancing, no dynamic lights.
   if(s.state!=='awakening'&&s.hitAge<.72){
    const fire=/fire|a-max|amax|burn|ember/i.test(s.hitKind??''),u=clamp(s.hitAge/(fire?.72:.28));
    if(u<1){e.sparks.material.color.setHex(fire?0xff963f:0xc9a881);e.sparks.material.emissive.setHex(fire?0x9f2800:0);e.sparks.visible=true;e.sparks.count=fire?12:8;
     for(let i=0;i<e.sparks.count;i++){
      const a=i*2.399,rad=.55+u*.58+seed(i+7)*.20;
      dummy.position.set(Math.cos(a)*rad,.30+seed(i+2)*3.4+u*.55,Math.sin(a)*rad);dummy.rotation.set(u*i,i,u*4);dummy.scale.setScalar((.027+.021*seed(i+12))*(1-u));dummy.updateMatrix();e.sparks.setMatrixAt(i,dummy.matrix);
     }e.sparks.instanceMatrix.needsUpdate=true;
    }
   }else if(s.state!=='reassembling')e.sparks.material.emissive.setHex(0);
   e.lastState=s.state;
  }
 }
 return {ready,pacify:(id,d)=>loaded&&state.pacify(id,d),remainsTargets:()=>loaded?state.remainsTargets().map(t=>({...t,position:new T.Vector3(t.position.x,t.position.y,t.position.z),chest:new T.Vector3(t.chest.x,t.chest.y,t.chest.z)})):[],repair:(id,v,caster)=>loaded&&state.repair(id,v,caster),targets:()=>loaded?state.targets().map(s=>({...s,position:new T.Vector3(s.position.x,s.position.y,s.position.z),chest:new T.Vector3(s.chest.x,s.chest.y,s.chest.z)})):[],canSelect:(id,caster)=>loaded&&state.canSelect(id,caster),canAwaken:(id,caster)=>loaded&&state.canAwaken(id,caster),contactPoint:(id,caster)=>{const p=state.contactPoint(id,caster);return p?new T.Vector3(p.x,p.y,p.z):null;},awaken:(id,caster,contact)=>loaded&&state.awaken(id,caster,contact),hit:(id,request)=>loaded?state.hit(id,request):{ok:false,damage:0},update(dt){state.update(dt);sync(dt);},reset(){state.reset();sync(0);},pedestals:()=>state.pedestals(),snapshot:()=>({...{loaded,error:lastError,models:entries.size,rigs:[...entries.values()].filter(e=>e.live).length},objects:state.snapshot()}),dispose(){disposed=true;loaded=false;for(const e of entries.values()){e.mixer?.stopAllAction();}for(const s of ownedSkeletons)s.dispose?.();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();stage.removeFromParent();entries.clear();}};
}
