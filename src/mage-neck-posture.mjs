// A shared, clip-space correction for the V2 mage's forward neck and lowered
// gaze. Only the authored neck/head rotation curves are changed; the skeleton,
// mesh, contact markers, body anticipation and limb animation stay intact.
// Angles are conservative parent-local sagittal offsets (degrees).
// Ground reaches, reactions and aerial somersaults keep their authored tucks.
const POSTURE=Object.freeze({
  Idle:[-20,10],
  BattleIdle:[-22,10],
  WeaponGuardLow:[-22,10],
  SpellReady:[-11,7],
  StaffReady:[-17,12],
  CarterSprint:[-27,18],
  CarterSprintStaff:[-27,18],
  MageNativeStaffRun:[-23,11],
  Run:[-23,11],
  Walk:[-17,9],
  AttackMelee:[-9,4],
  AttackMeleeAlt:[-9,4],
  AttackStaff:[-11,5],
  AttackSword:[-9,4],
  Ward:[-9,4],
  Cast_Enter:[-8,4],
  Cast:[-8,4],
  Cast_Exit:[-8,4],
});

export function alignMageNeck(T,clip){
  const angles=POSTURE[clip.name];if(!angles)return clip;
  const targets=new Map([['neck_01.quaternion',angles[0]],['head.quaternion',angles[1]]]);
  const tracks=clip.tracks.filter(t=>targets.has(t.name));
  if(!tracks.length)return clip;
  const adjusted=clip.clone(),axis=new T.Vector3(1,0,0),q=new T.Quaternion(),offset=new T.Quaternion(),previous=new T.Quaternion();
  for(const track of adjusted.tracks){
    if(!targets.has(track.name))continue;
    offset.setFromAxisAngle(axis,T.MathUtils.degToRad(targets.get(track.name)));
    for(let i=0;i<track.values.length;i+=4){
      q.fromArray(track.values,i).premultiply(offset).normalize();
      if(i&&previous.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);
      q.toArray(track.values,i);previous.copy(q);
    }
  }
  return adjusted;
}
