// Wax placement/recall derivative of the already-approved native GroundCast.
// Reuses the actual crouch/contact; excludes the post-contact spell leap.
// No changes to the original clip or other magic.
export function buildWaxPlaceClip(T,source,contact){
 if(!source||!Number.isFinite(contact)||contact<=0||contact>=source.duration)return null;
 const hold=.12,recover=contact*1.18,end=contact+hold+recover;
 const times=[];const samples=Math.ceil(contact*30),recoverySamples=Math.ceil(recover*30);
 for(let i=0;i<=samples;i++)times.push([contact*i/samples,contact*i/samples]);
 times.push([contact+hold,contact]);
 // Smooth leaving the floor and pushing up through the same planted crouch.
 for(let i=1;i<=recoverySamples;i++){
  const u=i/recoverySamples,e=u*u*(3-2*u);
  times.push([contact+hold+recover*u,contact*(1-e)]);
 }
 const tracks=source.tracks.map(track=>{
  const interpolation=track.createInterpolant(),values=[];
  const from=Array.from(interpolation.evaluate(0)),to=Array.from(interpolation.evaluate(contact));
  // The stock clip lifts a leg before AND after its crouching frame.
  // Preserve its exact two endpoints; smoothly blend the authored joint poses
  // instead of replaying the windup kick. Quaternion tracks follow the short arc.
  const q=track.ValueTypeName==='quaternion',qa=q?new T.Quaternion().fromArray(from):null,qb=q?new T.Quaternion().fromArray(to):null,qo=q?new T.Quaternion():null;
  for(const [,nativeTime] of times){const u= nativeTime/contact,e=u*u*(3-2*u);if(q)values.push(...qo.slerpQuaternions(qa,qb,e).toArray());else values.push(...from.map((v,i)=>v+(to[i]-v)*e));}
  // The source may include quaternion tracks; preserve their native constructor and interpolation.
  return new track.constructor(track.name,times.map(r=>r[0]),values,track.getInterpolation());
 });
 return new T.AnimationClip('WaxPlace',end,tracks);
}
