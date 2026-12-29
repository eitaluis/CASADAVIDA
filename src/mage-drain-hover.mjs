// Casa da Vida: purely visual spell lift, not Air flight or jump authority.
// Existing native AirHover lower-body sample only; never write pelvis/spine/arms.
// First ordinary jump measured at 60 ticks/s: 1.21022m. Approved spell
// levitation visual height is ~twice that apex, not the physical jump.
export const DRAIN_HOVER_APEX=2.50;
export function createDrainHover(T,actor,clip,{reduced=false}={}){
 const tracks=clip.tracks.flatMap(t=>{
  if(!/^(thigh|calf|foot|ball)_[lr]\.quaternion$/.test(t.name))return [];
  const node=actor.model.getObjectByName(t.name.split('.')[0]);
  return node?[{node,interp:t.createInterpolant(),saved:new T.Quaternion()}]:[];
 });
 const q=new T.Quaternion();
 let phase=0,progress=0,mix=0,lift=0,applied=false,active=false;
 const smooth=x=>x*x*(3-2*x);
 function restore(){if(applied){for(const t of tracks)t.node.quaternion.copy(t.saved);applied=false;}}
 function step(dt,enabled){
  active=!!enabled;
  if(active&&progress===0)phase=0;
  progress=Math.max(0,Math.min(1,progress+dt/(active?.76:.68)*(active?1:-1)));
  mix=smooth(progress);
  if(progress>0)phase=(phase+dt*.78)%clip.duration;
  lift=mix*(DRAIN_HOVER_APEX+(reduced?0:.016*Math.sin(phase/clip.duration*Math.PI*2)));
  return lift;
 }
 function apply(){
  if(mix<=0||!tracks.length||(!active&&!actor.jumpState.grounded))return;
  // Hit/defeat animations own the limbs as soon as a spell is interrupted.
  if(!active&&actor.current!==actor.idleClip&&actor.current!=='DrainCast')return;
  for(const t of tracks){t.saved.copy(t.node.quaternion);t.node.quaternion.slerp(q.fromArray(t.interp.evaluate(phase)),mix);}
  applied=true;
 }
 return {restore,step,apply,get lift(){return lift;},inspect:()=>({active,mix,lift,phase,tracks:tracks.length})};
}
