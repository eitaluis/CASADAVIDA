import {createOpenVfxSpellLayer} from './openvfx-charge-embers.mjs?v=approved-20261227-01';
// ParticleFX Studio official game export composites. All 30 and 27 frames are retained;
// the approved animation is not recreated or layered with the old flight/impact particles.
const ROOT=new URL('../assets/vfx/divine/',import.meta.url);
export const PARTICLEFX_AMAX_ATLASES=Object.freeze({
 flight:{file:'cdv-amax-shooting-fireball.webp',width:1560,height:795,cols:6,frames:30,w:256,h:155,fps:30},
 impact:{file:'cdv-amax-fire-hit.webp',width:1368,height:1165,cols:6,frames:27,w:224,h:229,fps:30}
});
export const AMAX_VISUAL_SCALE=2.40;
const cap=x=>Math.max(0,Math.min(1,x));
export function pfxAmaxCell(frame,info){
 const k=Math.max(0,Math.min(info.frames-1,Math.floor(frame))),x=k%info.cols*(info.w+4)+2,y=Math.floor(k/info.cols)*(info.h+4)+2;
 return {x:(x+.5)/info.width,y:1-(y+info.h-.5)/info.height,w:(info.w-1)/info.width,h:(info.h-1)/info.height};
}
export function amaxImpactKind(outcome){return outcome==='hit'||outcome==='solid'?'explosion':outcome==='blocked'?'ward':'none';}
export function createUnityAmaxVfx({T,root,camera,touch=false,textures,loader,renderer=null}){
 const atlas={},ready={},loads=[],records=new Map();let loaded=false,gpuWarm=false,disposed=false;
 // Frame head is consistently near 73% of the source width. The origin is the hot core,
 // NOT the center of the entire sprite (the tail extends behind the projectile's actual contact).
 const flightGeometry=new T.PlaneGeometry(1,1);flightGeometry.translate(-.23,.0,0);
 const planeGeometry=new T.PlaneGeometry(1,1),orbGeometry=new T.SphereGeometry(1,touch?22:36,touch?14:22);
 const p=new T.Vector3(),q=new T.Vector3(),dir=new T.Vector3(),normal=new T.Vector3(),viewDirection=new T.Vector3(),inverseCamera=new T.Quaternion(),forward=new T.Vector3(0,0,1);
 const light=new T.PointLight(0xffa04c,0,8.2,2);root.add(light);light.name='A’MAX · iluminação dinâmica no corpo e chão';light.userData.iosPriorityLight=true;
 const hash=i=>((Math.sin(i*127.13+48.6)*43687.18)%1+1)%1;
 function lazy(){
  if(loaded)return;loaded=true;
  for(const [k,info] of Object.entries(PARTICLEFX_AMAX_ATLASES)){
   loads.push(new Promise(resolve=>{
    atlas[k]=loader.load(new URL(info.file+'?v=pfx-approved-20261228-13',ROOT).href,()=>{ready[k]=true;resolve(true);},undefined,()=>{ready[k]=false;resolve(false);});
    atlas[k].colorSpace=T.SRGBColorSpace;atlas[k].generateMipmaps=false;atlas[k].minFilter=atlas[k].magFilter=T.LinearFilter;
   }));
  }
 }
 function flipbook(group,k){
  const m=new T.ShaderMaterial({uniforms:{atlas:{value:atlas[k]},cell:{value:new T.Vector4(0,0,1,1)},strength:{value:0}},
   vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D atlas; uniform vec4 cell; uniform float strength; varying vec2 vUv;
    void main(){vec4 c=texture2D(atlas,cell.xy+vUv*cell.zw);gl_FragColor=vec4(c.rgb,c.a*strength);
    #include <colorspace_fragment>
    }`,transparent:true,depthWrite:false,depthTest:true,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending});
  const mesh=new T.Mesh(k==='flight'?flightGeometry:planeGeometry,m);mesh.name='A’MAX · ParticleFX '+k;mesh.renderOrder=k==='impact'?66:64;mesh.visible=false;group.add(mesh);return mesh;
 }
 function particle(group,type,color,order=64,blend=T.AdditiveBlending){
  const s=new T.Sprite(new T.SpriteMaterial({map:textures[type],color,transparent:true,depthWrite:false,toneMapped:false,opacity:0,blending:blend}));
  s.renderOrder=order;s.visible=false;group.add(s);return s;
 }
 function makeCompactOrb(group){
  const mat=new T.ShaderMaterial({uniforms:{uTime:{value:0},uFade:{value:1}},
   vertexShader:`
   uniform float uTime;varying vec3 vDir,vWorld,vNormal;
   void main(){vec3 d=normalize(position);float a=.012;
    float noise=sin(d.x*12.+uTime*10.)*sin(d.y*13.-uTime*8.)+sin(d.z*19.+uTime*11.)*.45;
    vec3 p=d*(1.+a*noise);vDir=d;vWorld=(modelMatrix*vec4(p,1.)).xyz;
    vNormal=normalize(mat3(modelMatrix)*d);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
   `,
   fragmentShader:`
   uniform float uTime,uFade;varying vec3 vDir,vWorld,vNormal;
   float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
   float noise(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),u.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),u.x),u.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),u.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),u.x),u.y),u.z);}
   void main(){float facing=max(.0,dot(normalize(vNormal),normalize(cameraPosition-vWorld)));
    vec3 p=vDir*6.+vec3(0.,-uTime*2.,uTime*.35);float n=noise(p)*.65+noise(p*2.2)*.24+noise(p*4.7)*.11;
    vec3 color;
     float core=smoothstep(.16,.88,facing),hot=clamp(core*.74+n*.26,0.,1.);
     color=mix(vec3(.96,.09,.005),vec3(1.,.39,.025),smoothstep(.05,.55,hot));
     color=mix(color,vec3(1.,.91,.48),smoothstep(.45,.98,hot));color*=.86+.14*n;
    gl_FragColor=vec4(color,uFade);
    }
   `,transparent:true,depthWrite:true,toneMapped:false});
  const orb=new T.Mesh(orbGeometry,mat);orb.visible=false;orb.renderOrder=63;orb.name='A’MAX · corpo compacto';group.add(orb);return orb;
 }
 function compactBody(a,pos,radius,opacity,age){
  a.compactOrb.position.copy(pos);a.compactOrb.scale.setScalar(radius);
  const u=a.compactOrb.material.uniforms;u.uTime.value=age;u.uFade.value=opacity;a.compactOrb.visible=opacity>.012;
 }
 function make(key){
  lazy();const group=new T.Group();group.name='A’MAX · '+key;root.add(group);
  const a={key,group,compactOrb:makeCompactOrb(group),phase:'idle',age:0,zone:null,flight:flipbook(group,'flight'),impact:flipbook(group,'impact'),normal:new T.Vector3(0,0,1),sparks:Array.from({length:touch?7:11},(_,i)=>particle(group,'spark',i%3===0?0xfff1c0:0xff9b24)),hitPoint:new T.Vector3(),head:new T.Vector3(),angle:0,projection:0,frame:0};
  a.motes=createOpenVfxSpellLayer({T,root:group,camera,id:'motes',tint:0xffa32d,loader});group.visible=false;records.set(key,a);return a;
 }
 function state(key){const owned=records.get(key);if(owned)return owned;const idle=records.get('__warm');if(idle){records.delete('__warm');idle.key=key;idle.group.name='A’MAX · '+key;records.set(key,idle);return idle;}return make(key);}
 function clear(a){a.group.visible=false;a.phase='idle';a.age=0;a.originFn=null;a.wardContact=null;a.start=a.end=null;}
 function allhide(a){for(const ch of a.group.children)ch.visible=false;}
 function show(s,pos,size,opacity,angle=0){s.position.copy(pos);s.scale.set(size*AMAX_VISUAL_SCALE,size*AMAX_VISUAL_SCALE,1);s.visible=opacity>.012;s.material.opacity=cap(opacity);s.material.rotation=angle;}
 function book(s,k,frame,pos,w,h,alpha){
  const info=PARTICLEFX_AMAX_ATLASES[k];if(!ready[k]||alpha<.01)return;
  const c=pfxAmaxCell(frame,info);s.material.uniforms.cell.value.set(c.x,c.y,c.w,c.h);s.material.uniforms.strength.value=cap(alpha);
  s.position.copy(pos);s.scale.set(w,h,1);if(camera)s.quaternion.copy(camera.quaternion);s.visible=true;
 }
 function charge(key,originFn,zone,duration=.57){const a=state(key);allhide(a);Object.assign(a,{phase:'charge',age:0,zone,originFn,duration});a.group.visible=true;}
 function launch(key,origin,end,zone,duration,wardContact=null){
  if(!origin||!end)return;const a=state(key);allhide(a);Object.assign(a,{phase:'flight',age:0,zone,start:origin.clone(),end:end.clone(),wardContact,duration:Math.max(.10,duration??.5),angle:0,frame:0});a.head.copy(origin);a.group.visible=true;
 }
 function resolve(key,outcome,point,zone,surfaceNormal=null,localizedWard=false){
  const a=state(key),kind=amaxImpactKind(outcome),wasFlight=a.phase==='flight';a.hitPoint.copy(point??a.end??a.start??a.hitPoint);
  if(kind==='none'&&!wasFlight){clear(a);return;}
  if(kind==='ward'){if(surfaceNormal)a.normal.copy(surfaceNormal);else if(a.start)a.normal.copy(a.start).sub(a.hitPoint);a.normal.y=0;if(a.normal.lengthSq()<.001)a.normal.set(0,0,1);a.normal.normalize();}
  a.phase=kind==='none'?'miss':kind;a.localizedWard=!!localizedWard;a.age=0;a.frame=0;a.zone=zone;a.group.visible=true;
 }
 function cancel(key,forget=false){const a=records.get(key);if(!a)return;clear(a);if(forget){a.motes.dispose();for(const ch of a.group.children)ch.material?.dispose?.();a.group.removeFromParent();records.delete(key);}}
 function cancelCharge(key){const a=records.get(key);if(a?.phase==='charge')clear(a);}
 function cancelCharges(){for(const a of records.values())if(a.phase==='charge')clear(a);}
 function update(dt,zone){
  dt=Math.max(0,Math.min(.15,dt));let brightest=0;light.intensity=0;
  for(const a of records.values()){
   if(a.phase==='idle')continue;if(a.zone!==zone){clear(a);continue;}a.age+=dt;allhide(a);
   if(a.phase==='charge'){
    const origin=a.originFn?.();if(a.age>a.duration+.27){clear(a);continue;}if(!origin)continue;
    const u=cap(a.age/a.duration),g=u*u*(3-2*u);compactBody(a,origin,.045+.30*g,.98,a.age);
    a.motes.paint({point:origin,progress:u,size:2.15,opacity:.64,maxFrame:24});
    for(let i=0;i<a.sparks.length;i++){
     if(a.motes.ready()&&i>=3)continue;const phase=i*6.283/a.sparks.length+a.age*(7+hash(i)*4),r=(1.08-.96*g)*(.74+hash(i+12)*.35);
     p.copy(origin);p.x+=Math.cos(phase)*r;p.z+=Math.sin(phase)*r;p.y+=Math.sin(phase*1.4+i)*r*.54;show(a.sparks[i],p,.05+hash(i)*.055,(.57+.40*g)*Math.min(1,a.age*10));
    }
    const chargeLight=9.5*g*(.90+.10*Math.sin(a.age*37));if(chargeLight>brightest){brightest=chargeLight;light.position.copy(origin);}
   }else if(a.phase==='flight'||a.phase==='miss'){
    if(!a.start||!a.end){clear(a);continue;}
    const missed=a.phase==='miss',u=missed?1:cap(a.age/a.duration),fade=missed?1-cap(a.age/.22):a.age>a.duration?1-cap((a.age-a.duration)/.18):1;
    if(fade<=0){clear(a);continue;}
    dir.subVectors(a.end,a.start).normalize();p.copy(a.start).lerp(a.end,u);
    if(!missed){const ward=a.wardContact?.();if(ward){const along=q.copy(ward).sub(a.start).dot(dir)-.09;const distance=a.start.distanceTo(a.end);if(along>.06&&along<distance)p.copy(a.start).addScaledVector(dir,along*u);}}
    if(missed)p.addScaledVector(dir,a.age*3.4);
    // A camera-facing authored side profile, oriented along the projected world path.
    // Near axial views retain readable thickness; no arbitrary mirroring during a straight shot.
    if(camera){viewDirection.copy(dir).applyQuaternion(inverseCamera.copy(camera.quaternion).invert());a.projection=Math.hypot(viewDirection.x,viewDirection.y);if(a.projection>.035)a.angle=Math.atan2(viewDirection.y,viewDirection.x);}
    a.head.copy(p);a.frame=Math.floor((a.age*30)%30);const expand=.82+.18*cap(a.age/.10),w=2.45*expand*(.70+.30*a.projection),h=2.45*(155/256)*expand;
    book(a.flight,'flight',a.frame,p,w,h,fade);if(a.flight.visible)a.flight.rotateZ(a.angle);
    const flightLight=11*fade*(.93+.07*Math.sin(a.age*53));if(flightLight>brightest){brightest=flightLight;light.position.copy(p);}
   }else if(a.phase==='explosion'||a.phase==='ward'){
    const u=cap(a.age/.9);if(u>=1){clear(a);continue;}
    const blocked=a.phase==='ward';a.frame=Math.min(26,Math.floor(a.age*30));p.copy(a.hitPoint);
    // Render the authentic 27-frame Fire Hit once, never loop; keep the existing
    // B glass contact on ward/circle. Fire Hit is tangent to that surface, not on the victim.
    if(blocked)p.addScaledVector(a.normal,.07);
    const size=blocked?2.50:2.72;book(a.impact,'impact',a.frame,p,size*(224/229),size,1);
    if(blocked&&a.impact.visible)a.impact.quaternion.setFromUnitVectors(forward,a.normal);
    const fl=1-cap(a.age/.26),hitLight=blocked?18*(1-u)**2:24*fl+4*(1-u);if(hitLight>brightest){brightest=hitLight;light.position.copy(p);}
   }
  }
  light.intensity=brightest*(touch?.82:1);
 }
 function prepare(){return (records.get('__warm')??make('__warm')).group;}
 async function prepareGpu(){const group=prepare();const ok=(await Promise.all(loads)).every(Boolean);if(!ok||!renderer||disposed)return ok;
  for(const tex of Object.values(atlas)){renderer.initTexture?.(tex);await Promise.resolve();}
  const stage=new T.Scene(),clone=group.clone(true);clone.visible=true;for(const ch of clone.children){ch.visible=true;ch.frustumCulled=false;}stage.add(clone);
  try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);gpuWarm=true;}finally{stage.remove(clone);}return true;
 }
 function dispose(){disposed=true;for(const key of [...records.keys()])cancel(key,true);for(const tex of Object.values(atlas))tex.dispose();planeGeometry.dispose();flightGeometry.dispose();orbGeometry.dispose();light.removeFromParent();}
 return {prepare,prepareGpu,charge,launch,resolve,cancel,cancelCharge,cancelCharges,update,dispose,flightActive:()=>[...records.values()].some(a=>a.phase==='flight'),status:()=>({source:'ParticleFX Studio',atlasReady:{...ready},gpuWarm,light:{intensity:light.intensity,position:light.position.toArray()},active:[...records.values()].filter(a=>a.phase!=='idle').map(a=>({actor:a.key,phase:a.phase,age:a.age,frame:a.frame,visible:a.group.children.filter(n=>n.visible).length,body:a.flight.visible?a.head.toArray():a.compactOrb.visible?a.compactOrb.position.toArray():null,radius:a.compactOrb.visible?a.compactOrb.scale.x:a.flight.visible?.36:0,sourceFrame:a.flight.visible?'shooting-fireball':a.impact.visible?'fire-hit':null,flightOrigin:a.start?.toArray(),endpoint:a.end?.toArray(),contact:a.phase==='ward'||a.phase==='explosion'?a.hitPoint.toArray():null,angle:a.angle,projection:a.projection}))})};
}
