// Native fitted Mesh2Motion Run playback. Unlike the retired Carter
// retarget, the source is the exact full 66-joint animation embedded in
// the mage GLB; authored body/hip/leg positions, rotations and scales.
export const HUMAN_RUN_SPEED=5.6,HUMAN_RUN_STRIDE_PACE=5.6;
export const HUMAN_RUN='Run',HUMAN_RUN_STAFF='MageNativeStaffRun';
export const RUN_CARRY_PALM=[0,.072,.018],RUN_CARRY_AXIS=[-1,0,0];
export function buildNativeStaffRun(T,model,baseClip){
 const all=new Map();model.traverse(b=>{if(b.isBone)all.set(b.name,b);});
 model.updateWorldMatrix(true,true);
 const saved=new Map([...all].map(([n,b])=>[n,{p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}]));
 const mapped=baseClip.tracks.flatMap(track=>{const [name,prop]=track.name.split('.'),bone=all.get(name);return bone? [{bone,prop,eval:track.createInterpolant()}]:[];});
 const names=['upperarm_r','lowerarm_r','hand_r'],replace=new Map(names.map(name=>[name,[]]));
 const frames=Math.round(baseClip.duration*60),times=Array.from({length:frames+1},(_,i)=>i*baseClip.duration/frames);
 const Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),modelQ=model.getWorldQuaternion(new T.Quaternion()),world=new T.Quaternion(),local=new T.Quaternion(),invParent=new T.Quaternion(),delta=new T.Quaternion();
 const dir=(x,y,z)=>new T.Vector3(x,y,z).normalize(),inWorld=d=>d.applyQuaternion(modelQ);
 function setWorld(b,q){b.parent.getWorldQuaternion(invParent).invert();b.quaternion.copy(invParent).multiply(q).normalize();b.updateWorldMatrix(false,true);}
 function aim(b,d){b.getWorldQuaternion(world);delta.setFromUnitVectors(Y.clone().applyQuaternion(world).normalize(),d);world.premultiply(delta);setWorld(b,world);}
 for(let i=0;i<times.length;i++){
  const t=times[i];
  for(const {bone,prop,eval:it} of mapped){const value=it.evaluate(t);if(prop==='quaternion')bone.quaternion.fromArray(value).normalize();else bone[prop]?.fromArray(value);}
  model.updateWorldMatrix(true,true);
  const phase=t/baseClip.duration*Math.PI*2,osc=Math.sin(phase),lift=Math.cos(phase*2);
  aim(all.get('upperarm_r'),inWorld(dir(-.22,-.95,-.12+.05*osc)));
  aim(all.get('lowerarm_r'),inWorld(dir(-.10,-.27+.025*lift,.96)));
  const shaft=dir(.07,.72,.69+.02*osc),hx=shaft.clone().negate(),hy=Z.clone().addScaledVector(hx,-Z.dot(hx)).normalize(),hz=hx.clone().cross(hy).normalize();
  world.setFromRotationMatrix(new T.Matrix4().makeBasis(hx,hy,hz)).premultiply(modelQ).normalize();setWorld(all.get('hand_r'),world);
  for(const [name,values] of replace){local.copy(all.get(name).quaternion);if(values.length&&local.dot(new T.Quaternion().fromArray(values,values.length-4))<0)local.set(-local.x,-local.y,-local.z,-local.w);values.push(...local.toArray());}
 }
 for(const [n,b] of all){const x=saved.get(n);b.position.copy(x.p);b.quaternion.copy(x.q);b.scale.copy(x.s);}model.updateWorldMatrix(true,true);
 const tracks=baseClip.tracks.filter(t=>!names.some(n=>t.name===n+'.quaternion')).map(t=>t.clone());
 for(const [name,values] of replace)tracks.push(new T.QuaternionKeyframeTrack(name+'.quaternion',times,values));
 return new T.AnimationClip(HUMAN_RUN_STAFF,baseClip.duration,tracks);
}
