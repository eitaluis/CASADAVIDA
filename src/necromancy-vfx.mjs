// Original authored Three.js visual reconstruction; no external models, textures or protected art.
// Authoritative events only. No damage, HP, cooldown or targeting changes here.
import {shadowClonePose} from './necromancy-authority.mjs';
import {createArticulatedHands,GRIP_PALM} from './mage-articulated-hands.mjs';
export function createNecromancyVfx({T,scene,mage,mobile=false,renderer=null,camera=null,loader=new T.TextureLoader()}){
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
 const sparkGeo=new T.IcosahedronGeometry(.055,0),portalGeo=new T.PlaneGeometry(1,1);
 const shadowMats=[],prisonPool=[],prisonCap=mobile?2:4;
 const sparkMat=new T.MeshBasicMaterial({color:0x9852e5,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,vertexColors:false});
 const atlases={},urls={portal:'necromancy-abyss-pool-floor.png',smoke:'necromancy-wraith-smoke.png'};
 let atlasReady=false,gpuWarm=false;
 const loaded=Promise.all(Object.entries(urls).map(([k,file])=>new Promise(resolve=>{
  const texture=loader.load(new URL('../assets/vfx/divine/'+file,import.meta.url).href,()=>resolve(true),undefined,()=>resolve(false));texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.magFilter=texture.minFilter=T.LinearFilter;atlases[k]=texture;
 }))).then(ok=>atlasReady=ok.every(Boolean));
 function atlasSprite(group,key,ground=false){
  const mat=new T.ShaderMaterial({uniforms:{sheet:{value:atlases[key]},frame:{value:0},alpha:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D sheet;uniform float frame,alpha;void main(){float f=mod(frame,64.);vec2 q=(vec2(mod(floor(f),8.),7.-floor(floor(f)/8.))+u*.98+.01)/8.;vec4 c=texture2D(sheet,q);float edge=smoothstep(0.,.1,u.x)*smoothstep(0.,.12,u.y)*(1.-smoothstep(.90,1.,u.x))*(1.-smoothstep(.88,1.,u.y));gl_FragColor=vec4(c.rgb,c.a*alpha*edge);
 #include <colorspace_fragment>
 }`,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const m=new T.Mesh(portalGeo,mat);m.frustumCulled=false;m.visible=false;m.renderOrder=ground?9:11;if(ground)m.rotation.x=-Math.PI/2;group.add(m);return m;
 }
 function mesh(geo,mat,parent){const m=new T.Mesh(geo,mat);m.castShadow=false;m.receiveShadow=false;parent.add(m);return m;}
 function shadow(parent,side){
  const m=new T.ShaderMaterial({uniforms:{age:{value:0},opacity:{value:0},flash:{value:0},side:{value:side}},vertexShader:shadowVertex,fragmentShader:shadowFragment,transparent:true,depthWrite:false,side:T.DoubleSide});
  const shade=mesh(shellGeo,m,parent);shade.frustumCulled=false;shade.renderOrder=9;shadowMats.push(m);return shade;
 }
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
 function spawn(e){
  if(jobs.size>=max)return null;
  const group=new T.Group();group.name=e.id;root.add(group);
  const j={id:e.id,spell:e.spell,actor:e.actor,target:e.target,origin:e.origin,point:e.point,duration:e.duration||2,windup:e.windup||0,age:0,released:false,finishAt:null,impactAt:-9,impactIndex:0,group};
  if(e.spell==='necromancy-shadow-clones'){
   j.figures=[shadow(group,-1),shadow(group,1)];j.cloneHp=[4,4];j.cloneHits=[-99,-99];
   j.sparks=new T.InstancedMesh(sparkGeo,sparkMat,mobile?12:24);group.add(j.sparks);j.sparks.frustumCulled=false;j.sparks.count=0;
  }else if(e.spell==='necromancy-shadow-prison'){
   j.prison=borrowPrison();j.hands=j.prison?.hands??[];j.ankles=[];j.bound=false;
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
  if(phase==='impact'||phase==='tick'){j.impactAt=j.age;j.impactIndex=e.index||0;if(j.hands)j.bound=true;}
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
 function remove(j){root.remove(j.group);j.group.traverse(o=>{if(j.figures?.includes(o)){o.material.dispose();const k=shadowMats.indexOf(o.material);if(k>=0)shadowMats.splice(k,1);}if(o.isLine){o.geometry.dispose();o.material.dispose();}});freePrison(j.prison);j.sparks?.dispose?.();jobs.delete(j.id);}
 function update(dt,camera=null){
  dt=Math.max(0,Math.min(.15,Number(dt)||0));
  for(const j of [...jobs.values()]){
   j.age+=dt;const t=Math.max(0,j.age-j.windup),fade=j.finishAt==null?1:clamp(1-(j.age-j.finishAt)*5,0,1);
   if(fade<=0||j.age>j.windup+j.duration+1.2){remove(j);continue;}
   const a=point(j.actor,j.origin),b=point(j.target,j.point);
   if(j.figures){cloneFrame(j,a,b,t,fade);if(camera)for(const f of j.figures){const yaw=Math.atan2(camera.position.x-f.position.x,camera.position.z-f.position.z);f.rotation.y=yaw;}}
   else if(j.prison)handFrame(j,b,t,fade,camera);
   else if(j.lines)beamFrame(j,a,b,t,fade);
  }
 }
 function clear(){for(const j of [...jobs.values()])remove(j);}
 async function prepareGpu(){
  while(prisonPool.length<prisonCap)makePrison();if(!await loaded)return false;
  if(renderer&&camera){for(const tex of Object.values(atlases))renderer.initTexture?.(tex);
   const p=prisonPool[0],stage=new T.Scene();let main=root;while(main.parent)main=main.parent;
   stage.add(p.group);p.group.visible=true;p.portal.visible=true;for(const m of p.smoke)m.visible=true;for(const h of p.hands)h.model.visible=true;
   try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera,main.isScene?main:undefined);else renderer.compile?.(stage,camera,main.isScene?main:undefined);gpuWarm=true;}finally{root.add(p.group);freePrison(p);}
  }
  return true;
 }
 function destroy(){clear();scene.remove(root);for(const p of prisonPool){p.mat.dispose();p.portal.material.dispose();for(const m of p.smoke)m.material.dispose();p.group.removeFromParent();}for(const tex of Object.values(atlases))tex.dispose();[shellGeo,sparkGeo,portalGeo].forEach(g=>g.dispose());sparkMat.dispose();}
 return {event,update,clear,destroy,prepareGpu,inspect:()=>({effects:jobs.size,atlasReady,gpuWarm,pool:prisonPool.length,data:[...jobs.values()].map(j=>({id:j.id,spell:j.spell,age:j.age,particles:j.sparks?.count||0,hands:j.hands?.length||0,ankles:j.ankles??[],bound:j.bound??false,portal:j.prison?.portal.visible??false,smoke:j.prison?.smoke.filter(m=>m.visible).length??0,clones:j.figures?.length||0}))})};
}
