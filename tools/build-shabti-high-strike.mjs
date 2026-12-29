// Native Shabti left-hand jab, with a gently upward contact fit for a flying mage.
// Preserve the original torso, footwork, and timings; no overhead swing.
import fs from 'node:fs';
import * as T from '../vendor/three.module.js';
const base=new URL('../assets/',import.meta.url),b=fs.readFileSync(new URL('models/shabti/training-shabti-terracotta.glb',base)),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
const ns=g.nodes.map(n=>{const o=new T.Object3D();o.name=n.name;if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);return o;});g.nodes.forEach((n,i)=>n.children?.forEach(c=>ns[i].add(ns[c])));
const root=new T.Group();root.add(ns[24]);root.scale.setScalar(4.78);
const bin=20+b.readUInt32LE(12)+8,access=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type],o=bin+(v.byteOffset??0)+(a.byteOffset??0);return Array.from({length:a.count*n},(_,j)=>b.readFloatLE(o+Math.floor(j/n)*(v.byteStride??n*4)+(j%n)*4))},jab=g.animations.find(a=>a.name==='punch_jab');
const native=new T.AnimationClip('jab',-1,jab.channels.map(ch=>{const s=jab.samplers[ch.sampler],p={translation:'position',rotation:'quaternion',scale:'scale'}[ch.target.path];return new (p==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(g.nodes[ch.target.node].name+'.'+p,access(s.input),access(s.output),s.interpolation==='STEP'?T.InterpolateDiscrete:T.InterpolateLinear)})),mixer=new T.AnimationMixer(root),act=mixer.clipAction(native);act.play();act.paused=true;act.setLoop(T.LoopOnce,1);
const node=n=>root.getObjectByName(n),point=n=>n.getWorldPosition(new T.Vector3()),q=n=>n.getWorldQuaternion(new T.Quaternion());
const cl=node('clavicle_l'),upper=node('upperarm_l'),lower=node('lowerarm_l'),wrist=node('hand_l'),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
function aim(n,c,goal,w){const p=point(n),v=point(c).sub(p),want=goal.clone().sub(p);if(v.lengthSq()<1e-9||want.lengthSq()<1e-9)return;const world=new T.Quaternion().setFromUnitVectors(v.normalize(),want.normalize()).multiply(q(n));n.quaternion.slerp(q(n.parent).invert().multiply(world),w).normalize();root.updateMatrixWorld(true);}
const duration=.866666667,contact=.205,n=72,times=Array.from({length:n+1},(_,i)=>i/n*duration),tracks=native.tracks.map(t=>({t,node:node(t.name.split('.')[0]),prop:t.name.split('.')[1],values:[]}));
let audit=null;
for(const t of times){
 const phase=t<=contact?t/contact:1-(t-contact)/(duration-contact),u=Math.max(0,Math.min(1,phase));
 act.time=t;mixer.update(0);root.updateMatrixWorld(true);
 const w=smooth((t-.13)/.075)*(1-smooth((t-.28)/.39));
 const A=point(upper),B=point(lower),C=point(wrist),goal=new T.Vector3(.08,4.48,1.27),v=goal.clone().sub(A),l1=A.distanceTo(B),l2=B.distanceTo(C),d=Math.max(.04,Math.min(v.length(),l1+l2-.012));v.normalize();
 const k=(l1*l1-l2*l2+d*d)/(2*d),pole=new T.Vector3(1,-.45,-.12);pole.addScaledVector(v,-pole.dot(v)).normalize();
 const E=A.clone().addScaledVector(v,k).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-k*k))),W=A.clone().addScaledVector(v,d);
 aim(upper,lower,E,w);aim(lower,wrist,W,w);
 for(const r of tracks){const val=r.node?.[r.prop];if(val)r.values.push(...val.toArray());}
 if(Math.abs(t-contact)<duration/n*.55)audit={time:t,wrist:point(wrist).toArray(),elbow:point(lower).toArray(),shoulder:point(upper).toArray(),tip:point(wrist).addScaledVector(point(wrist).sub(point(lower)).normalize(),.20).toArray()};
}
const clip=new T.AnimationClip('HighStrike',duration,tracks.map(r=>new (r.prop==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(r.t.name,times,r.values)));

fs.writeFileSync(new URL("animations/cdv-shabti-high-strike.json",base),JSON.stringify(T.AnimationClip.toJSON(clip)));
console.log(audit);
