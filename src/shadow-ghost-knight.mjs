// Vinish.dev Ghost Knight · CC BY 4.0. Native rig, Hover/Rush/Wide Sword Swing.
// Spectral material and timing are the user-approved G preview; no textures loaded.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {ghostSlashLocal,ghostBladeWorld} from './shadow-clone-slash.mjs?v=cdv-unified-20261229-43';
export function createGhostKnightPool(T,{root,mobile=false,count=1}){
 const pool=[],cap=Math.max(2,count*2),smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
 let ready=false,loading=null,source=null,clips=null,slashTracks=[];
 // Wide Sword Swing is used in reverse through its actual crossed torso and right-arm frames.
 const HOLD_TIME=1.05;
 const bladeVertex=2829; // exact rigidly RightHand-weighted original sword tip vertex.
 const tmp=new T.Vector3(),axis=new T.Vector3();
 function create(){
  const model=clone(source.scene),mixer=new T.AnimationMixer(model),bones=[],materials=[],meshMaterials=new Map();let body=null;
  model.traverse(o=>{
   if(o.isBone)bones.push(o);
   if(!o.isMesh)return;if(o.isSkinnedMesh&&o.name==='Body')body=o;
   const redress=base=>{if(meshMaterials.has(base.name))return meshMaterials.get(base.name);const eye=/Eye/i.test(base.name);
    const m=new T.MeshStandardMaterial({color:eye?0x8a65be:0x292035,metalness:.12,roughness:.74,emissive:eye?0x63389c:0x140a20,emissiveIntensity:eye?1.1:.25,transparent:true,opacity:.82,depthWrite:true,side:T.FrontSide});
    meshMaterials.set(base.name,m);materials.push(m);return m;};
   o.material=Array.isArray(o.material)?o.material.map(redress):redress(o.material);o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false;
  });
  const rest=bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),slash=slashTracks.map(track=>({bone:model.getObjectByName(track.name.split('.')[0]),interpolant:track.createInterpolant()})).filter(x=>x.bone);
  const blur=body?Array.from({length:mobile?1:2},(_,i)=>{
   const bones=body.skeleton.bones.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;return b;});
   const sk=new T.Skeleton(bones,body.skeleton.boneInverses),mat=new T.MeshBasicMaterial({name:'Ghost dash · velocity silhouette',color:0x382746,transparent:true,opacity:0,depthWrite:false,side:T.FrontSide});
   const mesh=new T.SkinnedMesh(body.geometry,mat);mesh.matrixAutoUpdate=false;mesh.bindMode='attached';mesh.bind(sk,body.bindMatrix);mesh.name='Ghost dash · localized motion blur';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=8-i;root.add(mesh);
   return{mesh,bones,mat};
  }):[];
  const obj={model,mixer,bones,rest,materials,slash,body,blur,arm:model.getObjectByName('RightArm'),elbow:model.getObjectByName('RightForeArm'),hand:model.getObjectByName('RightHand'),basePose:bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()})),baseValid:false,used:false,active:null};model.name='Ghost Knight · Vinish';model.visible=false;model.scale.setScalar(1.10);root.add(model);pool.push(obj);return obj;
 }
 function prepare(){if(!loading)loading=(async()=>{
  source=await new GLTFLoader().loadAsync(new URL('../assets/models/necromancy/ghost-knight-vinish.glb',import.meta.url).href);
  clips=new Map(source.animations.map(c=>[c.name,c]));if(!['Hover','Rush','Wide Sword Swing'].every(n=>clips.has(n)))throw Error('Ghost Knight animation absent');
  slashTracks=clips.get('Wide Sword Swing').tracks.filter(track=>track.name.endsWith('quaternion')&&!/Leg|Foot|Toe|Root/.test(track.name));
  while(pool.length<cap)create();ready=true;return true;
 })();return loading;}
 function borrow(){const x=pool.find(o=>!o.used);if(!x)return null;x.used=true;x.active=null;x.baseValid=false;x.mixer.stopAllAction();root.add(x.model);return x;}
 function release(x){if(!x)return;x.used=false;x.model.visible=false;for(const b of x.blur)b.mesh.visible=false;x.mixer.stopAllAction();x.active=null;x.baseValid=false;root.add(x.model);}
 const wpos=n=>n.getWorldPosition(new T.Vector3()),wq=n=>n.getWorldQuaternion(new T.Quaternion());
 function setWorld(n,q){n.quaternion.copy(wq(n.parent).invert().multiply(q));n.updateWorldMatrix(true,true);}
 function aim(n,child,goal){const a=wpos(child).sub(wpos(n)).normalize(),b=goal.clone().sub(wpos(n)).normalize();if(a.lengthSq()&&b.lengthSq())setWorld(n,new T.Quaternion().setFromUnitVectors(a,b).multiply(wq(n)));}
 function fitSword(x,p,w){
  if(!x.arm||!x.elbow||!x.hand||!x.body)return;
  const authored=ghostBladeWorld(T,p.feet,p.direction,p.phase??0),shoulder=wpos(x.arm),elbow=wpos(x.elbow),hand=wpos(x.hand),goal=hand.clone().lerp(authored.grip,w);
  const l1=elbow.distanceTo(shoulder),l2=hand.distanceTo(elbow),d=goal.clone().sub(shoulder),len=T.MathUtils.clamp(d.length(),Math.abs(l1-l2)+.0008,l1+l2-.0008),dir=d.normalize();
  let pole=elbow.clone().sub(shoulder);pole.addScaledVector(dir,-pole.dot(dir));
  if(pole.lengthSq()<.0001)pole.set(-p.direction.z,-.4,p.direction.x).addScaledVector(dir,-new T.Vector3(-p.direction.z,-.4,p.direction.x).dot(dir));pole.normalize();
  const a=(l1*l1+len*len-l2*l2)/(2*len),h=Math.sqrt(Math.max(0,l1*l1-a*a)),joint=shoulder.clone().addScaledVector(dir,a).addScaledVector(pole,h);
  aim(x.arm,x.elbow,joint);aim(x.elbow,x.hand,shoulder.clone().addScaledVector(dir,len));
  x.model.updateMatrixWorld(true);x.body.skeleton.update();
  const actualGrip=wpos(x.hand),actualTip=x.body.getVertexPosition(bladeVertex,new T.Vector3());x.body.localToWorld(actualTip);
  const nativeAxis=actualTip.sub(actualGrip).normalize(),wanted=nativeAxis.clone().lerp(authored.axis,w).normalize();
  if(nativeAxis.lengthSq()&&wanted.lengthSq())setWorld(x.hand,new T.Quaternion().setFromUnitVectors(nativeAxis,wanted).multiply(wq(x.hand)));
 }
 function pose(x,p,t,opacity){
  x.model.position.copy(p.feet);x.model.rotation.y=Math.atan2(p.direction.x,p.direction.z);x.model.visible=opacity>.005;
  if(!x.model.visible){for(const b of x.blur)b.mesh.visible=false;return;}
  const name=p.status==='wait'?'Hover':'Rush',clip=clips.get(name);
  if(x.active!==name){x.mixer.stopAllAction();for(const r of x.rest){r.b.position.copy(r.p);r.b.quaternion.copy(r.q);}x.action=x.mixer.clipAction(clip).reset().setLoop(T.LoopOnce,1);x.action.clampWhenFinished=true;x.action.play();x.active=name;x.baseValid=false;}
  // Strip the previous frame's upper-body/IK override before resampling Rush.
  // Rush may not animate Hips.position; subtracting the stance each update
  // without restoring the native value would make the ghost sink over time.
  if(x.baseValid)for(const r of x.basePose){r.b.position.copy(r.p);r.b.quaternion.copy(r.q);}
  x.action.time=p.status==='wait'?t%clip.duration:(p.age*2.1)%clip.duration;x.mixer.update(0);
  for(const r of x.basePose){r.p.copy(r.b.position);r.q.copy(r.b.quaternion);}x.baseValid=true;
  // Hold the crossed pose while pursuing. Only the actual authority's brief slash
  // advances the sampled native upper-body timeline and fitted sword plane.
  const w=p.status==='wait'?smooth((p.age+.18)/.18):1,native=ghostSlashLocal(p.phase??0).nativeTime;
  if(w>0){for(const s of x.slash)s.bone.quaternion.slerp(new T.Quaternion().fromArray(s.interpolant.evaluate(native)),w);const hip=x.model.getObjectByName('Hips');if(hip)hip.position.y-=.15*w;}
  x.model.updateMatrixWorld(true);if(w>0)fitSword(x,p,w);
  for(const mat of x.materials)mat.opacity=opacity*.82;
  x.model.updateMatrixWorld(true);
  const speed=T.MathUtils.clamp((p.speed??0)/11,0,1);
  // One or two geometrically accurate, trailing frozen silhouettes, no full-screen effect.
  for(let i=0;i<x.blur.length;i++){
   const b=x.blur[i],alpha=opacity*speed*(i===0?.21:.10);
   b.mesh.visible=p.status!=='wait'&&speed>.03&&alpha>.014;if(!b.mesh.visible)continue;
   const offset=axis.copy(p.direction).multiplyScalar(-(.20+i*.26)*speed);
   x.body.updateWorldMatrix(true,true);b.mesh.matrix.copy(x.body.matrixWorld);b.mesh.matrix.elements[12]+=offset.x;b.mesh.matrix.elements[13]+=offset.y;b.mesh.matrix.elements[14]+=offset.z;b.mesh.updateMatrixWorld(true);
   for(let k=0;k<b.bones.length;k++){const m=b.bones[k].matrixWorld.copy(x.body.skeleton.bones[k].matrixWorld);m.elements[12]+=offset.x;m.elements[13]+=offset.y;m.elements[14]+=offset.z;}
   b.mat.opacity=alpha;
  }
  const grip=x.model.getObjectByName('RightHand')?.getWorldPosition(new T.Vector3());
  if(x.body&&grip){x.body.skeleton.update();const tip=x.body.getVertexPosition(bladeVertex,tmp);x.body.localToWorld(tip);const d=tip.clone().sub(grip).normalize(),auth=ghostBladeWorld(T,p.feet,p.direction,p.phase??0),side=new T.Vector3(p.direction.z,0,-p.direction.x);x.bladeAudit={grip:grip.toArray(),tip:tip.toArray(),alignment:d.dot(p.direction),side:d.dot(side),vertical:d.y,gripSide:grip.clone().sub(p.feet).dot(side),head:x.model.getObjectByName('Head')?.getWorldPosition(new T.Vector3()).toArray(),gripError:grip.distanceTo(auth.grip),tipError:tip.distanceTo(auth.tip),blur:x.blur.filter(b=>b.mesh.visible).length,held:w===1&&(p.phase??0)===0,progress:p.phase??0,status:p.status};}
 }
 function destroy(){for(const a of pool){a.mixer.stopAllAction();a.model.removeFromParent();a.materials.forEach(m=>m.dispose());for(const b of a.blur){b.mesh.removeFromParent();b.mesh.skeleton.dispose();b.mat.dispose();}}source?.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});}
 return {prepare,borrow,release,pose,destroy,get ready(){return ready},pool};
}
