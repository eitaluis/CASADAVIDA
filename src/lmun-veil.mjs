// Casa Brooklyn's 10s veil: smoke at release, target concealment after .46s,
// gradual fade in/out and immediate authority reveal upon acting or being hit.
export const VEIL_SECONDS=10,VEIL_FADE_IN=.68,VEIL_ACQUIRE=.46,VEIL_FADE_OUT=.37;
const cap=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=cap(x);return x*x*(3-2*x);},seed=i=>{let f=Math.sin(i*127.1+311.7)*43758.5453;return f-Math.floor(f);};
export function createLmunVeil(T,{root,mobile,smoke}){
 const states=new Map(),wisps=[],saved=new Map();
 function hidden(id,clock){const s=states.get(id);return !!s&&s.reveal===null&&clock-s.start>=VEIL_ACQUIRE&&clock<s.until;}
 function restore(n,r){n.material=r.original;n.castShadow=r.shadow;n.receiveShadow=r.receive;for(const m of r.clones)m.dispose();saved.delete(n);}
 function fadeTree(node,weight,self){
  if(!node)return;
  node.traverse(n=>{if(!n.isMesh||!n.material)return;let r=saved.get(n);if(weight<=0){if(r)restore(n,r);return;}
   if(!r){const original=n.material,src=Array.isArray(original)?original:[original],clones=src.map(m=>{const c=!mobile&&self&&m.isMeshStandardMaterial?new T.MeshPhysicalMaterial({color:m.color,map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,metalnessMap:m.metalnessMap,roughness:m.roughness,metalness:m.metalness,side:m.side,ior:1.13,thickness:.38,specularIntensity:.10}):m.clone();c.transparent=true;c.depthWrite=false;return c;});r={original,clones,shadow:n.castShadow,receive:n.receiveShadow};saved.set(n,r);n.material=Array.isArray(original)?clones:clones[0];}
   const src=Array.isArray(r.original)?r.original:[r.original];for(let i=0;i<r.clones.length;i++){const c=r.clones[i];if(!mobile&&self&&c.isMeshPhysicalMaterial){c.transmission=.96*weight;c.color.copy(src[i].color).lerp(new T.Color(0xffffff),weight);c.roughness=src[i].roughness*(1-weight)+.16*weight;c.metalness=src[i].metalness*(1-weight);c.opacity=1-.80*weight;c.depthWrite=weight<.08;c.transparent=true;}else{c.opacity=src[i].opacity*(1-(self?.84:1)*weight);c.depthWrite=weight<.08;c.transparent=true;}}
   n.castShadow=weight<.34&&r.shadow;n.receiveShadow=weight<.34&&r.receive;
  });
 }
 function begin(a,clock){states.set(a.id,{start:clock,until:clock+VEIL_SECONDS,reveal:null,weight:0});const point=a.group.position.clone();for(let i=0;i<(mobile?6:9);i++){const core=i<3,colors=[0x7752ae,0xa37ad3,0x8c63c1],mat=new T.SpriteMaterial({map:smoke,color:core?colors[i]:i%2?0x9976c9:0x7152a2,opacity:0,transparent:true,depthWrite:false,blending:T.NormalBlending});const sprite=new T.Sprite(mat);root.add(sprite);wisps.push({sprite,point,core,a:i*2.39996,delay:i*.025,drift:seed(i+16),i,age:0});}}
 function reveal(id,clock){const s=states.get(id);if(!s||s.reveal!==null)return false;s.reveal=clock;s.from=s.weight;return true;}
 function update(a,clock){const s=states.get(a.id);if(!s)return;if(clock>=s.until&&s.reveal===null)reveal(a.id,clock);s.weight=s.reveal===null?ease((clock-s.start)/VEIL_FADE_IN):s.from*(1-ease((clock-s.reveal)/VEIL_FADE_OUT));const self=a.id==='player';fadeTree(a.actor.model,s.weight,self);fadeTree(a.gearGroup,s.weight,self);a.actor.model.visible=self||s.weight<.999;if(a.gearGroup)a.gearGroup.visible=self||s.weight<.999;if(s.reveal!==null&&clock-s.reveal>=VEIL_FADE_OUT){states.delete(a.id);a.actor.model.visible=true;if(a.gearGroup)a.gearGroup.visible=true;}}
 function step(dt){for(let i=wisps.length-1;i>=0;i--){const w=wisps[i];w.age+=dt;if(w.age>=1.12){root.remove(w.sprite);w.sprite.material.dispose();wisps.splice(i,1);continue;}const u=cap((w.age-w.delay)/(1.12-w.delay)),spread=ease(u/.67),rise=u*.62+.12*Math.sin(u*Math.PI),ang=w.a+(.35+w.drift*.36)*u,fade=ease(u/(w.core?.26:.34))*(1-ease((u-(w.core?.24:.35))/(1-(w.core?.24:.35)))),r=(w.core?.09:.20)+spread*(w.core?.49:.91)*(.72+w.drift*.32),size=(w.core?1.04:.81)+spread*(w.core?1.19:1.02);w.sprite.position.copy(w.point).add(new T.Vector3(Math.cos(ang)*r,(w.core?.66+w.i*.19:.51+w.drift*.97)+rise,Math.sin(ang)*r));w.sprite.scale.set(size,size,1);w.sprite.material.opacity=fade*(w.core?.88:.60);}}
 function clear(records){for(const [n,r] of saved)restore(n,r);states.clear();for(const a of records){a.actor.model.visible=true;if(a.gearGroup)a.gearGroup.visible=true;}for(const w of wisps){root.remove(w.sprite);w.sprite.material.dispose();}wisps.length=0;}
 return {begin,reveal,hidden,update,step,clear,status:id=>states.get(id)??null};
}
