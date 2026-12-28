// Original authored Three.js visual reconstruction; no external models, textures or protected art.
// Authoritative events only. No damage, HP, cooldown or targeting changes here.
import {shadowClonePose} from './necromancy-authority.mjs';
export function createNecromancyVfx({T,scene,mage,mobile=false}){
 const root=new T.Group();root.name='Necromancy effects';scene.add(root);
 const jobs=new Map(),max=mobile?3:5,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),v=()=>new T.Vector3();
 const actorPos=id=>mage.getActor(id)?.group?.position;
 const point=(id,fallback)=>actorPos(id)?.clone()??(fallback?.clone?.()??new T.Vector3(fallback?.x||0,fallback?.y||0,fallback?.z||0));
 const temp=new T.Object3D(),axis=new T.Vector3(0,1,0),dir=v();
 const shellGeo=new T.PlaneGeometry(1.45,2.05);
 const shadowVertex=`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const shadowFragment=`varying vec2 uv0;uniform float age,opacity,flash,side;
 float ell(vec2 p,vec2 c,vec2 r){return (length((p-c)/r)-1.)*min(r.x,r.y);}
 float lineS(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec2 p=uv0;float n=hash(floor(p*vec2(115.,145.))+floor(age*23.));
 float row=hash(vec2(floor(p.y*28.),floor(age*34.)));
 p.x+=(row>.82?(.025*(row-.5)) : 0.)*(.25+flash);
 float gait=sin(age*15.)*.035;
 vec2 h=vec2(.5,.85); float d=ell(p,h,vec2(.11,.105));d=min(d,ell(p,vec2(.50,.60),vec2(.18,.18)));
 d=min(d,lineS(p,vec2(.41,.48),vec2(.32+gait,.14),.065));
 d=min(d,lineS(p,vec2(.56,.48),vec2(.69-gait,.16),.066));
 d=min(d,lineS(p,vec2(.37,.68),vec2(.21-side*gait,.47),.064));
 d=min(d,lineS(p,vec2(.63,.68),vec2(.79+side*gait,.49),.065));
 d+=(n-.5)*.032; float body=1.-smoothstep(-.035,.025,d);
 float fog=(1.-smoothstep(.0,.135,d))*.30;
 float edge=(1.-smoothstep(.008,.055,abs(d)))*.34;
 vec3 col=mix(vec3(.035,.014,.070),vec3(.35,.17,.52),edge);
 col=mix(col,vec3(.99,.96,1.),flash*(row>.38?1.:.30));
 float a=clamp(body*.83+fog+edge*.18,0.,1.)*opacity;
 gl_FragColor=vec4(col,a);}`;
 const handGeo=new T.SphereGeometry(1,mobile?6:10,mobile?5:7),fingerGeo=new T.CapsuleGeometry(.06,.17,2,5),sparkGeo=new T.IcosahedronGeometry(.055,0),palmGeo=new T.SphereGeometry(1,8,6),ringGeo=new T.RingGeometry(.75,1.0,mobile?28:48);
 const handMat=new T.MeshStandardMaterial({color:0x12071c,emissive:0x2a1040,emissiveIntensity:.7,roughness:.87});
 const shadowMats=[];
 const sparkMat=new T.MeshBasicMaterial({color:0x9852e5,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,vertexColors:false});
 const ringMat=new T.MeshBasicMaterial({color:0x451563,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide});
 function mesh(geo,mat,parent){const m=new T.Mesh(geo,mat);m.castShadow=false;m.receiveShadow=false;parent.add(m);return m;}
 function shadow(parent,side){
  const m=new T.ShaderMaterial({uniforms:{age:{value:0},opacity:{value:0},flash:{value:0},side:{value:side}},vertexShader:shadowVertex,fragmentShader:shadowFragment,transparent:true,depthWrite:false,side:T.DoubleSide});
  const shade=mesh(shellGeo,m,parent);shade.frustumCulled=false;shade.renderOrder=9;shadowMats.push(m);return shade;
 }
 function grip(parent){
  const pivot=new T.Group();parent.add(pivot);const palm=new T.Object3D();pivot.add(palm);const fingers=[];palm.scale.set(.15,.24,.095);palm.position.y=.17;
  const joints=[];
  for(let f=0;f<5;f++){
   const g=new T.Group();g.position.set((f-2)*.067,.30,0);pivot.add(g);
   const h=new T.Object3D();g.add(h);fingers.push(h);h.position.y=.10;h.scale.set(.55,1.0+(2-Math.abs(f-2))*.15,.58);
   const tip=new T.Group();tip.position.y=.19;g.add(tip);const t=new T.Object3D();tip.add(t);fingers.push(t);t.position.y=.055;t.scale.set(.49,.63,.52);joints.push([g,tip,f]);
  }
  return {pivot,joints,palm,fingers};
 }
 function spawn(e){
  if(jobs.size>=max)return null;
  const group=new T.Group();group.name=e.id;root.add(group);
  const j={id:e.id,spell:e.spell,actor:e.actor,target:e.target,origin:e.origin,point:e.point,duration:e.duration||2,windup:e.windup||0,age:0,released:false,finishAt:null,impactAt:-9,impactIndex:0,group};
  if(e.spell==='necromancy-shadow-clones'){
   j.figures=[shadow(group,-1),shadow(group,1)];j.cloneHp=[4,4];j.cloneHits=[-99,-99];
   j.sparks=new T.InstancedMesh(sparkGeo,sparkMat,mobile?12:24);group.add(j.sparks);j.sparks.frustumCulled=false;j.sparks.count=0;
  }else if(e.spell==='necromancy-shadow-prison'){
   j.hands=Array.from({length:mobile?4:6},()=>grip(group));
   j.palms=new T.InstancedMesh(palmGeo,handMat,j.hands.length);j.digits=new T.InstancedMesh(fingerGeo,handMat,j.hands.length*10);group.add(j.palms,j.digits);j.palms.frustumCulled=j.digits.frustumCulled=false;
   j.ring=mesh(ringGeo,ringMat.clone(),group);j.ring.rotation.x=-Math.PI/2;
  }else if(e.spell==='necromancy-life-drain'){
   j.sparks=new T.InstancedMesh(sparkGeo,sparkMat,mobile?44:84);group.add(j.sparks);j.sparks.frustumCulled=false;j.sparks.count=0;
   // two uninterrupted, tapered particle streams; surrounding violet sparks retain the direction target→hands.
   j.lines=[];
   for(let i=0;i<2;i++){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(3*24),3));const mat=new T.LineBasicMaterial({color:0x6d35bf,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});const line=new T.Line(geo,mat);line.frustumCulled=false;group.add(line);j.lines.push(line);}
  }
  jobs.set(j.id,j);return j;
 }
 function release(e){let j=jobs.get(e.id)??spawn(e);if(j){j.released=true;j.age=j.windup;j.releaseAt=j.age;}}
 function event(phase,e){
  if(!e||!['necromancy-shadow-clones','necromancy-shadow-prison','necromancy-life-drain'].includes(e.spell))return;
  if(phase==='start'){if(!jobs.has(e.id))spawn(e);}
  if(phase==='release')release(e);
  const j=jobs.get(e.id);if(!j)return;
  if(phase==='impact'||phase==='tick'){j.impactAt=j.age;j.impactIndex=e.index||0;}
  if(phase==='clone-hit'||phase==='clone-defeated'){j.cloneHp[e.index]=e.health;j.cloneHits[e.index]=j.age;}if(phase==='finish')j.finishAt=j.age;
 }
 function putParticles(j,count,fn){
  if(!j.sparks)return;
  j.sparks.count=count;for(let i=0;i<count;i++){const [p,s,elong]=fn(i,count);temp.position.copy(p);temp.scale.set(s,s*(elong||1),s);temp.rotation.set(0,0,0);temp.updateMatrix();j.sparks.setMatrixAt(i,temp.matrix);}j.sparks.instanceMatrix.needsUpdate=true;
 }
 function cloneFrame(j,a,b,t,fade){
  const direction=b.clone().sub(a);direction.y=0;if(direction.lengthSq()<1e-5)direction.set(0,0,1);direction.normalize();const lateral=new T.Vector3(-direction.z,0,direction.x);
  for(let i=0;i<2;i++){const m=j.figures[i],p=shadowClonePose(T,a,b,t,i);m.position.copy(p.center);m.rotation.y=Math.atan2(direction.x,direction.z);m.scale.set(1+p.ease*.10,1-.06*p.ease,1);const u=m.material.uniforms;u.age.value=t;u.opacity.value=(j.cloneHp[i]>0?1:clamp(1-(j.age-j.cloneHits[i])*9,0,1))*fade*p.opacity;u.flash.value=Math.max(i===j.impactIndex?Math.max(0,1-(j.age-j.impactAt)*12):0,Math.max(0,1-(j.age-j.cloneHits[i])*13));}
  putParticles(j,j.sparks.instanceMatrix.count,(i,n)=>{const q=i/n,theta=q*6.28+t*3,rad=.2+q*.7,flash=Math.max(0,1-(j.age-j.impactAt)*5);return [b.clone().add(new T.Vector3(Math.sin(theta)*rad,.72+q*.55,Math.cos(theta)*rad)),flash*fade*(.4+q),1];});
 }
 function handFrame(j,b,t,fade){
  const rise=clamp(t*5,0,1);j.ring.position.copy(b);j.ring.position.y+=.025;j.ring.scale.setScalar(.72+rise*.15);j.ring.material.opacity=.55*fade*rise;
  j.hands.forEach(({pivot,joints},i)=>{const q=i/j.hands.length*6.28;const growth=clamp((t-i*.035)*5,0,1);pivot.position.copy(b).add(new T.Vector3(Math.sin(q)*.57,-.42+growth*.44,Math.cos(q)*.57));pivot.rotation.y=q+Math.PI;pivot.rotation.x=-.35;const s=fade*(.75+growth*.35);pivot.scale.set(s,s,s);joints.forEach(([g,tip,f])=>{g.rotation.x=-(.15+rise*.9);g.rotation.z=(f-2)*.10;tip.rotation.x=-rise*.75;});});
  // Keep all articulated hands in two draw calls (palm + finger segments).
  j.group.updateMatrixWorld(true);let k=0;j.hands.forEach((h,i)=>{j.palms.setMatrixAt(i,h.palm.matrixWorld);for(const finger of h.fingers)j.digits.setMatrixAt(k++,finger.matrixWorld);});j.palms.instanceMatrix.needsUpdate=j.digits.instanceMatrix.needsUpdate=true;
 }
 function beamFrame(j,a,b,t,fade){
  const ca=mage.getActor(j.actor),left=mage.worldSocket?.(ca,'hand_l')??a.clone().add(new T.Vector3(-.35,.60,0)),right=mage.worldSocket?.(ca,'hand_r')??a.clone().add(new T.Vector3(.35,.60,0));
  const center=b.clone().add(new T.Vector3(0,.92,0)),hands=[left,right],active=j.released?1:0;
  function curve(u,i,phase){const p=center.clone().lerp(hands[i],u);p.y+=Math.sin(u*Math.PI)*(.38+.15*Math.sin(t*6+phase));p.x+=Math.sin(u*7.2+t*3+phase)*.10*Math.sin(u*Math.PI);p.z+=Math.cos(u*6.7+t*4+phase)*.12*Math.sin(u*Math.PI);return p;}
  for(let i=0;i<2;i++){const l=j.lines[i];l.material.opacity=.36*fade*active;const arr=l.geometry.attributes.position;for(let k=0;k<24;k++){const p=curve(k/23,i,i*1.4);arr.setXYZ(k,p.x,p.y,p.z);}arr.needsUpdate=true;}
  putParticles(j,j.sparks.instanceMatrix.count,(i,n)=>{const q=((i/n)+t*(.92+(i%3)*.06))%1,phase=i*2.399,hand=i%2,p=curve(q,hand,phase);p.x+=Math.sin(phase+t*5)*.16*Math.sin(q*Math.PI);p.z+=Math.cos(phase+t*4)*.16*Math.sin(q*Math.PI);const s=active*fade*(.45+.5*Math.sin(q*Math.PI))*(1+(i%5)*.1);return [p,s,1.9];});
 }
 function remove(j){root.remove(j.group);j.group.traverse(o=>{if(j.figures?.includes(o)){o.material.dispose();const k=shadowMats.indexOf(o.material);if(k>=0)shadowMats.splice(k,1);}if(o.isLine){o.geometry.dispose();o.material.dispose();}});j.ring?.material.dispose();j.sparks?.dispose?.();j.palms?.dispose?.();j.digits?.dispose?.();jobs.delete(j.id);}
 function update(dt,camera=null){
  dt=Math.max(0,Math.min(.15,Number(dt)||0));
  for(const j of [...jobs.values()]){
   j.age+=dt;const t=Math.max(0,j.age-j.windup),fade=j.finishAt==null?1:clamp(1-(j.age-j.finishAt)*5,0,1);
   if(fade<=0||j.age>j.windup+j.duration+1.2){remove(j);continue;}
   const a=point(j.actor,j.origin),b=point(j.target,j.point);
   if(j.figures){cloneFrame(j,a,b,t,fade);if(camera)for(const f of j.figures){const yaw=Math.atan2(camera.position.x-f.position.x,camera.position.z-f.position.z);f.rotation.y=yaw;}}
   else if(j.hands)handFrame(j,b,t,fade*(j.released?1:.35));
   else if(j.lines)beamFrame(j,a,b,t,fade);
  }
 }
 function clear(){for(const j of [...jobs.values()])remove(j);}
 function destroy(){clear();scene.remove(root);[shellGeo,handGeo,fingerGeo,sparkGeo,palmGeo,ringGeo].forEach(g=>g.dispose());[handMat,sparkMat,ringMat].forEach(m=>m.dispose());}
 return {event,update,clear,destroy,inspect:()=>({effects:jobs.size,data:[...jobs.values()].map(j=>({id:j.id,spell:j.spell,age:j.age,particles:j.sparks?.count||0,hands:j.hands?.length||0,clones:j.figures?.length||0}))})};
}
