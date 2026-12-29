import {CARTER_SPRINT} from './carter-sprint-data.mjs';

// Same 22 joints and authored 0.6667-second sprint cycle used by Carter.
const MAP=Object.freeze({
 Hips:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'head',
 LeftShoulder:'clavicle_l',LeftArm:'upperarm_l',LeftForeArm:'lowerarm_l',LeftHand:'hand_l',
 RightShoulder:'clavicle_r',RightArm:'upperarm_r',RightForeArm:'lowerarm_r',RightHand:'hand_r',
 LeftUpLeg:'thigh_l',LeftLeg:'calf_l',LeftFoot:'foot_l',LeftToeBase:'ball_l',
 RightUpLeg:'thigh_r',RightLeg:'calf_r',RightFoot:'foot_r',RightToeBase:'ball_r'
});
// Ground speed remains 5.6 m/s. Match the original gait to this compact
// rig's foot sweep rather than overcranking it: 20 samples in .667 s, at
// full speed ~1.10× (3.32 steps/s). The old 1.51× looked like rapid jitter.
export const CARTER_RUN_SPEED=5.6;
export const CARTER_CYCLE_PACE=5.1;
export const CARTER_CARRY_RUN='CarterSprintStaff';
export const CARTER_CARRY_PALM=[0,.072,.018];
export const CARTER_CARRY_AXIS=[-1,0,0];
// Native keys are 30 Hz. SQUAD (with cyclic tangents, shortest arcs) gives
// continuously varying angular velocities between keys, unlike a sequence
// of linear SLERPs with a derivative break every 33 ms. Bake at 120 Hz to
// retain the source action while sampling the smoother path at runtime.
function denseCycle(T,source,sub=4){
 const rows=source.rows,n=rows.length,curves=[];
 const aligned=(q,ref)=>q.dot(ref)<0?q.set(-q.x,-q.y,-q.z,-q.w):q;
 const log=q=>{const v=new T.Vector3(q.x,q.y,q.z),l=v.length();return l>1e-8?v.multiplyScalar(Math.atan2(l,q.w)/l):v;};
 const exp=v=>{const l=v.length(),s=l>1e-8?Math.sin(l)/l:1;return new T.Quaternion(v.x*s,v.y*s,v.z*s,Math.cos(l)).normalize();};
 for(let j=0;j<source.names.length;j++){
  const q=rows.map(row=>new T.Quaternion().fromArray(row,1+j*4).normalize());
  const a=q.map((x,i)=>{const inv=x.clone().invert(),p=aligned(q[(i+n-1)%n].clone(),x),z=aligned(q[(i+1)%n].clone(),x);return x.clone().multiply(exp(log(inv.clone().multiply(p)).add(log(inv.clone().multiply(z))).multiplyScalar(-.25))).normalize();});
  curves.push({q,a});
 }
 const out=[];
 for(let k=0;k<=n*sub;k++){
  const i=Math.floor(k/sub)%n,j=(i+1)%n,u=(k%sub)/sub,p=rows[(i+n-1)%n][0],a=rows[i][0],b=rows[j][0],c=rows[(i+2)%n][0],u2=u*u,u3=u2*u;
  const row=[.5*((2*a)+(-p+b)*u+(2*p-5*a+4*b-c)*u2+(-p+3*a-3*b+c)*u3)];
  for(const {q,a} of curves){const x=q[i].clone().slerp(aligned(q[j].clone(),q[i]),u),y=a[i].clone().slerp(aligned(a[j].clone(),a[i]),u);x.slerp(aligned(y,x),2*u*(1-u)).normalize();row.push(...x.toArray());}
  out.push(row);
 }
 return out;
}
export function buildCarterSprint(T,model,{authored=false}={}){
 // Convert the original source world deltas into this rig's local tracks.
 // This shorter, stylized body cannot use the service model's crouched hip
 // offset unchanged; correct its silhouette and sample the actual boot sole.
 model.updateWorldMatrix(true,true);
 const invModel=model.getWorldQuaternion(new T.Quaternion()).invert(),modelQ=model.getWorldQuaternion(new T.Quaternion());
 const joints=CARTER_SPRINT.names.map((name,i)=>{
  const bone=model.getObjectByName(MAP[name]);if(!bone?.isBone)throw Error('Carter sprint joint missing '+MAP[name]);
  return {name,i,bone,worldRest:invModel.clone().multiply(bone.getWorldQuaternion(new T.Quaternion())),localRest:bone.quaternion.clone(),values:[]};
 });
 const root=model.getObjectByName('root');
 if(!root?.isBone)throw Error('Carter sprint root missing');
 const rootPos=root.position.clone(),rootTrack=[],v=new T.Vector3(),base=model.getWorldPosition(new T.Vector3());
 const rootParent=root.parent,rootWorldRest=root.getWorldPosition(new T.Vector3());
 let skin=null;model.traverse(n=>{if(n.isSkinnedMesh&&/LOD0/i.test(n.name))skin=n;});
 if(!skin)throw Error('Carter sprint missing high-resolution sole');
 // Select only real sole vertices. Bone pivots sit several centimetres
 // above the sole, so grounding to those pivots gives intermittent clipping.
 const ids=skin.geometry.attributes.skinIndex,weights=skin.geometry.attributes.skinWeight,vertices=[];
 const feet=new Set(skin.skeleton.bones.map((b,i)=>/^(foot|ball)_/.test(b.name)?i:-1).filter(i=>i>=0));
 for(let i=0;i<ids.count;i++){
  const f=[ids.getX(i),ids.getY(i),ids.getZ(i),ids.getW(i)],w=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)];
  if(f.reduce((sum,b,j)=>sum+(feet.has(b)?w[j]:0),0)>.70)vertices.push(i);
 }
 const feetMin=()=>{skin.updateWorldMatrix(true,false);let min=Infinity;for(const i of vertices){skin.getVertexPosition(i,v);v.applyMatrix4(skin.matrixWorld);min=Math.min(min,v.y-base.y);}return min;};
 const restFeet=feetMin();
 const parentInv=new T.Quaternion(),delta=new T.Quaternion(),local=new T.Quaternion(),correction=new T.Quaternion();
 const pitchAxis=new T.Vector3(1,0,0),rollAxis=new T.Vector3(0,0,1);
 const pitch=T.MathUtils.degToRad;
 // Retain the rhythm, counter-swing and leg poses. Less extreme forward
 // lean, less rocking side to side. Correct at model space (not each bone's
 // arbitrary rest axes), so the limb chain never inherits extra rotations.
 function upright(j,delta){
  const upper=!/Leg|Foot|Toe/.test(j.name);
  if(!upper)return;
  // The retargeted shoulder's rest axes otherwise put BOTH arms
  // behind the hips through the full loop. Shift the same source swing
  // to alternate ahead/behind the torso; the source elbow bend stays.
  const amount=j.name==='Hips'?8:/Spine/.test(j.name)?12:/Neck|Head/.test(j.name)?7:/ForeArm|Hand/.test(j.name)?39:/Arm/.test(j.name)?44:12;
  correction.setFromAxisAngle(pitchAxis,pitch(-amount));delta.premultiply(correction);
  // Source Spine2 swings roughly ±57° in yaw; on this compact model
  // that makes the shoulders abruptly fold and twist while its legs
  // continue forwards. Retain a restrained torso counter-rotation.
  if(j.name==='Spine2'){
   const e=new T.Euler().setFromQuaternion(delta,'YXZ');
   e.x= T.MathUtils.clamp(e.x,pitch(15),pitch(24));e.y*=.22;e.z*=.24;delta.setFromEuler(e);
  }
  if(j.name==='Hips'||/Spine/.test(j.name)){
   const angle=new T.Euler().setFromQuaternion(delta,'YXZ').z;
   correction.setFromAxisAngle(rollAxis,-angle*.38);delta.premultiply(correction);
  }
 }
 const rows=denseCycle(T,CARTER_SPRINT),times=rows.map((_,i)=>i*CARTER_SPRINT.d/(rows.length-1)),offsets=[];
 for(const row of rows){
  root.position.copy(rootPos);
  model.updateWorldMatrix(true,true);
  for(const j of joints){
   delta.fromArray(row,1+j.i*4).normalize();if(!authored)upright(j,delta);
   j.bone.parent.getWorldQuaternion(parentInv).invert();
   local.copy(parentInv).multiply(modelQ).multiply(delta).multiply(j.worldRest).normalize();
   if(j.values.length){const prev=new T.Quaternion().fromArray(j.values,j.values.length-4);if(prev.dot(local)<0)local.set(-local.x,-local.y,-local.z,-local.w);}
   j.bone.quaternion.copy(local);j.values.push(...local.toArray());j.bone.updateWorldMatrix(false,true);
  }
  // Source gait keeps a subtle authored air phase. Minimum is calibrated
  // against the actual sole; no sunk boot and no exaggerated hovering.
  const bob=T.MathUtils.clamp(row[0],0,.032);
  offsets.push(Math.max(-.21,Math.min(.25,Math.max(restFeet,0)+bob-feetMin())));
 }
 // Circular, contact-constrained smoothing prevents root pops at each
 // authored support exchange and at the repeat seam.
 const n=offsets.length-1;
 for(let i=0;i<=n;i++){
  const k=i%n,get=d=>offsets[(k+d+n)%n];
  let smoothed=0,weight=0;for(let d=-7;d<=7;d++){const w=Math.exp(-.5*(d/3.2)**2);smoothed+=get(d)*w;weight+=w;}
  const ground=Math.max(get(0)-.006,Math.min(get(0)+.032,smoothed/weight));
  root.position.copy(rootParent.worldToLocal(rootWorldRest.clone().add(new T.Vector3(0,ground,0))));
  rootTrack.push(...root.position.toArray());
 }
 root.position.copy(rootPos);for(const j of joints)j.bone.quaternion.copy(j.localRest);model.updateWorldMatrix(true,true);
 const tracks=joints.map(j=>new T.QuaternionKeyframeTrack(j.bone.name+'.quaternion',times,j.values));
 tracks.push(new T.VectorKeyframeTrack(root.name+'.position',times,rootTrack));
 return new T.AnimationClip('CarterSprint',CARTER_SPRINT.d,tracks);
}

// This equipment variant keeps the original sprint lower-body rhythm
// (the archived CC0 Carter sprint_shield_loop has the identical hip and
// leg timing). A dedicated right-arm carry, not the unarmed swing, keeps
// the mage's wooden staff grasped in front/right of the waist. The free
// arm and the full original leg cycle remain animated.
export function buildCarterStaffSprint(T,model,baseClip){
 const source=baseClip.tracks.filter(t=>t.name.endsWith('.quaternion'));
 const root=model.getObjectByName('root'),rootTrack=baseClip.tracks.find(t=>t.name==='root.position');
 model.updateWorldMatrix(true,true);
 const savedRoot=root.position.clone(),bones=new Map(source.map(t=>{const name=t.name.split('.')[0],bone=model.getObjectByName(name);return [name,{bone,q:bone.quaternion.clone()}];}));
 // The present LODs have a sculpted cupped hand (all digit mesh weights
 // belong to hand_r). Keep the grip pocket rigid rather than animating
 // invisible finger skeleton tracks or changing the approved mesh.
 const replace=new Set(['upperarm_r','lowerarm_r','hand_r']);
 const result=new Map([...replace].map(n=>[n,[]])),times=source[0].times;
 const modelQ=model.getWorldQuaternion(new T.Quaternion()),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1);
 const q=new T.Quaternion(),world=new T.Quaternion(),invParent=new T.Quaternion(),align=new T.Quaternion();
 const direction=(x,y,z)=>new T.Vector3(x,y,z).normalize();
 const toWorld=d=>d.clone().applyQuaternion(modelQ);
 function worldQ(b,target){b.parent.getWorldQuaternion(invParent).invert();b.quaternion.copy(invParent).multiply(target).normalize();b.updateWorldMatrix(false,true);}
 function aim(b,dir){b.getWorldQuaternion(world);const old=Y.clone().applyQuaternion(world);align.setFromUnitVectors(old.normalize(),dir);world.premultiply(align);worldQ(b,world);}
 const hand=bones.get('hand_r').bone;
 for(let i=0;i<times.length;i++){
  root.position.fromArray(rootTrack.values,i*3);
  for(const t of source){const n=t.name.split('.')[0];bones.get(n).bone.quaternion.fromArray(t.values,i*4);}
  model.updateWorldMatrix(true,true);
  const phase=times[i]/baseClip.duration*Math.PI*2,osc=Math.sin(phase),lift=Math.cos(phase*2);
  // Shoulder points down and slightly back; bent elbow supports the shaft
  // near the hip. Restrained swing, no prop flailing with each footfall.
  aim(bones.get('upperarm_r').bone,toWorld(direction(-.22,-.95,-.12+.075*osc)));
  aim(bones.get('lowerarm_r').bone,toWorld(direction(-.10,-.27+.035*lift,.96)));
  // The thumb goes above the staff. Hand local -X is the shaft axis;
  // the sculpted cup remains around the fixed shaft grip.
  const shaft=direction(.07,.72,.69+.025*osc),
        hx=shaft.clone().negate(),
        hy=Z.clone().addScaledVector(hx,-Z.dot(hx)).normalize(),
        hz=hx.clone().cross(hy).normalize();
  q.setFromRotationMatrix(new T.Matrix4().makeBasis(hx,hy,hz)).premultiply(modelQ).normalize();worldQ(hand,q);
  for(const [name,values] of result){const rot=bones.get(name).bone.quaternion.clone();if(values.length&&rot.dot(q.fromArray(values,values.length-4))<0)rot.set(-rot.x,-rot.y,-rot.z,-rot.w);values.push(...rot.toArray());}
 }
 root.position.copy(savedRoot);for(const {bone,q} of bones.values())bone.quaternion.copy(q);model.updateWorldMatrix(true,true);
 const tracks=baseClip.tracks.filter(t=>!replace.has(t.name.split('.')[0])).map(t=>t.clone());
 for(const [name,values] of result)tracks.push(new T.QuaternionKeyframeTrack(name+'.quaternion',times,values));
 return new T.AnimationClip(CARTER_CARRY_RUN,baseClip.duration,tracks);
}
