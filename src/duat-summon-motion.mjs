// Original Duat hand choreography fitted to existing CC0 Mesh2Motion /
// KayKit donor stance and rig. No new downloaded animation or motion capture.
// Approved C: vertical tearing gesture.
export const DUAT_CAST=Object.freeze({clip:'DuatTearC',release:.85,total:1.52});
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
export function buildDuatSummonClips(T,model,clips,cloneRig){
 const rig=cloneRig(model),bones=[];rig.traverse(b=>{if(b.isBone)bones.push(b)});rig.updateWorldMatrix(true,true);
 const ref=new Map(bones.map(b=>[b.name,{p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}]));
 const idle=clips.get('SpellReady')??clips.get('BattleIdle'),donor=clips.get('DrainCast')??idle;
 const maps=[idle,donor].map(c=>c.tracks.map(t=>{const [n,prop]=t.name.split('.');return {b:rig.getObjectByName(n),prop,it:t.createInterpolant()};}));
 const upd=()=>rig.updateWorldMatrix(true,true),pt=n=>n.getWorldPosition(new T.Vector3()),node=n=>rig.getObjectByName(n),worldQ=n=>n.getWorldQuaternion(new T.Quaternion());
 function sample(i,t){for(const b of bones){const r=ref.get(b.name);b.position.copy(r.p);b.quaternion.copy(r.q);b.scale.copy(r.s);}for(const {b,prop,it} of maps[i])if(b){const v=it.evaluate(t);if(prop==='quaternion')b.quaternion.fromArray(v).normalize();else b[prop]?.fromArray(v);}upd();}
 function setWorld(b,q){b.quaternion.copy(worldQ(b.parent).invert().multiply(q)).normalize();b.updateWorldMatrix(false,true);}
 function aim(b,c,d){const a=pt(c).sub(pt(b)).normalize(),w=d.clone().sub(pt(b)).normalize();setWorld(b,new T.Quaternion().setFromUnitVectors(a,w).multiply(worldQ(b)));}
 function solve(s,wanted,weight,axes){
  const u=node('upperarm_'+s),el=node('lowerarm_'+s),hand=node('hand_'+s),a=pt(u),b=pt(el),c=pt(hand),l1=a.distanceTo(b),l2=b.distanceTo(c),goal=c.clone().lerp(wanted,weight),dir=goal.clone().sub(a),d=Math.max(.06,Math.min(dir.length(),l1+l2-.008));dir.normalize();
  const along=(l1*l1-l2*l2+d*d)/(2*d),r=Math.sqrt(Math.max(0,l1*l1-along*along)),center=a.clone().addScaledVector(dir,along),side=axes.right.clone().multiplyScalar(s==='r'?-1:1);
  const pole=side.multiplyScalar(.7).addScaledVector(axes.up,-1).addScaledVector(axes.forward,-.10);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  const elbow=center.addScaledVector(pole,r),end=a.clone().addScaledVector(dir,d);
  aim(u,el,elbow);aim(el,hand,end);
  // Maintain an anatomically straight wrist, palm opened rather than twisting.
  const h=worldQ(hand),hy=new T.Vector3(0,1,0).applyQuaternion(h),fore=end.clone().sub(elbow).normalize();
  setWorld(hand,new T.Quaternion().setFromUnitVectors(hy,fore).multiply(h));
 }
 sample(0,Math.min(idle.duration,.2));const idlePose=bones.map(b=>({p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}));
 const spec=DUAT_CAST;{
  const vals=new Map(bones.map(b=>[b.name,{p:[],q:[],s:[]}]));
  const times=Array.from({length:Math.ceil(spec.total*45)+1},(_,n)=>n/Math.ceil(spec.total*45)*spec.total);
  for(const t of times){
   sample(1,Math.min(donor.duration,donor.duration*(.17+.62*Math.min(1,t/spec.release))));
   const active=smooth(t/.22)*(1-smooth((t-spec.release-.24)/Math.max(.1,spec.total-spec.release-.24)));
   for(let k=0;k<bones.length;k++){const b=bones[k],base=idlePose[k];const w=/^(root|pelvis|thigh|calf|foot|ball)/.test(b.name)?0:active*.42;const donor=b.quaternion.clone();b.position.copy(base.p);b.scale.copy(base.s);b.quaternion.copy(base.q).slerp(donor,w);}
   // Preserve the original donor's full planted foot/hip stance. Pull
   // both palms from a pinched central point into two distinct torn edges.
   upd();const l=pt(node('upperarm_l')),r=pt(node('upperarm_r')),center=l.clone().lerp(r,.5),right=l.clone().sub(r).normalize(),up=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,1).applyQuaternion(worldQ(rig)).normalize();
   // Rig faces +Z before actor group heading is applied.
   const axes={right,up,forward};
   const gather=smooth(t/.30),split=smooth((t-spec.release+.11)/.30),w=active*gather;
   for(const side of ['l','r']){
    const sign=side==='l'?1:-1,wide=.31,vertical=.49;
    const x=sign*(.075+(wide-.075)*split),y=-.11+sign*vertical*split+.13,z=.39-.12*split;
    const goal=center.clone().addScaledVector(right,x).addScaledVector(up,y).addScaledVector(forward,z);
    solve(side,goal,w,axes);
   }
   for(const b of bones){const v=vals.get(b.name),q=b.quaternion.clone();if(v.q.length&&q.dot(new T.Quaternion().fromArray(v.q,v.q.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);v.p.push(...b.position.toArray());v.q.push(...q.toArray());v.s.push(...b.scale.toArray());}
  }
  return [new T.AnimationClip(spec.clip,spec.total,bones.flatMap(b=>{const v=vals.get(b.name);return [new T.VectorKeyframeTrack(b.name+'.position',times,v.p),new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,v.q),new T.VectorKeyframeTrack(b.name+'.scale',times,v.s)];})).optimize()];
 }
}
