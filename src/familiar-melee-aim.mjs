// Preserve the original Carter punch/kick timing. A local two-bone aim layer
// adapts only the limb being thrown to a nearby familiar, avoiding fake hits
// or new stomp animations when the player fights a small creature.
export const isStaffFamiliar=t=>t?.familiarForm==='leopard'||t?.familiarForm==='giant-kite';
export const familiarZones=t=>t?.contactZones?.length?t.contactZones:(t?.chest?[{id:'body',point:t.chest,radius:t.contactRadius??.28}]:[]);
export const familiarMeleeReach=(t,feet)=>!!(isStaffFamiliar(t)&&feet&&familiarZones(t).some(z=>Math.hypot(z.point.x-feet.x,z.point.z-feet.z)<=1.40&&z.point.y>=feet.y-.1&&z.point.y<=feet.y+2.10));
export function nearestFamiliarZone(t,limb){return familiarZones(t).reduce((best,z)=>!best||z.point.distanceTo(limb)-z.radius<best.point.distanceTo(limb)-best.radius?z:best,null);}
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=sat(x);return x*x*(3-2*x);};
export function createFamiliarMeleeAim(T,actor,{target,marks,contacts}){
 const saved=new Map(),root=actor.group,model=actor.model;
 const bone=n=>model.getObjectByName(n),v=()=>new T.Vector3(),q=()=>new T.Quaternion();
 const world=b=>b.getWorldPosition(v());
 function remember(b){if(b&&!saved.has(b))saved.set(b,b.quaternion.clone());}
 function restore(){for(const [b,z] of saved)b.quaternion.copy(z);saved.clear();root.updateWorldMatrix(true,true);}
 function rotate(b,axis,angle){remember(b);const parent=b.parent.getWorldQuaternion(q());b.quaternion.premultiply(parent.clone().invert().multiply(q().setFromAxisAngle(axis,angle)).multiply(parent));b.updateWorldMatrix(true,true);}
 function align(b,from,to,weight){if(!b||from.lengthSq()<1e-8||to.lengthSq()<1e-8)return;remember(b);const d=q().setFromUnitVectors(from.normalize(),to.normalize()),p=b.parent.getWorldQuaternion(q());b.quaternion.premultiply(p.clone().invert().multiply(q().slerp(d,weight)).multiply(p));b.updateWorldMatrix(true,true);}
 let last=null;
 function apply(age){
  restore();const t=target();if(!isStaffFamiliar(t)||!t.chest)return;
  let index=-1,w=0;for(let i=0;i<marks.length;i++){const delta=age-marks[i],value=smooth(1-Math.abs(delta)/(delta<0?.13:.16));if(value>w){w=value;index=i;}}
  if(index<0||w<.001){last=null;return;}
  const side=contacts[index]?.limb?.endsWith('_l')?'l':'r',leg=contacts[index]?.limb?.startsWith('calf');
  const a=bone((leg?'thigh_':'upperarm_')+side),b=bone((leg?'calf_':'lowerarm_')+side),c=bone((leg?'foot_':'hand_')+side);
  if(!a||!b||!c)return;
  const origin=root.getWorldPosition(v()),shoulder=world(a);
  const candidates=familiarZones(t).filter(z=>Math.hypot(z.point.x-origin.x,z.point.z-origin.z)<=1.55&&z.point.y-origin.y<=2.18&&z.point.y-origin.y>=-.05);
  const contactZone=nearestFamiliarZone({...t,contactZones:candidates},shoulder);
  if(!contactZone||!candidates.length)return;
  const contact=contactZone.point,flat=new T.Vector3(contact.x-origin.x,0,contact.z-origin.z);
  if(flat.length()>1.55||contact.y-origin.y>2.18||contact.y-origin.y<-.05)return;
  flat.normalize();const axis=new T.Vector3(0,1,0).cross(flat).normalize(),height=contact.y-origin.y;
  // For the cat the torso follows the downward punch; for the bird it opens
  // upward. Feet are not shifted and the arm keeps its native elbow pole.
  if(!leg){const tilt=height<.85?.34:height>1.3?-.16:0;for(const [n,f] of [['spine_01',.45],['spine_02',.35],['spine_03',.20]]){const k=bone(n);if(k&&tilt)rotate(k,axis,tilt*w*f);}}
  const p=world(a),mid=world(b),end=world(c),len1=mid.distanceTo(p),len2=end.distanceTo(mid);
  if(len1<.025||len2<.025)return;
  const desired=contact.clone().addScaledVector(flat,-Math.min(.18,contactZone.radius??.25));
  const d=desired.clone().sub(p),dist=d.length(),length=Math.max(Math.abs(len1-len2)+.005,Math.min(dist,len1+len2-.005)),dir=d.normalize();
  const along=(len1*len1+length*length-len2*len2)/(2*length),h=Math.sqrt(Math.max(0,len1*len1-along*along));
  const elbowPole=mid.clone().sub(p).addScaledVector(dir,-mid.clone().sub(p).dot(dir));
  if(elbowPole.lengthSq()<1e-6)elbowPole.crossVectors(dir,axis);elbowPole.normalize();
  const joint=p.clone().addScaledVector(dir,along).addScaledVector(elbowPole,h),tip=p.clone().addScaledVector(dir,length);
  align(a,mid.clone().sub(p),joint.clone().sub(p),w);
  const now=world(b),foot=world(c);align(b,foot.clone().sub(now),tip.clone().sub(now),w);
  root.updateWorldMatrix(true,true);last={limb:c.name,index,weight:w,contact:world(c).toArray(),desired:desired.toArray(),gap:world(c).distanceTo(desired),target:t.id,zone:contactZone.id};
 }
 return {apply,restore,inspect:()=>last};
}
