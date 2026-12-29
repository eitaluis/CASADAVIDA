// Approved C: Unity Labs CC0 Flame03 plus luminous Flame03-hollow, independently
// phased overlapping tangent sprites; authoritative fire-prison unchanged.
const TAU=Math.PI*2,COUNT=26,HOLLOW_COUNT=24;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const URLS=['../assets/vfx/divine/unity-flame03-cc0.webp','../assets/vfx/divine/unity-flame03-hollow-cc0.webp'].map(p=>new globalThis.URL(p,import.meta.url).href);
const vert=`
 attribute float phaseOffset;varying vec2 vUv;varying float vPhase;
 void main(){vUv=uv;vPhase=phaseOffset;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}
`;
const frag=`
 uniform sampler2D sheet;uniform float age,opacity,hollow;varying vec2 vUv;varying float vPhase;
 void main(){float f=mod(age*26.+vPhase,64.),k=floor(f),n=mod(k+1.,64.);vec2 uv=vUv*.985+.0075;
 vec2 c=vec2((mod(k,16.)+uv.x)/16.,(3.-floor(k/16.)+uv.y)/4.);
 vec2 d=vec2((mod(n,16.)+uv.x)/16.,(3.-floor(n/16.)+uv.y)/4.);
 vec4 q=mix(texture2D(sheet,c),texture2D(sheet,d),fract(f));
 if(hollow>.5){float a=max(q.r,max(q.g,q.b));if(a<.004)discard;float edge=smoothstep(.0,.14,vUv.y)*(1.-smoothstep(.68,.99,vUv.y));gl_FragColor=vec4(q.rgb/max(.001,a),a*opacity*edge);}
 else{if(q.a<.004)discard;gl_FragColor=vec4(q.rgb,q.a*opacity*(1.-smoothstep(.86,1.,vUv.y)));}
 #include <colorspace_fragment>
 }
`;
export function createFireSpecialVfx({T,scene,mobile=false,camera=null,renderer=null,loader=new T.TextureLoader(),reducedMotion=()=>false,onExposure=()=>{}}){
 const root=new T.Group();root.name='Especiais de fogo · somente visual';scene.add(root);
 // Two simultaneous shields on mobile (four on desktop) cost the same
 // shared atlas, and at most one draw for the flame mesh of each prison.
 const cap=mobile?2:4,pool=[],active=new Map(),dummy=new T.Object3D();
 const ringGeo=new T.RingGeometry(.965,1.035,mobile?44:72),cameraPosition=new T.Vector3();
 let atlasReady=false,gpuWarm=false;const textures=[],loaded=Promise.all(URLS.map((url,i)=>new Promise(resolve=>{
  const texture=loader.load(url,()=>resolve(true),undefined,()=>resolve(false));textures[i]=texture;
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=texture.magFilter=T.LinearFilter;
 }))).then(ok=>atlasReady=ok.every(Boolean));
 function makeLayer(group,hollow){
  const count=hollow?HOLLOW_COUNT:COUNT,geo=new T.PlaneGeometry(1,1),phases=new T.InstancedBufferAttribute(new Float32Array(count),1);phases.setUsage(T.DynamicDrawUsage);geo.setAttribute('phaseOffset',phases);
  const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{sheet:{value:textures[hollow?1:0]},age:{value:0},opacity:{value:0},hollow:{value:hollow?1:0}},side:T.DoubleSide,transparent:true,depthTest:true,depthWrite:false,toneMapped:false,blending:hollow?T.AdditiveBlending:T.NormalBlending});
  const mesh=new T.InstancedMesh(geo,mat,count);mesh.name=hollow?'Unity Flame03-hollow · brilho aéreo':'Unity Flame03 · labaredas contínuas';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=hollow?62:61;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(mesh);
  const angles=Array.from({length:count},(_,i)=>{const angle=i/count*TAU+(hollow?.08:0);return {i,angle,x:Math.cos(angle),z:Math.sin(angle),depth:0};});return {mesh,phases,count,hollow,angles};
 }
 function make(){
  const group=new T.Group();root.add(group);group.visible=false;
  const ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xff9e33,transparent:true,opacity:0,side:T.DoubleSide,toneMapped:false,depthWrite:false}));ring.rotation.x=-Math.PI/2;group.add(ring);
  const layers=[makeLayer(group,false),makeLayer(group,true)],light=new T.PointLight(0xff761c,0,12,2);
  // Always-visible zero-intensity lights avoid shader variants on first cast.
  root.add(light);const r={group,ring,layers,light,point:new T.Vector3(),age:0};pool.push(r);return r;
 }
 function hide(r){r.ring.visible=false;for(const l of r.layers)l.mesh.visible=false;r.light.intensity=0;}
 function free(r){active.delete(r.id);hide(r);r.group.visible=false;r.id=null;}
 function borrow(id){let r=active.get(id);if(r)return r;r=pool.find(x=>x.id==null);if(!r&&pool.length<cap)r=make();if(!r){r=[...active.values()][0];free(r);}r.id=id;r.group.visible=true;r.age=0;r.stage='charge';active.set(id,r);return r;}
 function event(phase,e){
  if(!e?.id||e.spell!=='fire-prison')return;
  if(phase==='charge'){const r=borrow(e.id);r.spell=e.spell;r.zone=e.zone;r.stage='charge';r.point.copy(e.point);r.radius=e.radius;return;}
  const r=active.get(e.id);if(!r)return;
  if(phase==='cancel'){free(r);return;}if(phase==='end'){r.stage='end';r.endAge=0;return;}
  if(phase==='release'){r.stage='release';r.age=0;r.point.copy(e.point);r.radius=e.radius;r.warning=e.warning;r.duration=e.duration;r.height=e.height;}
 }
 function prison(r){
  const t=r.age,p=r.point,rad=r.radius,warning=r.warning??.85,duration=r.duration??5.8;
  const grow=smooth((t-warning)/.30),fade=1-smooth((t-(warning+duration-.42))/.42);
  r.ring.visible=true;r.ring.position.copy(p).y+=.035;r.ring.scale.setScalar(rad);r.ring.material.opacity=(t<warning?.82*(.5+.5*Math.sin(t*8)):.42*(1-grow))*fade;
  if(grow<=0||fade<=0||!atlasReady)return;
  const height=r.height??2.60;
  if(camera)camera.getWorldPosition(cameraPosition);else cameraPosition.set(p.x,p.y,p.z+10);
  for(const l of r.layers){
   const {mesh,phases,count,hollow,angles}=l,radius=rad+(hollow?.035:0);
   for(const item of angles){const dx=p.x+item.x*radius-cameraPosition.x,dz=p.z+item.z*radius-cameraPosition.z;item.depth=dx*dx+dz*dz;}
   angles.sort((a,b)=>b.depth-a.depth);
   const width=(hollow?1.63*1.10:1.49)*rad/1.75;
   for(let j=0;j<count;j++){const a=angles[j],h=height*grow*(.91+.15*Math.sin(a.i*8.73));dummy.position.set(p.x+a.x*radius,p.y+h*(hollow?.52:.49),p.z+a.z*radius);dummy.rotation.set(0,Math.PI/2-a.angle,0);dummy.scale.set(width,h,1);dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix);phases.setX(j,(a.i*17.37)%64);}
   mesh.instanceMatrix.needsUpdate=true;phases.needsUpdate=true;mesh.material.uniforms.age.value=t;mesh.material.uniforms.opacity.value=(hollow?.34:.92)*grow*fade;mesh.visible=true;
  }
  r.light.position.copy(p).y+=1.2;r.light.intensity=reducedMotion()?0:8*grow*fade;
 }
 function update(dt,zone){const d=Math.min(.12,Math.max(0,dt||0));for(const r of [...active.values()]){if(r.zone!==zone){free(r);continue;}r.age+=d;hide(r);if(r.stage==='end'){r.endAge+=d;if(r.endAge>.10)free(r);continue;}if(r.stage==='charge'){r.light.position.copy(r.point).y+=1;r.light.intensity=reducedMotion()?0:2.5*smooth(r.age/.3);continue;}prison(r);}onExposure(1);}
 async function prepareGpu(){const r=pool[0]??make();while(pool.length<cap)make();if(!await loaded)return false;if(renderer){for(const texture of textures)renderer.initTexture?.(texture);const stage=new T.Scene(),meshes=r.layers.map(l=>l.mesh.clone());for(const mesh of meshes){mesh.visible=true;mesh.frustumCulled=false;stage.add(mesh);}try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);gpuWarm=true;}finally{for(const mesh of meshes)stage.remove(mesh);}}return true;}
 return {prepare(){return (pool[0]??make()).group;},prepareGpu,event,update,clear(){for(const r of [...active.values()])free(r);onExposure(1);},dispose(){for(const r of pool){for(const l of r.layers){l.mesh.geometry.dispose();l.mesh.material.dispose();}r.ring.material.dispose();r.group.removeFromParent();r.light.removeFromParent();}for(const texture of textures)texture.dispose();ringGeo.dispose();root.removeFromParent();},status:()=>({source:'Unity Labs Flame03 + Flame03-hollow (CC0)',atlasReady,gpuWarm,exposure:1,pool:pool.length,active:[...active.values()].map(r=>({id:r.id,spell:r.spell,stage:r.stage,age:r.age,wall:r.layers[0].mesh.visible?COUNT:0,radius:r.radius,height:r.height,sparks:r.layers[1].mesh.visible?HOLLOW_COUNT:0,light:r.light.intensity,opacity:r.layers[0].mesh.material.uniforms.opacity.value}))})};
}
