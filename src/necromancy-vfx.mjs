import {createDrainSuction} from './drain-suction-vfx.mjs?v=cdv-unified-20261229-46';
// Original authored Three.js visual reconstruction; no external models, textures or protected art.
// Authoritative events only. No damage, HP, cooldown or targeting changes here.
// Clone positions and contact timing come solely from authority's clone-pose event.
import {createGhostKnightPool} from './shadow-ghost-knight.mjs?v=cdv-unified-20261229-49';
import {createArticulatedHands,GRIP_PALM} from './mage-articulated-hands.mjs';
export function createNecromancyVfx({T,scene,mage,mobile=false,renderer=null,camera=null,necromancerCount=1,loader=new T.TextureLoader()}){
 const root=new T.Group();root.name='Necromancy effects';scene.add(root);
 const jobs=new Map(),settlingDrain=new Map(),max=Math.max(mobile?3:5,necromancerCount),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),v=()=>new T.Vector3();
 const actorPos=id=>mage.getActor(id)?.group?.position;
 const point=(id,fallback)=>actorPos(id)?.clone()??(fallback?.clone?.()??new T.Vector3(fallback?.x||0,fallback?.y||0,fallback?.z||0));
 const temp=new T.Object3D(),axis=new T.Vector3(0,1,0),dir=v();
 const ghostPool=createGhostKnightPool(T,{root,mobile,count:necromancerCount}),cloneVisualPool=[];
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 const sparkGeo=new T.IcosahedronGeometry(.055,0),portalGeo=new T.PlaneGeometry(1,1);
 const prisonPool=[],prisonCap=mobile?2:4,drainPool=[];
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sparkMat=new T.MeshBasicMaterial({color:0x9852e5,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,vertexColors:false});
 const atlases={},urls={portal:'necromancy-abyss-pool-floor.png',smoke:'necromancy-wraith-smoke.png',...(necromancerCount>0?{step:'necromancy-shadow-step.png',wind:'smoke.webp'}:{})};
 let atlasReady=false,gpuWarm=false;
 const loaded=Promise.all(Object.entries(urls).map(([k,file])=>new Promise(resolve=>{
  const texture=loader.load(new URL('../assets/vfx/divine/'+file,import.meta.url).href,()=>resolve(true),undefined,()=>resolve(false));texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.magFilter=texture.minFilter=T.LinearFilter;atlases[k]=texture;
 }))).then(ok=>atlasReady=ok.every(Boolean));
 function atlasSprite(group,key,ground=false,white=false){
  const mat=new T.ShaderMaterial({uniforms:{sheet:{value:atlases[key]},frame:{value:0},alpha:{value:0},white:{value:white?1:0},dim:{value:key==='step'?.55:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D sheet;uniform float frame,alpha,white,dim;void main(){float f=mod(frame,64.);vec2 q=(vec2(mod(floor(f),8.),7.-floor(floor(f)/8.))+u*.98+.01)/8.;vec4 c=texture2D(sheet,q);float edge=smoothstep(0.,.1,u.x)*smoothstep(0.,.12,u.y)*(1.-smoothstep(.90,1.,u.x))*(1.-smoothstep(.88,1.,u.y));gl_FragColor=vec4(mix(c.rgb*dim,vec3(1.),white),c.a*alpha*edge);
 #include <colorspace_fragment>
 }`,transparent:true,depthWrite:false,side:T.DoubleSide,blending:white?T.AdditiveBlending:T.NormalBlending,toneMapped:false});
  const m=new T.Mesh(portalGeo,mat);m.frustumCulled=false;m.visible=false;m.renderOrder=ground?9:11;if(ground)m.rotation.x=-Math.PI/2;group.add(m);return m;
 }
 function mesh(geo,mat,parent){const m=new T.Mesh(geo,mat);m.castShadow=false;m.receiveShadow=false;parent.add(m);return m;}
 function makeCloneVisual(){
  const group=new T.Group();root.add(group);group.visible=false;
  const figures=Array.from({length:2},()=>({birth:atlasSprite(group,'step'),trail:atlasSprite(group,'smoke'),glint:atlasSprite(group,'step',false,true),vanish:atlasSprite(group,'step'),knight:null}));
  const result={group,figures,used:false};cloneVisualPool.push(result);return result;
 }
 function acquireClones(){
  const result=cloneVisualPool.find(x=>!x.used);if(!result)return null;result.used=true;result.group.visible=true;
  for(const f of result.figures){f.knight=ghostPool.borrow();for(const m of [f.birth,f.trail,f.glint,f.vanish])m.visible=false;}
  return result;
 }
 function freeClones(result){if(!result)return;result.used=false;result.group.visible=false;for(const f of result.figures){ghostPool.release(f.knight);f.knight=null;}}
 function fittedHand(group,side,material){
  const model=new T.Group(),wrist=new T.Bone();wrist.name='hand_'+side;model.add(wrist);group.add(model);
  const api=createArticulatedHands(T,{model}),rig=api.rig[side],skin=rig.mesh;skin.material=material;skin.castShadow=false;skin.receiveShadow=false;skin.frustumCulled=false;
  const nodes=rig.fingers.flatMap(f=>f.bs);
  api.set('open','open',Infinity);const open=nodes.map(n=>n.quaternion.clone());
  api.set('staff','staff',Infinity);const closed=nodes.map(n=>n.quaternion.clone());
  model.visible=false;return {model,side,skin,wrist,rig,nodes,open,closed};
 }
 function makePrison(){
  const group=new T.Group();group.name='Prisão sombria · Abyss Pool e mãos articuladas';root.add(group);group.visible=false;
  const mat=new T.MeshStandardMaterial({color:0x26133e,roughness:.82,metalness:0,emissive:0x381a50,emissiveIntensity:.52,transparent:true,opacity:.88,depthWrite:true});
  const hands=['l','r'].map(side=>fittedHand(group,side,mat)),portal=atlasSprite(group,'portal',true),smoke=Array.from({length:mobile?2:4},()=>atlasSprite(group,'smoke'));
  const visual={group,mat,hands,portal,smoke,used:false};prisonPool.push(visual);return visual;
 }
 function borrowPrison(){
  const p=prisonPool.find(r=>!r.used)??(prisonPool.length<prisonCap?makePrison():null);if(p){p.used=true;p.group.visible=true;p.mat.opacity=0;for(const h of p.hands)h.model.visible=false;p.portal.visible=false;for(const m of p.smoke)m.visible=false;}return p;
 }
 function freePrison(p){if(!p)return;p.used=false;p.group.visible=false;}
 // Licensed Wraith Smoke Loop is shared with the prison; only the placement,
 // size, playback and opacity are authored here. Lights are persistent and
 // shadowless so active channels cannot increase shader light count.
 function makeDrainRealm(){
  const group=new T.Group();group.name='Duat · névoa e luz violeta';root.add(group);group.visible=false;
  const smoke=Array.from({length:2},()=>Array.from({length:mobile?3:5},()=>atlasSprite(group,'smoke')));
  const lights=Array.from({length:2},()=>{const l=new T.PointLight(0xa94dff,0,5.5,2);l.castShadow=false;l.name='Drenagem · luz violeta dinâmica';root.add(l);return l;});
  const suction=createDrainSuction(T,group,atlases.wind,{mobile,reduced});
  const d={group,smoke,lights,suction,used:false,weight:0};drainPool.push(d);return d;
 }
 function borrowDrain(){const d=drainPool.find(r=>!r.used);if(d){d.used=true;d.group.visible=true;}return d;}
 function freeDrain(d){if(!d)return;d.used=false;d.weight=0;d.group.visible=false;d.suction.hide();for(const row of d.smoke)for(const m of row)m.visible=false;for(const l of d.lights)l.intensity=0;}
 function realmFrame(j,a,b,t,fade,camera){
  const d=j.realm;if(!d)return;const weight=smooth(j.age/.46)*fade;d.weight=weight;
  const still=reduced(),age=still?.7:t,lift=mage.getActor(j.actor)?.drainHover?.lift??0;
  d.suction.update(a,b,t,weight,lift,camera);
  for(let i=0;i<2;i++){
   const center=i?b:a,l=d.lights[i];
   l.position.copy(center).y+=.78+(i?0:lift*.62);l.intensity=weight*(i?9:12+lift*3.8);
   for(let k=0;k<d.smoke[i].length;k++){
    const m=d.smoke[i][k],f=k/d.smoke[i].length,theta=f*6.283+age*.24+i*1.8;
    const radius=k===0?.36:.72+Math.sin(k*2.39)*.16;
    const y=.62+(i?0:lift*.60)+(k%3)*.23+(still?0:.09*Math.sin(age*1.9+k));
    m.position.copy(center).add(new T.Vector3(Math.cos(theta)*radius,y,Math.sin(theta)*radius));
    m.scale.set(1.95+(k%2)*.43,2.1+(k%3)*.30,1);
    if(camera)m.quaternion.copy(camera.quaternion);
    m.material.uniforms.alpha.value=weight*(k===0?.47:.33);
    m.material.uniforms.frame.value=Math.floor(age*22+k*13+i*9)%64;
    m.visible=atlasReady&&weight>.01;
   }
  }
 }
 function frame(id){
  for(const j of jobs.values())if(j.realm&&(j.actor===id||j.target===id)){const lift=mage.getActor(j.actor)?.drainHover?.lift??0;return {weight:j.realm.weight,lift,point:point(j.actor,j.origin).add(new T.Vector3(0,lift+.90,0))};}
  // Wind/beam finish sooner than the graceful return to ground. Keep the
  // view following the physical-looking descent, without prolonging VFX.
  for(const [actor,d] of settlingDrain){const lift=mage.getActor(actor)?.drainHover?.lift??0;if(lift<.001){settlingDrain.delete(actor);continue;}if(actor===id||d.target===id)return {weight:0,lift,point:point(actor).add(new T.Vector3(0,lift+.90,0))};}return null;
 }
 function exposure(id){let e=0;for(const j of jobs.values())if(j.realm&&(j.actor===id||j.target===id))e=Math.max(e,j.realm.weight);return e;}
 function spawn(e){
  if(jobs.size>=max)return null;
  const group=new T.Group();group.name=e.id;root.add(group);
  const j={id:e.id,spell:e.spell,actor:e.actor,target:e.target,origin:e.origin,point:e.point,duration:e.duration||2,windup:e.windup||0,age:0,released:false,finishAt:null,impactAt:-9,impactIndex:0,group};
  if(e.spell==='necromancy-shadow-clones'){
   j.cloneVisual=acquireClones();j.figures=j.cloneVisual?.figures??[];j.cloneHp=[4,4];j.cloneHits=[-99,-99];j.ghostPoses=[null,null];j.contact=[false,false];
   j.sparks=new T.InstancedMesh(sparkGeo,sparkMat,mobile?12:24);group.add(j.sparks);j.sparks.frustumCulled=false;j.sparks.count=0;
  }else if(e.spell==='necromancy-shadow-prison'){
   j.prison=borrowPrison();j.hands=j.prison?.hands??[];j.ankles=[];j.bound=false;
  }else if(e.spell==='necromancy-life-drain'){
   j.realm=borrowDrain();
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
  if(phase==='clone-pose'&&j.ghostPoses)j.ghostPoses[e.index]=e.pose;
  if(phase==='impact'||phase==='tick'){j.impactAt=j.age;j.impactIndex=e.index||0;if(j.contact)j.contact[e.index]=!!e.contact;if(j.hands)j.bound=true;}
  if(phase==='clone-hit'||phase==='clone-defeated'){j.cloneHp[e.index]=e.health;j.cloneHits[e.index]=j.age;}if(phase==='finish')j.finishAt=j.age;
 }
 function putParticles(j,count,fn){
  if(!j.sparks)return;
  j.sparks.count=count;for(let i=0;i<count;i++){const [p,s,elong]=fn(i,count);temp.position.copy(p);temp.scale.set(s,s*(elong||1),s);temp.rotation.set(0,0,0);temp.updateMatrix();j.sparks.setMatrixAt(i,temp.matrix);}j.sparks.instanceMatrix.needsUpdate=true;
 }
 function cloneFrame(j,a,b,t,fade,camera){
  const sprite=(m,p,w,h,frame,alpha)=>{m.visible=alpha>.005;m.position.copy(p);m.scale.set(w,h,1);if(camera)m.quaternion.copy(camera.quaternion);m.material.uniforms.frame.value=frame;m.material.uniforms.alpha.value=alpha;};
  j.cloneAudit=[];
  for(let i=0;i<j.figures.length;i++){
   const f=j.figures[i],p=j.ghostPoses[i];if(!p)continue;const q=p.age,appear=smooth((t-.18)/.28),dead=j.cloneHp[i]<=0,opacity=p.opacity*fade*(dead?clamp(1-(j.age-j.cloneHits[i])*9,0,1):1);
   if(f.knight)ghostPool.pose(f.knight,p,t,opacity);
   const tail=clamp((p.speed??0)/10.5,0,1),vanish=p.status==='fade'?1:0;
   sprite(f.birth,p.start.clone().add(new T.Vector3(0,.60,0)),1.6,1.75,Math.min(63,Math.floor(t*95)),appear*Math.max(0,1-(t-.22)*1.8)*.65*fade*(dead?0:1));
   sprite(f.trail,p.feet.clone().addScaledVector(p.direction,-.65).add(new T.Vector3(0,.68,0)),2.45,1.35,Math.floor((t*30+i*14)%64),tail*opacity*.67);
   sprite(f.vanish,p.feet.clone().add(new T.Vector3(0,.63,0)),1.7,1.7,Math.min(63,Math.floor(q*90)%64),vanish*opacity*.88*fade*(dead?0:1));
   const pulse=j.contact[i]&&j.impactIndex===i?Math.max(0,1-(j.age-j.impactAt)/.10):0;
   sprite(f.glint,b.clone().add(new T.Vector3(0,.94,0)),1.35,.72,Math.floor(Math.abs(q)*150)%64,pulse*.60);
   j.cloneAudit.push({i,position:p.feet.toArray(),start:p.start.toArray(),end:p.end.toArray(),opacity,native:f.knight?.active??null,contact:j.contact[i],phase:q,slash:p.phase,status:p.status,attempts:p.attempts,moved:p.moved,blade:f.knight?.bladeAudit??null});
  }
  putParticles(j,j.sparks.instanceMatrix.count,(i,n)=>{const q=i/n,theta=q*6.28+t*3,rad=.2+q*.7,flash=j.contact[j.impactIndex]?Math.max(0,1-(j.age-j.impactAt)*5):0;return [b.clone().add(new T.Vector3(Math.sin(theta)*rad,.72+q*.55,Math.cos(theta)*rad)),flash*fade*(.4+q),1];});
 }
 function handFrame(j,b,t,fade,camera){
  const p=j.prison;if(!p)return;
  const target=mage.getActor(j.target),visible=j.bound&&j.released&&fade>0;
  p.group.visible=visible;if(!visible)return;
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  const open=smooth(t/.24),rise=smooth((t-.20)/.34),close=smooth((t-.46)/.34);
  p.portal.visible=atlasReady&&open>0;p.portal.position.copy(b).y+=.035;p.portal.scale.setScalar(2.15*open);p.portal.material.uniforms.alpha.value=fade*open;p.portal.material.uniforms.frame.value=Math.floor(t*30)%64;
  for(let i=0;i<p.smoke.length;i++){
   const m=p.smoke[i],angle=i/p.smoke.length*Math.PI*2+t*.45;
   m.visible=atlasReady&&open>0;m.position.copy(b).add(new T.Vector3(Math.cos(angle)*.69,.36+.13*Math.sin(t*4+i),Math.sin(angle)*.69));m.scale.set(.76,.80,1);if(camera)m.quaternion.copy(camera.quaternion);m.material.uniforms.alpha.value=.18*fade*open;m.material.uniforms.frame.value=Math.floor(t*30+i*13)%64;
  }
  p.mat.opacity=.88*fade;j.ankles=[];
  const worldQ=target?.group?.getWorldQuaternion(new T.Quaternion())??new T.Quaternion(),feet=['l','r'].map((side,i)=>mage.worldSocket?.(target,'foot_'+side)??b.clone().add(new T.Vector3(i? .16:-.16,.10,0).applyQuaternion(worldQ)));
  for(let i=0;i<2;i++){
   const h=p.hands[i],ankle=feet[i].clone().add(new T.Vector3(0,.06,0)),other=feet[1-i],out=ankle.clone().sub(other).setY(0);if(out.lengthSq()<.001)out.set(i?1:-1,0,0).applyQuaternion(worldQ).setY(0);out.normalize();
   const y=new T.Vector3(0,1,0),z=out.clone(),x=y.clone().cross(z).normalize(),rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)),scale=2.8;
   h.model.scale.setScalar(scale);h.model.quaternion.copy(rot);
   const gripPoint=ankle.clone().add(new T.Vector3(0,.075,0)),offset=new T.Vector3(...GRIP_PALM).multiplyScalar(scale).applyQuaternion(rot);
   h.model.position.copy(gripPoint).sub(offset);h.model.position.y-=.28*(1-rise);
   for(let k=0;k<h.nodes.length;k++)h.nodes[k].quaternion.copy(h.open[k]).slerp(h.closed[k],close);
   h.model.visible=rise>0;h.model.updateMatrixWorld(true);h.skin.skeleton.update();
   const actual=h.model.localToWorld(new T.Vector3(...GRIP_PALM));j.ankles.push({side:h.side,point:gripPoint.toArray(),palm:actual.toArray(),distance:actual.distanceTo(gripPoint),gripProgress:close,triangles:h.skin.geometry.index.count/3});
  }
 }
 function beamFrame(j,a,b,t,fade){
  const ca=mage.getActor(j.actor),left=mage.worldSocket?.(ca,'hand_l')??a.clone().add(new T.Vector3(-.35,.60,0)),right=mage.worldSocket?.(ca,'hand_r')??a.clone().add(new T.Vector3(.35,.60,0));
  const center=b.clone().add(new T.Vector3(0,.92,0)),hands=[left,right],active=j.released?1:0;
  function curve(u,i,phase){const p=center.clone().lerp(hands[i],u);p.y+=Math.sin(u*Math.PI)*(.38+.15*Math.sin(t*6+phase));p.x+=Math.sin(u*7.2+t*3+phase)*.10*Math.sin(u*Math.PI);p.z+=Math.cos(u*6.7+t*4+phase)*.12*Math.sin(u*Math.PI);return p;}
  for(let i=0;i<2;i++){const l=j.lines[i];l.material.opacity=.36*fade*active;const arr=l.geometry.attributes.position;for(let k=0;k<24;k++){const p=curve(k/23,i,i*1.4);arr.setXYZ(k,p.x,p.y,p.z);}arr.needsUpdate=true;}
  putParticles(j,j.sparks.instanceMatrix.count,(i,n)=>{const q=((i/n)+t*(.92+(i%3)*.06))%1,phase=i*2.399,hand=i%2,p=curve(q,hand,phase);p.x+=Math.sin(phase+t*5)*.16*Math.sin(q*Math.PI);p.z+=Math.cos(phase+t*4)*.16*Math.sin(q*Math.PI);const s=active*fade*(.45+.5*Math.sin(q*Math.PI))*(1+(i%5)*.1);return [p,s,1.9];});
 }
 function remove(j){if(j.realm)settlingDrain.set(j.actor,{target:j.target});root.remove(j.group);j.group.traverse(o=>{if(o.isLine){o.geometry.dispose();o.material.dispose();}});freePrison(j.prison);freeClones(j.cloneVisual);freeDrain(j.realm);j.sparks?.dispose?.();jobs.delete(j.id);}
 function update(dt,camera=null){
  dt=Math.max(0,Math.min(.15,Number(dt)||0));
  for(const j of [...jobs.values()]){
   j.age+=dt;const t=Math.max(0,j.age-j.windup),fade=j.finishAt==null?1:clamp(1-(j.age-j.finishAt)*5,0,1);
   if(fade<=0||j.age>j.windup+j.duration+1.2){remove(j);continue;}
   const a=point(j.actor,j.origin),b=point(j.target,j.point);
   if(j.figures&&j.released)cloneFrame(j,a,b,t,fade,camera);
   else if(j.prison)handFrame(j,b,t,fade,camera);
   else if(j.lines){beamFrame(j,a,b,t,fade);realmFrame(j,a,b,t,fade,camera);}
  }
 }
 function clear(){for(const j of [...jobs.values()])remove(j);settlingDrain.clear();}
 async function prepareGpu(){
  while(prisonPool.length<prisonCap)makePrison();while(drainPool.length<necromancerCount)makeDrainRealm();if(!await loaded)return false;
  if(necromancerCount>0){if(!await ghostPool.prepare())return false;while(cloneVisualPool.length<necromancerCount)makeCloneVisual();}
  if(renderer&&camera){for(const tex of Object.values(atlases))renderer.initTexture?.(tex);
   const p=prisonPool[0],stage=new T.Scene();let main=root;while(main.parent)main=main.parent;
   stage.add(p.group);p.group.visible=true;p.portal.visible=true;for(const m of p.smoke)m.visible=true;for(const h of p.hands)h.model.visible=true;
   const dv=drainPool[0];if(dv){stage.add(dv.group);dv.group.visible=true;for(const row of dv.smoke)for(const m of row)m.visible=true;dv.suction.mesh.visible=true;}
   const g=ghostPool.pool[0],cv=cloneVisualPool[0];if(g){stage.add(g.model);g.model.visible=true;for(const b of g.blur){stage.add(b.mesh);b.mesh.visible=true;}}if(cv){stage.add(cv.group);cv.group.visible=true;for(const f of cv.figures)for(const m of [f.birth,f.trail,f.glint,f.vanish])m.visible=true;}
   try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera,main.isScene?main:undefined);else renderer.compile?.(stage,camera,main.isScene?main:undefined);gpuWarm=true;}finally{root.add(p.group);freePrison(p);if(dv){root.add(dv.group);freeDrain(dv);}if(g){root.add(g.model);for(const b of g.blur)root.add(b.mesh);ghostPool.release(g);}if(cv){root.add(cv.group);freeClones(cv);}}
  }
  return true;
 }
 function destroy(){clear();scene.remove(root);for(const p of prisonPool){p.mat.dispose();p.portal.material.dispose();for(const m of p.smoke)m.material.dispose();p.group.removeFromParent();}for(const d of drainPool){d.suction.dispose();for(const row of d.smoke)for(const m of row)m.material.dispose();for(const l of d.lights)l.removeFromParent();d.group.removeFromParent();}for(const tex of Object.values(atlases))tex.dispose();[sparkGeo,portalGeo].forEach(g=>g.dispose());sparkMat.dispose();ghostPool.destroy();for(const c of cloneVisualPool){c.group.traverse(o=>{if(o.isMesh)o.material.dispose();});c.group.removeFromParent();}}
 return {event,update,clear,destroy,prepareGpu,exposure,frame,inspect:()=>({effects:jobs.size,atlasReady,gpuWarm,ghostReady:ghostPool.ready,ghostPool:ghostPool.pool.length,pool:prisonPool.length,data:[...jobs.values()].map(j=>({id:j.id,spell:j.spell,age:j.age,particles:j.sparks?.count||0,realm:j.realm?{weight:j.realm.weight,lights:j.realm.lights.map(l=>({intensity:l.intensity,position:l.position.toArray()})),mist:j.realm.smoke.map(row=>row.filter(m=>m.visible).length),suction:j.realm.suction.inspect()}:null,hands:j.hands?.length||0,ankles:j.ankles??[],bound:j.bound??false,portal:j.prison?.portal.visible??false,smoke:j.prison?.smoke.filter(m=>m.visible).length??0,clones:j.figures?.length||0,cloneAudit:j.cloneAudit??[]}))})};
}
