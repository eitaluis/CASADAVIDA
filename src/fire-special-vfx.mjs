// Approved B: original OpenVFX Fire Flame flipbook (Zlib), tangent planes
// overlap around the exact authoritative prison radius. One atlas and one
// instanced transparent draw per wall; phase offsets prevent synchronous flames.
const TAU=Math.PI*2,COUNT=26,FRAME_SIZE=192,PIVOT_Y=146;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const URL=new globalThis.URL('../assets/vfx/openvfx/fire.flame.png?v=approved-20261229-wall',import.meta.url).href;
const vert=`
 attribute float phaseOffset;varying vec2 vUv;varying float vPhase;
 void main(){vUv=uv;vPhase=phaseOffset;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}
`;
const frag=`
 uniform sampler2D sheet;uniform float age,opacity;varying vec2 vUv;varying float vPhase;
 void main(){float k=mod(floor((age+vPhase)*24.),24.);float col=mod(k,5.);float row=floor(k/5.);
 vec2 cell=vec2((col+.007)/5.,1.-(row+.993)/5.);vec4 c=texture2D(sheet,cell+vUv*(.986/5.));
 gl_FragColor=vec4(c.rgb,c.a*opacity);
 #include <colorspace_fragment>
 }
`;
export function createFireSpecialVfx({T,scene,mobile=false,camera=null,renderer=null,loader=new T.TextureLoader(),reducedMotion=()=>false,onExposure=()=>{}}){
 const root=new T.Group();root.name='Especiais de fogo · somente visual';scene.add(root);
 // Two simultaneous shields on mobile (four on desktop) cost the same
 // shared atlas, and at most one draw for the flame mesh of each prison.
 const cap=mobile?2:4,pool=[],active=new Map(),dummy=new T.Object3D();
 const ringGeo=new T.RingGeometry(.965,1.035,mobile?44:72),cameraPosition=new T.Vector3();
 let atlasReady=false,gpuWarm=false,texture;const loaded=new Promise(resolve=>{
  texture=loader.load(URL,()=>{atlasReady=true;resolve(true);},undefined,()=>resolve(false));
 });
 texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=texture.magFilter=T.LinearFilter;
 const angles=Array.from({length:COUNT},(_,i)=>({i,angle:i/COUNT*TAU,x:Math.cos(i/COUNT*TAU),z:Math.sin(i/COUNT*TAU),depth:0}));
 function make(){
  const group=new T.Group();root.add(group);group.visible=false;
  const ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xff9e33,transparent:true,opacity:0,side:T.DoubleSide,toneMapped:false,depthWrite:false}));ring.rotation.x=-Math.PI/2;group.add(ring);
  const geo=new T.PlaneGeometry(1,1),phases=new T.InstancedBufferAttribute(new Float32Array(COUNT),1);phases.setUsage(T.DynamicDrawUsage);geo.setAttribute('phaseOffset',phases);
  const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{sheet:{value:texture},age:{value:0},opacity:{value:0}},side:T.DoubleSide,transparent:true,depthTest:true,depthWrite:false,toneMapped:false,blending:T.NormalBlending});
  const flames=new T.InstancedMesh(geo,mat,COUNT);flames.name='Fire Flame · 26 labaredas sobrepostas';flames.frustumCulled=false;flames.visible=false;flames.renderOrder=61;flames.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(flames);
  const light=new T.PointLight(0xff761c,0,12,2);group.add(light);
  const r={group,ring,flames,phases,light,point:new T.Vector3(),age:0};pool.push(r);return r;
 }
 function hide(r){r.ring.visible=false;r.flames.visible=false;r.light.intensity=0;}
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
  if(grow<=0||!atlasReady)return;
  // Preserve game dimensions. The preview had width 2.8 at radius 3.2;
  // same proportional overlap, now fitted to the actual prison ring.
  const height=r.height??2.60,width=rad*(2.8/3.2),scaledHeight=height*grow;
  if(camera)camera.getWorldPosition(cameraPosition);else cameraPosition.set(p.x,p.y,p.z+10);
  for(const item of angles){const dx=p.x+item.x*rad-cameraPosition.x,dz=p.z+item.z*rad-cameraPosition.z;item.depth=dx*dx+dz*dz;}
  // Alpha sprites must be drawn back-to-front even while the camera moves.
  angles.sort((a,b)=>b.depth-a.depth);
  for(let j=0;j<COUNT;j++){const a=angles[j];dummy.position.set(p.x+a.x*rad,p.y+scaledHeight*(PIVOT_Y/FRAME_SIZE-.5),p.z+a.z*rad);dummy.rotation.set(0,Math.PI/2-a.angle,0);dummy.scale.set(width,scaledHeight,1);dummy.updateMatrix();r.flames.setMatrixAt(j,dummy.matrix);r.phases.setX(j,a.i*.137);}
  r.flames.instanceMatrix.needsUpdate=true;r.phases.needsUpdate=true;r.flames.material.uniforms.age.value=t;r.flames.material.uniforms.opacity.value=.90*grow*fade;r.flames.visible=true;
  r.light.position.copy(p).y+=1.2;r.light.intensity=reducedMotion()?0:8*grow*fade;
 }
 function update(dt,zone){const d=Math.min(.12,Math.max(0,dt||0));for(const r of [...active.values()]){if(r.zone!==zone){free(r);continue;}r.age+=d;hide(r);if(r.stage==='end'){r.endAge+=d;if(r.endAge>.10)free(r);continue;}if(r.stage==='charge'){r.light.position.copy(r.point).y+=1;r.light.intensity=reducedMotion()?0:2.5*smooth(r.age/.3);continue;}prison(r);}onExposure(1);}
 async function prepareGpu(){const r=pool[0]??make();if(!await loaded)return false;if(renderer){renderer.initTexture?.(texture);const stage=new T.Scene(),mesh=r.flames.clone();mesh.visible=true;mesh.frustumCulled=false;stage.add(mesh);try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);gpuWarm=true;}finally{stage.remove(mesh);}}return true;}
 return {prepare(){return (pool[0]??make()).group;},prepareGpu,event,update,clear(){for(const r of [...active.values()])free(r);onExposure(1);},dispose(){for(const r of pool){r.flames.geometry.dispose();r.flames.material.dispose();r.ring.material.dispose();r.group.removeFromParent();}texture.dispose();ringGeo.dispose();root.removeFromParent();},status:()=>({source:'OpenVFX fire.flame',atlasReady,gpuWarm,exposure:1,pool:pool.length,active:[...active.values()].map(r=>({id:r.id,spell:r.spell,stage:r.stage,age:r.age,wall:r.flames.visible?COUNT:0,radius:r.radius,height:r.height,sparks:0}))})};
}
