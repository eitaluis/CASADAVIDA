// Three varied airborne punches using existing CC0 sources:
// approved native fitted jab, right punch and left hook from the original
// Carter/Shabti combo, excluding knee/kick; fixed planted footwork.
import fs from 'node:fs';
import * as T from '../vendor/three.module.js';
const base=new URL('../assets/',import.meta.url),b=fs.readFileSync(new URL('models/shabti/training-shabti-terracotta.glb',base)),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
const ns=g.nodes.map(n=>{const o=new T.Object3D();o.name=n.name;if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);return o;});g.nodes.forEach((n,i)=>n.children?.forEach(c=>ns[i].add(ns[c])));
const root=new T.Group();root.add(ns[24]);root.scale.setScalar(4.78);
const clip=n=>T.AnimationClip.parse(JSON.parse(fs.readFileSync(new URL('animations/'+n+'.json',base))));
const jab=clip('cdv-shabti-high-strike'),combo=clip('cdv-shabti-melee-combo'),mixer=new T.AnimationMixer(root),act=mixer.clipAction(jab);act.play();act.paused=true;act.setLoop(T.LoopOnce,1);
const node=n=>root.getObjectByName(n),point=n=>n.getWorldPosition(new T.Vector3()),q=n=>n.getWorldQuaternion(new T.Quaternion());
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function aim(n,c,goal,w){const p=point(n),v=point(c).sub(p),want=goal.clone().sub(p);if(v.lengthSq()<1e-9||want.lengthSq()<1e-9)return;const world=new T.Quaternion().setFromUnitVectors(v.normalize(),want.normalize()).multiply(q(n));n.quaternion.slerp(q(n.parent).invert().multiply(world),w).normalize();root.updateMatrixWorld(true);}
function fit(side,goal,w){
 const upper=node('upperarm_'+side),lower=node('lowerarm_'+side),wrist=node('hand_'+side);
 const clav=node('clavicle_'+side);aim(clav,upper,point(upper).add(new T.Vector3(0,.04,.35)),w*.95);
 const A=point(upper),B=point(lower),C=point(wrist),v=goal.clone().sub(A),l1=A.distanceTo(B),l2=B.distanceTo(C),d=Math.max(.04,Math.min(v.length(),l1+l2-.012));v.normalize();
 const k=(l1*l1-l2*l2+d*d)/(2*d),pole=new T.Vector3(side==='l'?1:-1,-.45,-.12);pole.addScaledVector(v,-pole.dot(v)).normalize();
 const E=A.clone().addScaledVector(v,k).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-k*k))),W=A.clone().addScaledVector(v,d);
 aim(upper,lower,E,w);aim(lower,wrist,W,w);
}
const contacts=[{t:.205,limb:'l'},{t:1.086,limb:'r'},{t:1.996,limb:'l'}],duration=2.57,dt=1/120,n=Math.round(duration/dt),times=Array.from({length:n+1},(_,i)=>i/n*duration),tracks=jab.tracks.map(t=>({t,node:node(t.name.split('.')[0]),prop:t.name.split('.')[1],values:[]}));
const interps=combo.tracks.filter(t=>/^spine_|^neck_|^Head\.|^clavicle_|^upperarm_|^lowerarm_|^hand_/.test(t.name)&&t.name.endsWith('.quaternion')).map(t=>({bone:node(t.name.split('.')[0]),i:t.createInterpolant(),strength:/^spine_|^neck_|^Head\./.test(t.name)?.55:1}));
let audits=[];
for(const t of times){
 act.time=Math.min(t,jab.duration);mixer.update(0);root.updateMatrixWorld(true);
 if(t>.8666667){
  let src,w,side,fw;
  if(t<1.55){const u=t-.8666667; src=u<.2193333?u*.167/.2193333:.167*(1-(u-.2193333)/.464);w=smooth(u/.10)*(1-smooth((u-.40)/.28));side='r';fw=smooth((u-.05)/.1693333)*(1-smooth((u-.25)/.28));}
  else{const u=t-1.55;src=1.40+Math.min(1,u/.446)*.517;if(u>.446)src=1.917+Math.min(1,(u-.446)/.574)*.3496667;w=smooth(u/.15)*(1-smooth((u-.69)/.33));side='l';fw=smooth((u-.17)/.276)*(1-smooth((u-.49)/.35));}
  for(const r of interps)r.bone.quaternion.slerp(new T.Quaternion().fromArray(r.i.evaluate(src)),w*r.strength).normalize();
  root.updateMatrixWorld(true);fit(side,new T.Vector3(side==='l'?.06:-.06,4.56,1.27),fw);
 }
 for(const r of tracks){const val=r.node?.[r.prop];if(val)r.values.push(...val.toArray());}
 for(const mark of contacts)if(Math.abs(t-mark.t)<duration/n*.51){const hand=node('hand_'+mark.limb),elbow=node('lowerarm_'+mark.limb),w=point(hand),e=point(elbow);audits.push({time:t,hand:mark.limb,shoulder:point(node('upperarm_'+mark.limb)).toArray(),wrist:w.toArray(),tip:w.clone().addScaledVector(w.clone().sub(e).normalize(),.20).toArray()});}
}
const result=new T.AnimationClip('AirPunchCombo',duration,tracks.map(r=>new (r.prop==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(r.t.name,times,r.values)));
fs.writeFileSync(new URL('animations/cdv-shabti-air-combo.json',base),JSON.stringify(T.AnimationClip.toJSON(result)));
console.log(audits);
