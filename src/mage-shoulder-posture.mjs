// The mage's two relaxed guards used a retracted scapula and (in the neutral
// idle) elbows trailing behind the ribs. Keep the animated gesture and all
// action markers intact; apply only small parent-local anatomical offsets to
// the neutral and hands-free battle idle clips. No run, weapon, jump or cast
// clip is modified, and the original skeleton, skin and attachments stay put.
export function alignMageShoulders(T,clip){
 if(!['Idle','BattleIdle'].includes(clip.name))return clip;
 const c=clip.clone(),q=new T.Quaternion(),off=new T.Quaternion(),prev=new T.Quaternion();
 const neutral=clip.name==='Idle',cap=neutral?12:10;
 for(const track of c.tracks){
  const m=track.name.match(/^(clavicle|upperarm)_([lr])\.quaternion$/);if(!m)continue;
  const left=m[2]==='l';
  if(m[1]==='clavicle'){
   // Parent-local up: rotate the scapula forward symmetrically.
   off.setFromAxisAngle(new T.Vector3(0,1,0),T.MathUtils.degToRad(left?-cap:cap));
  }else if(neutral){
   // World lateral and sagittal axes expressed in each clavicle's local
   // rest basis. Bring both elbows beside the ribcage, not into the chest.
   const lateral=new T.Vector3(.23,left?.971:-.971,left?.059:-.059).normalize();
   const sagittal=new T.Vector3(left?.973:-.973,-.229,-.017).normalize();
   off.setFromAxisAngle(lateral,T.MathUtils.degToRad(-11));
   off.premultiply(new T.Quaternion().setFromAxisAngle(sagittal,T.MathUtils.degToRad(left?-4:4)));
  }else continue;
  for(let i=0;i<track.values.length;i+=4){
   q.fromArray(track.values,i).premultiply(off).normalize();
   if(i&&prev.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);
   q.toArray(track.values,i);prev.copy(q);
  }
 }
 return c;
}
