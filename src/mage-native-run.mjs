// Native fitted Mesh2Motion Run playback. Unlike the retired Carter
// retarget, the source is the exact full 66-joint animation embedded in
// the mage GLB; authored body/hip/leg positions, rotations and scales.
export const HUMAN_RUN_SPEED=5.6,HUMAN_RUN_STRIDE_PACE=5.6;
export const HUMAN_RUN='CarterSprint',HUMAN_RUN_STAFF='CarterSprintStaff';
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

// Native source has open right-leg endpoint (8.3°, 14.9°, 6.6°). Repair
// that loop without altering the animation's duration or its internal poses.
// A periodic cubic resample retains internal authored key poses and replaces
// the discontinuous piecewise-linear velocity with a continuous tangent.
export function continuousNativeRun(T,clip,{only=null}={}){
 const tracks=clip.tracks.map(track=>{
  if(only&&!only.has(track.name))return track.clone();
  const size=track.getValueSize(),quat=track.ValueTypeName==='quaternion';
  if(track.times.length<4||(!quat&&track.ValueTypeName!=='vector'))return track.clone();
  const count=track.times.length-1,period=clip.duration;
  if(Math.abs(track.times[count]-period)>1e-4||Math.abs(track.times[0])>1e-4)return track.clone();
  const samples=Array.from({length:count+1},(_,i)=>Array.from(track.values.subarray(i*size,(i+1)*size)));
  const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
  const match=(a,b)=>quat&&dot(a,b)<0?a.map(x=>-x):a;
  const unit=a=>quat?new T.Quaternion().fromArray(a).normalize().toArray():a;
  for(let i=1;i<=count;i++)samples[i]=match(samples[i],samples[i-1]);
  let first=samples[0],last=match(samples[count],first);
  const center=quat?new T.Quaternion().fromArray(first).slerp(new T.Quaternion().fromArray(last),.5).toArray():first.map((x,i)=>(x+last[i])*.5);
  // Only the first and last three 30Hz intervals are affected by endpoint
  // correction; smooth cosine weight is zero at the boundary of that window.
  const width=Math.min(3,Math.floor(count/3));
  for(let i=0;i<=width;i++){
   const w=.5*(1+Math.cos(Math.PI*i/width));
   for(const [index,end] of [[i,first],[count-i,last]]){
    if(quat){const delta=new T.Quaternion().fromArray(end).invert().multiply(new T.Quaternion().fromArray(center));
      const weight=new T.Quaternion().slerp(delta,w);
      samples[index]=new T.Quaternion().fromArray(samples[index]).multiply(weight).normalize().toArray();
    }else samples[index]=samples[index].map((x,k)=>x+(center[k]-end[k])*w);
   }
  }
  samples[0]=center;samples[count]=center.slice();
  if(track.name==='pelvis.position'){
   // The root has a fixed -90° X rotation; pelvis-local Y is the model's
   // fore/aft axis. Keep its original average, not an artificial bob.
   // Side-to-side local X and vertical local Z are left authored.
   const fore=samples.slice(0,count).reduce((sum,p)=>sum+p[1],0)/count;
   for(const p of samples)p[1]=fore;
  }
  const n=Math.round(period*120),times=Array.from({length:n+1},(_,i)=>period*i/n),out=[];
  const basis=(p0,p1,p2,p3,t)=>p1.map((x,k)=>.5*((2*x)+(-p0[k]+p2[k])*t+(2*p0[k]-5*x+4*p2[k]-p3[k])*t*t+(-p0[k]+3*x-3*p2[k]+p3[k])*t*t*t));
  for(let i=0;i<=n;i++){
   const frame=i/n*count,k=Math.floor(frame)%count,t=frame-Math.floor(frame);
   const a=samples[k],b=match(samples[(k+1)%count],a),before=match(samples[(k+count-1)%count],a),after=match(samples[(k+2)%count],b);
   let value=unit(basis(before,a,b,after,t));
   if(quat&&out.length)value=match(value,out.slice(-4));
   out.push(...value);
  }
  const type=quat?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
  return new type(track.name,times,out);
 });
 return new T.AnimationClip(clip.name,clip.duration,tracks);
}
