// Exact Casa Brooklyn CC0 carter-lmun/wrap_shabti source. Refit the 21
// bandaging samples onto this skeleton, with Brooklyn's .11s preparation,
// .76s release and 1.03s recovery. Keep the mage's feet/root player-driven.
import {buildZ5Upper,Z5_MAP} from './quake-brace-gesture.mjs';
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export const LMUN_WRAP={clip:'LmunWrapShabti',release:.76,total:1.03};
export function buildLmunWrap(T,model,pack,idle){
 const donor=buildZ5Upper(T,model,pack),times=Array.from({length:32},(_,i)=>i*LMUN_WRAP.total/31),tracks=[];
 for(const track of donor.tracks){
  const src=track.name.split('.')[0],name=Z5_MAP[src];if(!name||!/(Shoulder|Arm|Hand)/.test(src))continue;
  const donorInterp=track.createInterpolant(),idleTrack=idle?.tracks.find(t=>t.name===name+'.quaternion'),idleInterp=idleTrack?.createInterpolant(),fallback=model.getObjectByName(name).quaternion;
  const vals=[];for(const t of times){const w=smooth(t/.18)*(1-smooth((t-.80)/.23)),u=Math.max(0,Math.min(1,(t-.11)/.65))*donor.duration;const q=idleInterp?new T.Quaternion().fromArray(idleInterp.evaluate(.42)):fallback.clone();q.slerp(new T.Quaternion().fromArray(donorInterp.evaluate(u)),w).normalize();if(vals.length&&q.dot(new T.Quaternion().fromArray(vals,vals.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);vals.push(...q.toArray());}
  tracks.push(new T.QuaternionKeyframeTrack(name+'.quaternion',times,vals));
 }
 // The original Brooklyn wrapping pose uses a slight torso incline while
 // the hands are near the chest; preserve the idle legs, neck and balance.
 for(const name of ['spine_01','spine_02','spine_03','neck_01','head']){const track=idle?.tracks.find(t=>t.name===name+'.quaternion'),interp=track?.createInterpolant();if(!interp)continue;const vals=[];for(const t of times){const q=new T.Quaternion().fromArray(interp.evaluate(.42));if(name==='spine_02')q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.105*smooth(t/.18)*(1-smooth((t-.80)/.23))));vals.push(...q.toArray());}tracks.push(new T.QuaternionKeyframeTrack(name+'.quaternion',times,vals));}
 return new T.AnimationClip(LMUN_WRAP.clip,LMUN_WRAP.total,tracks);
}
