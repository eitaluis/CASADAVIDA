import {fitStaffWrist} from './mage-staff-wrist.mjs?v=cdv-unified-20261230-57';
// Casa Brooklyn Point gesture (index chain copied to middle): adapted to
// the new left articulated hand. This is a pose overlay on the approved
// frontal-discharge body action; no timing, movement or aim authority changes.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const HADI_GESTURE_STYLE='B';
const GESTURE=[.006,.122,-.008];
export function createHadiHandPose(T,{actor,mage,target,releaseAt,total,held}){
 const b=n=>mage.socket(actor,n),upper=b('upperarm_l'),lower=b('lowerarm_l'),wrist=b('hand_l'),saved=new Map(),up=new T.Vector3(0,1,0);
 if(!upper||!lower||!wrist)return null;
 const point=n=>n.getWorldPosition(new T.Vector3()),quat=n=>n.getWorldQuaternion(new T.Quaternion()),update=()=>actor.group.updateWorldMatrix(true,true);
 const remember=n=>{if(n&&!saved.has(n))saved.set(n,n.quaternion.clone());};
 let age=0,diag=null;
 function restore(){if(!saved.size)return;for(const [n,q] of saved)n.quaternion.copy(q);saved.clear();update();}
 function worldSet(n,q,weight=1){if(!n||weight<=0)return;remember(n);n.quaternion.slerp(quat(n.parent).invert().multiply(q).normalize(),Math.min(1,weight)).normalize();n.updateWorldMatrix(false,true);}
 function aimBone(n,child,goal,w=1){const from=point(n),cur=point(child).sub(from),want=goal.clone().sub(from);if(cur.lengthSq()<1e-9||want.lengthSq()<1e-9)return;worldSet(n,new T.Quaternion().setFromUnitVectors(cur.normalize(),want.normalize()).multiply(quat(n)),w);}
 function solveArm(goal,dir,side,w){
  const A=point(upper),B=point(lower),C=point(wrist),l1=A.distanceTo(B),l2=B.distanceTo(C),v=goal.clone().sub(A),d=Math.max(.04,Math.min(v.length(),l1+l2-.008));v.normalize();
  const k=(l1*l1-l2*l2+d*d)/(2*d),pole=side.clone().multiplyScalar(HADI_GESTURE_STYLE==='A'?.25:.55).addScaledVector(up,HADI_GESTURE_STYLE==='A'?-.75:-.42);pole.addScaledVector(v,-pole.dot(v)).normalize();
  const E=A.clone().addScaledVector(v,k).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-k*k))),W=A.clone().addScaledVector(v,d);
  aimBone(upper,lower,E,w);aimBone(lower,wrist,W,w);
 }
 const pointing=()=>actor.hands?.rig.l?.fingers.filter(f=>f.name==='index'||f.name==='middle')??[];
 function center(end){const fs=pointing();if(fs.length!==2)return null;const pts=fs.map(f=>end?f.bs[2].localToWorld(new T.Vector3(0,f.l[2],0)):point(f.bs[0]));return pts[0].lerp(pts[1],.5);}
 function gesture(){return center(true)??mage.worldSocket(actor,'hand_l',new T.Vector3(...GESTURE));}
 function axis(){const a=center(false),g=center(true);return a&&g?g.sub(a).normalize():new T.Vector3(0,1,0).applyQuaternion(quat(wrist)).normalize();}
 function fingerAudit(){const r=actor.hands?.rig.l;if(!r)return null;const list=r.fingers.map(f=>({name:f.name,base:point(f.bs[0]).toArray(),tip:f.bs[2].localToWorld(new T.Vector3(0,f.l[2],0)).toArray(),bend:f.bs.map(b=>2*Math.acos(Math.min(1,Math.abs(b.quaternion.w)))*180/Math.PI)}));return list;}

 const readyFor=donor=>['clavicle_r','upperarm_r','lowerarm_r','hand_r'].flatMap(name=>{const bone=b(name),track=donor?.tracks.find(t=>t.name===name+'.quaternion');return bone&&track?[{bone,q:new T.Quaternion().fromArray(track.createInterpolant().evaluate(donor.duration*.45))}]:[];});
 const ready=readyFor(actor.actions.get('WeaponGuardLow')?.getClip()??actor.actions.get('StaffReady')?.getClip()),idle=readyFor(actor.actions.get('BattleIdle')?.getClip()??actor.actions.get('Idle')?.getClip());
 function apply(){
  restore();const t=target?.();if(!t?.isVector3)return false;
  const w=age<=releaseAt?smooth((age-.025)/Math.max(.055,releaseAt-.025)):1-smooth((age-releaseAt-.14)/Math.max(.10,total-releaseAt-.14));
  const shoulder=point(upper),dir=t.clone().sub(shoulder).normalize(),horizontal=dir.clone().setY(0).normalize(),side=new T.Vector3().crossVectors(horizontal,up).negate().normalize();
  const armLength=shoulder.distanceTo(point(lower))+point(lower).distanceTo(point(wrist));
  const goal=shoulder.clone().addScaledVector(dir,armLength*(HADI_GESTURE_STYLE==='A'?.985:.973)).addScaledVector(side,armLength*.012);
  solveArm(point(wrist).lerp(goal,w),dir,side,w);update();
  // Hand +Y is the axis of the extended index/middle. Two iterations
  // account for the fingertip offset. Dorsal +Z upward, palmar -Z down.
  for(let i=0;i<2;i++){
   const y=t.clone().sub(gesture()).normalize(),z=up.clone().addScaledVector(y,-up.dot(y)).normalize();
   // A = thumb up, hand turned vertically as the classic two-finger point;
   // B = diagonal roll, more martial and expressive, forearm still aligned.
   z.applyAxisAngle(y,HADI_GESTURE_STYLE==='A'?-Math.PI*.43:-Math.PI*.23);
   const x=new T.Vector3().crossVectors(y,z).normalize();z.crossVectors(x,y).normalize();
   worldSet(wrist,new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)),w);
   if(w>.3){const actual=axis(),aim=t.clone().sub(gesture()).normalize();worldSet(wrist,new T.Quaternion().setFromUnitVectors(actual,aim).multiply(quat(wrist)),w);}

  }
  let gripBend=null;
  for(const {bone,q} of held?.()==='staff'?ready:idle){remember(bone);bone.quaternion.slerp(q,w).normalize();}
  update();
  if(held?.()==='staff'){
   const f=mage.forward(actor),out=new T.Vector3().crossVectors(f,up).normalize(),shaft=up.clone().addScaledVector(out,.28).addScaledVector(f,.06).normalize();
   gripBend=fitStaffWrist(T,{lower:b('lowerarm_r'),wrist:b('hand_r'),shaft,worldSet:(n,q)=>worldSet(n,q,1),prefer:up.clone().negate(),maxBend:16*Math.PI/180})?.angle??null;
  }
  update();
  diag={age,releaseAt,left:true,gesture:gesture().toArray(),axis:axis().toArray(),target:t.toArray(),aimDot:axis().dot(t.clone().sub(gesture()).normalize()),wristBend:new T.Vector3(0,1,0).applyQuaternion(quat(wrist)).angleTo(point(wrist).sub(point(lower)).normalize()),fingers:fingerAudit(),staffGripBend:gripBend,weight:w};
  return true;
 }
 return {restore,apply,setAge:t=>{age=t;},gesture,axis,inspect:()=>diag};
}
