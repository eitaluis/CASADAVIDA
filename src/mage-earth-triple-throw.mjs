// Three hand throws composed from the existing licensed native Overhand
// Throw (ThrowStaff). No prop required. Mirror the complete skeletal pose
// anatomically for the left throw, retaining the exact target rig lengths.
export const EARTH_THROW_CLIP='EarthTripleThrow';
export const EARTH_THROW_MARKS=Object.freeze([.67,1.37,2.07]);
export const EARTH_THROW_DURATION=2.46,EARTH_RISE_LEAD=.31;
export function buildEarthTripleThrow(T,model,clips,cloneRig){
 const rig=cloneRig(model),source=clips.get('ThrowStaff'),idle=clips.get('SpellReady');
 if(!source||!idle)throw Error('Earth throw bank clips unavailable');
 const bones=[];rig.traverse(b=>{if(b.isBone)bones.push(b);});rig.updateWorldMatrix(true,true);
 const modelQ=rig.getWorldQuaternion(new T.Quaternion()),invModel=modelQ.clone().invert();
 const rest=new Map(bones.map(b=>[b.name,{p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone(),w:invModel.clone().multiply(b.getWorldQuaternion(new T.Quaternion()))}]));
 const mapped=c=>c.tracks.map(t=>{const [n,prop]=t.name.split('.');return {b:rig.getObjectByName(n),prop,it:t.createInterpolant()};});
 const maps=[mapped(source),mapped(idle)],snapshot=()=>bones.map(b=>({p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}));
 function sample(clip,t){for(const b of bones){const r=rest.get(b.name);b.position.copy(r.p);b.quaternion.copy(r.q);b.scale.copy(r.s);}for(const {b,prop,it} of maps[clip])if(b){const v=it.evaluate(t);if(prop==='quaternion')b.quaternion.fromArray(v).normalize();else b[prop]?.fromArray(v);}rig.updateWorldMatrix(true,true);}
 function mirror(){
  const poses=new Map(bones.map(b=>[b.name,invModel.clone().multiply(b.getWorldQuaternion(new T.Quaternion()))]));
  // Symmetric reflection in the model's sagittal plane, not an arbitrary
  // quaternion sign swap in unrelated left/right joint bases.
  for(const b of bones){const name=b.name,twin=/_r$/.test(name)?name.replace(/_r$/,'_l'):/_l$/.test(name)?name.replace(/_l$/,'_r'):name,src=rest.has(twin)?twin:name;
   const d=poses.get(src).clone().multiply(rest.get(src).w.clone().invert());d.set(d.x,-d.y,-d.z,d.w);
   b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(modelQ).multiply(d).multiply(rest.get(name).w)).normalize();
   if(name==='root'||name==='pelvis')b.position.x=2*rest.get(name).p.x-b.position.x;
   b.updateWorldMatrix(false,true);
  }
 }
 sample(1,.40);const ready=snapshot(),values=new Map(bones.map(b=>[b.name,{p:[],q:[],s:[]}]));
 const times=Array.from({length:Math.ceil(EARTH_THROW_DURATION*60)+1},(_,i)=>i/Math.ceil(EARTH_THROW_DURATION*60)*EARTH_THROW_DURATION).concat(EARTH_THROW_MARKS).sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>1e-6);
 for(const t of times){const rel=t-.36,index=Math.floor(rel/.70),local=rel-index*.70;
  if(index<0||index>=3){sample(1,.40);}
  else{
   const nativeMarker=.367,time=local<=.31?nativeMarker*local/.31:nativeMarker+(source.duration-nativeMarker)*(local-.31)/.39;
   sample(0,Math.min(source.duration,time));if(index===1)mirror();
   const w=T.MathUtils.smoothstep(Math.min(local/.085,(.70-local)/.095,1),0,1);
   for(let i=0;i<bones.length;i++){const b=bones[i],r=ready[i];b.position.lerp(r.p,1-w);b.quaternion.slerp(r.q,1-w);b.scale.lerp(r.s,1-w);}
  }
  for(const b of bones){const v=values.get(b.name),q=b.quaternion.clone();if(v.q.length&&q.dot(new T.Quaternion().fromArray(v.q,v.q.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);v.p.push(...b.position.toArray());v.q.push(...q.toArray());v.s.push(...b.scale.toArray());}
 }
 const tracks=bones.flatMap(b=>{const v=values.get(b.name);return [new T.VectorKeyframeTrack(b.name+'.position',times,v.p),new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,v.q),new T.VectorKeyframeTrack(b.name+'.scale',times,v.s)];});
 return new T.AnimationClip(EARTH_THROW_CLIP,EARTH_THROW_DURATION,tracks).optimize();
}
