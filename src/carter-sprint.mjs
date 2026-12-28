import {CARTER_SPRINT} from './carter-sprint-data.mjs';

// Same 22 joints and authored 0.6667-second sprint cycle used by Carter.
const MAP=Object.freeze({
 Hips:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'head',
 LeftShoulder:'clavicle_l',LeftArm:'upperarm_l',LeftForeArm:'lowerarm_l',LeftHand:'hand_l',
 RightShoulder:'clavicle_r',RightArm:'upperarm_r',RightForeArm:'lowerarm_r',RightHand:'hand_r',
 LeftUpLeg:'thigh_l',LeftLeg:'calf_l',LeftFoot:'foot_l',LeftToeBase:'ball_l',
 RightUpLeg:'thigh_r',RightLeg:'calf_r',RightFoot:'foot_r',RightToeBase:'ball_r'
});
// Ground speed follows the requested quicker arena run. The source gait remains
// at its previous Carter pace, so playback advances proportionally to travel.
export const CARTER_RUN_SPEED=5.6;
export const CARTER_CYCLE_PACE=3.7;
export function buildCarterSprint(T,model){
 // Convert source world deltas to this rig's absolute local animation tracks.
 // Target joint lengths and existing skin weights stay intact.
 model.updateWorldMatrix(true,true);
 const invModel=model.getWorldQuaternion(new T.Quaternion()).invert(),modelQ=model.getWorldQuaternion(new T.Quaternion());
 const joints=CARTER_SPRINT.names.map((name,i)=>{
  const bone=model.getObjectByName(MAP[name]);if(!bone?.isBone)throw Error('Carter sprint joint missing '+MAP[name]);
  return {name,i,bone,worldRest:invModel.clone().multiply(bone.getWorldQuaternion(new T.Quaternion())),localRest:bone.quaternion.clone(),values:[]};
 });
 const root=model.getObjectByName('root'),foot=joints.filter(j=>/Foot|Toe/.test(j.name));
 if(!root?.isBone)throw Error('Carter sprint root missing');
 const rootPos=root.position.clone(),rootTrack=[],v=new T.Vector3(),base=model.getWorldPosition(new T.Vector3());
 const feetMin=()=>Math.min(...foot.map(j=>j.bone.getWorldPosition(v).y-base.y));
 const restFeet=feetMin(),rootParent=root.parent,rootWorldRest=root.getWorldPosition(new T.Vector3());
 const parentInv=new T.Quaternion(),delta=new T.Quaternion(),local=new T.Quaternion();
 const rows=[...CARTER_SPRINT.rows,CARTER_SPRINT.rows[0]],times=rows.map((_,i)=>i*CARTER_SPRINT.d/(rows.length-1));
 for(const row of rows){
  root.position.copy(rootPos);
  model.updateWorldMatrix(true,true);
  for(const j of joints){
   delta.fromArray(row,1+j.i*4).normalize();
   j.bone.parent.getWorldQuaternion(parentInv).invert();
   local.copy(parentInv).multiply(modelQ).multiply(delta).multiply(j.worldRest).normalize();
   if(j.values.length){const prev=new T.Quaternion().fromArray(j.values,j.values.length-4);if(prev.dot(local)<0)local.set(-local.x,-local.y,-local.z,-local.w);}
   j.bone.quaternion.copy(local);j.values.push(...local.toArray());j.bone.updateWorldMatrix(false,true);
  }
  // Correct leg-length dependence at the sole; retain the source's small flight phase.
  const bob=T.MathUtils.clamp(row[0],0,.055),offset=T.MathUtils.clamp(restFeet+bob-feetMin(),-.16,.18);
  root.position.copy(rootParent.worldToLocal(rootWorldRest.clone().add(new T.Vector3(0,offset,0))));
  rootTrack.push(...root.position.toArray());root.updateWorldMatrix(false,true);
 }
 root.position.copy(rootPos);for(const j of joints)j.bone.quaternion.copy(j.localRest);model.updateWorldMatrix(true,true);
 const tracks=joints.map(j=>new T.QuaternionKeyframeTrack(j.bone.name+'.quaternion',times,j.values));
 tracks.push(new T.VectorKeyframeTrack(root.name+'.position',times,rootTrack));
 return new T.AnimationClip('CarterSprint',CARTER_SPRINT.d,tracks);
}
