// TAS uses an original game-authored physical rope; unlike a billboard, each
// cross-section is fitted against the current skinned pose on every frame.
export const TAS_DURATION=2.2;
const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const q=sat(x);return q*q*(3-2*q);};
export function createTasBindingVfx(T,{root,enabled=true}){
 const no=()=>{};if(!enabled)return {update:no,clear:no,dispose:no,inspect:()=>[]};
 const layer=new T.Group();layer.name='TAS · cordas ajustadas ao corpo';root.add(layer);
 const slots=new Map(),segments=84,sides=6;
 const material=new T.MeshStandardMaterial({color:0xc5a166,metalness:.1,roughness:.67,emissive:0x6b4217,emissiveIntensity:.35});
 const edge=new T.MeshStandardMaterial({color:0x755127,metalness:.08,roughness:.75,emissive:0x49290a,emissiveIntensity:.14});
 const names=['foot_l','foot_r','calf_l','calf_r','thigh_l','thigh_r','pelvis','spine_01','spine_02','spine_03','clavicle_l','clavicle_r','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r'];
 const point=()=>new T.Vector3(),right=point(),front=point(),up=point(),center=point(),delta=point(),a=point(),b=point(),radial=point(),tangent=point(),normal=point(),binormal=point();
 function tube(mat){const g=new T.BufferGeometry(),ar=new Float32Array((segments+1)*(sides+1)*3),norm=new Float32Array(ar.length),indices=[];
  for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){const k=i*(sides+1)+j,l=k+sides+1;indices.push(k,l,k+1,k+1,l,l+1);}
  g.setAttribute('position',new T.BufferAttribute(ar,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(norm,3).setUsage(T.DynamicDrawUsage));g.setIndex(indices);
  const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.visible=false;layer.add(mesh);
  return {mesh,g,ar,norm,path:Array.from({length:segments+1},point),radius:0};
 }
 function make(actor){let r=slots.get(actor.id);if(r)return r;
  r={id:actor.id,bones:Object.fromEntries(names.map(n=>[n,actor.model.getObjectByName(n)])),points:Object.fromEntries(names.map(n=>[n,point()])),leg:tube(material),torso:tube(material),legTwist:tube(edge),torsoTwist:tube(edge),visible:false,progress:[0,0],remaining:0};slots.set(actor.id,r);return r;
 }
 function paintTube(t,progress,thickness){const count=Math.floor(progress*segments);t.mesh.visible=count>0;if(!count)return;
  for(let i=0;i<=segments;i++){const c=t.path[i],prev=t.path[Math.max(0,i-1)],next=t.path[Math.min(segments,i+1)];tangent.copy(next).sub(prev).normalize();normal.copy(up).cross(tangent).normalize();if(normal.lengthSq()<.05)normal.copy(right);binormal.crossVectors(tangent,normal).normalize();
   for(let k=0;k<=sides;k++){const theta=k/sides*Math.PI*2;radial.copy(normal).multiplyScalar(Math.cos(theta)).addScaledVector(binormal,Math.sin(theta));const j=(i*(sides+1)+k)*3;t.ar[j]=c.x+thickness*radial.x;t.ar[j+1]=c.y+thickness*radial.y;t.ar[j+2]=c.z+thickness*radial.z;t.norm[j]=radial.x;t.norm[j+1]=radial.y;t.norm[j+2]=radial.z;}}
  t.g.attributes.position.needsUpdate=true;t.g.attributes.normal.needsUpdate=true;t.g.setDrawRange(0,count*sides*6);
 }
 function trace(r,actor,age,kind){const isLeg=kind==='leg',path=r[kind].path,path2=r[kind+'Twist'].path,p=r.points,loose=(1-smooth((age-(isLeg?.03:.32))/.62))*.15;
  const waist=p.pelvis,shoulder=a.copy(p.clavicle_l).lerp(p.clavicle_r,.5);up.copy(shoulder).sub(waist).normalize();if(up.lengthSq()<.5)up.set(0,1,0);
  right.copy(p.clavicle_r).sub(p.clavicle_l).normalize();right.addScaledVector(up,-right.dot(up)).normalize();if(right.lengthSq()<.5)right.set(1,0,0).applyQuaternion(actor.group.quaternion);front.crossVectors(right,up).normalize();
  let maxR=0;
  for(let i=0;i<=segments;i++){
   const f=i/segments;let rx,rz;
   if(isLeg){center.copy(p.foot_l).lerp(p.calf_l,.12+.78*f);b.copy(p.foot_r).lerp(p.calf_r,.12+.78*f);delta.copy(center).sub(b);center.lerp(b,.5);rx=Math.abs(delta.dot(right))*.5+.105+loose;rz=Math.abs(delta.dot(front))*.5+.105+loose;}
   else{
    center.copy(waist).lerp(shoulder,.06+.82*f);
    rx=.18+.105*f+loose;rz=.125+.03*Math.sin(f*Math.PI)+loose;
    // Elbows or hands at the same height increase the contour only locally,
    // so the tightened rope follows arm movement instead of clipping or floating.
    for(const name of ['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r']){delta.copy(p[name]).sub(center);if(Math.abs(delta.dot(up))<.18){rx=Math.max(rx,Math.abs(delta.dot(right))+.055+loose);rz=Math.max(rz,Math.abs(delta.dot(front))+.052+loose);}}
   }
   maxR=Math.max(maxR,rx,rz);const theta=f*Math.PI*2*(isLeg?2.65:2.45)+(isLeg?.55:2.1);
   path[i].copy(center).addScaledVector(right,Math.cos(theta)*rx).addScaledVector(front,Math.sin(theta)*rz);
   // A fine second strand is wound against the first, rather than a duplicate floating helix.
   path2[i].copy(center).addScaledVector(right,Math.cos(theta+.075)*(rx+.007)).addScaledVector(front,Math.sin(theta+.075)*(rz+.007)).addScaledVector(up,.008*Math.sin(f*125));
  }
  r[kind].radius=maxR;
 }
 function update(clock,actors){for(const r of slots.values()){r.visible=false;r.leg.mesh.visible=r.torso.mesh.visible=r.legTwist.mesh.visible=r.torsoTwist.mesh.visible=false;}
  for(const a of actors){if(!a.alive||!a.visible||!a.actor?.model||a.tasUntil<=clock)continue;const actor=a.actor,r=make(actor);if(names.some(n=>!r.bones[n]))continue;actor.group.updateWorldMatrix(true,true);for(const n of names)r.bones[n].getWorldPosition(r.points[n]);
   const remaining=a.tasUntil-clock,age=TAS_DURATION-remaining,leg=smooth(age/.56),torso=smooth((age-.22)/.67);
   trace(r,actor,age,'leg');trace(r,actor,age,'torso');
   paintTube(r.leg,leg,.023);paintTube(r.legTwist,leg,.010);paintTube(r.torso,torso,.023);paintTube(r.torsoTwist,torso,.010);
   r.remaining=remaining;r.visible=true;r.progress=[leg,torso];
  }
 }
 function clear(){for(const r of slots.values()){r.visible=false;for(const k of ['leg','torso','legTwist','torsoTwist'])r[k].mesh.visible=false;}}
 function dispose(){for(const r of slots.values())for(const k of ['leg','torso','legTwist','torsoTwist'])r[k].g.dispose();slots.clear();material.dispose();edge.dispose();layer.removeFromParent();}
 return {update,clear,dispose,inspect:()=>[...slots.values()].filter(r=>r.visible).map(r=>({id:r.id,remaining:r.remaining,progress:r.progress,legRadius:r.leg.radius,torsoRadius:r.torso.radius,source:'Casa da Vida anatomical rope mesh',strands:2}))};
}
