// Re-times the existing CC0 native Overhand Throw-derived E2 motion into
// three distinct chest-draw → throw cycles. The staff is kept in the right
// hand while the left arm draws and throws from the same chest necklace.
export const ANIMAL_AMULET_CLIP='AnimalAmuletTripleThrow',ANIMAL_AMULET_STAFF_CLIP='AnimalAmuletTripleStaff',ANIMAL_AMULET_MARKS=Object.freeze([.84,1.84,2.84]),ANIMAL_AMULET_DRAW_MARKS=Object.freeze([.32,1.32,2.32]),ANIMAL_AMULET_DURATION=3.27;
export const animalThrowSide=(index,staff=false)=>staff?'hand_l':index%2?'hand_l':'hand_r';
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function buildAnimalAmuletThrow(T,donor,staff=false,guard=null){
 if(!donor)throw Error('Native throw bank unavailable');
 const frames=Array.from({length:Math.ceil(ANIMAL_AMULET_DURATION*60)+1},(_,i)=>i/Math.ceil(ANIMAL_AMULET_DURATION*60)*ANIMAL_AMULET_DURATION).concat(ANIMAL_AMULET_MARKS,ANIMAL_AMULET_DRAW_MARKS).sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>1e-5);
 const times=t=>{const index=Math.floor((t-.10)),u=t-.10-index;if(index<0||index>2)return .20;const start=.36+(staff?1:index)*.70;return u<.38?start+(.08*u/.38):u<.74?start+.08+(.23*(u-.38)/.36):start+.31+.39*clamp((u-.74)/.26);};
 const tracks=donor.tracks.map(tr=>{const it=tr.createInterpolant(),values=[],guardTrack=staff&&/^(clavicle_r|upperarm_r|lowerarm_r|hand_r)\.quaternion$/.test(tr.name)?guard?.tracks.find(x=>x.name===tr.name)?.createInterpolant():null,quat=tr.name.endsWith('.quaternion');
  for(const t of frames){const data=guardTrack?guardTrack.evaluate(Math.min(.4,guard.duration)):it.evaluate(times(t));
   if(quat){let q=new T.Quaternion().fromArray(data).normalize();if(values.length&&q.dot(new T.Quaternion().fromArray(values,values.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);values.push(...q.toArray());}else values.push(...Array.from(data));}
  return new tr.constructor(tr.name,frames,values);
 });return new T.AnimationClip(staff?ANIMAL_AMULET_STAFF_CLIP:ANIMAL_AMULET_CLIP,ANIMAL_AMULET_DURATION,tracks).optimize();
}
export function animalDrawWindow(age,index){const local=age-index;return {weight:smooth((local-.10)/.18)*(1-smooth((local-.44)/.25)),held:local>=.32-1e-7&&local<.84-1e-7};}
export function fitAmuletDraw(T,{actor,mage,side,target,weight}){
 if(!target||weight<.002)return;
 const suffix=side.endsWith('_l')?'l':'r',upper=mage.socket(actor,'upperarm_'+suffix),lower=mage.socket(actor,'lowerarm_'+suffix),wrist=mage.socket(actor,side);if(!upper||!lower||!wrist)return;
 const p=b=>b.getWorldPosition(new T.Vector3()),q=b=>b.getWorldQuaternion(new T.Quaternion()),set=(b,v,w)=>{b.quaternion.slerp(q(b.parent).invert().multiply(v),w).normalize();b.updateWorldMatrix(false,true);};
 const aim=(b,child,goal,w)=>{const a=p(b),v=p(child).sub(a),d=goal.clone().sub(a);if(v.lengthSq()>.000001&&d.lengthSq()>.000001)set(b,new T.Quaternion().setFromUnitVectors(v.normalize(),d.normalize()).multiply(q(b)),w);};
 const A=p(upper),B=p(lower),C=p(wrist),L1=A.distanceTo(B),L2=B.distanceTo(C),f=mage.forward(actor),sideVec=new T.Vector3(1,0,0).applyQuaternion(actor.group.getWorldQuaternion(new T.Quaternion())).multiplyScalar(suffix==='r'?1:-1),up=new T.Vector3(0,1,0);
 const goal=target.clone().addScaledVector(f,.025).addScaledVector(up,-.015);const v=goal.clone().sub(A),d=Math.max(.05,Math.min(v.length(),L1+L2-.007));v.normalize();const k=(L1*L1-L2*L2+d*d)/(2*d),pole=sideVec.clone().multiplyScalar(.85).addScaledVector(up,-.55);pole.addScaledVector(v,-pole.dot(v)).normalize();const elbow=A.clone().addScaledVector(v,k).addScaledVector(pole,Math.sqrt(Math.max(.00001,L1*L1-k*k)));aim(upper,lower,elbow,weight);aim(lower,wrist,A.clone().addScaledVector(v,d),weight);
 // Palm faces the chest during extraction; keep wrist/forearm continuous.
 const actual=p(wrist).sub(p(lower)).normalize(),desired=target.clone().sub(p(wrist)).normalize(),axis=actual.clone().lerp(desired,.35).normalize();const handAxis=new T.Vector3(0,1,0).applyQuaternion(q(wrist));set(wrist,new T.Quaternion().setFromUnitVectors(handAxis,axis).multiply(q(wrist)),weight*.65);actor.group.updateWorldMatrix(true,true);
}
