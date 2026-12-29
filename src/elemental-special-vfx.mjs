import {QUAKE_FRONT,quakeCoordinates,quakeDistanceAt,quakeFrontContains,quakeHalfWidthAt} from './quake-front.mjs?v=cdv-unified-20261229-43';
import {createStormVolume} from './storm-volume.mjs?v=cdv-unified-20261229-43';
import {createStormGroundFractures} from './storm-ground-fractures.mjs?v=cdv-unified-20261229-43';
// Private prototype: original 3D visual interpretation of earth.spikes/fissure
// and electric arc/storm field concepts. Uses existing CC0 Kenney smoke
// texture, approved Vinish storm cloud/sky strike (CC BY 4.0). Rendering
// follows elemental-specials events; never decides a collision.
export const ELEMENTAL_TINTS=Object.freeze({blue:{core:0xf2fbff,glow:0x72bfff,cloud:0x657c91},set:{core:0xffdc9b,glow:0xff5340,cloud:0x78656a}});
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
const rand=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
export function createElementalSpecialVfx({T,scene,camera=null,mobile=false,loader=new T.TextureLoader(),readCeiling=()=>Infinity,readRoomBounds=()=>null,readFloorMesh=()=>null,stormCloudAtlas=new URL('../assets/vfx/elementals/storm-cloud.png',import.meta.url).href,stormBoltAtlas=new URL('../assets/vfx/elementals/sky-strike.png',import.meta.url).href,reducedMotion=()=>false,tint='blue'}){
 const pool=[],live=new Map(),max=mobile?2:4,spikes=mobile?8:12,earthSpikes=mobile?52:64,bolts=mobile?16:28;
 let lightningTex=null,auraTex=null,lightningReady=null;
 function prepareLightningTextures(){if(lightningReady)return lightningReady;const root=new URL('../assets/vfx/elementals/',import.meta.url);
 const fetch=(file)=>new Promise((resolve,reject)=>{const texture=loader.load(new URL(file,root).href,()=>resolve(texture),undefined,reject);texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=texture.magFilter=T.LinearFilter;});
 lightningReady=Promise.all([fetch('vinish-lightning-beam.png'),fetch('vinish-lightning-aura.png')]).then(([b,a])=>{lightningTex=b;auraTex=a;return true;});return lightningReady;}
 const sourcePlane=new T.PlaneGeometry(1,1);
 function lightningPlane(group,map){const mat=new T.ShaderMaterial({uniforms:{sheet:{value:map},cell:{value:new T.Vector4()},strength:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D sheet;uniform vec4 cell;uniform float strength;varying vec2 vUv;void main(){vec4 c=texture2D(sheet,cell.xy+vUv*cell.zw);gl_FragColor=vec4(c.rgb,c.a*strength);\n#include <colorspace_fragment>\n}',transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,blending:T.NormalBlending});const mesh=new T.Mesh(sourcePlane,mat);mesh.visible=false;mesh.renderOrder=71;group.add(mesh);return mesh;}
 function lightningFrame(m,frame,strength){const i=((Math.floor(frame)%64)+64)%64;m.material.uniforms.cell.value.set((i%8+.003)/8,1-(Math.floor(i/8)+.997)/8,.994/8,.994/8);m.material.uniforms.strength.value=strength;m.visible=strength>.01;}
 function configureLightning(r){if(!lightningTex||!auraTex||r.beams)return;r.beams=[lightningPlane(r.group,lightningTex),lightningPlane(r.group,lightningTex)];r.aura=lightningPlane(r.group,auraTex);r.aura.renderOrder=72;}
 let theme=ELEMENTAL_TINTS[tint]??ELEMENTAL_TINTS.blue,smoke=null,bankMap=null,boltMap=null;
 function atlasMap(url){const tx=loader.load(url);tx.colorSpace=T.SRGBColorSpace;tx.repeat.set(.125,.125);tx.offset.set(0,.875);tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;return tx;}
 const atlasFrame=(map,frame)=>map.offset.set((frame%8)/8,1-(Math.floor(frame/8)+1)/8);
 function cloudMap(){if(bankMap)return bankMap;if(stormCloudAtlas){bankMap=loader.load(stormCloudAtlas);bankMap.colorSpace=T.SRGBColorSpace;bankMap.repeat.set(.125,.125);bankMap.offset.set(.125, .875);bankMap.minFilter=T.LinearFilter;bankMap.generateMipmaps=false;return bankMap;}const n=128,data=new Uint8Array(n*n*4),blobs=Array.from({length:12},(_,i)=>({x:.14+.72*rand(i+120),y:.19+.62*rand(i+217),r:.12+.17*rand(i+31)}));for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n,y=(j+.5)/n;let d=0;for(const b of blobs){const q=((x-b.x)**2+(y-b.y)**2)/(b.r*b.r);d+=Math.exp(-q*3.7);}const edge=smooth(Math.min(x,1-x,y,1-y)*7.5);const noise=.82+.07*Math.sin(x*27+y*18)*Math.cos(y*31-x*11)+.11*Math.sin(x*17-y*23)*Math.sin(x*15+y*13);const alpha=smooth((d*noise-.09)*2.6)*edge,light=.51+.37*smooth(y)+.09*Math.sin(x*21+y*17)*Math.cos(y*16-x*7);const k=(j*n+i)*4;data[k]=255*light;data[k+1]=255*light;data[k+2]=255*light;data[k+3]=255*alpha;}bankMap=new T.DataTexture(data,n,n,T.RGBAFormat);bankMap.needsUpdate=true;bankMap.minFilter=T.LinearFilter;bankMap.magFilter=T.LinearFilter;bankMap.generateMipmaps=false;bankMap.colorSpace=T.SRGBColorSpace;return bankMap;}
 const group=new T.Group();group.name='Especialidades · terra e tempestade';scene.add(group);const fractures=createStormGroundFractures(T,{parent:group,mobile});
 const upright=new T.Vector3(0,1,0),x=new T.Vector3(),d=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),q=new T.Quaternion(),dummy=new T.Object3D();
 const spiral=Array.from({length:57},(_,i)=>{const t=i/56,rad=.13+Math.pow(t,.72)*.88,angle=t*Math.PI*3.8;return new T.Vector3(Math.cos(angle)*rad,t,Math.sin(angle)*rad);});
 const windGeo=new T.TubeGeometry(new T.CatmullRomCurve3(spiral),mobile?42:64,.012,4,false);
 const quakeCells=mobile?260:460, tileGeo=new T.BoxGeometry(1,1,1), stormWindGeo=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:28},(_,i)=>{const t=i/27,th=t*Math.PI*.30;return new T.Vector3(Math.cos(th)*(1.-.05*Math.sin(t*Math.PI)),Math.sin(t*Math.PI)*.13,Math.sin(th));})),mobile?14:22,.0045,4,false);
 const slabGeo=new T.DodecahedronGeometry(1,0),debrisGeo=new T.IcosahedronGeometry(1,0),beamGeo=new T.CylinderGeometry(1,1,1,5),ringGeo=new T.RingGeometry(.90,1,48);
 function smokeMap(){
  if(!smoke){smoke=loader.load(new URL('../assets/vfx/divine/smoke.webp',import.meta.url).href);smoke.colorSpace=T.SRGBColorSpace;smoke.generateMipmaps=false;smoke.minFilter=T.LinearFilter;}
  return smoke;
 }
 function prepareStorm(r){if(r.stormReady)return;r.stormReady=true;
  r.volume=createStormVolume(T,{parent:r.group,mobile});r.stormCore=inst(beamGeo,new T.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.95,depthWrite:false,toneMapped:false}),mobile?64:108,r.group);
  r.stormGlow=inst(beamGeo,new T.MeshBasicMaterial({color:0x75bfff,transparent:true,opacity:.42,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}),mobile?64:108,r.group);
 }
 function inst(geo,mat,n,parent){const m=new T.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;m.visible=false;parent.add(m);m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m;}
 function make(){
  const r={group:new T.Group(),owner:null,age:0,marks:new Map(),strike:null,path:[],origin:new T.Vector3(),point:new T.Vector3(),forward:new T.Vector3(),ground:new T.Vector3()};
  group.add(r.group);r.group.visible=false;
  r.stones=inst(slabGeo,new T.MeshStandardMaterial({color:0x927154,roughness:.88,flatShading:true}),earthSpikes,r.group);
  r.chips=inst(debrisGeo,new T.MeshStandardMaterial({color:0xb99a74,roughness:.97,flatShading:true}),earthSpikes*2,r.group);
  r.cracks=inst(beamGeo,new T.MeshBasicMaterial({color:0x4a3021,transparent:true,opacity:.87,depthWrite:false}),earthSpikes*2,r.group);
  r.core=inst(beamGeo,new T.MeshBasicMaterial({color:theme.core,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),bolts,r.group);
  r.glow=inst(beamGeo,new T.MeshBasicMaterial({color:theme.glow,transparent:true,opacity:.50,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),bolts,r.group);
  r.ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:theme.glow,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false}));r.ring.rotation.x=-Math.PI/2;r.ring.visible=false;r.group.add(r.ring);
  r.dust=Array.from({length:mobile?6:12},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:smokeMap(),color:0x9d7953,transparent:true,opacity:0,depthWrite:false}));m.visible=false;r.group.add(m);return m;});
  r.cloud=[];
  r.wind=new T.Group();r.wind.visible=false;r.group.add(r.wind);
  for(let i=0;i<3;i++){const m=new T.Mesh(windGeo,new T.MeshBasicMaterial({color:theme.glow,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));m.rotation.y=i*Math.PI*2/3;r.wind.add(m);}
  r.authoredBolt=null;r.groundStrikes=new Map();r.groundBolts=[];r.groundMarks=[];
  for(let i=0;i<3;i++){const m=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xdbe5ed,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false}));m.rotation.x=-Math.PI/2;m.visible=false;r.group.add(m);r.groundMarks.push(m);}
  r.roomWind=new T.Group();r.group.add(r.roomWind);r.roomWind.visible=false;
  for(let i=0;i<(mobile?10:18);i++){let m=new T.Mesh(stormWindGeo,new T.ShaderMaterial({uniforms:{strength:{value:0}},transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float strength;void main(){gl_FragColor=vec4(.83,.91,.96,strength*pow(sin(3.14159*vUv.x),.65));}'}));r.roomWind.add(m);}
  r.quakeTiles=null;r.quakeSurface=new Float32Array(quakeCells*10);r.quakeSurfaceCount=0;r.balancePoints=[];
  r.light=new T.PointLight(theme.glow,0,7,2);r.light.castShadow=false;r.group.add(r.light);
  pool.push(r);return r;
 }
 const beam=(mesh,index,p1,p2,radius)=>{
  d.subVectors(p2,p1);const length=d.length();dummy.position.copy(p1).add(p2).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(upright,d.normalize());dummy.scale.set(radius,length,radius);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
 };
 const flush=(m,n)=>{m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;};
 function hide(r){for(const m of [r.stones,r.chips,r.cracks,r.core,r.glow])flush(m,0);for(const m of [...r.dust,...r.cloud,r.ring])m.visible=false;r.light.intensity=0;r.wind.visible=false;r.roomWind.visible=false;r.volume?.hide();if(r.stormCore)flush(r.stormCore,0);if(r.stormGlow)flush(r.stormGlow,0);for(const m of [...r.groundBolts,...r.groundMarks])m.visible=false;if(r.authoredBolt)r.authoredBolt.visible=false;for(const m of r.beams??[])m.visible=false;if(r.aura)r.aura.visible=false;if(r.quakeTiles)flush(r.quakeTiles,0);}
 function free(r){if(r.owner!=null)live.delete(r.owner);hide(r);r.owner=null;r.group.visible=false;r.marks.clear();r.groundStrikes.clear();r.strike=null;r.balancePoints=[];r.hands=null;r.readHands=null;r.targetPoint=null;r.channelHit=false;r.earthTerminal=null;}
 function borrow(id){let r=live.get(id);if(r)return r;r=pool.find(p=>p.owner==null);if(!r&&pool.length<max)r=make();if(!r){r=[...live.values()][0];free(r);}r.owner=id;r.group.visible=true;r.age=0;r.formAge=0;live.set(id,r);return r;}
 function setColor(r){r.core.material.color.setHex(theme.core);r.glow.material.color.setHex(theme.glow);r.ring.material.color.setHex(theme.glow);r.light.color.setHex(theme.glow);for(const m of r.cloud)m.material.color.setHex(theme.cloud);for(const m of r.wind.children)m.material.color.setHex(theme.glow);}
 function setTheme(id){theme=ELEMENTAL_TINTS[id]??ELEMENTAL_TINTS.blue;for(const r of pool)setColor(r);}
 function event(phase,e){
  if(e?.id==null)return;
  if(phase==='charge'){const r=borrow(e.id);r.spell=e.spell;r.zone=e.zone;r.phase='charge';r.progress=0;r.length=0;r.path=[];r.earthTerminal=null;r.point.copy(e.point);r.origin.copy(e.origin??e.point);r.forward.copy(e.forward??new T.Vector3(0,0,1));r.radius=e.radius??2.65;if(r.spell==='amos-storm')prepareStorm(r);setColor(r);return;}
  if(phase==='cancel'||phase==='end'){const r=live.get(e.id);if(r){if(phase==='end'){r.phase='ending';r.endAge=0;}else free(r);}return;}
  const r=live.get(e.id)??borrow(e.id);r.spell=e.spell;r.zone=e.zone;setColor(r);
  if(phase==='release'){
   if(r.spell==='amos-storm')prepareStorm(r);r.phase='release';r.age=0;r.origin.copy(e.origin);r.point.copy(e.point);r.forward.copy(e.forward);r.path=e.path??[];r.length=e.length??0;r.earthTerminal=null;r.earthSpeed=e.speed??8.4;r.earthStep=Math.max(.55,r.length/(earthSpikes-1));r.progress=0;r.travel=e.travel??.13;r.radius=e.radius??2.65;r.duration=e.duration??2.95;if(r.spell==='alyssa-quake'){r.width=e.frontWidth??QUAKE_FRONT.width;r.length=e.frontLength??QUAKE_FRONT.length;r.speed=e.frontSpeed??QUAKE_FRONT.speed;r.total=e.total??(r.duration+r.length/r.speed);}if(r.spell==='amos-lightning'){r.hands=e.hands?.map(p=>p.clone())??[];r.readHands=e.readHands??null;r.channelHit=false;r.targetPoint=null;configureLightning(r);}
  }else if(phase==='lightning-follow'){r.point.copy(e.point);if(e.targetPoint)r.targetPoint=e.targetPoint.clone();if(e.hands?.length===2){r.hands=e.hands.map(p=>p.clone());r.origin.copy(r.hands[0]).lerp(r.hands[1],.5);}}
  else if(phase==='balance-points'){r.balancePoints=e.points??[];}else if(phase==='progress'){r.progress=e.distance??r.progress;r.length=e.length??r.length;}
  else if(phase==='earth-terminal'){r.earthTerminal={point:e.point.clone(),kind:e.kind,age:0};}
  else if(phase==='warning'){r.marks.set(e.strike,{point:e.point.clone(),age:0,duration:e.duration??.36,radius:e.radius??.8,environment:Boolean(e.environment)});}
  else if(phase==='strike'){r.marks.delete(e.strike);if(e.kind!=='miss')r.strike={point:e.point.clone(),impact:e.impact?.clone()??e.point.clone(),kind:e.kind,age:0,vertical:true};}
  else if(phase==='ground-strike'){r.marks.delete(e.strike);r.groundStrikes.set(e.strike,{point:e.point.clone(),age:0});}
  else if(phase==='ground-skip'){r.marks.delete(e.strike);}
  else if(['impact','blocked','miss'].includes(phase)){r.strike={point:e.point.clone(),impact:e.point.clone(),kind:phase,age:0,vertical:false};if(r.spell==='amos-lightning'){r.point.copy(e.point);r.channelHit=phase==='impact';if(e.targetPoint)r.targetPoint=e.targetPoint.clone();}}
 }
 function surfaceAt(r,along){
  if(r.path.length<2)return r.origin;
  const j=Math.min(r.path.length-2,Math.floor(along/.20)),p=r.path[j],next=r.path[j+1];return x.copy(p).lerp(next,clamp((along-j*.20)/.20));
 }
 function earth(r){
  let n=0,ch=0,cr=0;
  right.copy(r.forward).cross(upright).normalize();
  const step=r.earthStep??Math.max(.47,r.length/earthSpikes),bound=Math.min(r.progress,r.length);
  for(let i=0;i<earthSpikes-1;i++){
   const along=.32+i*step;if(along>bound+.005)break;if(r.earthTerminal&&r.length-along<.80)continue;
   const point=surfaceAt(r,along).clone(),seed=r.owner*19+i*37,age=r.age-along/(r.earthSpeed??8.4);
   const rise=smooth(age/.15),fall=1-smooth((age-.95)/.60),amount=rise*fall;if(amount<.005)continue;
   const h=(.40+1.15*clamp(along/Math.max(.1,r.length)))*(.78+.4*rand(seed+1))*amount,w=.22+.16*rand(seed+2),offset=(rand(seed+3)-.5)*.46;
   dummy.position.copy(point).addScaledVector(right,offset);dummy.position.y+=h*.49-.10;
   dummy.rotation.set(.12*(rand(seed+4)-.5),rand(seed+5)*Math.PI, (rand(seed+6)-.5)*.28);
   dummy.scale.set(w,h*.68,w*.80);dummy.updateMatrix();r.stones.setMatrixAt(n++,dummy.matrix);
   const start=a.copy(surfaceAt(r,Math.max(0,along-step*.34))).addScaledVector(right,offset*.8);start.y+=.025;
   const end=b.copy(surfaceAt(r,Math.min(bound,along+step*.44))).addScaledVector(right,-offset*.8);end.y+=.025;
   beam(r.cracks,cr++,start,end,.016+.014*amount);
   if(age<.55)for(let j=0;j<2;j++){
    const t=clamp(age/.55),side=j?1:-1;
    dummy.position.copy(point).addScaledVector(right,offset+side*t*.54).addScaledVector(r.forward,(rand(seed+j+7)-.5)*t*.44);
    dummy.position.y+=.10+Math.max(0,1.85*age-3.8*age*age);dummy.rotation.set(age*6+j,age*4,age*3);
    dummy.scale.setScalar((.055+.075*rand(seed+j+8))*(1-t*.4));dummy.updateMatrix();r.chips.setMatrixAt(ch++,dummy.matrix);
   }
  }
  const terminal=r.earthTerminal;
  if(terminal&&terminal.age<1.34){
   const t=terminal.age,point=terminal.point,amount=(.50+.50*smooth(t/.09))*(1-smooth((t-.76)/.58)),h=3.25*amount;
   // Large final slab breaches exactly where the authoritative contact occurs.
   // On a blocked hit it terminates at the shield, not underneath the mage.
   dummy.position.copy(point);dummy.position.y+=h*.52-.06;
   dummy.rotation.set(.06,r.owner*.71,.12);dummy.scale.set(.86,h*.68,.80);dummy.updateMatrix();r.stones.setMatrixAt(n++,dummy.matrix);
   for(let j=0;j<Math.min(7,earthSpikes*2-ch);j++){
    const radial=.22+t*.95,angle=j*Math.PI*2/7;
    dummy.position.copy(point).addScaledVector(right,Math.cos(angle)*radial).addScaledVector(r.forward,Math.sin(angle)*radial);
    dummy.position.y+=.16+Math.max(0,3.15*t-4.1*t*t);dummy.rotation.set(t*7+j,t*6,t*4);
    dummy.scale.setScalar(.13*(1-smooth((t-.42)/.65)));dummy.updateMatrix();r.chips.setMatrixAt(ch++,dummy.matrix);
   }
   if(terminal.kind==='impact'&&t<.16){r.light.position.copy(point).add(new T.Vector3(0,1.5,0));r.light.color.setHex(0xffffff);r.light.intensity=2.6*(1-t/.16);}
  }
  flush(r.stones,n);flush(r.chips,ch);flush(r.cracks,cr);
  for(let i=0;i<r.dust.length;i++){
   const sprite=r.dust[i],along=bound-i*.42,age=r.age-along/(r.earthSpeed??8.4);
   if(along<.15||age<0||age>.65){sprite.visible=false;continue;}
   sprite.material.color.setHex(0x9d7953);sprite.visible=true;sprite.position.copy(surfaceAt(r,along)).addScaledVector(right,Math.sin(i*2.2)*.30);sprite.position.y+=.15+age*.30;
   sprite.scale.setScalar(.48+age*.80);sprite.material.opacity=.25*(1-age/.65);
  }
 }
 function quake(r){
  const f=readFloorMesh(r.zone),age=r.age,duration=r.total??r.duration??8.8,decay=1-smooth((age-(duration-1.0))/1.0);
  const bounds=readRoomBounds(r.zone)??(f?new T.Box3().setFromObject(f):null);
  if(!r.quakeTiles){const mat=new T.MeshStandardMaterial({color:f?.material?.color??0x98775b,map:f?.material?.map??null,roughness:.78,flatShading:true});r.quakeTiles=inst(tileGeo,mat,quakeCells,r.group);}
  const tmat=r.quakeTiles.material;if(f?.material?.map&&tmat.map!==f.material.map){tmat.map=f.material.map;tmat.needsUpdate=true;}
  const cols=mobile?16:21,rows=cols,side=r.width/Math.SQRT2/cols,depth=r.length/Math.SQRT2/rows,seed=r.owner*13,yaw=Math.atan2(r.forward.x,r.forward.z)-Math.PI/4;
  const front=quakeDistanceAt(age,r.length,r.speed),rx=r.forward.z,rz=-r.forward.x;
  let n=0,ch=0;r.quakeSurfaceCount=0;const tileUp=new T.Vector3(),tileTop=new T.Vector3();
  // A real 45-degree square tile lattice. Diagonal rows advance from the
  // nearest vertex to the far one, widening and narrowing without a radial center.
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const u=(i+.5)*side,v=(j+.5)*depth,cross=(u-v)/Math.SQRT2,along=(u+v)/Math.SQRT2,k=j*cols+i;
   if(along>front||n>=quakeCells)continue;
   const px=r.origin.x+rx*cross+r.forward.x*along,pz=r.origin.z+rz*cross+r.forward.z*along;
   const halfX=(Math.abs(Math.cos(yaw))*side+Math.abs(Math.sin(yaw))*depth)*.49,halfZ=(Math.abs(Math.sin(yaw))*side+Math.abs(Math.cos(yaw))*depth)*.49;
   if(bounds&&(px-halfX<bounds.min.x||px+halfX>bounds.max.x||pz-halfZ<bounds.min.z||pz+halfZ>bounds.max.z))continue;
   const t=age-along/r.speed;
   if(t<0)continue;
   const activation=smooth(t/.13)*decay;
   // A strong coherent first crest reads clearly as a broad front; after
   // its arrival slabs move asynchronously rather than lifting as a flat sheet.
   const crest=1-smooth(t/.26),wave=Math.max(0,crest*.84+(1-crest)*(.5+.5*Math.sin(t*9.5+rand(k+seed+5)*2.6)));
   // Keep the visible body/feet clear of presentation-only raised boards
   // under the real caster and hit victim; the rest of the wave stays intense.
   const casterGap=Math.hypot(px-r.origin.x,pz-r.origin.z);const victim=r.strike?.kind==='impact'?r.strike.point:null;const victimGap=victim?Math.hypot(px-victim.x,pz-victim.z):Infinity;
   let balanceGap=Infinity;
   for(const p of r.balancePoints??[])balanceGap=Math.min(balanceGap,Math.hypot(px-p.x,pz-p.z));
   const clearance=Math.min(.12+.88*smooth((casterGap-.35)/.85),.08+.92*smooth((victimGap-.50)/1.0),.28+.72*smooth((balanceGap-.28)/.63));
   const h=activation*wave*(.22+.42*rand(k+seed+9))*clearance;
   if(h<.025)continue;
   dummy.position.set(px,r.origin.y+h*.49,pz);
   dummy.rotation.set(.17*activation*wave*clearance*Math.sin(k*3.1+t*10),yaw,.16*activation*wave*clearance*Math.cos(k*2.9+t*11));dummy.scale.set(side*.94,Math.max(.08,h),depth*.94);dummy.updateMatrix();r.quakeTiles.setMatrixAt(n++,dummy.matrix);
   // Real geometric top plane for visual foot contact, sampled by the host
   // after update. It is never a collision/route edit.
   const up=tileUp.set(0,1,0).applyQuaternion(dummy.quaternion);
   const top=tileTop.copy(dummy.position).addScaledVector(up,dummy.scale.y*.5);
   const base=(r.quakeSurfaceCount++)*10,buf=r.quakeSurface;
   buf[base]=px;buf[base+1]=pz;buf[base+2]=side*.49;buf[base+3]=top.x;buf[base+4]=top.y;buf[base+5]=top.z;buf[base+6]=up.x;buf[base+7]=up.y;buf[base+8]=up.z;buf[base+9]=r.origin.y;
   if(ch<spikes*2&&k%7===0&&((t%1.12)<.55)){
    const hop=t%1.12;dummy.position.set(px+(rand(k+4)-.5)*side,r.origin.y+h+.06+Math.max(0,hop*1.7-hop*hop*3.2),pz+(rand(k+6)-.5)*side);dummy.rotation.set(t*5,k,t*4);dummy.scale.setScalar(.055+rand(k)*.08);dummy.updateMatrix();r.chips.setMatrixAt(ch++,dummy.matrix);
   }
  }
  flush(r.quakeTiles,n);flush(r.chips,ch);
  for(let i=0;i<r.dust.length;i++){
   const along=clamp((front-1.1-rand(i+seed)*Math.min(front,4))/r.length)*r.length;
   const cross=((i+.5)/r.dust.length-.5)*quakeHalfWidthAt(along,r.width,r.length)*1.72;
   const s=r.dust[i],t=age-along/r.speed;
   const p=r.origin.clone().addScaledVector(r.forward,along).add(new T.Vector3(rx*cross,.18+Math.min(t,1.6)*.32,rz*cross));
   s.visible=t>0&&t<duration&&quakeFrontContains(r,p,front,bounds);
   if(!s.visible)continue;s.material.color.setHex(0xa58a69);s.position.copy(p);s.scale.setScalar(.7+Math.min(2.4,t*.65));s.material.opacity=decay*.24*smooth(t/.16)*(.44+.56*Math.sin(t*2.8+i)**2);
  }
 }
 function bolt(r,start,end,age,total=.30){
  if(age<0||age>total){flush(r.core,0);flush(r.glow,0);return;}
  const len=start.distanceTo(end);if(len<.02)return;
  d.subVectors(end,start).normalize();right.crossVectors(d,upright);if(right.lengthSq()<.01)right.set(1,0,0);else right.normalize();up.crossVectors(right,d).normalize();
  const main=mobile?9:13,reduced=reducedMotion(),wide=Boolean(r.strike?.vertical),seed=r.owner*91+(r.strike?.vertical?17:0);
  const pts=[];for(let i=0;i<=main;i++){
   const t=i/main,amp=Math.min(wide?.46:.29,len*.13)*Math.sin(t*Math.PI);
   const p=start.clone().lerp(end,t);if(i>0&&i<main)p.addScaledVector(right,(rand(seed+i*3)-.5)*amp*2).addScaledVector(up,(rand(seed+i*3+1)-.5)*amp*1.5);
   pts.push(p);
  }
  // Branches terminate off the main channel, but never fly independently.
  let n=0;for(let i=1;i<pts.length;i++){beam(r.core,n,pts[i-1],pts[i],wide?.078:.028);beam(r.glow,n,pts[i-1],pts[i],wide?.23:.078);n++;}
  for(let i=3;i<main-1&&n+2<bolts;i+=3){
   const p=pts[i],q=p.clone().lerp(pts[i+1],.9).addScaledVector(right,(i%2?1:-1)*Math.min(wide?.76:.38,len*.18)),
    e=q.clone().lerp(pts[i+2],.46).addScaledVector(up,(rand(seed+i)-.5)*.32);
   beam(r.core,n,p,q,.012);beam(r.glow,n,p,q,.035);n++;beam(r.core,n,q,e,.008);beam(r.glow,n,q,e,.025);n++;
  }
  if(r.spell==='amos-lightning'&&r.hands?.length===2){for(const hand of r.hands){if(n+1>=bolts)break;beam(r.core,n,hand,start,.022);beam(r.glow,n,hand,start,.062);n++;}}
  const fade=(1-smooth((age-.07)/Math.max(.08,total-.07)))*(reduced?.68:1);
  r.core.material.opacity=.97*fade;r.glow.material.opacity=.43*fade;flush(r.core,n);flush(r.glow,n);
  r.light.position.copy(end);r.light.intensity=(reduced?0:6)*fade;
 }
 function storm(r){
  const radius=r.radius??16.8,height=Math.min(9.8,(readCeiling(r.point,r.zone)??Infinity)-r.point.y-.25);
  const fade=r.phase==='ending'?1-smooth(r.endAge/1.65):1,opening=smooth(r.formAge/3.05)*fade,active=Boolean(r.strike&&r.strike.age<.29)||[...r.groundStrikes.values()].some(s=>s.age<.26);
  if(height>2&&opening>.003){
   r.volume?.paint({center:r.point,radius:radius*1.06,height,age:r.formAge,opening,flash:active&&!reducedMotion()?1:0,camera,id:r.owner});
   // Horizontal broad gust paths, independently rotating and wavering at
   // different heights. No vertically rising tornado funnel.
   const open=smooth((r.formAge-.10)/2.85)*fade;
   r.roomWind.visible=open>.01;r.roomWind.position.copy(r.point);r.roomWind.rotation.y=0;
   for(let i=0;i<r.roomWind.children.length;i++){const m=r.roomWind.children[i],n=rand(i+47),rad=radius*(.31+.60*n);
    m.position.set(Math.cos(i*2.399)*radius*.10,.20+rand(i+84)*3.35,Math.sin(i*2.399)*radius*.10);m.rotation.y=i*2.399+r.formAge*(reducedMotion()?.30:(i%2?-.82:1.17));m.scale.set(rad*open,.40+.65*rand(i+9),rad*open);m.material.uniforms.strength.value=open*(.24+.20*Math.sin(r.formAge*2.4+i)**2);}
   for(let i=0;i<r.dust.length;i++){const t=(r.formAge*.36+i/r.dust.length)%1,angle=r.formAge*1.1+i*2.399,rad=radius*(.26+.64*rand(i+33));const w=r.dust[i];w.visible=true;w.material.color.setHex(0x9cabb5);w.material.opacity=open*.40*Math.sin(t*Math.PI);w.position.set(r.point.x+Math.cos(angle)*rad,r.point.y+.35+rand(i+93)*2.8,r.point.z+Math.sin(angle)*rad);w.scale.set(3.8+2.5*t,.75+.65*t,1);}
  }
  let markIndex=0;for(const mark of r.marks.values()){
   if(markIndex>=1+r.groundMarks.length)break;const m=markIndex++===0?r.ring:r.groundMarks[markIndex-2];m.position.copy(mark.point).add(new T.Vector3(0,.035,0));m.scale.setScalar(mark.radius*(1.28-.28*smooth(mark.age/mark.duration)));m.material.color.setHex(mark.environment?0xc9e9f7:theme.glow);m.material.opacity=.68*smooth(mark.age/.07)*fade;m.visible=true;}
  const strikes=[...r.groundStrikes.values()].filter(s=>s.age<.34).map(s=>({...s,impact:s.point}));if(r.strike&&r.strike.age<.34)strikes.push(r.strike);
  let n=0;const cap=mobile?64:108;for(const [i,strike] of strikes.entries()){
   const end=strike.impact??strike.point,from=strike.point.clone().setY(r.point.y+height*.63),f=1-smooth((strike.age-.11)/.23),steps=mobile?11:15;
   if(from.y-end.y<.50)continue;let prev=from.clone(),seed=Math.round(strike.point.x*40+strike.point.z*63);
   for(let j=1;j<=steps&&n<cap;j++){const u=j/steps,p=from.clone().lerp(end,u),amp=Math.sin(Math.PI*u)*1.2;p.x+=(rand(seed+j*3)-.5)*amp;p.z+=(rand(seed+j*3+1)-.5)*amp;
    beam(r.stormCore,n,prev,p,.029*f+.017);beam(r.stormGlow,n,prev,p,.11*f+.021);n++;
    if(j%4===0&&n<cap-1){const q=prev.clone().lerp(p,.6).add(new T.Vector3((rand(seed+j+12)-.5)*2,-.55,(rand(seed+j+87)-.5)*2));beam(r.stormCore,n,p,q,.012*f);beam(r.stormGlow,n,p,q,.040*f);n++;}prev=p;
   }
   if(i===strikes.length-1){r.light.position.copy(end);r.light.intensity=reducedMotion()?0:6*f;}
  }
  if(r.stormCore){flush(r.stormCore,n);flush(r.stormGlow,n);}
 }
 const LIGHTNING_VISUAL_TIME=3.13;
 function directLightning(r){
  configureLightning(r);if(!r.beams)return;
  const hands=r.readHands?.(r.point);if(hands?.length===2){r.hands=hands.map(p=>p.clone());r.origin.copy(r.hands[0]).lerp(r.hands[1],.5);}
  const fade=r.phase==='ending'?1-smooth(r.endAge/.16):1,opening=smooth(r.age/Math.max(.03,r.travel)),end=r.origin.clone().lerp(r.point,opening);
  if(opening<.001||fade<.01)return;
  for(let i=0;i<2;i++){const start=r.hands?.[i]??r.origin,beam=r.beams[i],axis=end.clone().sub(start),len=axis.length();if(len<.04)continue;const mid=start.clone().lerp(end,.5),xx=axis.normalize(),normal=(camera?.position??mid.clone().add(new T.Vector3(0,0,1))).clone().sub(mid);normal.addScaledVector(xx,-normal.dot(xx));if(normal.lengthSq()<.01)normal.copy(new T.Vector3(0,1,0)).addScaledVector(xx,-xx.y);normal.normalize();const yy=normal.clone().cross(xx).normalize();beam.position.copy(mid);beam.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx,yy,normal));beam.scale.set(len/.80,Math.min(3.2,1.75+len*.075),1);lightningFrame(beam,r.age*30+i*11,fade*(i?.74:.96));}
  if(r.channelHit&&r.targetPoint&&r.aura){r.aura.position.copy(r.targetPoint).y+=.85;r.aura.scale.set(2.15,2.35,1);if(camera)r.aura.quaternion.copy(camera.quaternion);lightningFrame(r.aura,r.age*30,fade*.72);}
  r.light.position.copy(end);r.light.intensity=reducedMotion()?0:4.4*fade;
 }
 function update(dt,zone){
  const delta=Math.min(.12,Math.max(0,Number.isFinite(dt)?dt:0));
  fractures.update(delta);for(const r of live.values()){
   if(r.zone!==zone){free(r);continue;}
   r.age+=delta;r.formAge+=delta;if(r.strike)r.strike.age+=delta;if(r.earthTerminal)r.earthTerminal.age+=delta;for(const m of r.marks.values())m.age+=delta;for(const [key,s] of r.groundStrikes){s.age+=delta;if(s.age>.65)r.groundStrikes.delete(key);}
   hide(r);
   if(r.phase==='ending'){r.endAge+=delta;if(r.spell==='amos-lightning'){if(r.endAge<.16){directLightning(r);continue;}free(r);continue;}if(r.spell==='amos-storm'&&r.endAge<1.65){storm(r);continue;}if(r.endAge>1.65||r.spell!=='amos-storm'&&r.endAge>.14)free(r);continue;}
   if(r.phase==='charge'){if(r.spell==='amos-storm'){storm(r);continue;}r.light.position.copy(r.origin).add(new T.Vector3(0,.85,0));r.light.intensity=reducedMotion()?0:2*smooth(r.age/.40);continue;}
   if(r.spell==='alyssa-earth')earth(r);
   else if(r.spell==='alyssa-quake')quake(r);
   else if(r.spell==='amos-lightning')directLightning(r);
   else if(r.spell==='amos-storm')storm(r);
  }
 }
 function quakeSurfaceOffset(point,zone){
  if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z))return 0;
  let lift=0;
  for(const r of live.values()){
   if(r.zone!==zone||r.spell!=='alyssa-quake'||r.phase==='charge'||r.phase==='ending')continue;
   const buf=r.quakeSurface;
   for(let i=0;i<(r.quakeSurfaceCount??0)*10;i+=10){
    const local=quakeCoordinates({x:buf[i],z:buf[i+1]},r.forward,point);if(Math.abs((local.side+local.along)/Math.SQRT2)>buf[i+2]||Math.abs((local.along-local.side)/Math.SQRT2)>buf[i+2])continue;
    const nx=buf[i+6],ny=buf[i+7],nz=buf[i+8];if(ny<.6)continue;
    const y=buf[i+4]-(nx*(point.x-buf[i+3])+nz*(point.z-buf[i+5]))/ny;
    lift=Math.max(lift,Math.min(.78,y-buf[i+9]));
   }
  }
  return lift;
 }
 return {groundStrike:p=>fractures.impact(p),async prepareLightningGpu(renderer){await prepareLightningTextures();const r=pool.find(p=>p.owner==null)??make();configureLightning(r);for(const m of [...r.beams,r.aura])renderer?.initTexture?.(m.material.uniforms.sheet.value);return true;},prepare(id){const r=pool.find(p=>p.owner==null)??(pool.length<max?make():null);if(!r)return null;if(id==='amos-storm')prepareStorm(r);return r.group;},event,update,setTheme,quakeSurfaceOffset,clear(){for(const r of [...live.values()])free(r);fractures.clear();},status:()=>({fractures:fractures.status(),pool:pool.length,tint:theme===ELEMENTAL_TINTS.set?'set':'blue',active:[...live.values()].map(r=>({spell:r.spell,phase:r.phase,stones:r.stones.count,earthTerminal:r.earthTerminal?{point:r.earthTerminal.point.toArray(),kind:r.earthTerminal.kind,age:r.earthTerminal.age}:null,earthLength:r.spell==='alyssa-earth'?r.length:null,earthProgress:r.spell==='alyssa-earth'?r.progress:null,tiles:r.quakeTiles?.count??0,quakeFront:r.spell==='alyssa-quake'&&r.phase==='release'?{distance:quakeDistanceAt(r.age,r.length,r.speed),width:r.width,length:r.length,shape:'diamond',frontWidth:2*quakeHalfWidthAt(quakeDistanceAt(r.age,r.length,r.speed),r.width,r.length),origin:r.origin.toArray(),forward:r.forward.toArray(),total:r.total}:null,bolts:r.core.count,lightningBeams:(r.beams??[]).filter(m=>m.visible).length,lightningAura:!!r.aura?.visible,warning:r.ring.visible,cloud:Number(Boolean(r.volume?.mesh.visible)),cloudVolume:r.volume?.mesh.visible?{center:r.volume.mesh.position.toArray(),scale:r.volume.mesh.scale.toArray(),age:r.formAge}:null,wind:r.roomWind.visible,groundBolts:r.stormCore?.count??0}))})};
}
