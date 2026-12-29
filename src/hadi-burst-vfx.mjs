import {createOpenVfxSpellLayer} from './openvfx-charge-embers.mjs?v=approved-20261229-charge';
// Reuse bundled CC0 Unity explosion atlas and Kenney textures. Bounded, pooled
// sprite bursts: gold center, expanding violet dust and electric sparks.
const ROOT=new URL('../assets/vfx/divine/',import.meta.url);
const sat=x=>Math.max(0,Math.min(1,x));
const seed=i=>((Math.sin(35.73+i*63.312)*43758.54)%1+1)%1;
export function createHaDiBurst({T,root,loader,mobile=false,textures,renderer,camera}){
 const layer=new T.Group();layer.name='HA-DI · explosão';root.add(layer);
 const atlas=loader.load(new URL('unity-explosion02-cc0.webp',ROOT).href);
 atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;
 const slots=[],cap=mobile?3:5;
 function sprite(group,map,color,blend=T.NormalBlending){const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:blend}));s.renderOrder=62;group.add(s);return s;}
 function make(){
  const group=new T.Group();group.visible=false;layer.add(group);
  const map=atlas.clone();map.repeat.set(.2,.2);map.offset.set(0,.8);
  const core=sprite(group,map,0xffffff),halo=sprite(group,textures.glow,0x9f49e6,T.NormalBlending);
  const mist=Array.from({length:mobile?4:7},(_,i)=>sprite(group,i%2?textures.glow:(textures.smoke??textures.glow),i%2?0xb362f7:0x7738be));
  const sparks=Array.from({length:mobile?8:14},(_,i)=>sprite(group,textures.spark,i%3===0?0xffd888:i%3===1?0xdea4ff:0xf4dcff,T.AdditiveBlending));
  const ring=new T.Mesh(new T.RingGeometry(.87,1,48),new T.MeshBasicMaterial({color:0xa54cff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending}));ring.rotation.x=-Math.PI/2;ring.renderOrder=60;group.add(ring);
  return {group,map,core,halo,mist,sparks,ring,age:0,kind:'ground',point:new T.Vector3(),frame:-1};
 }
 for(let i=0;i<cap;i++)slots.push(make());
 // At the physical mark in FRONT of the enemy, existing licensed OpenVFX
 // Arcane Wands charge joins real contracting 3D Kenney sparks. No new
 // downloads; the zlib and CC0 originals remain credited and unmodified.
 const charges=Array.from({length:cap},()=>{
  const group=new T.Group();group.visible=false;group.name='HA-DI · convergência';layer.add(group);
  const motes=createOpenVfxSpellLayer({T,root:group,camera,id:'motes',tint:0xb074ff,mask:.09,blending:T.AdditiveBlending,loader});
  const count=mobile?30:42,positions=new Float32Array(count*3),colors=new Float32Array(count*3),geo=new T.BufferGeometry();
  for(let i=0;i<count;i++){const c=new T.Color(i%5===0?0xffe6ae:i%3===0?0xc18cff:0x7527ca);colors.set(c.toArray(),i*3);}
  geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const points=new T.Points(geo,new T.PointsMaterial({map:textures.spark,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.NormalBlending,size:.24,sizeAttenuation:true,toneMapped:false}));points.frustumCulled=false;points.renderOrder=65;group.add(points);
  const trailsGeo=new T.BufferGeometry(),trailPositions=new Float32Array(3*14*2*3),trailAlpha=new Float32Array(3*14*2),indices=[];
  for(let strand=0;strand<3;strand++)for(let k=0;k<13;k++){const j=(strand*14+k)*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
  trailsGeo.setAttribute('position',new T.BufferAttribute(trailPositions,3));trailsGeo.setAttribute('a',new T.BufferAttribute(trailAlpha,1));trailsGeo.setIndex(indices);
  const trails=new T.Mesh(trailsGeo,new T.ShaderMaterial({uniforms:{gain:{value:0}},vertexShader:'attribute float a; varying float v; void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform float gain;varying float v;void main(){gl_FragColor=vec4(.54,.17,.90,gain*v);}',transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending}));trails.frustumCulled=false;trails.renderOrder=64;group.add(trails);
  const center=sprite(group,textures.glow,0xc193ff,T.AdditiveBlending);center.renderOrder=66;
  return {group,motes,count,positions,geo,points,center,trails,trailsGeo,trailPositions,trailAlpha,point:new T.Vector3(),age:0,id:null,duration:.35,radius:0};
 });
 function paintCharge(r){
  const u=sat(r.age/r.duration),collapse=(1-u)**1.25,radius=1.82*collapse+.045;
  for(let i=0;i<r.count;i++){
   const strand=i%3,k=Math.floor(i/3)/(r.count/3-1),phase=strand*2.0944+k*3.8+u*6.6,rad=radius*(.22+.78*k);
   r.positions[i*3]=Math.cos(phase)*rad;r.positions[i*3+1]=(r.airborne?0:.60)+(.70*k-.28+Math.sin(phase)*.18)*collapse;
   r.positions[i*3+2]=Math.sin(phase)*rad;
  }
  for(let strand=0;strand<3;strand++)for(let k=0;k<14;k++){
   const f=k/13,phase=strand*2.0944+f*3.8+u*6.6,rad=radius*(.22+.78*f),width=(.035+.085*Math.sin(Math.PI*f))*(.60+.40*collapse),y=(r.airborne?0:.60)+(.70*f-.28+Math.sin(phase)*.18)*collapse;
   for(let side=0;side<2;side++){const j=(strand*14+k)*2+side,r0=rad+(side?width:-width);r.trailPositions.set([Math.cos(phase)*r0,y,Math.sin(phase)*r0],j*3);r.trailAlpha[j]=Math.sin(Math.PI*f)**.7;}
  }
  r.trailsGeo.attributes.position.needsUpdate=true;r.trailsGeo.attributes.a.needsUpdate=true;r.trails.material.uniforms.gain.value=.78*Math.sin(Math.PI*sat(.08+u*.83));
  r.geo.attributes.position.needsUpdate=true;r.radius=radius;r.points.material.opacity=.92*Math.sin(Math.PI*sat(.12+u*.79));r.points.material.size=.23+.07*u;
  r.motes.paint({point:new T.Vector3(0,r.airborne?0:.60,0),progress:u,size:3.25*(.38+.62*collapse),opacity:.90*Math.sin(Math.PI*sat(.09+u*.85)),frame:Math.floor((.22+u*.72)*35)});
  r.center.position.set(0,r.airborne?0:.60,0);r.center.scale.setScalar(.10+.52*u*u);r.center.material.opacity=.75*u*u;
 }
 function charge(id,point,duration=.35,airborne=false){const r=charges.find(r=>!r.group.visible)??charges.reduce((a,b)=>a.age>b.age?a:b);r.id=id;r.airborne=airborne;r.point.copy(point);r.age=0;r.duration=duration;r.group.position.copy(point);r.group.visible=true;paintCharge(r);}
 function moveCharge(id,point,airborne=false){const r=charges.find(r=>r.group.visible&&r.id===id);if(!r)return; r.airborne=airborne;r.point.copy(point);r.group.position.copy(point);paintCharge(r);}
 function clearCharge(id){for(const r of charges){if(id!=null&&r.id!==id)continue;r.id=null;r.group.visible=false;r.motes.hide();}}

 function impact(point,kind='ground',id=null,airborne=false){if(id!=null)clearCharge(id);const r=slots.find(r=>!r.group.visible)??slots.reduce((a,b)=>a.age>b.age?a:b);r.age=0;r.frame=-1;r.kind=kind;r.airborne=airborne;r.point.copy(point);r.group.visible=true;r.group.position.copy(point);paint(r);return true;}
 function paint(r){const t=r.age,blocked=r.kind==='blocked',s=blocked?.40:1,u=sat(t/.86),rise=Math.sin(Math.PI*sat(t/.36)),fade=1-sat((t-.12)/.9);
  const frame=Math.min(24,Math.floor(t*25));if(frame!==r.frame){r.frame=frame;r.map.offset.set((frame%5)*.2,(4-Math.floor(frame/5))*.2);}
  r.core.position.set(0,blocked||r.airborne?0:1.15+u*.30,0);r.core.scale.setScalar(s*(2.1+1.8*sat(t/.24)+u*.6));r.core.material.opacity=fade*(blocked?.48:1);
  r.halo.position.set(0,blocked||r.airborne?0:.85,0);r.halo.renderOrder=61;r.halo.scale.setScalar(s*(2.8+3.7*sat(t/.23)));r.halo.material.opacity=.80*rise;
  r.ring.visible=!blocked&&!r.airborne;r.ring.position.set(0,.07,0);r.ring.scale.setScalar(.3+3.55*sat(t/.40));r.ring.material.opacity=r.airborne?0:.86*(1-sat(t/.52))**1.6;
  r.mist.forEach((a,i)=>{const k=i*2.39996,rad=s*(.3+2.1*sat(t/.64))*(.7+.3*seed(i));a.position.set(Math.cos(k)*rad,s*(r.airborne?(seed(i+4)-.5)*(1.0+2.0*u):.35+1.55*u+seed(i+4)*.35),Math.sin(k)*rad);a.scale.setScalar(s*(.7+2.0*u));a.material.opacity=.72*fade*sat(t/.10)*(blocked?.35:1);});
  r.sparks.forEach((a,i)=>{const k=i*2.39996,rad=s*(.15+3.15*u)*(.45+.55*seed(i+8));a.position.set(Math.cos(k)*rad,s*(r.airborne?(seed(i)-.5)*(1.0+3.5*u):.25+Math.sin(Math.PI*u)*(.75+2.0*seed(i))),Math.sin(k)*rad);a.material.rotation=k+t*.7;a.scale.set(s*(.12+.11*seed(i)),s*(.35+.45*seed(i+6))*(1-.35*u),1);a.material.opacity=fade*(.58+.42*seed(i));});
 }
 function update(dt,active=true){for(const r of charges)if(r.group.visible){r.age+=dt;if(!active||r.age>=r.duration)clearCharge(r.id);else paintCharge(r);}for(const r of slots)if(r.group.visible){r.age+=dt;if(!active||r.age>=1.04)r.group.visible=false;else paint(r);}}
 async function prepareGpu(){if(!renderer)return;await Promise.all(charges.map(r=>r.motes.prepareGpu(renderer)));if(renderer.compile){const stage=new T.Scene(),r=charges[0];for(const o of [r.motes.mesh,r.points,r.trails,r.center]){const n=o.clone();n.visible=true;n.frustumCulled=false;stage.add(n);}if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile(stage,camera);stage.clear();}await new Promise(resolve=>{if(atlas.image)resolve();else {const poll=setInterval(()=>{if(atlas.image){clearInterval(poll);resolve();}},20);setTimeout(()=>{clearInterval(poll);resolve();},2400);}});for(const r of slots){r.map.image=atlas.image;r.map.needsUpdate=true;renderer.initTexture?.(r.map);} }
 function dispose(){for(const r of charges){r.motes.dispose();r.geo.dispose();r.points.material.dispose();r.trailsGeo.dispose();r.trails.material.dispose();r.center.material.dispose();r.group.removeFromParent();}for(const r of slots){for(const m of r.group.children){m.material.dispose();if(m===r.ring)m.geometry.dispose();}r.map.dispose();}atlas.dispose();layer.removeFromParent();}
 return {charge,moveCharge,clearCharge,impact,update,prepareGpu,dispose,chargeStatus:()=>charges.filter(r=>r.group.visible).map(r=>({id:r.id,airborne:!!r.airborne,point:r.point.toArray(),age:r.age,radius:r.radius,count:r.count,source:'OpenVFX Arcane Wands / Kenney CC0',atlasReady:r.motes.ready()})),status:()=>slots.filter(r=>r.group.visible).map(r=>({kind:r.kind,airborne:!!r.airborne,point:r.point.toArray(),age:r.age,frame:r.frame,coreOpacity:r.core.material.opacity,ringOpacity:r.ring.material.opacity,purple:r.halo.material.color.getHex()}))};
}
