// Approved B — frontal impulse, extracted from the existing CC0 humanoid
// AttackMelee donor in cdv-mage-v2-lod.glb. Same body blend and timing
// as the audition. It does not replace the casting action, target or projectile.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const BODY=['pelvis','spine_01','spine_02','spine_03','neck_01','head','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r'];
const LEGS=/^(?:thigh|calf|foot)_/;
export function createFrontalDischargePose(T,{actor,mage,releaseAt,total}){
 const donor=actor.actions.get('AttackMelee')?.getClip();if(!donor)return null;
 const tracks=BODY.flatMap(name=>{const bone=mage.socket(actor,name),track=donor.tracks.find(t=>t.name===name+'.quaternion');if(!bone||!track)return [];const sample=track.createInterpolant(),ref=new T.Quaternion().fromArray(sample.evaluate(0)).invert();return [{name,bone,sample,ref}];});
 const marker=mage.motionMarker('AttackMelee','strikes')?.[0]??donor.duration*.28,saved=new Map(),axis=new T.Vector3(1,0,0),world=new T.Quaternion(),parent=new T.Quaternion(),q=new T.Quaternion(),delta=new T.Quaternion(),unit=new T.Quaternion();let savedY=null,age=0,diagnostic=null;
 const update=()=>actor.group.updateWorldMatrix(true,true);
 const remember=b=>{if(b&&!saved.has(b))saved.set(b,b.quaternion.clone());};
 const feet=()=>Math.min(...['foot_l','foot_r','ball_l','ball_r'].map(n=>mage.worldSocket(actor,n)?.y??actor.ground));
 function restore(){
  for(const [b,v] of saved)b.quaternion.copy(v);saved.clear();if(savedY!=null){actor.model.position.y=savedY;savedY=null;}update();
 }
 function worldPitch(b,angle){if(!b||Math.abs(angle)<.00001)return;remember(b);b.getWorldQuaternion(world);b.parent.getWorldQuaternion(parent).invert();q.copy(parent).multiply(delta.setFromAxisAngle(axis,angle)).multiply(world).normalize();b.quaternion.copy(q);b.updateWorldMatrix(false,true);}
 function apply(){
  restore();if(age<0||age>total||!tracks.length)return false;
  const u=age-releaseAt,t=age,run=Math.max(0,Math.min(1,actor.movingCast?.weight??0)),weight=smooth(t/.17)*(1-smooth((t-(total-.26))/.26)),grounded=actor.jumpState?.grounded===true,planted=grounded?1-run:0;
  const j=t<=releaseAt?t/releaseAt*marker:marker+(t-releaseAt)/(total-releaseAt)*(donor.duration-marker);
  const floor=planted>.001?feet():0;let maxAngle=0;
  for(const {name,bone,sample,ref} of tracks){
   const strength=weight*.80*(LEGS.test(name)?planted:name==='pelvis'?1-.65*run:1);
   if(strength<=.001)continue;
   q.copy(ref).multiply(new T.Quaternion().fromArray(sample.evaluate(Math.max(0,Math.min(donor.duration,j)))));if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);
   const angle=2*Math.acos(Math.max(-1,Math.min(1,q.w))),limit=LEGS.test(name)?.22:.40;if(angle>limit)q.copy(unit.identity().slerp(q,limit/angle));
   remember(bone);bone.quaternion.multiply(unit.identity().slerp(q,strength)).normalize();maxAngle=Math.max(maxAngle,Math.min(angle,limit)*strength);
  }
  update();
  // Exactly audition B: a brief forward engagement ending at release,
  // followed by a backward rebound and soft recovery. Local actor heading,
  // not the camera, establishes the pitch axis.
  const build=smooth((t-.19)/.40),forward=smooth((t-.36)/.233)*(1-smooth(u/.14)),settle=u<0?0:smooth(u/.045)*(1-smooth((u-.11)/.40));
  const pitch=.18*forward-.20*settle,hip=(.08*forward-.055*settle)*(1-.65*run),knee=.09*build*(1-smooth(u/.30))*planted;
  axis.set(1,0,0).applyQuaternion(actor.group.quaternion).normalize();
  worldPitch(mage.socket(actor,'pelvis'),hip);worldPitch(mage.socket(actor,'spine_01'),pitch*.70);worldPitch(mage.socket(actor,'spine_02'),pitch*.30);
  for(const side of ['l','r']){worldPitch(mage.socket(actor,'thigh_'+side),-knee*.45);worldPitch(mage.socket(actor,'calf_'+side),knee);}
  // Correct only the visual skeleton's floor contact. Do not add a step,
  // slide, knockback, collision offset or translation to actor physics.
  let correction=0;if(planted>.001){correction=(floor-feet())*planted;savedY=actor.model.position.y;actor.model.position.y+=correction;update();}
  diagnostic={source:'AttackMelee · CC0',marker,age:t,releaseAt,pitch,hip,knee,run,planted,correction,maxDonorAngle:maxAngle};
  return true;
 }
 return {restore,apply,setAge:t=>{age=t;},inspect:()=>diagnostic};
}
