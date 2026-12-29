// Approved B two-hand staff adaptation. The selected CC0 donor provides the
// torso/stance action; preserving native skeletal lengths and forcing the two
// palm socket centers onto one physical shaft is the equipment adaptation.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function createAmaxTwoHandPose(T,{actor,mage,target,releaseAt,total}){
 const socket=n=>mage.socket(actor,n),b=(s,n)=>socket(n+'_'+s),point=n=>n.getWorldPosition(new T.Vector3()),up=new T.Vector3(0,1,0),saved=new Map();
 const donor=actor.actions.get('AmaxTwoHandBlast')?.getClip();
 const tracks=donor?.tracks.flatMap(t=>{let [n,p]=t.name.split('.'),node=socket(n);return node&&p==='quaternion'&&/^(spine|pelvis|clavicle|neck|head|thigh|calf|foot|ball)/.test(n)?[{node,n,it:t.createInterpolant()}]:[];})??[];
 if(!donor)return null;
 let age=0,info=null,savedRoot=null;const root=socket('root'),mesh=actor.high,footIndices=[];
 if(mesh){const ids=new Set(mesh.skeleton.bones.map((b,i)=>/^(foot|ball)/.test(b.name)?i:-1).filter(i=>i>=0)),si=mesh.geometry.attributes.skinIndex,sw=mesh.geometry.attributes.skinWeight;for(let i=0;i<si.count;i++){let w=0;for(const k of ['X','Y','Z','W'])if(ids.has(si['get'+k](i)))w+=sw['get'+k](i);if(w>.7)footIndices.push(i);}}
 const scratch=new T.Vector3();
 function feetY(){let y=Infinity;mesh?.skeleton?.update();for(const i of footIndices){mesh.getVertexPosition(i,scratch);scratch.applyMatrix4(mesh.matrixWorld);y=Math.min(y,scratch.y);}return y;}
 const q=new T.Quaternion(),parent=new T.Quaternion();
 const update=()=>actor.group.updateWorldMatrix(true,true);
 const keep=n=>{if(n&&!saved.has(n))saved.set(n,n.quaternion.clone());};
 function restore(){if(!saved.size&&!savedRoot)return;for(const [n,v] of saved)n.quaternion.copy(v);saved.clear();if(savedRoot&&root){root.position.copy(savedRoot);savedRoot=null;}update();}
 function setWorld(n,w){keep(n);n.parent.getWorldQuaternion(parent).invert();n.quaternion.copy(parent.multiply(w)).normalize();n.updateWorldMatrix(false,true);}
 function aim(n,c,dest){const v=point(c).sub(point(n)),w=dest.clone().sub(point(n));if(v.lengthSq()<1e-8||w.lengthSq()<1e-8)return;const result=new T.Quaternion().setFromUnitVectors(v.normalize(),w.normalize()).multiply(n.getWorldQuaternion(new T.Quaternion()));setWorld(n,result);}
 const gripOffset=()=>actor.hands?.gripPosition('staff')??new T.Vector3(0,.072,-.041);
 function handQ(s,w,axis,outward){
  // The corrected skinned hands have opposite chirality: both thumbs point
  // towards the target along the shaft (+X left, -X right).
  const hx=axis.clone().multiplyScalar(s==='r'?-1:1),oldY=new T.Vector3(0,1,0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion()));
  let hy=oldY.addScaledVector(hx,-oldY.dot(hx));
  if(hy.lengthSq()<.015)hy=up.clone().negate().addScaledVector(hx,up.dot(hx));
  hy.normalize();let hz=hx.clone().cross(hy).normalize();
  // A native hand roll chooses the anatomical closest solution; fingers
  // wrap around the same central cylinder (provided by articulated hands).
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(hx,hy,hz)).normalize();
 }
 // Exact two-bone arm circle. Constrain the elbow to a feasible point
 // whose forearm is perpendicular to the handle, with the native/outward
 // elbow pole deciding between the two anatomical solutions.
 function elbowFor(A,goal,l1,l2,hx,pole){
  const v=goal.clone().sub(A),d=Math.max(.035,Math.min(v.length(),l1+l2-.006));v.normalize();
  const W=A.clone().addScaledVector(v,d),k=(l1*l1-l2*l2+d*d)/(2*d),C=A.clone().addScaledVector(v,k),radius=Math.sqrt(Math.max(1e-9,l1*l1-k*k));
  let preferred=pole.clone().addScaledVector(v,-pole.dot(v));if(preferred.lengthSq()<.001)preferred=up.clone().negate().addScaledVector(v,v.y);preferred.normalize();
  const proj=hx.clone().addScaledVector(v,-hx.dot(v)),m=proj.length();
  if(m<.0001)return {E:C.clone().addScaledVector(preferred,radius),W};
  proj.multiplyScalar(1/m);
  const c=T.MathUtils.clamp(W.clone().sub(C).dot(hx)/(radius*m),-1,1),s=Math.sqrt(Math.max(0,1-c*c)),side=v.clone().cross(proj).normalize();
  const a=proj.clone().multiplyScalar(c).addScaledVector(side,s),b=proj.clone().multiplyScalar(c).addScaledVector(side,-s);
  const n=a.dot(preferred)>=b.dot(preferred)?a:b;
  return {E:C.clone().addScaledVector(n,radius),W};
 }
 function solve(s,palm,axis,weight,outward){
  const u=b(s,'upperarm'),el=b(s,'lowerarm'),w=b(s,'hand');if(!u||!el||!w)return null;
  const A=point(u),B=point(el),C=point(w),l1=A.distanceTo(B),l2=B.distanceTo(C),hx=axis.clone().multiplyScalar(s==='r'?-1:1);
  const nativeQ=w.getWorldQuaternion(new T.Quaternion()),nativePole=B.clone().sub(A).normalize();
  const pole=outward.clone().multiplyScalar(s==='r'?.38:-.48).addScaledVector(up,-1).addScaledVector(nativePole,.15);
  const hold=s==='r'?1:smooth((weight-.25)/.5);
  // The shaft fixes the radial axis but leaves a free roll about it. Search
  // that single roll, solving the arm circle for every candidate; select a
  // near-straight wrist with a natural outward/downward elbow. This avoids
  // oscillatory 180-degree wrist flips during charge and recovery.
  const base=new T.Vector3(0,1,0).applyQuaternion(handQ(s,w,axis,outward)),orth=hx.clone().cross(base).normalize();
  let best=null;
  function evaluate(theta,requested=palm){
   const hy=base.clone().multiplyScalar(Math.cos(theta)).addScaledVector(orth,Math.sin(theta)).normalize(),desiredQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(hx,hy,hx.clone().cross(hy).normalize())).normalize();
   const actualQ=nativeQ.clone().slerp(desiredQ,hold),goal=requested.clone().sub(gripOffset().applyQuaternion(actualQ)),result=elbowFor(A,goal,l1,l2,hx,pole);
   const fore=result.W.clone().sub(result.E).normalize(),hand=new T.Vector3(0,1,0).applyQuaternion(actualQ),bend=Math.acos(T.MathUtils.clamp(fore.dot(hand),-1,1));
   const reach=goal.distanceTo(result.W),elbow=result.E.clone().sub(A).normalize();
   const score=bend*bend*5+reach*120+(1-Math.abs(actualQ.dot(nativeQ)))*.12-.035*elbow.dot(pole.clone().normalize())+palm.distanceToSquared(requested)*14;
   if(!best||score<best.score)best={theta,score,actualQ,result,bend,requested};
  }
  for(let i=0;i<16;i++)evaluate(i*Math.PI/8);
  for(const span of [Math.PI/16,Math.PI/32]){const t=best.theta;evaluate(t-span);evaluate(t+span);}
  if(s==='r'&&weight<.90&&best.bend>20*Math.PI/180){
   // A tiny elbow-safe change of world grip position in the transition
   // moves the whole staff with the hand, never moves the handle through it.
   const t=best.theta;
   for(const d of [up.clone().multiplyScalar(.035),up.clone().multiplyScalar(-.035),axis.clone().multiplyScalar(.04),axis.clone().multiplyScalar(-.04),outward.clone().multiplyScalar(.04),outward.clone().multiplyScalar(-.04)])
    for(const roll of [t,t-Math.PI/8,t+Math.PI/8])evaluate(roll,palm.clone().add(d));
   const r=best.requested,t2=best.theta;evaluate(t2-Math.PI/32,r);evaluate(t2+Math.PI/32,r);
  }
  const {actualQ,result}=best;
  aim(u,el,result.E);aim(el,w,result.W);setWorld(w,actualQ);update();
  const fore=point(w).sub(point(el)).normalize(),hand=new T.Vector3(0,1,0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion()));
  return {palm:w.localToWorld(gripOffset()),bend:Math.acos(T.MathUtils.clamp(fore.dot(hand),-1,1)),radial:Math.abs(new T.Vector3(s==='r'?-1:1,0,0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion())).dot(axis))};
 }
 function apply(){
  restore();info=null;const tar=target?.();if(!tar?.isVector3)return false;update();
  const R=b('r','hand'),L=b('l','hand'),UR=b('r','upperarm'),UL=b('l','upperarm');if(!R||!L||!UR||!UL)return false;
  const nativeR=R.localToWorld(gripOffset()),nativeL=L.localToWorld(gripOffset());
  const w=smooth(age/Math.max(.12,releaseAt*.44))*(1-smooth((age-releaseAt-.14)/Math.max(.12,total-releaseAt-.14)));
  const releasePulse=Math.exp(-Math.pow((age-releaseAt)/.11,2));
  const stage=age<=releaseAt?age/releaseAt:1+Math.min(1,(age-releaseAt)/Math.max(.01,total-releaseAt));
  const t=donor.duration*Math.min(1,.13+.75*Math.min(1,stage));
  const movementWeight=T.MathUtils.clamp(actor.movingCast?.weight??0,0,1),lowerWeight=1-smooth(movementWeight/.6);
  for(const {node,n,it} of tracks){
   const isLower=/^(pelvis|thigh|calf|foot|ball)/.test(n);if(isLower&&lowerWeight<.001)continue;
   // Use the CC0 donor's lunge / braced push without replacing the mage's
   // already approved face/head alignment.
   if(/^(neck|head)/.test(n))continue;
   keep(node);node.quaternion.slerp(q.fromArray(it.evaluate(t)),w*.62*(isLower?lowerWeight:1)).normalize();
  }
  update();
  // Turn shoulders toward the supported shaft, drawing the left shoulder
  // forward and the right shoulder back. The staff never slides in a hand
  // to compensate for an impossible cross-body reach.
  const torso=socket('spine_01');
  if(torso&&w>.01){const tq=torso.getWorldQuaternion(new T.Quaternion()),turn=new T.Quaternion().setFromAxisAngle(up,-.69*w);setWorld(torso,turn.multiply(tq));update();}
  // Restore boot contact from the mixed native+donor stance without
  // perturbing the lower-body locomotion blend or the real collider.
  if(lowerWeight>.9&&root&&w>.01&&footIndices.length){const y=feetY();if(Number.isFinite(y)){savedRoot=root.position.clone();const p=point(root).addScaledVector(up,T.MathUtils.clamp(actor.ground+.004-y,-.36,.36));root.position.copy(root.parent.worldToLocal(p));update();}}
  // Keep the gaze on the target even in the compact crouch donor.
  const head=socket('head');if(head&&w>.01){const hq=head.getWorldQuaternion(new T.Quaternion()),look=new T.Vector3(0,0,1).applyQuaternion(hq),towards=tar.clone().sub(point(head)).normalize();towards.y=T.MathUtils.clamp(towards.y,-.16,.16);towards.normalize();const delta=new T.Quaternion().setFromUnitVectors(look,towards);setWorld(head,hq.clone().premultiply(new T.Quaternion().slerp(delta,w*.84)));update();}
  const rightShoulder=point(UR),leftShoulder=point(UL),shoulder=rightShoulder.clone().lerp(leftShoulder,.5),flat=tar.clone().sub(shoulder).setY(0).normalize(),right=new T.Vector3().crossVectors(flat,up).normalize();
  // Shaft coordinates are fixed for the entire animation: geometric midpoint
  // in the right hand; the left support is one grip-width ahead.
  const offset=-.056258,frontOffset=offset+.14;
  // Both arms must actually reach the line; move the staff near the center
  // in front of the torso instead of asking the left arm to reach across it.
  // Position the mid-grip beside the body. Rear length stays outside the torso.
  const desired=[.24,-.12,.075];
  const length=s=>{let a=b(s,'upperarm'),e=b(s,'lowerarm'),h=b(s,'hand');return point(a).distanceTo(point(e))+point(e).distanceTo(point(h))-.012;};
  const limitR=length('r'),limitL=length('l');
  let selected=null,score=Infinity;
  for(const lateral of [desired[0],.21,.26,.28,.30])for(const height of [desired[1],-.06,-.10,-.16,-.20])for(const depth of [desired[2]+releasePulse*.055,.02,.06,.10,.14]){
   const rear=shoulder.clone().addScaledVector(right,lateral).addScaledVector(up,height).addScaledVector(flat,depth);
   const dir=tar.clone().sub(rear).normalize();
   const front=rear.clone().addScaledVector(dir,.14);
   const wr=rear.clone().sub(gripOffset().applyQuaternion(handQ('r',R,dir,right))),wl=front.clone().sub(gripOffset().applyQuaternion(handQ('l',L,dir,right)));
   const reachR=Math.max(0,wr.distanceTo(rightShoulder)-limitR),reachL=Math.max(0,wl.distanceTo(leftShoulder)-limitL);
   const cost=(reachR+reachL)*120+(lateral-desired[0])**2*4+(height-desired[1])**2*2+(depth-desired[2]-releasePulse*.055)**2*2;
   if(cost<score){score=cost;selected={rear,dir,reachR,reachL};}
  }
  const desiredRear=selected.rear,desiredAxis=selected.dir;
  const nativeAxis=flat.clone().addScaledVector(up,.27).normalize();
  const axis=nativeAxis.clone().lerp(desiredAxis,w).normalize();
  const rear=nativeR.clone().lerp(desiredRear,w);
  const rFit=solve('r',rear,axis,w,right);if(!rFit)return false;const r=rFit.palm;
  // Keep the visible right palm on the shaft. Use its solved socket as the
  // physical anchor, and put the second palm exactly one grip-width ahead.
  const propRoot=r.clone().addScaledVector(axis,-offset),front=propRoot.clone().addScaledVector(axis,frontOffset);
  const lFit=solve('l',nativeL.clone().lerp(front,w),axis,w,right);if(!lFit)return false;const l=lFit.palm;
  const center=propRoot.clone().addScaledVector(axis,-.056258),leftOnShaft=new T.Line3(propRoot.clone().addScaledVector(axis,-.91),propRoot.clone().addScaledVector(axis,.797484)).closestPointToPoint(l,true,new T.Vector3());
  const rightLong=r.clone().sub(propRoot).dot(axis),leftLong=l.clone().sub(propRoot).dot(axis);
  const pelvis=point(socket('pelvis')),spine=point(socket('spine_02')),shaftLine=new T.Line3(propRoot.clone().addScaledVector(axis,-.91),propRoot.clone().addScaledVector(axis,.797484));
  const torsoClearance=Math.min(pelvis.distanceTo(shaftLine.closestPointToPoint(pelvis,true,new T.Vector3())),spine.distanceTo(shaftLine.closestPointToPoint(spine,true,new T.Vector3())));
  const axisLocal=axis.clone().applyQuaternion(actor.group.getWorldQuaternion(new T.Quaternion()).invert());
  info={variant:'B',weight:w,axisLocal,rightLong,leftLong,torsoClearance,wristBend:{right:rFit.bend,left:lFit.bend},radial:{right:rFit.radial,left:lFit.radial},movementWeight,axis,propRoot,center,right:r,left:l,rearOffset:offset,frontOffset,gripError:l.distanceTo(leftOnShaft),aimDot:tar.clone().sub(center).normalize().dot(axis),separation:r.distanceTo(l),age,feetClearance:footIndices.length?feetY()-actor.ground:null,reach:{r:limitR,l:limitL,overR:selected.reachR,overL:selected.reachL}};
  return true;
 }
 return {restore,apply,setAge:t=>{age=t;},get active(){return !!info;},get pose(){return info;},inspect:()=>info?Object.fromEntries(Object.entries(info).map(([k,v])=>[k,v?.isVector3?v.toArray():v])):null};
}
