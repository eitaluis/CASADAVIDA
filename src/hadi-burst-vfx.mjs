import {HA_DI} from './hadi-impact.mjs?v=cdv-unified-20261231-84';
import {createOpenVfxSpellLayer} from './openvfx-charge-embers.mjs?v=approved-20261229-charge';
// Reuse bundled CC0 Unity explosion atlas and Kenney textures. Bounded, pooled
// sprite bursts: gold center, expanding violet dust and electric sparks.
const ROOT=new URL('../assets/vfx/divine/',import.meta.url);
const sat=x=>Math.max(0,Math.min(1,x));
const seed=i=>((Math.sin(35.73+i*63.312)*43758.54)%1+1)%1;
export function createHaDiBurst({T,root,loader,mobile=false,textures,renderer,camera,enabled=true}){
 if(!enabled)return {charge(){},moveCharge(){},clearCharge(){},impact(){},sparkle(){},sparkleStatus:()=>[],update(){},prepareGpu:async()=>{},dispose(){},chargeStatus:()=>[],status:()=>[]};
 const layer=new T.Group();layer.name='HA-DI · explosão';root.add(layer);
 const atlas=loader.load(new URL('unity-explosion02-cc0.webp',ROOT).href);
 atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;
 // Original transparent 8×8 Vinish sheet, authentic 30fps animation.
 const sparkleAtlas=loader.load(new URL('vinish-magic-sparkle-burst-original.png',ROOT).href);
 sparkleAtlas.colorSpace=T.SRGBColorSpace;sparkleAtlas.generateMipmaps=false;sparkleAtlas.minFilter=T.LinearFilter;
 const starMap=loader.load(new URL('../impact-particles/vinish-star_flare.png',ROOT).href);starMap.colorSpace=T.SRGBColorSpace;
 const slots=[],cap=mobile?3:5;
 function sprite(group,map,color,blend=T.NormalBlending){const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:blend}));s.renderOrder=62;group.add(s);return s;}
 function make(){
  const group=new T.Group();group.visible=false;layer.add(group);
  const map=atlas.clone();map.repeat.set(.2,.2);map.offset.set(0,.8);
  const core=sprite(group,map,0xffffff),halo=sprite(group,textures.glow,0xba66ff,T.AdditiveBlending);
  const extraMap=sparkleAtlas.clone();extraMap.repeat.set(1/8,1/8);extraMap.offset.set(0,7/8);
  const extra=sprite(group,extraMap,0xffffff,T.AdditiveBlending),flash=sprite(group,textures.glow,0xffebbe,T.AdditiveBlending);extra.renderOrder=63;flash.renderOrder=64;
  const mist=Array.from({length:mobile?5:8},(_,i)=>sprite(group,i%2?textures.glow:(textures.smoke??textures.glow),i%2?0xb362f7:0x7738be));
  const sparks=Array.from({length:mobile?12:20},(_,i)=>sprite(group,textures.spark,i%3===0?0xffd888:i%3===1?0xdea4ff:0xf4dcff,T.AdditiveBlending));
  const stars=Array.from({length:mobile?9:16},(_,i)=>sprite(group,starMap,i%3===0?0xffedb9:i%3===1?0xe6c6ff:0xc89aff,T.AdditiveBlending));
  const ring=new T.Mesh(new T.RingGeometry(.87,1,48),new T.MeshBasicMaterial({color:0xa54cff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending}));ring.rotation.x=-Math.PI/2;ring.renderOrder=60;group.add(ring);
  return {group,map,extraMap,core,extra,flash,halo,mist,sparks,stars,ring,age:0,kind:'ground',point:new T.Vector3(),frame:-1,extraFrame:-1};
 }
 for(let i=0;i<cap;i++)slots.push(make());
 // Same original Vinish HA-DI D sheet at its original 30 fps; independent
 // small impact pool, no Unity blast, halo, charge, ground ring or damage.
 const smallSparkles=Array.from({length:mobile?6:9},()=>{
  const map=sparkleAtlas.clone();map.repeat.set(1/8,1/8);map.offset.set(0,7/8);
  const mesh=sprite(layer,map,0xffdf94,T.AdditiveBlending);mesh.name='Divino · Magic Sparkle Burst';mesh.visible=false;mesh.renderOrder=63;
  return {map,mesh,age:0,frame:-1,kind:'impact'};
 });
 function paintSparkle(r){const t=r.age,k=r.kind==='blocked'?.72:1,frame=Math.min(63,Math.floor(t*30));if(frame!==r.frame){r.frame=frame;r.map.offset.set((frame%8)/8,(7-Math.floor(frame/8))/8);}r.mesh.scale.setScalar(k*(1.38+.29*sat(t/.35)));r.mesh.material.opacity=(1-sat((t-1.65)/.48))*(r.kind==='blocked'?.60:.94);}
 function sparkle(point,kind='impact'){if(!point?.isVector3)return false;const r=smallSparkles.find(r=>!r.mesh.visible)??smallSparkles.reduce((a,b)=>a.age>b.age?a:b);r.age=0;r.frame=-1;r.kind=kind;r.mesh.position.copy(point);r.mesh.visible=true;paintSparkle(r);return true;}
 function sparkleStatus(){return smallSparkles.filter(r=>r.mesh.visible).map(r=>({kind:r.kind,position:r.mesh.position.toArray(),age:r.age,frame:r.frame,opacity:r.mesh.material.opacity,size:r.mesh.scale.x,source:'Vinish Magic Sparkle Burst CC BY 4.0',fps:30,atlas:'vinish-magic-sparkle-burst-original.png'}));}

 // At the physical mark in FRONT of the enemy, existing licensed OpenVFX
 // Arcane Wands charge joins real contracting 3D Kenney sparks. No new
 // downloads; the zlib and CC0 originals remain credited and unmodified.
 const charges=Array.from({length:cap},()=>{
  const group=new T.Group();group.visible=false;group.name='HA-DI · convergência';layer.add(group);
  const motes=createOpenVfxSpellLayer({T,root:group,camera,id:'motes',tint:0xb074ff,mask:.09,blending:T.AdditiveBlending,loader});
  const count=mobile?48:66,positions=new Float32Array(count*3),colors=new Float32Array(count*3),geo=new T.BufferGeometry();
  for(let i=0;i<count;i++){const c=new T.Color(i%5===0?0xffe6ae:i%3===0?0xc18cff:0x7527ca);colors.set(c.toArray(),i*3);}
  geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const points=new T.Points(geo,new T.PointsMaterial({map:textures.spark,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.NormalBlending,size:.24,sizeAttenuation:true,toneMapped:false}));points.frustumCulled=false;points.renderOrder=65;group.add(points);
  const trailsGeo=new T.BufferGeometry(),trailPositions=new Float32Array(3*14*2*3),trailAlpha=new Float32Array(3*14*2),indices=[];
  for(let strand=0;strand<3;strand++)for(let k=0;k<13;k++){const j=(strand*14+k)*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
  trailsGeo.setAttribute('position',new T.BufferAttribute(trailPositions,3));trailsGeo.setAttribute('a',new T.BufferAttribute(trailAlpha,1));trailsGeo.setIndex(indices);
  const trails=new T.Mesh(trailsGeo,new T.ShaderMaterial({uniforms:{gain:{value:0}},vertexShader:'attribute float a; varying float v; void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform float gain;varying float v;void main(){gl_FragColor=vec4(.54,.17,.90,gain*v);}',transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending}));trails.frustumCulled=false;trails.renderOrder=64;group.add(trails);
  const center=sprite(group,textures.glow,0xc193ff,T.AdditiveBlending);center.renderOrder=66;
  // Exact danger perimeter, independent from vortex contraction.
  const warning=new T.Mesh(new T.RingGeometry(.962,1,64),new T.MeshBasicMaterial({color:0xdd99ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.AdditiveBlending}));warning.rotation.x=-Math.PI/2;warning.scale.setScalar(HA_DI.hitRadius);warning.renderOrder=65;group.add(warning);
  const warningGlow=new T.Mesh(new T.RingGeometry(.91,1.045,64),new T.MeshBasicMaterial({color:0x9952ee,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending}));warningGlow.rotation.x=-Math.PI/2;warningGlow.scale.setScalar(HA_DI.hitRadius);warningGlow.renderOrder=64;group.add(warningGlow);
  return {group,motes,count,positions,geo,points,center,warning,warningGlow,trails,trailsGeo,trailPositions,trailAlpha,point:new T.Vector3(),age:0,id:null,duration:HA_DI.telegraph,radius:0};
 });
 function paintCharge(r){
  const u=sat(r.age/r.duration),collapse=(1-u)**1.2,radius=HA_DI.hitRadius*collapse+.045,build=.30+.70*sat(timing(u));
  function timing(v){return Math.min(1,v*3);};
  for(let i=0;i<r.count;i++){
   const strand=i%3,k=Math.floor(i/3)/(r.count/3-1),phase=strand*2.0944+k*3.8+u*6.6,rad=radius*(.22+.78*k);
   r.positions[i*3]=Math.cos(phase)*rad;r.positions[i*3+1]=(r.airborne?0:.60)+(1.14*k-.42+Math.sin(phase)*.28)*collapse;
   r.positions[i*3+2]=Math.sin(phase)*rad;
  }
  for(let strand=0;strand<3;strand++)for(let k=0;k<14;k++){
   const f=k/13,phase=strand*2.0944+f*3.8+u*6.6,rad=radius*(.22+.78*f),width=(.035+.085*Math.sin(Math.PI*f))*(.60+.40*collapse),y=(r.airborne?0:.60)+(1.14*f-.42+Math.sin(phase)*.28)*collapse;
   for(let side=0;side<2;side++){const j=(strand*14+k)*2+side,r0=rad+(side?width:-width);r.trailPositions.set([Math.cos(phase)*r0,y,Math.sin(phase)*r0],j*3);r.trailAlpha[j]=Math.sin(Math.PI*f)**.7;}
  }
  r.trailsGeo.attributes.position.needsUpdate=true;r.trailsGeo.attributes.a.needsUpdate=true;r.trails.material.uniforms.gain.value=(.52+.36*u)*build;
  r.geo.attributes.position.needsUpdate=true;r.radius=radius;r.points.material.opacity=(.68+.32*u)*build;r.points.material.size=.27+.11*u;
  r.motes.paint({point:new T.Vector3(0,r.airborne?0:.60,0),progress:u,size:4.7*(.38+.62*collapse),opacity:(.65+.35*u)*build,frame:Math.floor((.22+u*.72)*35)});
  r.center.position.set(0,r.airborne?0:.60,0);r.center.scale.setScalar(.28+1.10*u*u);r.center.material.opacity=.88*(.18+.82*u*u);
  r.warning.position.y=r.airborne?0:.09;r.warningGlow.position.y=r.airborne?-.006:.075;
  const pulse=.5+.5*Math.sin(u*Math.PI*12);r.warning.material.opacity=.62+.22*pulse;r.warningGlow.material.opacity=.16+.14*pulse;
 }
 function charge(id,point,duration=HA_DI.telegraph,airborne=false){const r=charges.find(r=>!r.group.visible)??charges.reduce((a,b)=>a.age>b.age?a:b);r.id=id;r.airborne=airborne;r.point.copy(point);r.age=0;r.duration=duration;r.group.position.copy(point);r.group.visible=true;paintCharge(r);}
 function moveCharge(id,point,airborne=false){const r=charges.find(r=>r.group.visible&&r.id===id);if(!r)return; r.airborne=airborne;r.point.copy(point);r.group.position.copy(point);paintCharge(r);}
 function clearCharge(id){for(const r of charges){if(id!=null&&r.id!==id)continue;r.id=null;r.group.visible=false;r.motes.hide();}}

 function impact(point,kind='ground',id=null,airborne=false){if(id!=null)clearCharge(id);const r=slots.find(r=>!r.group.visible)??slots.reduce((a,b)=>a.age>b.age?a:b);r.age=0;r.frame=-1;r.extraFrame=-1;r.kind=kind;r.airborne=airborne;r.point.copy(point);r.group.visible=true;r.group.position.copy(point);paint(r);return true;}
 function paint(r){const t=r.age,blocked=r.kind==='blocked',s=blocked?.40:1.30,u=sat(t/.86),rise=Math.sin(Math.PI*sat(t/.36)),fade=1-sat((t-.12)/.9);
  const frame=Math.min(24,Math.floor(t*25));if(frame!==r.frame){r.frame=frame;r.map.offset.set((frame%5)*.2,(4-Math.floor(frame/5))*.2);}
  r.core.position.set(0,blocked||r.airborne?0:1.15+u*.30,0);r.core.scale.setScalar(s*(2.1+1.8*sat(t/.24)+u*.6));r.core.material.opacity=fade*(blocked?.48:1);
  const extraFrame=Math.min(63,Math.floor(t*30));if(extraFrame!==r.extraFrame){r.extraFrame=extraFrame;r.extraMap.offset.set((extraFrame%8)/8,(7-Math.floor(extraFrame/8))/8);}
  r.extra.position.set(0,blocked||r.airborne?0:1.05,0);r.extra.scale.setScalar(s*(5.2+1.2*sat(t/.35)));r.extra.material.opacity=(1-sat((t-1.65)/.48))*(blocked?.3:.94);
  // Individual original four-point stars have 3D trajectories that arc outward,
  // then settle toward the floor and twinkle after the smoke dissipates.
  r.stars.forEach((a,i)=>{const theta=i*2.39996+.25,progress=sat((t-.06)/1.8),life=1.2+seed(i+22)*.85,fall=1-sat((t-life*.55)/(life*.45)),rad=(.12+2.55*(1-(1-progress)**2))*(.62+.38*seed(i+9)),v=1.3+2.7*seed(i+31),y=r.airborne?(seed(i+6)-.42)*1.8+v*t-2.8*t*t:Math.max(.08,.52+v*t-3.5*t*t);a.position.set(s*Math.cos(theta)*rad,y,s*Math.sin(theta)*rad);a.material.opacity=sat(t/.08)*fall*(.45+.55*Math.abs(Math.sin(t*(10+seed(i)*9)+i)));a.material.rotation=theta+t*(i%2?1.2:-1.2);a.scale.setScalar(s*(.15+.28*seed(i+18))*(.75+.25*Math.sin(t*9+i)));});
  r.flash.position.copy(r.extra.position);r.flash.scale.setScalar(s*(3.6+4.4*sat(t/.15)));r.flash.material.opacity=.72*(1-sat(t/.27))**2;
  r.halo.position.set(0,blocked||r.airborne?0:.85,0);r.halo.renderOrder=61;r.halo.scale.setScalar(s*(2.8+3.7*sat(t/.23)));r.halo.material.opacity=.72*rise;
  r.ring.visible=!blocked&&!r.airborne;r.ring.position.set(0,.07,0);r.ring.scale.setScalar(.3+(HA_DI.hitRadius*1.34-.3)*sat(t/.40));r.ring.material.opacity=r.airborne?0:.86*(1-sat(t/.52))**1.6;
  r.mist.forEach((a,i)=>{const k=i*2.39996,rad=s*(.3+2.1*sat(t/.64))*(.7+.3*seed(i));a.position.set(Math.cos(k)*rad,s*(r.airborne?(seed(i+4)-.5)*(1.0+2.0*u):.35+1.55*u+seed(i+4)*.35),Math.sin(k)*rad);a.scale.setScalar(s*(.7+2.0*u));a.material.opacity=.72*fade*sat(t/.10)*(blocked?.35:1);});
  r.sparks.forEach((a,i)=>{const k=i*2.39996,rad=s*(.15+3.15*u)*(.45+.55*seed(i+8));a.position.set(Math.cos(k)*rad,s*(r.airborne?(seed(i)-.5)*(1.0+3.5*u):.25+Math.sin(Math.PI*u)*(.75+2.0*seed(i))),Math.sin(k)*rad);a.material.rotation=k+t*.7;a.scale.set(s*(.12+.11*seed(i)),s*(.35+.45*seed(i+6))*(1-.35*u),1);a.material.opacity=fade*(.58+.42*seed(i));});
 }
 function update(dt,active=true){for(const r of smallSparkles)if(r.mesh.visible){r.age+=dt;if(!active||r.age>=64/30)r.mesh.visible=false;else paintSparkle(r);}for(const r of charges)if(r.group.visible){r.age+=dt;if(!active||r.age>=r.duration)clearCharge(r.id);else paintCharge(r);}for(const r of slots)if(r.group.visible){r.age+=dt;if(!active||r.age>=64/30)r.group.visible=false;else paint(r);}}
 async function prepareGpu(){if(!renderer)return;await Promise.all(charges.map(r=>r.motes.prepareGpu(renderer)));if(renderer.compile){const stage=new T.Scene(),r=charges[0];for(const o of [r.motes.mesh,r.points,r.trails,r.center,r.warning,r.warningGlow,...slots[0].group.children,smallSparkles[0].mesh]){const n=o.clone();n.visible=true;n.frustumCulled=false;stage.add(n);}if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile(stage,camera);stage.clear();}await Promise.all([atlas,sparkleAtlas,starMap].map(texture=>new Promise((resolve,reject)=>{if(texture.image)return resolve();const poll=setInterval(()=>{if(texture.image){clearInterval(poll);clearTimeout(timeout);resolve();}},20);const timeout=setTimeout(()=>{clearInterval(poll);reject(Error('HA-DI atlas unavailable'));},4000);})));for(const r of slots){r.map.image=atlas.image;r.map.needsUpdate=true;r.extraMap.image=sparkleAtlas.image;r.extraMap.needsUpdate=true;renderer.initTexture?.(r.map);renderer.initTexture?.(r.extraMap);}for(const r of smallSparkles){r.map.image=sparkleAtlas.image;r.map.needsUpdate=true;renderer.initTexture?.(r.map);}renderer.initTexture?.(starMap); }
 function dispose(){for(const r of smallSparkles){r.mesh.removeFromParent();r.mesh.material.dispose();r.map.dispose();}for(const r of charges){r.motes.dispose();r.geo.dispose();r.points.material.dispose();r.trailsGeo.dispose();r.trails.material.dispose();r.center.material.dispose();for(const m of [r.warning,r.warningGlow]){m.geometry.dispose();m.material.dispose();}r.group.removeFromParent();}for(const r of slots){for(const m of r.group.children){m.material.dispose();if(m===r.ring)m.geometry.dispose();}r.map.dispose();r.extraMap.dispose();}atlas.dispose();sparkleAtlas.dispose();starMap.dispose();layer.removeFromParent();}
 return {charge,moveCharge,clearCharge,impact,sparkle,sparkleStatus,update,prepareGpu,dispose,chargeStatus:()=>charges.filter(r=>r.group.visible).map(r=>({id:r.id,airborne:!!r.airborne,point:r.point.toArray(),age:r.age,radius:r.radius,dangerRadius:HA_DI.hitRadius,duration:r.duration,warningOpacity:r.warning.material.opacity,count:r.count,source:'OpenVFX Arcane Wands / Kenney CC0',atlasReady:r.motes.ready()})),status:()=>slots.filter(r=>r.group.visible).map(r=>({kind:r.kind,airborne:!!r.airborne,point:r.point.toArray(),age:r.age,frame:r.frame,coreOpacity:r.core.material.opacity,ringOpacity:r.ring.material.opacity,purple:r.halo.material.color.getHex(),extraFrame:r.extraFrame,extraOpacity:r.extra.material.opacity,source:'Vinish Magic Sparkle Burst CC BY 4.0'}))};
}
