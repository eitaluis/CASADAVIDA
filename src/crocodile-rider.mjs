// Fitted riding pose for the existing wide crocodile. The source animation
// bank supplies the idle, landing and take-off; this bespoke seated clip keeps
// the native limb lengths and places hands/legs along the dorsal flanks.
export const CROC_RIDE=Object.freeze({seatForward:.81,seatSurface:1.19,rootHeight:.45,boardWidth:.80,boardLength:.85,remountDelay:1.35,doubleTap:.55});
export function buildCrocodileRider(T,model,base){
 const map=new Map();model.traverse(b=>{if(b.isBone)map.set(b.name,b);});
 const saved=[...map.values()].map(b=>[b,b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
 const mapped=base.tracks.flatMap(t=>{const [n,p]=t.name.split('.');const bone=map.get(n);return bone?[{bone,p,it:t.createInterpolant()}]:[];});
 const duration=1.2,times=Array.from({length:73},(_,i)=>i*duration/72),tracks=new Map();
 const names=['pelvis','spine_01','spine_02','spine_03','neck_01','head',...['l','r'].flatMap(s=>['thigh','calf','foot','upperarm','lowerarm','hand'].map(n=>n+'_'+s))];
 for(const n of names)if(map.has(n))tracks.set(n,[]);
 const Y=new T.Vector3(0,1,0),world=new T.Quaternion(),parent=new T.Quaternion();
 function aim(n,dir){const b=map.get(n);if(!b)return;b.getWorldQuaternion(world);const target=new T.Vector3(...dir).normalize().applyQuaternion(model.getWorldQuaternion(new T.Quaternion()));const prev=Y.clone().applyQuaternion(world);world.premultiply(new T.Quaternion().setFromUnitVectors(prev,target)).normalize();b.parent.getWorldQuaternion(parent).invert();b.quaternion.copy(parent).multiply(world).normalize();b.updateWorldMatrix(false,true);}
 for(let i=0;i<times.length;i++){
  for(const {bone,p,it} of mapped){const a=it.evaluate(0);bone[p]?.fromArray(a);}
  model.updateWorldMatrix(true,true);
  const osc=Math.sin(times[i]*Math.PI*2/duration);
  aim('pelvis',[0,1,.035]);aim('spine_01',[0,1,.30]);aim('spine_02',[0,1,.37]);aim('spine_03',[0,1,.22]);aim('neck_01',[0,1,.06]);aim('head',[0,1,.02]);
  for(const [s,sign] of [['l',1],['r',-1]]){
   aim('thigh_'+s,[sign*.93,-.14,.34]);aim('calf_'+s,[sign*.79,-.56,-.23]);aim('foot_'+s,[sign*.17,-.10,.98]);
   aim('upperarm_'+s,[sign*.42,-.80,.46+osc*.025]);aim('lowerarm_'+s,[sign*.22,-.62,.75+osc*.012]);
   aim('hand_'+s,[sign*.08,-.18,.98]);
  }
  for(const [name,values] of tracks){const q=map.get(name).quaternion.clone();if(values.length&&q.dot(new T.Quaternion().fromArray(values,values.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);values.push(...q.toArray());}
 }
 for(const [b,p,q,s] of saved){b.position.copy(p);b.quaternion.copy(q);b.scale.copy(s);}model.updateWorldMatrix(true,true);
 const others=base.tracks.filter(t=>!tracks.has(t.name.split('.')[0])||!t.name.endsWith('.quaternion')).map(t=>{const v=t.createInterpolant().evaluate(0);return new t.constructor(t.name,[0,duration],[...v,...v]);});
 for(const [n,v] of tracks)others.push(new T.QuaternionKeyframeTrack(n+'.quaternion',times,v));
 return new T.AnimationClip('CrocRider',duration,others);
}
