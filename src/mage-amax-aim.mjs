// Add a small anatomical correction to the authored left-hand Cast. The
// native charge, recoil, lower-body gait and the right-hand staff are retained.
// No camera dependence: the same live target is used by projectile authority.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function createAmaxAimPose(T,{actor,mage,target,releaseAt,total}){
 const upper=mage.socket(actor,'upperarm_l'),elbow=mage.socket(actor,'lowerarm_l'),wrist=mage.socket(actor,'hand_l'),index=mage.socket(actor,'index_01_l'),pinky=mage.socket(actor,'pinky_01_l'),middle=mage.socket(actor,'middle_01_l');
 const saved=new Map(),q=new T.Quaternion(),world=new T.Quaternion(),parent=new T.Quaternion(),p=new T.Vector3(),delta=new T.Quaternion(),unit=new T.Quaternion();let age=0;
 const point=n=>n.getWorldPosition(new T.Vector3()),update=()=>actor.group.updateWorldMatrix(true,true);
 function restore(){if(!saved.size)return;for(const [b,v] of saved)b.quaternion.copy(v);saved.clear();update();}
 function rotate(b,from,to,amount,maxRadians=Math.PI){
  if(!b||from.lengthSq()<1e-7||to.lengthSq()<1e-7||amount<.001)return;
  delta.setFromUnitVectors(from.normalize(),to.normalize());const angle=2*Math.acos(Math.max(-1,Math.min(1,Math.abs(delta.w))));if(angle>.00001&&angle>maxRadians)delta.copy(unit.identity().slerp(delta,maxRadians/angle));
  if(!saved.has(b))saved.set(b,b.quaternion.clone());b.getWorldQuaternion(world);b.parent.getWorldQuaternion(parent).invert();
  q.copy(parent).multiply(delta).multiply(world).normalize();b.quaternion.slerp(q,amount).normalize();update();
 }
 function apply(){
  // The overlay may be sampled twice per visual frame (marker and redraw).
  // Always start with the native pose, never compound a correction.
  restore();
  if(!upper||!elbow||!wrist||!index||!pinky||!middle)return false;
  const t=target?.();if(!t?.isVector3)return false;
  const weight=age<=releaseAt?smooth((age-releaseAt*.42)/(releaseAt*.58)):1-smooth((age-releaseAt)/Math.min(.36,total-releaseAt));
  if(weight<=.001)return false;
  update();
  // The original elbow is almost straight at the release. A shoulder
  // swing re-aligns the entire arm without inventing a different gesture.
  const shoulder=point(upper),hand=point(wrist),dir=t.clone().sub(shoulder);
  rotate(upper,hand.clone().sub(shoulder),dir,weight,.90);
  // Match the actual forearm to the target. Small residual correction only.
  const E=point(elbow),W=point(wrist);
  rotate(elbow,W.clone().sub(E),t.clone().sub(E),weight,.42);
  // Palm-plane normal derived from anatomical index-to-pinky and finger
  // direction. A wrist tilt opens the palm toward the locked opponent.
  const f=point(middle).sub(point(wrist)),across=point(pinky).sub(point(index));
  const normal=new T.Vector3().crossVectors(across.normalize(),f.normalize()).normalize();
  const palm=mage.worldSocket(actor,'hand_l',p.set(0,.055,0));
  rotate(wrist,normal,t.clone().sub(palm),weight,1.28);
  return true;
 }
 return {restore,apply,setAge:t=>{age=t;}};
}
