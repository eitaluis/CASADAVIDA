// Original small chalk prop and continuous, interruptible physical circle ritual.
// Source movement: Quaternius/KinemIQ CC0 crouch_fwd_loop, combined with the
// already-approved native GroundCast's actual palm-to-floor contact pose.
export const CHALK_RULES=Object.freeze({id:'chalk',radius:5.6,footRadius:4.91,prepare:.44,draw:12,recover:.28,protection:30,hits:4});
// The mage stays strictly inside the circle; the right arm reaches outwards.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function makeChalk(T){
 const g=new T.Group();g.name='Giz branco · poroso';const mat=new T.MeshStandardMaterial({color:0xede9d8,roughness:.97,metalness:0});
 const geo=new T.CylinderGeometry(.011,.013,.225,11,2);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const f=1+.055*Math.sin(i*17.39);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}p.needsUpdate=true;geo.computeVertexNormals();const body=new T.Mesh(geo,mat);body.position.y=-.0575;g.add(body);
 const cap=new T.Mesh(new T.CylinderGeometry(.011,.008,.015,11),mat);cap.position.y=-.1775;g.add(cap);return g;
}
export function buildChalkClip(T,ground,contact,donorData){
 const donor=T.AnimationClip.parse(donorData),duration=1.10*CHALK_RULES.draw/14,times=Array.from({length:34},(_,i)=>i*duration/33),tracks=[];
 // Preserve actual crouch donor motion, including a naturally upright head.
 // The fitted contact pose provides the drawing arm and initial hip height.
 for(const t of donor.tracks){const name=t.name.split('.')[0];if(/^(upperarm_r|lowerarm_r|hand_r)$/.test(name))continue;const src=t.createInterpolant(),values=[];for(const x of times)values.push(...src.evaluate(x/duration*donor.duration));tracks.push(new T.QuaternionKeyframeTrack(t.name,times,values));}
 for(const t of ground.tracks){const name=t.name.split('.')[0];if(!/^(upperarm_r|lowerarm_r|hand_r|pelvis|root)$/.test(name)||name==='pelvis'&&t.name.endsWith('quaternion'))continue;if(name==='root'&&t.name.endsWith('quaternion'))continue;
  const v=Array.from(t.createInterpolant().evaluate(contact)),values=[];for(const x of times){const a=v.slice();if(name==='pelvis'&&t.name.endsWith('position'))a[2]+=.022+.012*Math.sin(x/duration*Math.PI*4);values.push(...a);}tracks.push(new t.constructor(t.name,times,values,t.getInterpolation()));
 }

 return new T.AnimationClip('ChalkDraw',duration,tracks);
}
export function planChalkCircle(T,{feet,forward,ground,canStand}){
 const {radius,footRadius}=CHALK_RULES;for(const angle of [0,.65,-.65,1.3,-1.3,Math.PI]){
  const f=forward.clone().setY(0).normalize().applyAxisAngle(new T.Vector3(0,1,0),angle),center=feet.clone().setY(ground).addScaledVector(f,footRadius),theta=Math.atan2(feet.z-center.z,feet.x-center.x);
  let safe=true;for(let i=0;i<72;i++){const a=theta-i*Math.PI*2/72,p=center.clone().add(new T.Vector3(Math.cos(a)*footRadius,0,Math.sin(a)*footRadius)),q=center.clone().add(new T.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius));if(!canStand(p,.38)||!canStand(q,.12)){safe=false;break;}}
  if(safe)return {center,theta,ground};
 }return null;
}
export function chalkPath(T,plan,progress){
 const angle=plan.theta-Math.PI*2*clamp(progress,0,1),radial=new T.Vector3(Math.cos(angle),0,Math.sin(angle)),tangent=new T.Vector3(radial.z,0,-radial.x),facing=tangent.clone();
 return {feet:plan.center.clone().addScaledVector(radial,CHALK_RULES.footRadius),tip:plan.center.clone().addScaledVector(radial,CHALK_RULES.radius).add(new T.Vector3(0,.035,0)),tangent,facing};
}
export function createChalkTrace(T,root){
 const n=160,pos=new Float32Array((n+1)*2*3),indices=[];for(let i=0;i<n;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(indices);geo.setDrawRange(0,0);
 const mat=new T.MeshBasicMaterial({color:0xeee4ca,transparent:true,opacity:.91,side:T.DoubleSide,depthWrite:false});const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.name='Giz · traço real em andamento';root.add(mesh);
 function draw(plan,progress){mesh.visible=true;const count=clamp(Math.ceil(progress*n),0,n);for(let i=0;i<=count;i++){const a=plan.theta-Math.PI*2*Math.min(i/n,progress),width=.043+.012*Math.sin(i*4.81);for(let j=0;j<2;j++){const r=CHALK_RULES.radius+(j?width:-width);pos.set([plan.center.x+Math.cos(a)*r,plan.ground+.046,plan.center.z+Math.sin(a)*r],(i*2+j)*3);}}geo.attributes.position.needsUpdate=true;geo.setDrawRange(0,count*6);}
 function clear(){mesh.visible=false;geo.setDrawRange(0,0);}
 return {draw,clear,inspect:()=>({visible:mesh.visible,segments:geo.drawRange.count/6}),dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();}};
}
// Anatomical two-bone IK: the hand holds the short chalk; its tip is the
// contact marker. Restore before new mixer sampling, so no cumulative drift.
export function createChalkPose(T,actor,mage){
 const names=['upperarm_r','lowerarm_r','hand_r'],bones=names.map(n=>mage.socket(actor,n)),saved=new Map(),positions=new Map();
 const world=n=>n.getWorldPosition(new T.Vector3()),bone=n=>mage.socket(actor,n);let metrics=null;
 function save(b){if(b&&!saved.has(b))saved.set(b,b.quaternion.clone());}
 function restore(){for(const [b,q] of saved)b.quaternion.copy(q);for(const [b,p] of positions)b.position.copy(p);saved.clear();positions.clear();actor.group.updateWorldMatrix(true,true);}
 function aim(b,c,desired){if(!b?.parent||!c)return;const from=world(c).sub(world(b)).normalize(),to=desired.clone().normalize(),parent=b.parent.getWorldQuaternion(new T.Quaternion());if(from.lengthSq()<.9||to.lengthSq()<.9)return;save(b);b.quaternion.copy(parent.clone().invert().multiply(new T.Quaternion().setFromUnitVectors(from,to)).multiply(parent).multiply(b.quaternion));b.updateWorldMatrix(true,true);}
 function solve(a,b,h,target,pole=null){const base=world(a),l1=world(b).distanceTo(base),l2=world(h).distanceTo(world(b)),line=target.clone().sub(base),dist=clamp(line.length(),.04,l1+l2-.006);line.normalize();const along=(l1*l1+dist*dist-l2*l2)/(2*dist),off=Math.sqrt(Math.max(.0001,l1*l1-along*along)),guide=pole?.clone()??world(b).sub(base);guide.addScaledVector(line,-guide.dot(line));if(guide.lengthSq()<.0001)guide.set(0,0,1);guide.normalize();
  aim(a,b,base.clone().addScaledVector(line,along).addScaledVector(guide,off).sub(base));aim(b,h,target.clone().sub(world(b)));}
 function apply(tip,age=1){restore();if(!tip||bones.some(b=>!b))return;const [a,b,h]=bones,torso=bone('spine_01'),pelvis=bone('pelvis'),head=bone('head'),neck=bone('neck_01');actor.group.updateWorldMatrix(true,true);
  const grip=actor.hands?.gripPosition('chalk')??new T.Vector3(0,.055,0),center=tip.clone().add(new T.Vector3(0,.185,0)),desiredWrist=()=>center.clone().sub(grip.clone().applyQuaternion(h.getWorldQuaternion(new T.Quaternion())));
  const headWorld=head?.getWorldQuaternion(new T.Quaternion()),feet=['l','r'].map(side=>{const thigh=bone('thigh_'+side),knee=bone('calf_'+side),foot=bone('foot_'+side);return {thigh,knee,foot,p:world(foot),q:foot.getWorldQuaternion(new T.Quaternion())};});
  // Keep a deep, planted squat rather than bowing the chest/head to the floor.
  if(pelvis?.parent){const reach=world(b).distanceTo(world(a))+world(h).distanceTo(world(b)),short=world(a).distanceTo(desiredWrist())-reach;
   if(short>.02){positions.set(pelvis,pelvis.position.clone());const dy=clamp(short*.84,0,.16),shift=new T.Vector3(0,-dy,0).applyQuaternion(pelvis.parent.getWorldQuaternion(new T.Quaternion()).invert());pelvis.position.add(shift);pelvis.updateWorldMatrix(true,true);
    for(const f of feet){const target=f.p.clone();target.y=Math.max(actor.ground+.065,target.y);solve(f.thigh,f.knee,f.foot,target);save(f.foot);f.foot.quaternion.copy(f.foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(f.q));f.foot.updateWorldMatrix(true,true);}
   }
  }
  if(torso?.parent){
   // Small chest turn lets the head see the chalk without twisting one
   // cervical joint beyond its comfortable range. Feet retain travel heading.
   const rootQ=actor.group.getWorldQuaternion(new T.Quaternion()),local=tip.clone().sub(world(pelvis)).applyQuaternion(rootQ.clone().invert()),turn=clamp(local.x*1.05,-.43,.43),parentQ=torso.parent.getWorldQuaternion(new T.Quaternion());save(torso);torso.quaternion.premultiply(parentQ.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turn)).multiply(parentQ));torso.updateWorldMatrix(true,true);
   const shoulder=world(a),pivot=world(torso),length=world(b).distanceTo(shoulder)+world(h).distanceTo(world(b));if(shoulder.distanceTo(desiredWrist())>length-.008){const from=shoulder.clone().sub(pivot).normalize(),toward=desiredWrist().sub(pivot).normalize(),parent=torso.parent.getWorldQuaternion(new T.Quaternion()),change=new T.Quaternion().setFromUnitVectors(from,toward),angle=2*Math.acos(clamp(Math.abs(change.w),0,1));save(torso);torso.quaternion.premultiply(parent.clone().invert().multiply(new T.Quaternion().slerp(change,Math.min(1,.54/Math.max(.001,angle)))).multiply(parent));torso.updateWorldMatrix(true,true);}}

  // Turn gaze towards the drawing hand, distributing the twist over neck/head.
  // Limit horizontal and vertical angles anatomically; follow the circular
  // heading continuously, never snap the head to a vertical lookAt.
  if(head&&neck&&headWorld){
   const rootQ=actor.group.getWorldQuaternion(new T.Quaternion()),look=tip.clone().sub(world(head)).applyQuaternion(rootQ.clone().invert()),yaw=clamp(Math.atan2(look.x,look.z),-1.80,1.80),pitch=clamp(Math.atan2(-look.y,Math.hypot(look.x,look.z)),.27,.96),desired=rootQ.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pitch));
   const blend=clamp(age/.42,0,1),w=blend*blend*(3-2*blend),from=head.getWorldQuaternion(new T.Quaternion()),goal=headWorld.clone().slerp(desired,.98*w),delta=goal.clone().multiply(from.clone().invert()),nParent=neck.parent.getWorldQuaternion(new T.Quaternion());save(neck);neck.quaternion.premultiply(nParent.clone().invert().multiply(new T.Quaternion().slerp(delta,.44)).multiply(nParent));neck.updateWorldMatrix(true,true);
   save(head);head.quaternion.copy(head.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(goal));head.updateWorldMatrix(true,true);
  }
  // Fit a proper writing grip, not an independently rotated prop. The right
  // wrist's local +Y extends the forearm; local X is the cylindrical grip (either end of a chalk can pass the palm).
  // Set the elbow pole behind travel, a little up, for an open relaxed arm
  // instead of forcing the old GroundCast elbow across the chest.
  const rootQ=actor.group.getWorldQuaternion(new T.Quaternion()),back=new T.Vector3(0,0,-1).applyQuaternion(rootQ),up=new T.Vector3(0,1,0),out=new T.Vector3(-1,0,0).applyQuaternion(rootQ),pole=back.clone().addScaledVector(up,.35).addScaledVector(out,.20).normalize();
  let shaft=up.clone(),handQ=h.getWorldQuaternion(new T.Quaternion());
  for(let i=0;i<8;i++){
   const target=tip.clone().addScaledVector(shaft,.185).sub(grip.clone().applyQuaternion(handQ));solve(a,b,h,target,pole);
   const fore=world(h).sub(world(b)).normalize(),s=up.clone().addScaledVector(fore,-up.dot(fore));if(s.lengthSq()<.05)s.copy(out).addScaledVector(fore,-out.dot(fore));s.normalize();if(s.y<0)s.negate();
   const x=s.clone(),z=new T.Vector3().crossVectors(x,fore).normalize();handQ.setFromRotationMatrix(new T.Matrix4().makeBasis(x,fore,z));shaft.lerp(s,.72).normalize();save(h);h.quaternion.copy(h.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(handQ));h.updateWorldMatrix(true,true);
  }
  // The cylindrical chalk is bidirectional. This orientation places the
  // thumb naturally upwards; any remaining axial roll belongs to pronation
  // of the forearm, not a twist at the wrist seam.
  const foreQ=b.getWorldQuaternion(new T.Quaternion()),wristQ=h.getWorldQuaternion(new T.Quaternion()),axial=wristQ.clone().multiply(foreQ.clone().invert()),roll=2*Math.acos(clamp(Math.abs(axial.w),0,1)),share=Math.max(0,1-.28/Math.max(.001,roll));
  if(share>0){save(b);const p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(p.clone().invert().multiply(new T.Quaternion().slerp(axial,share)).multiply(p));b.updateWorldMatrix(true,true);save(h);h.quaternion.copy(b.getWorldQuaternion(new T.Quaternion()).invert().multiply(wristQ));h.updateWorldMatrix(true,true);}
  const upper=world(b).sub(world(a)).normalize(),fore=world(h).sub(world(b)).normalize(),handForward=new T.Vector3(0,1,0).applyQuaternion(h.getWorldQuaternion(new T.Quaternion())),gripWorld=world(h).add(grip.clone().applyQuaternion(h.getWorldQuaternion(new T.Quaternion()))),propAxis=gripWorld.clone().sub(tip).normalize(),handAxis=new T.Vector3(1,0,0).applyQuaternion(h.getWorldQuaternion(new T.Quaternion())),deg=x=>Math.acos(clamp(x,-1,1))*180/Math.PI;
  metrics={wristRoll:2*deg(Math.abs(h.quaternion.w)),elbowFlex:deg(upper.dot(fore)),wristBend:deg(handForward.dot(fore)),shaftMisalign:deg(propAxis.dot(handAxis)),gripDistance:gripWorld.distanceTo(tip)};

 }
 return {apply,restore,inspect:()=>metrics};
}
