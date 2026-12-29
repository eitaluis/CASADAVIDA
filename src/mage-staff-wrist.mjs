// A real sword/power grip cannot bend the wrist arbitrarily to match a prop.
// Keep the shaft on the right radial/thumb axis (-X) and longitudinal hand
// axis (+Y) continuous with the forearm. If the shaft conflicts with the arm,
// distribute the change into the elbow/forearm instead of breaking the wrist.
export const STAFF_MAX_WRIST_BEND=20*Math.PI/180;
export function fitStaffWrist(T,{lower,wrist,shaft,worldSet=null,maxBend=STAFF_MAX_WRIST_BEND,prefer=null,armCorrection=true}){
 if(!lower||!wrist||!shaft?.isVector3||shaft.lengthSq()<.001)return null;
 const pos=b=>b.getWorldPosition(new T.Vector3()),wq=b=>b.getWorldQuaternion(new T.Quaternion());
 const set=worldSet??((b,q)=>{b.quaternion.copy(wq(b.parent).invert().multiply(q)).normalize();b.updateWorldMatrix(false,true);});
 const hx=shaft.clone().normalize().negate();
 let fore=pos(wrist).sub(pos(lower)).normalize();
 let hy=fore.clone().addScaledVector(hx,-fore.dot(hx));
 if(hy.lengthSq()<.006){hy.copy(prefer??new T.Vector3(0,-1,0));hy.addScaledVector(hx,-hy.dot(hx));if(hy.lengthSq()<.006)hy.set(1,0,0).addScaledVector(hx,-hx.x);}
 hy.normalize();
 // Avoid the old forced 180° roll: the forearm decides the sign of the palm.
 // A near-parallel forearm has an ambiguous projection, so the authored
 // preference decides that rare singularity, not the previous rendered pose.
 if(fore.dot(hy)<0)hy.negate();
 const angle=Math.acos(Math.max(-1,Math.min(1,fore.dot(hy))));
 if(armCorrection&&angle>maxBend+.0001){
  const delta=new T.Quaternion().setFromUnitVectors(fore,hy);
  const fraction=(angle-maxBend)/angle,turn=new T.Quaternion().slerp(delta,fraction);
  set(lower,turn.multiply(wq(lower)).normalize());
  fore=pos(wrist).sub(pos(lower)).normalize();
  // Project the corrected forearm again; both directions are now continuous.
  const projection=fore.clone().addScaledVector(hx,-fore.dot(hx));
  if(projection.lengthSq()>.001)hy.copy(projection.normalize());
 }
 const hz=new T.Vector3().crossVectors(hx,hy).normalize();
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(hx,hy,hz)).normalize();
 set(wrist,q);
 return {shaft:shaft.clone().normalize(),forearm:fore,hand:hy,angle:Math.acos(Math.max(-1,Math.min(1,fore.dot(hy))))};
}
