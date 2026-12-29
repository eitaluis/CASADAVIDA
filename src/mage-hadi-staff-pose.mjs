// HA-DI is cast from an actual right-hand staff grip, not the left-hand
// casting animation with an independently rotated shaft through the waist.
// Keep the approved frontal recoil and native timing underneath this overlay.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const GRIP=[0,.079,.027],SHAFT_RADIUS=.019;
export function createHadiStaffPose(T,{actor,mage,target,releaseAt,total}){
 const b=n=>mage.socket(actor,n),upper=b('upperarm_r'),lower=b('lowerarm_r'),wrist=b('hand_r');
 if(!upper||!lower||!wrist)return null;
 const saved=new Map(),up=new T.Vector3(0,1,0),basis=new T.Matrix4(),world=new T.Quaternion(),parent=new T.Quaternion(),rot=new T.Quaternion(),next=new T.Quaternion();let age=0,diag=null;
 const point=n=>n.getWorldPosition(new T.Vector3()),update=()=>actor.group.updateWorldMatrix(true,true),remember=n=>{if(n&&!saved.has(n))saved.set(n,n.quaternion.clone());};
 const native=actor.actions.get('StaffReady')?.getClip();
 const ready=(name)=>{const t=native?.tracks.find(t=>t.name===name+'.quaternion');return t?new T.Quaternion().fromArray(t.createInterpolant().evaluate(native.duration*.45)):null;};
 // Use authored noncasting left arm and finger pose as the counterbalance.
 const left=['clavicle_l','upperarm_l','lowerarm_l','hand_l',...['thumb','index','middle','ring','pinky'].flatMap(n=>[1,2,3].map(i=>n+'_0'+i+'_l'))].flatMap(n=>{const bone=b(n),q=ready(n);return bone&&q?[{bone,q}]:[];});
 const fingers=['index','middle','ring','pinky','thumb'].map(n=>({name:n,nodes:[1,2,3,4].map(i=>b(n+'_0'+i+(i===4?'_leaf':'')+'_r'))})).filter(f=>f.nodes.every(Boolean));
 function restore(){if(!saved.size)return;for(const [n,q] of saved)n.quaternion.copy(q);saved.clear();update();}
 function worldSet(n,q,weight=1){if(weight<=0)return;remember(n);n.parent.getWorldQuaternion(parent).invert();next.copy(parent).multiply(q).normalize();n.quaternion.slerp(next,Math.min(1,weight)).normalize();n.updateWorldMatrix(false,true);}
 function aimBone(n,child,goal,w=1){const from=point(n),current=point(child).sub(from),wanted=goal.clone().sub(from);if(current.lengthSq()<1e-9||wanted.lengthSq()<1e-9)return;n.getWorldQuaternion(world);rot.setFromUnitVectors(current.normalize(),wanted.normalize()).multiply(world).normalize();worldSet(n,rot,w);}
 function solveArm(goal,side,w){
  const A=point(upper),B=point(lower),C=point(wrist),l1=A.distanceTo(B),l2=B.distanceTo(C),v=goal.clone().sub(A),d=Math.max(.04,Math.min(v.length(),l1+l2-.015));v.normalize();
  const k=(l1*l1-l2*l2+d*d)/(2*d);
  // Downward/outboard elbow lets the forearm rise into a natural fist grip,
  // while the rear half of the shaft stays beside rather than through torso.
  const pole=side.clone().multiplyScalar(.32).addScaledVector(up,-1);pole.addScaledVector(v,-pole.dot(v)).normalize();
  const E=A.clone().addScaledVector(v,k).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-k*k))),W=A.clone().addScaledVector(v,d);
  aimBone(upper,lower,E,w);aimBone(lower,wrist,W,w);
 }
 const local=n=>wrist.worldToLocal(point(n)),toWorld=p=>wrist.localToWorld(p.clone());
 function curlFinger(f){
  const n=f.nodes;
  if(f.name==='thumb'){
   // Opposable thumb wraps over the index-side of the same cylindrical grip.
   for(let i=0;i<3;i++){const p=local(n[i]),dest=[new T.Vector3(-.047,.045,.024),new T.Vector3(-.051,.062,.047),new T.Vector3(-.031,.081,.053)][i];aimBone(n[i],n[i+1],toWorld(dest));}
   return;
  }
  // The right-hand frame's X axis runs across adjacent knuckles. Curl
  // in its sagittal YZ plane around the shaft, not sideways across fingers.
  for(let i=0;i<3;i++){
   const p=local(n[i]),c=local(n[i+1]),len=p.distanceTo(c),dy=p.y-GRIP[1],dz=p.z-GRIP[2],theta=Math.atan2(dz,dy),r=SHAFT_RADIUS+.008,step=2*Math.asin(Math.min(.95,len/(2*r))),angle=theta+step;
   const dest=new T.Vector3(p.x,GRIP[1]+r*Math.cos(angle),GRIP[2]+r*Math.sin(angle));aimBone(n[i],n[i+1],toWorld(dest));
  }
 }
 function grip(){return mage.worldSocket(actor,'hand_r',new T.Vector3(...GRIP));}
 function axis(){return new T.Vector3(-1,0,0).applyQuaternion(wrist.getWorldQuaternion(new T.Quaternion())).normalize();}
 function apply(){
  restore();const t=target?.();if(!t?.isVector3||!actor.jumpState?.grounded)return false;
  const w=age<=releaseAt?smooth((age-.025)/(releaseAt-.025)):1-smooth((age-releaseAt-.13)/Math.max(.10,total-releaseAt-.13));
  const shoulder=point(upper),dir=t.clone().sub(shoulder).setY(0).normalize(),side=new T.Vector3().crossVectors(dir,up).normalize(),len=shoulder.distanceTo(point(lower))+point(lower).distanceTo(point(wrist));
  // The left hand should not look like it launches the right-hand staff spell.
  const leftWeight=smooth(age/.13)*(1-smooth((age-(total-.17))/.17));
  for(const {bone,q} of left){remember(bone);bone.quaternion.slerp(q,leftWeight).normalize();}update();
  const goal=shoulder.clone().addScaledVector(dir,len*.56).addScaledVector(side,len*.36).addScaledVector(up,-len*.18);
  solveArm(point(wrist).lerp(goal,w),side,Math.max(.08,w));
  const readyAxis=up.clone().addScaledVector(dir,.18).normalize(),aim=t.clone().sub(grip()).normalize(),shaft=readyAxis.lerp(aim,w).normalize();
  // Make the bone itself carry the physical staff axis. A projected forearm
  // vector establishes the roll, avoiding any independent object pivot.
  const hx=shaft.clone().negate(),fore=point(wrist).sub(point(lower)).normalize();
  let hy=fore.clone().addScaledVector(hx,-fore.dot(hx));if(hy.lengthSq()<.025)hy=up.clone().addScaledVector(hx,-up.dot(hx));hy.normalize();
  const hz=hx.clone().cross(hy).normalize();worldSet(wrist,new T.Quaternion().setFromRotationMatrix(basis.makeBasis(hx,hy,hz)),1);
  for(const f of fingers)curlFinger(f);
  update();
  diag={age,releaseAt,grip:grip().toArray(),axis:axis().toArray(),target:t.toArray(),aimDot:axis().dot(t.clone().sub(grip()).normalize()),forearm:fore.toArray(),wristBend:Math.acos(Math.max(-1,Math.min(1,hy.dot(fore)))),rightShoulder:shoulder.toArray(),leftWeight,fingerCount:fingers.length};
  return true;
 }
 return {restore,apply,setAge:t=>{age=t;},grip,axis,inspect:()=>diag};
}
