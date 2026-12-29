// Corrective overlay for the approved native Overhand Throw clip. Keeps its
// footsteps, timings, backswing and follow-through; corrects upper-body aim,
// right-hand grip and the physical shaft in the actual launch plane.
import {staffThrowPitch} from './staff-throw-arc.mjs';
import {retimeActionSeconds} from './mage-action-timing.mjs';
const actionTime=seconds=>retimeActionSeconds('ThrowStaff',seconds);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function staffThrowShaftDirection(T,forward,age,releaseAt,zone='first-nome'){
 const d=forward.clone().setY(0).normalize(),p=staffThrowPitch(zone);
 const start=Math.atan2(1,.18),back=1.79,wind=releaseAt*.42;
 const pitch=age<=wind?start+(back-start)*smooth(age/Math.max(.01,wind)):back+(p-back)*smooth((age-wind)/Math.max(.01,releaseAt-wind));
 return d.multiplyScalar(Math.cos(pitch)).add(new T.Vector3(0,Math.sin(pitch),0)).normalize();
}
export function createStaffThrowPose(T,{actor,mage,gripAxisLocal,forward,releaseAt,zone='first-nome'}){
 const saved=new Map(),up=new T.Vector3(0,1,0),dir=forward.clone().setY(0).normalize();
 const b=name=>mage.socket(actor,name),pelvis=b('pelvis'),spine=b('spine_01'),neck=b('neck_01'),L=b('clavicle_l')??b('upperarm_l'),R=b('clavicle_r')??b('upperarm_r'),upper=b('upperarm_r'),lower=b('lowerarm_r'),wrist=b('hand_r');
 const side=new T.Vector3().crossVectors(up,dir).normalize(),localGrip=gripAxisLocal?.clone()??new T.Vector3(1,0,0),palmOffset=new T.Vector3(0,.072,-.041);
 const q=new T.Quaternion(),world=new T.Quaternion(),parentQ=new T.Quaternion();
 const point=n=>n.getWorldPosition(new T.Vector3());
 const update=()=>actor.group.updateWorldMatrix(true,true);
 function remember(bone){if(!saved.has(bone))saved.set(bone,bone.quaternion.clone());}
 function restore(){for(const [bone,v] of saved)bone.quaternion.copy(v);saved.clear();update();}
 function worldRotate(bone,delta,weight=1){
  if(!bone||weight<=0)return;remember(bone);
  bone.getWorldQuaternion(world);bone.parent.getWorldQuaternion(parentQ).invert();
  q.copy(parentQ).multiply(delta).multiply(world).normalize();
  bone.quaternion.slerp(q,Math.min(1,weight)).normalize();update();
 }
 function torsoForward(){
  if(!L||!R||!pelvis||!neck)return dir.clone();
  const across=point(L).sub(point(R)).normalize(),vertical=point(neck).sub(point(pelvis)).normalize();
  return across.cross(vertical).normalize();
 }
 function aimBone(bone,child,goal,weight){
  if(!bone||!child)return;
  const from=point(bone),current=point(child).sub(from),wanted=goal.clone().sub(from);
  if(current.lengthSq()<1e-7||wanted.lengthSq()<1e-7)return;
  worldRotate(bone,new T.Quaternion().setFromUnitVectors(current.normalize(),wanted.normalize()),weight);
 }
 function solveArm(goal,weight){
  if(!upper||!lower||!wrist)return;const A=point(upper),B=point(lower),C=point(wrist);
  const l1=A.distanceTo(B),l2=B.distanceTo(C),v=goal.clone().sub(A),d=Math.max(.025,Math.min(v.length(),l1+l2-.012));v.normalize();
  const k=(l1*l1-l2*l2+d*d)/(2*d);
  // Natural throwing elbow stays outboard, not across the actor's chest.
  const originalPole=B.clone().sub(A).addScaledVector(v,-B.clone().sub(A).dot(v));
  const right=side.clone().negate().addScaledVector(v,side.dot(v)).normalize();
  const pole=originalPole.lengthSq()>.001?originalPole.normalize().lerp(right,.40).normalize():right;
  const elbow=A.clone().addScaledVector(v,k).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-k*k)));
  aimBone(upper,lower,elbow,weight);aimBone(lower,wrist,goal,weight);
 }
 function apply(age){
  if(!spine||!upper||!lower||!wrist)return false;update();
  const wind=smooth((age-actionTime(.035))/Math.max(.01,releaseAt-actionTime(.035))),recover=1-smooth((age-releaseAt)/actionTime(.42));
  const w=age<=releaseAt?wind:recover;
  // Correct the torso's heading and extreme native downward lean at the
  // release while preserving native hip twist and the return motion.
  if(w>.001){
   const actual=torsoForward().setY(0).normalize();
   const yaw=Math.atan2(new T.Vector3().crossVectors(actual,dir).y,actual.dot(dir));
   worldRotate(spine,new T.Quaternion().setFromAxisAngle(up,yaw),w*.96);
   if(pelvis&&neck){const vertical=point(neck).sub(point(pelvis)).normalize(),desired=up.clone().addScaledVector(dir,.20).normalize();
    const delta=new T.Quaternion().setFromUnitVectors(vertical,desired);worldRotate(spine,delta,w*.70);}
   const A=point(upper),B=point(lower),C=point(wrist),len=A.distanceTo(B)+B.distanceTo(C);
   const follow=smooth((age-releaseAt)/actionTime(.20)),lift=.28-.48*follow,reach=.90-.16*follow;
   const desired=A.clone().addScaledVector(dir,len*reach).addScaledVector(up,len*lift).addScaledVector(side,-len*.13);
   const native=C.clone(),target=native.lerp(desired,w*.96);solveArm(target,w>.98?1:.84+.16*w);
  }
  if(age<=releaseAt){
   const axis=staffThrowShaftDirection(T,dir,age,releaseAt,zone),current=localGrip.clone().applyQuaternion(wrist.getWorldQuaternion(new T.Quaternion())).normalize();
   const angle=Math.acos(Math.max(-1,Math.min(1,current.dot(axis))));
   const delta=new T.Quaternion().setFromUnitVectors(current,axis);
   // Blend grip rotation from the ready pose, then align the hand fully near
   // the release. The shaft never leaves its real palm socket prematurely.
   worldRotate(wrist,delta,Math.min(1,1.35*wind,angle>.001?1.9/angle:1));
  }
  return true;
 }
 function palm(){return mage.worldSocket(actor,'hand_r',palmOffset);}
 function inspect(){
  const shoulder=point(upper),hand=palm(),arm=hand.clone().sub(shoulder).normalize(),f=torsoForward().setY(0).normalize();
  return{bodyDot:f.dot(dir),armDot:arm.dot(dir),palm:hand.toArray(),shoulder:shoulder.toArray(),vertical:arm.y,dir:dir.toArray()};
 }
 return {apply,restore,palm,inspect,axis:age=>staffThrowShaftDirection(T,dir,age,releaseAt,zone),direction:dir,releaseAt};
}
