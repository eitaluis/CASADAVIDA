import {retimeActionSeconds} from './mage-action-timing.mjs';
// Marker of the approved 60Hz baked Quaternius channel: both palms extend at .60s.
export const LIGHTNING_RELEASE=.60;
// Selected candidate B: actual native open-hand Cast gesture mirrored anatomically into both
// arms (not a different asset or procedural bob). Keep timing of release and total motion.
export function buildMirroredLightningCastClip(T,model,clips,cloneRig){
 const sourceNames=['Cast_Enter','Cast','Cast_Exit'],source=sourceNames.map(n=>clips.get(n));
 const rig=cloneRig(model),mixer=new T.AnimationMixer(rig);rig.updateWorldMatrix(true,true);
 const modelQ=rig.getWorldQuaternion(new T.Quaternion()),invModel=modelQ.clone().invert(),joints=[];
 rig.traverse(n=>{if(n.isBone)joints.push(n);});
 const pairs=joints.filter(n=>/_r$/.test(n.name)&&!/^(thigh|calf|foot|ball)/.test(n.name)).map(r=>({r,l:rig.getObjectByName(r.name.replace(/_r$/,'_l'))})).filter(p=>p.l?.isBone).map(p=>({...p,lr:invModel.clone().multiply(p.l.getWorldQuaternion(new T.Quaternion())).invert(),rr:invModel.clone().multiply(p.r.getWorldQuaternion(new T.Quaternion()))}));
 const actions=source.map(c=>mixer.clipAction(c));for(const a of actions){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;}
 const len=source.reduce((t,c)=>t+c.duration,0),enter=source[0].duration,marker=LIGHTNING_RELEASE-enter,holdEnd=Math.min(len-.25,LIGHTNING_RELEASE+.49),exitAt=len-.23;
 const times=Array.from({length:Math.ceil(len*60)+1},(_,i)=>i/Math.ceil(len*60)*len).concat([enter,LIGHTNING_RELEASE,holdEnd,exitAt]).sort((a,b)=>a-b).filter((x,i,a)=>i===0||x-a[i-1]>.000001);
 const values=new Map(joints.map(b=>[b.name,{p:[],q:[],s:[]}]));let prev=null;
 for(const t of times){let idx,sample;if(t<enter){idx=0;sample=t;}else if(t<exitAt){idx=1;sample=t<LIGHTNING_RELEASE?(t-enter)*marker/(LIGHTNING_RELEASE-enter):t<holdEnd?marker+(t-LIGHTNING_RELEASE)/(holdEnd-LIGHTNING_RELEASE)*.095:marker+.095+(t-holdEnd)/(exitAt-holdEnd)*(source[1].duration-marker-.095);}else{idx=2;sample=(t-exitAt)/(len-exitAt)*source[2].duration;}
  const action=actions[idx];if(action!==prev){mixer.stopAllAction();action.reset().play();prev=action;}action.time=Math.min(source[idx].duration,sample);mixer.update(0);rig.updateWorldMatrix(true,true);
  // Mirrored world delta relative to each arm's own rest orientation. This respects
  // the exact current skeleton anatomy including finger and palm joint bases.
  for(const {r,l,lr,rr} of pairs){const d=invModel.clone().multiply(l.getWorldQuaternion(new T.Quaternion())).multiply(lr);d.set(d.x,-d.y,-d.z,d.w);const q=r.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(modelQ).multiply(d).multiply(rr).normalize();r.quaternion.copy(q);r.updateWorldMatrix(false,true);}
  for(const b of joints){const v=values.get(b.name),q=b.quaternion.clone();if(v.q.length&&q.dot(new T.Quaternion().fromArray(v.q,v.q.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);v.p.push(...b.position.toArray());v.q.push(...q.toArray());v.s.push(...b.scale.toArray());}
 }
 mixer.stopAllAction();const tracks=[];for(const b of joints){const v=values.get(b.name);tracks.push(new T.VectorKeyframeTrack(b.name+'.position',times,v.p),new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,v.q),new T.VectorKeyframeTrack(b.name+'.scale',times,v.s));}
 const original=new T.AnimationClip('LightningDoubleMirrored',len,tracks).optimize();
 // Lengthen only the held bilateral cast. The charge and exit remain native.
 const hold=3.22,oldHold=Math.max(.05,holdEnd-LIGHTNING_RELEASE),extra=hold-oldHold,newDuration=len+extra;
 const ts=Array.from({length:Math.ceil(newDuration*60)+1},(_,i)=>i/Math.ceil(newDuration*60)*newDuration);
 const extended=original.tracks.map(tr=>{const it=tr.createInterpolant(),v=[];for(const t of ts){let at=t<LIGHTNING_RELEASE?t:t<LIGHTNING_RELEASE+hold?LIGHTNING_RELEASE:LIGHTNING_RELEASE+(t-(LIGHTNING_RELEASE+hold))*(len-LIGHTNING_RELEASE)/Math.max(.001,newDuration-LIGHTNING_RELEASE-hold);v.push(...it.evaluate(at));}return new tr.constructor(tr.name,ts,v);});
 return new T.AnimationClip('LightningDoubleMirrored',newDuration,extended).optimize();
}
