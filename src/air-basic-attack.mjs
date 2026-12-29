// Three distinct gusts: exact approved Earth E2 right/left/right overhand
// throws, and native sword combo three contacts when holding a staff.
export const AIR_BASIC=Object.freeze({id:'air-basic',damage:2.6,cost:3,range:20,speed:18,push:.54,pushSeconds:.28});
import {EARTH_THROW_MARKS,EARTH_THROW_DURATION} from './mage-earth-triple-throw.mjs';
export const AIR_BASIC_CLIP='AirTripleGust';
export const AIR_GUST_MARKS=EARTH_THROW_MARKS;
export const AIR_GUST_DURATION=EARTH_THROW_DURATION;
export const AIR_GUST_HANDS=Object.freeze(['hand_r','hand_l','hand_r']);
export function buildAirTripleGust(T,earth){if(!earth)throw Error('Earth E2 motion unavailable');const c=earth.clone();c.name=AIR_BASIC_CLIP;return c;}
export function gustDisplacement(age,dt,duration=AIR_BASIC.pushSeconds){
 const a=Math.max(0,Math.min(1,age/duration)),b=Math.max(0,Math.min(1,(age+dt)/duration));
 const smooth=x=>x*x*(3-2*x);return smooth(b)-smooth(a);
}

export const AIR_BASIC_STAFF_CLIP='AirTripleStaffGust';
// Right and left side strike windows from the ACTUAL native sword clip,
// selected after measuring the staff tip in the fitted wrist frame. Three
// true lateral swings, with brief continuous pose blends between source
// windows. The second native full-sword low stroke is omitted: it would
// scrape the floor with a long staff.
export const AIR_STAFF_MARKS=Object.freeze([.32,.88,1.52]);
export function buildAirStaffGust(T,donor){
 if(!donor)throw Error('Native sword-combo unavailable');
 const duration=1.85,times=Array.from({length:112},(_,i)=>i/111*duration).concat(AIR_STAFF_MARKS).sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>1e-5);
 const lerp=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u)),smooth=u=>T.MathUtils.smoothstep(u,0,1);
 const sample=t=>{
  if(t<=.32)return [lerp(0,.36,t/.32),0,0];
  if(t<=.42)return [lerp(.36,.44,(t-.32)/.10),0,0];
  if(t<=.65)return [.44,1.10,smooth((t-.42)/.23)];
  if(t<=.88)return [lerp(1.10,1.24,(t-.65)/.23),0,0];
  if(t<=.99)return [lerp(1.24,1.30,(t-.88)/.11),0,0];
  if(t<=1.20)return [1.30,.12,smooth((t-.99)/.21)];
  if(t<=1.52)return [lerp(.12,.36,(t-1.20)/.32),0,0];
  if(t<=1.60)return [lerp(.36,.44,(t-1.52)/.08),0,0];
  return [.44,0,smooth((t-1.60)/.25)];
 };
 const tracks=donor.tracks.map(track=>{
  const it=track.createInterpolant(),size=track.getValueSize(),quat=track.name.endsWith('.quaternion'),values=[];
  for(const t of times){const [a,b,w]=sample(t),first=Array.from(it.evaluate(a)),next=w>0?Array.from(it.evaluate(b)):first;
   if(quat){const q=new T.Quaternion().fromArray(first).slerp(new T.Quaternion().fromArray(next),w);if(values.length&&q.dot(new T.Quaternion().fromArray(values,values.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);values.push(...q.toArray());}
   else for(let i=0;i<size;i++)values.push(first[i]+(next[i]-first[i])*w);
  }
  return new track.constructor(track.name,times,values);
 });
 return new T.AnimationClip(AIR_BASIC_STAFF_CLIP,duration,tracks).optimize();
}
