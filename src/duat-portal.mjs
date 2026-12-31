// Original rift: the aperture is a real jagged geometry, and its texture is
// rendered live with a camera transformed through the paired world-space
// planes. No external recordings, recursive passes or image impostor.
export const DUAT_PORTAL=Object.freeze({id:'necromancy-duat-portal',name:'PORTAL DO DUAT',desc:'Abre duas fendas conectadas; qualquer mago pode atravessar pelos dois lados',cost:28,cooldown:13,duration:11,postCross:5,maxDuration:16,kind:'portal',classId:'necromancy',theme:'bone',staff:false});
const CENTER_Y=1.59,OPEN=.54,CLOSE=.27,REENTRY_DELAY=.70,EXIT_CLEARANCE=.78;
// Full-open mask envelope measured from every one of the 48 actual OpenVFX
// atlas frames, in metres on the 12.5×5.65 plane. The obsolete hand-drawn
// outline was narrower than the visible aperture (especially at waist height).
const APERTURE_BANDS=[[-1.50,-.33,.26],[-1.35,-.39,.39],[-1.15,-.52,.59],[-.95,-.78,.72],[-.85,-.91,.85],[-.65,-1.11,.98],[-.45,-1.37,1.11],[-.25,-1.30,1.24],[0,-1.43,1.17],[.25,-1.30,1.17],[.5,-1.11,1.11],[.75,-1.04,.72],[1,-.72,.59],[1.25,-.65,.39],[1.5,-.33,.20]];
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
export function apertureContains(x,y,margin=0){
 function inside(px,py){for(let i=1;i<APERTURE_BANDS.length;i++){const a=APERTURE_BANDS[i-1],b=APERTURE_BANDS[i];if(py<a[0]||py>b[0])continue;const f=(py-a[0])/(b[0]-a[0]);return px>=a[1]+(b[1]-a[1])*f&&px<=a[2]+(b[2]-a[2])*f;}return false;}
 // A magical aperture lets the edge wrap around the shoulders; require the
 // swept waist centre and its small central footprint to be inside the real mask.
 return inside(x,y)&&inside(x-margin,y)&&inside(x+margin,y)&&inside(x,y-.14)&&inside(x,y+.14);
}
export function planDuatPortal(T,{feet,direction,target,bounds,ground,canStand,clearSegment}){
 const up=new T.Vector3(0,1,0),f=direction.clone().setY(0).normalize();if(f.lengthSq()<.9||!target||!bounds)return null;
 const p=feet.clone().setY(ground),enemy=target.clone().setY(ground),right=new T.Vector3(-f.z,0,f.x);
 const candidates=[];
 // Outer diagonal behind and to the right of the opponent, inset enough for
 // the third-person camera and the entire portal plane to clear architecture.
 for(let x=bounds.min.x+5.2;x<=bounds.max.x-5.2;x+=1.25)for(let z=bounds.min.z+5.2;z<=bounds.max.z-5.2;z+=1.25){
  const exit=new T.Vector3(x,ground,z),d=exit.clone().sub(enemy),behind=d.dot(f),lateral=d.dot(right),dist=d.length();
  if(behind<3||lateral<3||dist<7||dist>21)continue;
  const corner=Math.hypot(Math.min(x-bounds.min.x,bounds.max.x-x),Math.min(z-bounds.min.z,bounds.max.z-z));
  candidates.push({exit,score:corner*1.6+Math.abs(behind-lateral)*.35+Math.abs(dist-14)*.20});
 }
 candidates.sort((a,b)=>a.score-b.score);
 for(const turn of [0,.26,-.26,.50,-.50,.85,-.85]){
  const dir=f.clone().applyAxisAngle(up,turn),side=new T.Vector3(dir.z,0,-dir.x),entry=p.clone().addScaledVector(dir,2.2);
  if(!canStand(entry,.44)||!canStand(entry.clone().addScaledVector(dir,.85),.48)||!canStand(entry.clone().addScaledVector(dir,-.85),.48)||!clearSegment(p,entry)||!canStand(entry.clone().addScaledVector(side,1.3),.30)||!canStand(entry.clone().addScaledVector(side,-1.3),.30))continue;
  for(const {exit} of candidates){
   const departure=enemy.clone().sub(exit).normalize(),lateral=new T.Vector3(departure.z,0,-departure.x),arrival=exit.clone().addScaledVector(departure,.6),back=exit.clone().addScaledVector(departure,-3.6);
   if(!canStand(exit,.72)||!canStand(arrival,.55)||!canStand(exit.clone().addScaledVector(departure,-.85),.48)||!canStand(back,.45)||!clearSegment(exit,arrival)||!canStand(exit.clone().addScaledVector(lateral,1.3),.37)||!canStand(exit.clone().addScaledVector(lateral,-1.3),.37))continue;
   return {entry,exit,direction:dir,departure,ground,distance:entry.distanceTo(exit)};
  }
 }
 return null;
}
export function portalWorldTransform(T,entryMatrix,exitMatrix,back=false){
 const half=new T.Matrix4().makeRotationY(back?0:Math.PI);
 return new T.Matrix4().multiplyMatrices(exitMatrix,half).multiply(new T.Matrix4().copy(entryMatrix).invert());
}
export function createDuatPortal(T,{root,scene,renderer,mobile=false,enabled=true}){
 const group=new T.Group();group.name='Duat · real paired rifts';group.visible=false;root.add(group);
 const renderCamera=new T.PerspectiveCamera(),rts=[0,1].map(()=>{const rt=new T.WebGLRenderTarget(2,2,{depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});rt.texture.colorSpace=T.LinearSRGBColorSpace;rt.texture.generateMipmaps=false;return rt;});
 const loader=new T.TextureLoader(),loads=[],textures=[];
 const load=(name,colorSpace=T.SRGBColorSpace)=>{if(!enabled)return null;let resolve,reject;loads.push(new Promise((r,j)=>{resolve=r;reject=j}));const tex=loader.load(new URL(name,import.meta.url).href,resolve,undefined,reject);tex.colorSpace=colorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;textures.push(tex);return tex;};
 const riftTex=load('../assets/vfx/duat/openvfx-rift-original.webp'),maskTex=load('../assets/vfx/duat/openvfx-rift-aperture.webp',T.NoColorSpace),crackTex=load('../assets/vfx/duat/vinish-reality-rift-original.webp'),smokeTex=load('../assets/vfx/divine/smoke.webp'),glowTex=load('../assets/vfx/divine/glow.webp');
 const ready=Promise.all(loads).then(()=>true);
 const params={map:{value:rts[0].texture},maskTex:{value:maskTex},riftTex:{value:riftTex},tile:{value:new T.Vector2()},opened:{value:0},uLive:{value:0},uTime:{value:0},opacity:{value:0},blur:{value:0}};
 const apertureGeometry=new T.PlaneGeometry(12.5,5.65),crackGeometry=new T.PlaneGeometry(4.05,4.45);
 const vert='varying vec4 vProjected;varying vec2 vUv;void main(){vUv=uv;vProjected=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vProjected;}';
 const apertureMaterial=new T.ShaderMaterial({uniforms:params,side:T.DoubleSide,depthWrite:true,toneMapped:true,vertexShader:vert,
 fragmentShader:`uniform sampler2D map,maskTex;uniform vec2 tile;uniform float uLive,opacity;varying vec4 vProjected;varying vec2 vUv;
 void main(){vec2 a=(tile+vUv*.994+.003)/7.;float inside=texture2D(maskTex,a).r;if(inside<.45)discard;
 vec2 uv=vProjected.xy/vProjected.w*.5+.5;vec3 live=texture2D(map,clamp(uv,vec2(.001),vec2(.999))).rgb;vec3 c=mix(vec3(.021,.008,.038),live,uLive);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 // Original OpenVFX transparent animation is the actual irregular, trembling
 // edge; its painted dark interior is deliberately removed to show the live
 // arena. Short extra samples stretch the real sprite as it bursts apart.
 const rimMaterial=new T.ShaderMaterial({uniforms:params,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:T.NormalBlending,vertexShader:vert,
 fragmentShader:`uniform sampler2D riftTex;uniform vec2 tile;uniform float opacity,blur;varying vec2 vUv;
 vec4 fx(vec2 p){vec4 c=texture2D(riftTex,(tile+clamp(p,.003,.997))/7.);float bright=smoothstep(.055,.30,max(c.r,c.g));float a=c.a*bright;
 vec3 cold=c.rgb;vec3 purple=vec3(c.r*.92+c.b*.24,c.g*.74,c.b);return vec4(mix(cold,purple,.56),a);}
 void main(){vec4 c=fx(vUv);vec4 l=fx(vUv-vec2(blur,.0)),r=fx(vUv+vec2(blur,.0));float a=min(1.,c.a+(l.a+r.a)*.30*step(.001,blur));vec3 rgb=c.rgb;if(c.a<.05)rgb=mix(l.rgb,r.rgb,.5);if(a*opacity<.006)discard;
 gl_FragColor=vec4(rgb,a*opacity);
 #include <colorspace_fragment>
 }`});
 const crackU={tex:{value:crackTex},tile:{value:new T.Vector2()},opacity:{value:0}};
 const crackMaterial=new T.ShaderMaterial({uniforms:crackU,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,vertexShader:vert,
 fragmentShader:`uniform sampler2D tex;uniform vec2 tile;uniform float opacity;varying vec2 vUv;void main(){vec4 c=texture2D(tex,(tile+vUv*.994+.003)/8.);if(c.a*opacity<.004)discard;gl_FragColor=vec4(c.rgb,c.a*opacity);
 #include <colorspace_fragment>
 }`});
 const smokeMats=[],burstMats=[];
 const sides=[0,1].map(i=>{const node=new T.Group(),plane=new T.Mesh(apertureGeometry,apertureMaterial),rim=new T.Mesh(apertureGeometry,rimMaterial),crack=new T.Mesh(crackGeometry,crackMaterial),visual=new T.Group();node.name=i?'Duat · saída':'Duat · entrada';
 plane.renderOrder=2;plane.onBeforeRender=()=>{params.map.value=rts[i].texture;params.uLive.value=liveSides[i]?1:0;apertureMaterial.uniformsNeedUpdate=true;};rim.position.z=.009;rim.renderOrder=4;crack.position.z=.023;crack.renderOrder=5;visual.add(plane,rim,crack);
 const smoke=[];for(let j=0;j<(mobile?4:6);j++){const mat=new T.SpriteMaterial({map:smokeTex,color:0x8b699d,transparent:true,opacity:0,depthWrite:false,toneMapped:false});smokeMats.push(mat);const sp=new T.Sprite(mat);sp.renderOrder=3;visual.add(sp);smoke.push(sp);}
 const burstMat=new T.SpriteMaterial({map:glowTex,color:0xdcc9ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});burstMats.push(burstMat);const burst=new T.Sprite(burstMat);burst.renderOrder=6;visual.add(burst);node.add(visual);group.add(node);return {node,visual,plane,rim,crack,smoke,burst};});
 const entry=sides[0],exit=sides[1],frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),2.8),clipPlane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();
 let r=null,last=null,rendered=0,elapsed=0,acc=0,viewport=[2,2],initialized=false,activeSide=0;const liveSides=[false,false],lastRender=[-Infinity,-Infinity];
 function openingShape(s){
  const openAge=s.age,close=s.closing?1-smooth(s.closeAge/CLOSE):1;
  const width=smooth((openAge-.145)/(OPEN-.145)),tall=smooth(openAge/.23),opacity=close*smooth((openAge-.12)/.13),pulse=Math.exp(-Math.pow((openAge-.25)/.085,2));
  params.opacity.value=opacity;params.blur.value=.025*pulse;params.opened.value=width;const frame=Math.floor(openAge*24)%48;params.tile.value.set(frame%7,6-Math.floor(frame/7));
  const crackFrame=Math.floor(openAge*30)%64;crackU.tile.value.set(crackFrame%8,7-Math.floor(crackFrame/8));crackU.opacity.value=close*smooth(openAge/.065)*(1-smooth((openAge-.20)/.19));
  for(const side of sides){
   side.plane.visible=width>.035;side.rim.visible=width>.015;side.crack.visible=crackU.opacity.value>.004;
   const sx=Math.max(.012,width)*(s.closing?Math.max(.02,close):1),sy=Math.max(.15,tall)*(s.closing?Math.sqrt(close):1);
   side.rim.scale.set(sx,sy,1);side.plane.scale.copy(side.rim.scale);side.crack.scale.set(1,Math.max(.08,tall),1);
   for(let j=0;j<side.smoke.length;j++){const sp=side.smoke[j],sign=j%2?1:-1,y=-1.08+(Math.floor(j/2)+.25)*1.05,phase=openAge*.53+j*2.1;
    sp.position.set(sign*(1.10+.28*Math.sin(phase))*Math.max(.22,width),y+.15*Math.sin(phase*1.7),-.04+.10*Math.sin(phase*2));
    sp.scale.set(1.30+.38*Math.sin(phase),1.45+.28*Math.cos(phase),1);sp.material.opacity=close*(.07+.10*pulse)*smooth((openAge-.08)/.30);}
   const size=.6+1.8*smooth(openAge/.3);side.burst.position.set(0,.06,.035);side.burst.scale.set(size,size*1.25,1);side.burst.material.opacity=.78*pulse*close;
  }
 }
 const rtSize=new T.Vector2(),viewportSize=new T.Vector2(),camQuat=new T.Quaternion(),camScale=new T.Vector3(),normal=new T.Vector3();
 function open(plan,owner){if(r||!enabled)return false;const yaw=Math.atan2(plan.direction.x,plan.direction.z);entry.node.position.copy(plan.entry).y+=CENTER_Y;exit.node.position.copy(plan.exit).y+=CENTER_Y;entry.node.rotation.y=yaw+Math.PI;exit.node.rotation.y=Math.atan2(plan.departure.x,plan.departure.z);group.visible=true;for(const a of sides)a.plane.visible=true;group.updateMatrixWorld(true);
  r={...plan,owner,age:0,expiresAt:DUAT_PORTAL.duration,closing:false,closeAge:0,travelers:new Map(),transforms:[portalWorldTransform(T,entry.node.matrixWorld,exit.node.matrixWorld),portalWorldTransform(T,exit.node.matrixWorld,entry.node.matrixWorld)],transform:portalWorldTransform(T,entry.node.matrixWorld,exit.node.matrixWorld),yawDelta:Math.atan2(plan.departure.x,plan.departure.z)-yaw,safeCrossings:0,crossings:[]};params.uLive.value=0;acc=1;initialized=false;liveSides.fill(false);lastRender.fill(-Infinity);return true;}
 function traveler(s,id,feet){let a=s.travelers.get(id);if(!a){a={previous:feet.clone(),pending:null,blockedUntil:0,needsClear:false,arrivedSide:null};s.travelers.set(id,a);}return a;}
 function mouthNormal(i){return new T.Vector3(0,0,1).applyQuaternion(sides[i].node.getWorldQuaternion(new T.Quaternion())).normalize();}
 function mouthBase(s,i){return i?s.exit:s.entry;}
 function update(dt,mages,canArrive,onCross){if(!r)return;const s=r;s.age+=dt;elapsed+=dt;acc+=dt;params.uTime.value=elapsed;
  openingShape(s);
  if(s.closing){s.closeAge+=dt;if(s.closeAge>=CLOSE)clear();return;}
  if(s.age>=s.expiresAt){s.closing=true;return;}
  const arrived=new Set();
  for(const m of mages){const {id,feet,canTraverse}=m;if(!feet)continue;const a=traveler(s,id,feet),old=a.previous;a.previous=feet.clone();if(!old||s.age<OPEN)continue;
   // A separate rearm state for every mage: no portal-wide one-use lock,
   // no immediate bounce or repeated teleports without exiting the mouth.
   if(a.needsClear){const z=Math.abs(sides[a.arrivedSide].node.worldToLocal(feet.clone()).z);if(z>EXIT_CLEARANCE+.05)a.needsClear=false;}
   if(a.needsClear||s.age<a.blockedUntil||arrived.has(id)){a.pending=null;continue;}
   for(let i=0;i<2;i++){
    const node=sides[i].node,u=node.worldToLocal(old.clone().add(new T.Vector3(0,.95,0))),v=node.worldToLocal(feet.clone().add(new T.Vector3(0,.95,0)));
    const crossed=(u.z>0&&v.z<=0)||(u.z<0&&v.z>=0);
    if(crossed&&Math.abs(u.z-v.z)>1e-6){const p=u.clone().lerp(v,u.z/(u.z-v.z));if(apertureContains(p.x,p.y,.12))a.pending={side:i,back:u.z<0,age:s.age};}
    if(!a.pending||a.pending.side!==i)continue;const {back,age}=a.pending;
    if(s.age-age>.48||Math.abs(v.z)>.60||!apertureContains(v.x,v.y,.06)||(!crossed&&(back?v.z<-.10:v.z>.10))){a.pending=null;continue;}
    if(!canTraverse)continue;
    const destSide=1-i,transform=s.transforms[i],out=mouthNormal(destSide).multiplyScalar(back?-1:1),direction=mouthNormal(i).multiplyScalar(back?1:-1),base=mouthBase(s,destSide),dest=feet.clone().applyMatrix4(transform).setY(s.ground),local=sides[destSide].node.worldToLocal(dest.clone());
    // Land on the physically correct side of the paired plane, well away
    // from its trigger. Preserve the incoming lateral position if safe.
    dest.addScaledVector(out,Math.max(0,EXIT_CLEARANCE-(back?-1:1)*local.z));
    const lateral=new T.Vector3(out.z,0,-out.x),choices=[dest];for(const d of [.92,1.28,1.70])for(const x of [0,.46,-.46,.88,-.88])choices.push(base.clone().addScaledVector(out,d).addScaledVector(lateral,x));
    const arrival=choices.find(p=>canArrive(id,p,base));if(!arrival)continue;
    const heading=new T.Vector3(0,0,1).transformDirection(transform),yawDelta=Math.atan2(heading.x,heading.z);
    a.pending=null;a.previous=arrival.clone();a.arrivedSide=destSide;a.blockedUntil=s.age+REENTRY_DELAY;a.needsClear=true;arrived.add(id);
    if(!s.safeCrossings)s.expiresAt=Math.min(DUAT_PORTAL.maxDuration,Math.max(s.expiresAt,s.age+DUAT_PORTAL.postCross));
    s.safeCrossings++;
    const event={owner:s.owner,traveler:id,from:i?'exit':'entry',to:destSide?'exit':'entry',entry:s.entry.toArray(),exit:s.exit.toArray(),destination:arrival.toArray(),distance:s.distance,back,age:s.age};s.crossings.push(event);if(s.crossings.length>24)s.crossings.shift();last=event;
    onCross(id,arrival,transform,yawDelta,{entry:mouthBase(s,i),direction,centerY:CENTER_Y},event);break;
   }
  }
 }
 // An NPC follows a real physical approach only when the existing rift
 // appreciably shortens its pursuit; no teleport-by-proximity or AI-only
 // shortcut. It crosses the exact same swept aperture as a human.
 function routeFor(id,feet,target){if(!r||r.closing||r.age<OPEN||!target)return null;const a=r.travelers.get(id);if(a&&(a.needsClear||r.age<a.blockedUntil))return null;const gap=feet.distanceTo(target),routes=[];
  for(let i=0;i<2;i++){const src=mouthBase(r,i),dst=mouthBase(r,1-i),near=feet.distanceTo(src);if(near>8.0||near+dst.distanceTo(target)+3.4>=gap)continue;const local=sides[i].node.worldToLocal(feet.clone()),out=mouthNormal(i).multiplyScalar(local.z<0?1:-1),through=src.clone().addScaledVector(out,Math.abs(local.x)>.62?-1.25:1.10);routes.push({point:through,source:src,score:near+dst.distanceTo(target)});}
  routes.sort((a,b)=>a.score-b.score);return routes[0]??null;
 }
 function render(mainCamera,{prepareView=()=>{},restoreView=()=>{},renderView=(cam)=>renderer.render(scene,cam)}={}){
  if(!r||r.closing||r.age<.06||!group.visible)return false;
  mainCamera.updateMatrixWorld(true);matrix.multiplyMatrices(mainCamera.projectionMatrix,mainCamera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix);
  const visible=sides.map((s,i)=>{sphere.center.copy(s.node.position);const local=s.node.worldToLocal(mainCamera.position.clone());return {i,ok:Math.abs(local.z)>.012&&frustum.intersectsSphere(sphere),back:local.z<0,distance:local.lengthSq()};}).filter(x=>x.ok).sort((a,b)=>a.distance-b.distance);
  if(!visible.length)return false;const step=mobile?1/12:1/24;if(initialized&&acc<step&&visible[0].distance>1.75)return false;const selected=visible.find(v=>!liveSides[v.i])??visible.slice().sort((a,b)=>lastRender[a.i]-lastRender[b.i])[0];const i=selected.i,source=sides[i],dest=sides[1-i],rt=rts[i];
  // Limit only the extra portal pass. Main camera retains native resolution.
  acc=0;activeSide=i;
  renderer.getDrawingBufferSize(viewportSize);const limit=mobile?512:768,scale=Math.min(1,limit/Math.max(viewportSize.x,viewportSize.y)),w=Math.max(64,Math.round(viewportSize.x*scale)),h=Math.max(64,Math.round(viewportSize.y*scale));if(viewport[0]!==w||viewport[1]!==h){for(const target of rts)target.setSize(w,h);viewport=[w,h];liveSides.fill(false);}
  const transform=r.transforms[i];
  renderCamera.matrixWorld.multiplyMatrices(transform,mainCamera.matrixWorld);renderCamera.matrixWorld.decompose(renderCamera.position,renderCamera.quaternion,camScale);renderCamera.matrixWorldInverse.copy(renderCamera.matrixWorld).invert();renderCamera.projectionMatrix.copy(mainCamera.projectionMatrix);renderCamera.near=mainCamera.near;renderCamera.far=mainCamera.far;
  // Oblique near plane matches the exit plane, removing objects on its back
  // side that do not belong to the destination view.
  normal.set(0,0,selected.back?-1:1).applyQuaternion(dest.node.getWorldQuaternion(camQuat));clipPlane.setFromNormalAndCoplanarPoint(normal,dest.node.position).applyMatrix4(renderCamera.matrixWorldInverse);clip.set(clipPlane.normal.x,clipPlane.normal.y,clipPlane.normal.z,clipPlane.constant);const e=renderCamera.projectionMatrix.elements;
  q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);const denom=clip.dot(q);if(selected.distance>.30*.30&&Math.abs(denom)>1e-5){clip.multiplyScalar(2/denom);e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.007;e[14]=clip.w;}renderCamera.projectionMatrixInverse.copy(renderCamera.projectionMatrix).invert();
  const previous=renderer.getRenderTarget(),shadowAuto=renderer.shadowMap.autoUpdate,shadowNeeds=renderer.shadowMap.needsUpdate;
  try{group.visible=false;prepareView(renderCamera);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.setRenderTarget(rt);renderer.clear();renderView(renderCamera);rendered++;initialized=true;liveSides[i]=true;lastRender[i]=elapsed;params.uLive.value=1;}finally{renderer.setRenderTarget(previous);renderer.shadowMap.autoUpdate=shadowAuto;renderer.shadowMap.needsUpdate=shadowNeeds;group.visible=true;restoreView(mainCamera);}
  return true;
 }
 function approachPose(feet,id='player'){if(!r||r.closing||r.age<OPEN)return null;const a=r.travelers.get(id);if(a&&(a.needsClear||r.age<a.blockedUntil))return null;
  const nearby=sides.map((s,i)=>{const local=s.node.worldToLocal(feet.clone().add(new T.Vector3(0,CENTER_Y,0)));return {i,local,d:Math.abs(local.z)};}).filter(v=>v.d<=3.15&&Math.abs(v.local.x)<=1.55).sort((a,b)=>a.d-b.d);if(!nearby.length)return null;
  const {i,local,d}=nearby[0],back=local.z<0,weight=smooth(1-d/3.15)*(1-smooth((Math.abs(local.x)-.58)/.97)),direction=mouthNormal(i).multiplyScalar(back?1:-1);
  const cameraAt=sides[i].node.localToWorld(new T.Vector3(local.x*.58,0,(back?-1:1)*Math.max(.032,d*.70))),look=mouthBase(r,i).clone().addScaledVector(direction,5);look.y=r.ground+CENTER_Y;
  return {weight,position:cameraAt,look,distance:d};
 }

 // A third-person follow camera must not accidentally look *through* the
 // return portal from its other side after a physical crossing. Keep only
 // the just-traversed player's recovery view on the same side as the mage;
 // the rift itself remains visible and usable for everyone.
 function clearArrivalCamera(feet,viewPos,id='player'){if(!r||r.closing)return false;const a=r.travelers.get(id);if(!a||a.arrivedSide==null)return false;const node=sides[a.arrivedSide].node,body=node.worldToLocal(feet.clone()),cam=node.worldToLocal(viewPos.clone()),sign=body.z<0?-1:1;if(Math.abs(body.z)>3.3||Math.abs(body.x)>2.0||sign*cam.z>=.14)return false;cam.z=sign*.14;viewPos.copy(node.localToWorld(cam));return true;}
 function clear(){r=null;group.visible=false;params.uLive.value=0;initialized=false;liveSides.fill(false);lastRender.fill(-Infinity);if(viewport[0]!==2||viewport[1]!==2){for(const rt of rts)rt.setSize(2,2);viewport=[2,2];}}
 function inspect(){return {active:!!r,age:r?.age??null,owner:r?.owner??null,entry:r?.entry.toArray(),exit:r?.exit.toArray(),direction:r?.direction.toArray(),departure:r?.departure.toArray(),yawDelta:r?.yawDelta,closing:r?.closing??false,expiresAt:r?.expiresAt??null,crossings:r?.crossings??[],safeCrossings:r?.safeCrossings??0,rendered,viewport,live:initialized,liveSides:liveSides.slice(),portalCamera:initialized?renderCamera.position.toArray():null,activeSide,last};}
 function dispose(){clear();for(const rt of rts)rt.dispose();apertureGeometry.dispose();crackGeometry.dispose();for(const m of [apertureMaterial,rimMaterial,crackMaterial,...smokeMats,...burstMats])m.dispose();for(const t of textures)t.dispose();group.removeFromParent();}
 return {ready,open,update,render,approachPose,clearArrivalCamera,routeFor,clear,inspect,dispose,available:()=>!r};
}
