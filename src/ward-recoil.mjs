// A short, additive CC0 upper-body reaction, sampled over the action already
// playing. Does not touch the mixer action, animation lock, feet, HP or root.
import {WARD_RECOIL_SAMPLES} from './ward-recoil-samples.mjs';
export const RECOIL_OPTIONS=Object.freeze({C:{label:'Knockback suave · Quaternius',gain:.115}});
export const APPROVED_RECOIL_OPTION='C'; // user-approved
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function createImpactRecoil(T,actor,{variant=APPROVED_RECOIL_OPTION}={}){
 const saved=new Map(),events=[],up=new T.Vector3(0,1,0),rot=new T.Vector3(),axis=new T.Vector3(),wq=new T.Quaternion(),turn=new T.Quaternion(),deltaQ=new T.Quaternion();
 const bones=new Map();for(const name of Object.keys(WARD_RECOIL_SAMPLES.C.bones)){const b=actor.model.getObjectByName(name);if(b?.isBone)bones.set(name,b);}
 let count=0,last=null,maxAngle=0;
 function trigger({kind='block',direction=null,option=variant}={}){
  if(!RECOIL_OPTIONS[option])option=variant;if(!RECOIL_OPTIONS[option])option='C';
  const data=WARD_RECOIL_SAMPLES[option],dir=direction?.clone?.()??new T.Vector3(0,0,1).applyQuaternion(actor.group.quaternion);
  dir.y=0;if(dir.lengthSq()<1e-6)dir.set(0,0,1).applyQuaternion(actor.group.quaternion);dir.normalize();
  const f=new T.Vector3(0,0,1).applyQuaternion(actor.group.getWorldQuaternion(new T.Quaternion())).setY(0).normalize();
  const yaw=Math.atan2(new T.Vector3().crossVectors(f,dir).y,f.dot(dir));
  // Slight release kick, stronger protected impact. Both are merely visual.
  const duration=kind==='cast'?data.duration*.77:data.duration;
  const e={kind,option,data,age:0,duration,yaw,strength:kind==='cast'?.60:1};
  if(events.length>=2)events.shift();events.push(e);last={kind,option,duration,yaw};count++;
 }
 function restore(){for(const [bone,q] of saved)bone.quaternion.copy(q);saved.clear();}
 function sample(rows,u,out){const i=Math.min(rows.length-2,Math.floor(u*(rows.length-1))),alpha=u*(rows.length-1)-i;return out.set(rows[i][0]+(rows[i+1][0]-rows[i][0])*alpha,rows[i][1]+(rows[i+1][1]-rows[i][1])*alpha,rows[i][2]+(rows[i+1][2]-rows[i][2])*alpha);}
 function advance(dt){for(const e of events)e.age+=Math.max(0,Math.min(.12,dt));for(let i=events.length-1;i>=0;i--)if(events[i].age>=events[i].duration)events.splice(i,1);}
 function apply(dt=0){
  if(!events.length)return;maxAngle=0;advance(dt);
  if(!events.length)return;
  actor.group.updateWorldMatrix(true,true);
  for(const [name,bone] of bones){
   rot.set(0,0,0);
   for(const e of events){const rows=e.data.bones[name];if(!rows)continue;const u=Math.min(1,e.age/e.duration);
    const envelope=smooth(u/.10)*(1-smooth((u-.68)/.32)),gain=RECOIL_OPTIONS[e.option].gain*e.strength*envelope;
    sample(rows,u,axis).multiplyScalar(gain);
    // Map the donor's frontal impulse into the incoming/launch direction
    // relative to the current actor, including hits from the ring's flanks.
    if(Math.abs(e.yaw)>.001){wq.copy(bone.getWorldQuaternion(wq));axis.applyQuaternion(wq);turn.setFromAxisAngle(up,e.yaw);axis.applyQuaternion(turn).applyQuaternion(wq.invert());}
    rot.add(axis);
   }
   const cap=(name==='neck_01'||name==='head')?.085:.105,len=rot.length();if(len<1e-7)continue;
   const a=Math.min(cap,len);saved.set(bone,bone.quaternion.clone());deltaQ.setFromAxisAngle(rot.divideScalar(len),a);bone.quaternion.multiply(deltaQ).normalize();maxAngle=Math.max(maxAngle,a);
  }
  actor.group.updateWorldMatrix(true,true);
 }
 function clear(){restore();events.length=0;}
 return {trigger,restore,apply,advance,clear,get active(){return events.length>0;},inspect:()=>({active:events.length,count,last,maxAngle,variant})};
}
