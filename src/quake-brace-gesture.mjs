// Original unstable-floor composition. Uses CC0 tightrope upper-body samples
// as a small dynamic donor, not as locomotion; both feet solve in world space
// and make occasional short corrective steps, without moving actor root.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function createQuakeBraceGesture(T,{findBone,bodyForward,upperClip}){
 const map=new Map(),saved=new Map(),positions=new Map(),sampleQ=new T.Quaternion();
 const names=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','RightShoulder','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot'];
 for(const n of names){const b=findBone(n);if(b)map.set(n,b);}
 const upper=new Map();for(const t of upperClip?.tracks??[]){const m=/(?:\.bones\[([^\]]+)\]|([^./\[\]]+))\.quaternion$/.exec(t.name),name=m?.[1]??m?.[2];if(name&&/(Arm|ForeArm|Hand|Shoulder|Spine|Head)/.test(name)&&map.has(name))upper.set(map.get(name),t.createInterpolant(new Float32Array(4)));}
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 function restore(){for(const [b,q] of saved)b.quaternion.copy(q);for(const [b,p] of positions)b.position.copy(p);saved.clear();positions.clear();}
 function save(b){if(b&&!saved.has(b))saved.set(b,b.quaternion.clone());}
 function savePos(b){if(b&&!positions.has(b))positions.set(b,b.position.clone());}
 function world(b){return b.getWorldPosition(v());}
 function aim(b,end,dir,w=1){
  if(!b?.parent||!end)return;const from=world(end).sub(world(b)).normalize(),to=dir.clone().normalize();if(from.lengthSq()<.9||to.lengthSq()<.9)return;
  save(b);const parent=b.parent.getWorldQuaternion(new T.Quaternion());
  const delta=new T.Quaternion().setFromUnitVectors(from,to);
  const q=parent.clone().invert().multiply(delta).multiply(parent).multiply(b.quaternion);
  b.quaternion.slerp(q,w);b.updateWorldMatrix(false,true);
 }
 function localRotate(b,axis,angle){if(!b)return;save(b);const forward=bodyForward().setY(0).normalize(),side=forward.clone().cross(v(0,1,0)).normalize(),worldAxis=side.multiplyScalar(axis.x).addScaledVector(forward,axis.z).addScaledVector(v(0,1,0),axis.y);const parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(parent.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(worldAxis,angle)).multiply(parent));b.updateWorldMatrix(false,true);}
 function apply(age,weight=1){
  restore();const hips=map.get('Hips');if(!hips)return false;const forward=bodyForward().setY(0).normalize(),side=map.get('RightUpLeg')&&map.get('LeftUpLeg')?world(map.get('RightUpLeg')).sub(world(map.get('LeftUpLeg'))).setY(0).normalize():forward.clone().cross(v(0,1,0)).normalize(),up=v(0,1,0);
  const w=ease(age/.16)*clamp(weight,0,1),t=Math.max(0,age);
  const feet={};for(const sideName of ['Left','Right']){const b=map.get(sideName+'Foot');if(!b)continue;feet[sideName]={p:world(b),q:b.getWorldQuaternion(new T.Quaternion())};}
  // The authored capture contributes nonuniform shoulder/arm and torso rhythm.
  const local=upperClip?.duration?t%upperClip.duration:0;
  for(const [b,i] of upper){save(b);sampleQ.fromArray(i.evaluate(local));b.quaternion.slerp(sampleQ,w*.37);}
  const sway=(Math.sin(t*4.7+.4)*.64+Math.sin(t*8.1)*.36),surge=(Math.cos(t*5.7)*.60+Math.sin(t*7.9)*.4);
  // Lower the center of gravity and shift side-to-side above planted feet.
  savePos(hips);const worldOffset=side.clone().multiplyScalar(sway*.11*w).addScaledVector(up,(-.12-.035*Math.abs(surge))*w);
  const parentQ=hips.parent.getWorldQuaternion(new T.Quaternion()).invert();hips.position.add(worldOffset.applyQuaternion(parentQ));hips.updateWorldMatrix(true,true);
  localRotate(hips,v(0,0,1),sway*.09*w);localRotate(map.get('Spine'),v(0,0,1),-sway*.16*w);
  localRotate(map.get('Spine1'),v(1,0,0),(.11+surge*.05)*w);
  // Actual short one-foot corrective step, never a walking cycle.
  for(const [i,name] of ['Left','Right'].entries()){
   const thigh=map.get(name+'UpLeg'),knee=map.get(name+'Leg'),foot=map.get(name+'Foot'),f=feet[name];if(!thigh||!knee||!foot||!f)continue;
   const sign=i===0?-1:1,cycle=(t+.67*i)%1.55,step=cycle>.96?Math.sin(Math.PI*clamp((cycle-.96)/.59,0,1)):0;
   const target=f.p.clone().addScaledVector(side,sign*(.10+.085*step)*w).addScaledVector(up,.070*step*w).addScaledVector(forward,(i===0?.035:-.045)*w);
   const h=world(thigh),l1=world(knee).distanceTo(h),l2=world(foot).distanceTo(world(knee)),line=target.clone().sub(h),dist=clamp(line.length(),.06,l1+l2-.015);
   line.normalize();const along=(l1*l1+dist*dist-l2*l2)/(2*dist);const off=Math.sqrt(Math.max(.001,l1*l1-along*along));
   const plane=forward.clone().addScaledVector(line,-forward.dot(line)).normalize();const kneePoint=h.clone().addScaledVector(line,along).addScaledVector(plane,off);
   aim(thigh,knee,kneePoint.sub(h),w);aim(knee,foot,target.clone().sub(world(knee)),w);
   save(foot);if(foot.parent){const localQ=foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(f.q);foot.quaternion.slerp(localQ,w);foot.updateWorldMatrix(false,true);}
  }
  // Arms brace asymmetrically, elbows flex, hands reach against each shift.
  for(const [i,name] of ['Left','Right'].entries()){
   const a=map.get(name+'Arm'),el=map.get(name+'ForeArm'),hand=map.get(name+'Hand');const sign=i===0?-1:1;
   const response=Math.sin(t*5.8+i*2.35)*.55+Math.sin(t*9.9+i*.75)*.45;
   const upperDir=side.clone().multiplyScalar(sign*(.68+.13*response)).addScaledVector(forward,.23+sway*sign*.16).addScaledVector(up,-.12+response*.38);
   const lowerDir=side.clone().multiplyScalar(sign*(.24+.14*response)).addScaledVector(forward,.61).addScaledVector(up,.26+response*.48);
   aim(a,el,upperDir,w*.82);aim(el,hand,lowerDir,w*.80);
  }
  return true;
 }
 return {apply,restore};
}


// The recovered Z5 donor stores ARA local quaternions (signed int16, CC0).
// Convert hierarchical ARA world deltas to this rig's own rest bases, with
// opposite body forward axes. Original brace composition/IK remains above.
export const Z5_MAP=Object.freeze({Hips:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'head',LeftShoulder:'clavicle_l',RightShoulder:'clavicle_r',LeftArm:'upperarm_l',RightArm:'upperarm_r',LeftForeArm:'lowerarm_l',RightForeArm:'lowerarm_r',LeftHand:'hand_l',RightHand:'hand_r',LeftUpLeg:'thigh_l',RightUpLeg:'thigh_r',LeftLeg:'calf_l',RightLeg:'calf_r',LeftFoot:'foot_l',RightFoot:'foot_r'});
export function buildZ5Upper(T,model,pack){
 const motion=pack.animations[0].motion,buf=Uint8Array.from(atob(motion.rot),c=>c.charCodeAt(0)),view=new DataView(buf.buffer),n=motion.frames;
 const parents={Spine:'Hips',Spine1:'Spine',Spine2:'Spine1',Neck:'Spine2',Head:'Neck',LeftShoulder:'Spine2',RightShoulder:'Spine2',LeftArm:'LeftShoulder',RightArm:'RightShoulder',LeftForeArm:'LeftArm',RightForeArm:'RightArm',LeftHand:'LeftForeArm',RightHand:'RightForeArm',LeftUpLeg:'Hips',RightUpLeg:'Hips',LeftLeg:'LeftUpLeg',RightLeg:'RightUpLeg',LeftFoot:'LeftLeg',RightFoot:'RightLeg'};
 const names=Object.keys(Z5_MAP),bones=new Map(names.map(name=>[name,model.getObjectByName(Z5_MAP[name])])),inv=model.getWorldQuaternion(new T.Quaternion()).invert(),rest=new Map(names.map(name=>[name,inv.clone().multiply(bones.get(name).getWorldQuaternion(new T.Quaternion()))])),local=new Map(names.map(name=>[name,bones.get(name).quaternion.clone()])),values=new Map(names.map(name=>[name,[]])),flip=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
 for(let i=0;i<n;i++){
  const world=new Map();for(const name of names){const index=motion.bones.indexOf(name),off=(i*motion.bones.length+index)*8,q=new T.Quaternion(...[0,2,4,6].map(j=>view.getInt16(off+j,true)/32767)).normalize();const parent=parents[name];world.set(name,(world.get(parent)?.clone()??new T.Quaternion()).multiply(q));}
  for(const name of names){
   const b=bones.get(name),delta=flip.clone().multiply(world.get(name)).multiply(flip),targetWorld=delta.multiply(rest.get(name));
   const p=parents[name],baseParent=rest.get(p),actualParent=baseParent?flip.clone().multiply(world.get(p)).multiply(flip).multiply(baseParent):new T.Quaternion();
   const q=actualParent.invert().multiply(targetWorld).normalize(),a=values.get(name);
   if(a.length&&q.dot(new T.Quaternion().fromArray(a,a.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);a.push(...q.toArray());
  }
 }
 return new T.AnimationClip('Z5Donor',motion.duration,names.filter(name=>/(Arm|Hand|Shoulder|Spine|Head)/.test(name)).map(name=>new T.QuaternionKeyframeTrack(name+'.quaternion',Array.from({length:n},(_,i)=>i*motion.duration/(n-1)),values.get(name))));
}
