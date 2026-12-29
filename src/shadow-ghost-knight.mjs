// Vinish.dev Ghost Knight · CC BY 4.0. Native rig, Hover/Rush/Wide Sword Swing.
// Spectral material and timing are the user-approved G preview; no textures loaded.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {CLONE_DASH_DURATION} from './necromancy-authority.mjs';
export function createGhostKnightPool(T,{root,mobile=false,count=1}){
 const pool=[],cap=Math.max(2,count*2),smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
 let ready=false,loading=null,source=null,clips=null,slashTracks=[];
 function create(){
  const model=clone(source.scene),mixer=new T.AnimationMixer(model),bones=[],materials=[],meshMaterials=new Map();
  model.traverse(o=>{
   if(o.isBone)bones.push(o);
   if(!o.isMesh)return;
   const redress=base=>{if(meshMaterials.has(base.name))return meshMaterials.get(base.name);const eye=/Eye/i.test(base.name);
    const m=new T.MeshStandardMaterial({color:eye?0x8a65be:0x292035,metalness:.12,roughness:.74,emissive:eye?0x63389c:0x140a20,emissiveIntensity:eye?1.1:.25,transparent:true,opacity:.82,depthWrite:true,side:T.FrontSide});
    meshMaterials.set(base.name,m);materials.push(m);return m;};
   o.material=Array.isArray(o.material)?o.material.map(redress):redress(o.material);o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false;
  });
  const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),slash=slashTracks.map(track=>({bone:model.getObjectByName(track.name.split('.')[0]),interpolant:track.createInterpolant()})).filter(x=>x.bone);
  const obj={model,mixer,bones,rest,materials,slash,used:false,active:null};model.name='Ghost Knight · Vinish';model.visible=false;model.scale.setScalar(1.10);root.add(model);pool.push(obj);return obj;
 }
 function prepare(){if(!loading)loading=(async()=>{
  source=await new GLTFLoader().loadAsync(new URL('../assets/models/necromancy/ghost-knight-vinish.glb',import.meta.url).href);
  clips=new Map(source.animations.map(c=>[c.name,c]));if(!['Hover','Rush','Wide Sword Swing'].every(n=>clips.has(n)))throw Error('Ghost Knight animation absent');
  slashTracks=clips.get('Wide Sword Swing').tracks.filter(track=>track.name.endsWith('quaternion')&&!/Leg|Foot|Toe|Hips|Root/.test(track.name));
  while(pool.length<cap)create();ready=true;return true;
 })();return loading;}
 function borrow(){const x=pool.find(o=>!o.used);if(!x)return null;x.used=true;x.active=null;x.mixer.stopAllAction();root.add(x.model);return x;}
 function release(x){if(!x)return;x.used=false;x.model.visible=false;x.mixer.stopAllAction();x.active=null;root.add(x.model);}
 function pose(x,p,t,opacity){
  x.model.position.copy(p.feet);x.model.rotation.y=Math.atan2(p.direction.x,p.direction.z);x.model.visible=opacity>.005;
  if(!x.model.visible)return;
  const name=p.age<0?'Hover':'Rush',clip=clips.get(name);
  if(x.active!==name){x.mixer.stopAllAction();for(const r of x.rest){r.b.position.copy(r.p);r.b.quaternion.copy(r.q);}x.action=x.mixer.clipAction(clip).reset().setLoop(T.LoopOnce,1);x.action.clampWhenFinished=true;x.action.play();x.active=name;}
  x.action.time=p.age<0?t%clip.duration:(p.age*2.1)%clip.duration;x.mixer.update(0);
  if(p.age>=0){const duration=CLONE_DASH_DURATION,age=T.MathUtils.clamp((p.age-.08)/(duration-.08)*clips.get('Wide Sword Swing').duration,0,clips.get('Wide Sword Swing').duration),weight=smooth((p.age-.08)/.05)*(1-smooth((p.age-duration)/.12))*.98;
    for(const s of x.slash)s.bone.quaternion.slerp(new T.Quaternion().fromArray(s.interpolant.evaluate(age)),weight);
  }
  for(const mat of x.materials)mat.opacity=opacity*.82;
  x.model.updateMatrixWorld(true);
 }
 function destroy(){for(const a of pool){a.mixer.stopAllAction();a.model.removeFromParent();a.materials.forEach(m=>m.dispose());}source?.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});}
 return {prepare,borrow,release,pose,destroy,get ready(){return ready},pool};
}
