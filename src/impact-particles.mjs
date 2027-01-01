// Licensed particle sprites (Vinish CC BY 4.0 + Kenney CC0) packed into one
// small atlas. This is presentation-only: callers supply confirmed contacts,
// never collisions or new damage. Each world-space particle has its own
// impulse, gravity, bounce, cooling, and alpha; no repeated explosion sheet.
// C is the sole approved production presentation. No audition toggles.
const APPROVED=Object.freeze({density:1.55,range:1.30,fragments:1.35,glints:true});
const VERT=`
 attribute vec3 center;attribute vec2 extent;attribute vec4 tint;attribute float tile;attribute vec4 travel;
 varying vec2 vUv;varying vec4 vTint;
 void main(){
  vec4 p=viewMatrix*vec4(center,1.0);vec2 velocity=(viewMatrix*vec4(travel.xyz,0.0)).xy;
  float ang=length(velocity)>0.001&&travel.w>10.0?atan(velocity.y,velocity.x):travel.w;
  float c=cos(ang),s=sin(ang);vec2 xy=position.xy*extent;
  p.xy+=mat2(c,s,-s,c)*xy;gl_Position=projectionMatrix*p;
  vUv=(vec2(mod(tile,4.0),1.0-floor(tile/4.0))+uv)/vec2(4.0,2.0);vTint=tint;
 }`;
const FRAG=`
 uniform sampler2D sheet;varying vec2 vUv;varying vec4 vTint;
 void main(){vec4 t=texture2D(sheet,vUv);float a=t.a*vTint.a;if(a<.006)discard;
 gl_FragColor=vec4(t.rgb*vTint.rgb,a);
 #include <colorspace_fragment>
 }`;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const FAMILIES={
 fire:{hot:0xffde8d,cool:0xce3b16,dust:0x9d5734,dustTile:4,gravity:7.8},
 necro:{hot:0xcc9aff,cool:0x7526cf,dust:0x62428e,dustTile:2,gravity:5.9},
 earth:{hot:0xd7b183,cool:0x9f7954,dust:0xb09775,dustTile:4,gravity:10.4},
 air:{hot:0xe3f4ff,cool:0xa1ccdd,dust:0xabc9d5,dustTile:2,gravity:2.2},
 animal:{hot:0xbaffb4,cool:0x299d58,dust:0xa6bb77,dustTile:2,gravity:7.2},
 water:{hot:0xbdeeff,cool:0x64b3db,dust:0xc1e5ee,dustTile:2,gravity:8.4},
 light:{hot:0xffedbf,cool:0xdcb46c,dust:0x9b8c6f,dustTile:4,gravity:7.8},
 hadi:{hot:0xffefc0,cool:0xc2a5ff,dust:0xae8c69,dustTile:4,gravity:9.5},
 lightning:{hot:0xe3f5ff,cool:0x81bfff,dust:0xa9c9e2,dustTile:2,gravity:7.8}
};
const SPECS=Object.freeze({
 'sau-basic':['light',8],'sau-containment':['light',12],'sau-reflection':['light',14],'sau-reflected-bolt':['light',9],'sau-chains':['light',10],
 'fire-basic':['fire',7],'a-max':['fire',20],'fire-comet':['fire',28],'fire-prison':['fire',9],
 'necro-basic':['necro',8],'necromancy-shadow-clones':['necro',10],'necromancy-life-drain':['necro',3],'necromancy-shadow-prison':['necro',4],'necromancy-skeletons':['necro',3],
 'earth-basic':['earth',7],'alyssa-earth':['earth',15],'alyssa-quake':['earth',10],
 'air-basic':['air',5],'elemental-air-basic':['air',5],'amos-lightning':['lightning',12],'amos-storm':['lightning',12],
 'animal-basic':['light',8],'animal-cobra':['animal',12],'animal-scarab-swarm':['animal',4],'animal-crocodile':['animal',16],
 'water-basic':['water',9],'elemental-water-wave':['water',13],'elemental-ice-trail':['water',14],'elemental-frost-field':['water',10],
 'ha-wi':['light',8],'divine-basic':['light',8],'ha-di':['hadi',16],
 'melee':['light',3],'ground-melee':['light',4],'khopesh':['light',4],'khefa':['light',5],
 'avatar-ground-slam':['hadi',12],'avatar-punch':['light',8],'avatar-khopesh':['light',8],
 'staff-leopard':['light',3],'staff-kite':['light',3],'wax-guardian':['light',3],'animate-shabti':['earth',5],
 'hah-ri':['light',3],'tas':['light',3],'ha-tep':['light',3],'tyet':['light',3]

});
export function impactParticleSpec(spell){return SPECS[spell]??(typeof spell==='string'&&spell?['light',3]:null);}
export function createImpactParticles({T,root,mobile=false,loader=new T.TextureLoader(),reducedMotion=()=>false}){
 const budget=mobile?144:264,states=Array.from({length:budget},()=>({live:false,p:new T.Vector3(),v:new T.Vector3(),hot:new T.Color(),cool:new T.Color(),color:new T.Color()}));
 const g=new T.Group();g.name='Impactos · dispersão de partículas';root.add(g);
 let resolveTexture,rejectTexture;const textureReady=new Promise((resolve,reject)=>{resolveTexture=resolve;rejectTexture=reject;});
 const sheet=loader.load(new URL('../assets/vfx/impact-particles/particles-atlas.webp',import.meta.url).href,resolveTexture,undefined,rejectTexture);sheet.colorSpace=T.SRGBColorSpace;sheet.generateMipmaps=false;sheet.minFilter=sheet.magFilter=T.LinearFilter;sheet.wrapS=sheet.wrapT=T.ClampToEdgeWrapping;
 const makeBatch=additive=>{
  const geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,0,2,3]);
  const attrs={};for(const [key,size] of [['center',3],['extent',2],['tint',4],['tile',1],['travel',4]]){const a=new T.InstancedBufferAttribute(new Float32Array(budget*size),size);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(key,a);attrs[key]=a;}
  geo.instanceCount=1; // Alpha-zero instance allows shader warmup before duel.
  const material=new T.ShaderMaterial({uniforms:{sheet:{value:sheet}},vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,depthTest:true,toneMapped:false,blending:additive?T.AdditiveBlending:T.NormalBlending});
  const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;mesh.renderOrder=additive?83:80;g.add(mesh);
  return {geo,attrs,mesh,n:0};
 };
 const bright=makeBatch(true),solid=makeBatch(false);let seq=0,rng=0x446ad1,spawned=0,dropped=0,landed=0,events=[],active=0,peak=0;
 const rand=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 const range=(a,b)=>a+(b-a)*rand(),dir=new T.Vector3(),axis=new T.Vector3(),tmp=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(0,1,0);
 function emitParticle({p,family,type,normal=null,power=1,floor,ground=false,blocked=false,index,preset,quiet}){
  const a=states.find(s=>!s.live);if(!a){dropped++;return;}
  a.live=true;a.age=0;a.ground=floor;a.bounce=0;a.grounded=false;a.groundAge=0;a.spin=range(-5,5);a.angle=range(-Math.PI,Math.PI);a.type=type;
  a.hot.setHex(family.hot);a.cool.setHex(family.cool);a.alpha=1;a.additive=false;a.gravity=family.gravity;a.drag=1.6;a.floorLife=.38;
  a.p.copy(p).addScaledVector(dir,range(-.035,.035));a.v.set(0,0,0);
  let travel=range(1.3,3.8)*preset.range*power*(quiet?.62:1),y=range(.25,1.6)*power;
  // Debris spreads around the hit; shield sparks only deflect toward the
  // incoming side and along the surface instead of appearing on the victim.
  const angle=range(0,Math.PI*2);
  if(blocked&&normal){
   right.copy(normal).cross(up);if(right.lengthSq()<.001)right.set(1,0,0);right.normalize();
   a.v.copy(right).multiplyScalar(Math.cos(angle)*travel).addScaledVector(normal,range(.24,.85)*travel);a.v.y+=Math.sin(angle)*travel*.70;
   a.p.addScaledVector(normal,.035);a.gravity=5.2;
  }else{
   a.v.set(Math.cos(angle)*travel,y,Math.sin(angle)*travel);
   if(!ground&&dir.lengthSq()>.1)a.v.addScaledVector(dir,travel*.18);
   if(ground)a.v.y=range(.72,2.6)*power;
  }
  if(type==='spark'){
   a.tile=0;
   // Bright sandstone otherwise washes out purely additive orange/violet.
   // A subset of colored streaks use normal alpha, with the same licensed
   // soft-edged sprite. They fade to darker embers instead of white dots.
   a.additive=blocked||(family!==FAMILIES.fire&&family!==FAMILIES.necro)||index%2===0;
   const strong=power>1;
   a.align=true;a.size=(strong?range(.28,.53):range(.18,.37))*Math.sqrt(power);a.width=(strong?range(.16,.25):range(.10,.18))*Math.sqrt(power);
   a.life=strong?range(.76,1.34):range(.52,1.10);a.drag=1.2;a.alpha=quiet?.55:.92;
   if(!a.additive&&family===FAMILIES.fire){a.hot.setHex(0xffae47);a.cool.setHex(0xd44409);}
  }else if(type==='glint'){
   a.tile=1;a.additive=true;a.align=false;a.size=range(.12,.22)*Math.sqrt(power);a.width=a.size;a.life=range(.28,.57);a.drag=3.4;a.alpha=.66;a.v.multiplyScalar(.45);
  }else if(type==='fragment'){
   const stone=family===FAMILIES.earth||family===FAMILIES.hadi;
   a.tile=stone?3:5;a.align=false;a.additive=!stone&&family!==FAMILIES.water&&family!==FAMILIES.fire&&family!==FAMILIES.necro;
   const strong=power>1;a.size=(strong?range(.095,.195):range(.055,.145))*Math.sqrt(power);a.width=a.size*range(.65,.95);
   a.life=strong?range(.9,1.52):range(.70,1.35);a.drag=.78;a.alpha=stone?.92:.85;
   if(family===FAMILIES.fire){a.hot.setHex(0xffa52e);a.cool.setHex(0xb3320a);}a.gravity=stone?10.8:family.gravity;a.floorLife=.46;if(stone){a.hot.setHex(family.dust);a.cool.setHex(family.cool);}
  }else{
   a.tile=family.dustTile;a.align=family===FAMILIES.air;a.additive=false;a.size=range(.22,.39)*Math.sqrt(power);a.width=a.size*range(.60,.90);
   a.life=range(.58,1.06);a.drag=2.4;a.alpha=family===FAMILIES.air?.30:.25;a.gravity=family===FAMILIES.air?1.1:3.5;a.hot.setHex(family.dust);a.cool.copy(a.hot);a.v.multiplyScalar(.60);
  }
  if(blocked){a.life=Math.min(a.life,.76);a.floorLife=.12;a.alpha*=.84;}
  a.life*=quiet?.72:1;a.baseSize=a.size;spawned++;active++;peak=Math.max(peak,active);
 }
 function burst({point,origin=null,normal=null,spell,kind='hit',floor,ground=false,channelTick=false,strike=0}={}){
  const spec=impactParticleSpec(spell);if(!spec||!point?.isVector3||!Number.isFinite(floor)||!['hit','blocked','ground'].includes(kind))return false;
  const family=FAMILIES[spec[0]],preset=APPROVED,quiet=reducedMotion(),blocked=kind==='blocked';
  const amount=channelTick&&strike>0?2:spec[1];
  const count=Math.max(2,Math.round(amount*preset.density*(quiet?.45:1)*(blocked?.68:1)*(ground?.66:1)));
  const power=(spell==='fire-comet'?1.6:spell==='a-max'||spell==='ha-di'?1.16:1)*(blocked?.74:1);
  dir.set(0,0,0);if(origin)dir.copy(point).sub(origin).normalize();
  const n=blocked?(normal?.isVector3?axis.copy(normal).normalize():dir.lengthSq()>.1?axis.copy(dir).negate():axis.set(0,1,0)):null;
  const event={id:++seq,spell,kind,point:point.toArray(),count,style:'cinematic',quiet,ground:!!ground};events.push(event);if(events.length>20)events.shift();
  for(let i=0;i<count;i++){
   // Air remains translucent dust/vapor, earth is stone, fire/necro receive
   // light streaks and small angular fragments. Shield has only deflection.
   let type;
   if(blocked)type=i===0&&preset.glints&&!quiet?'glint':'spark';
   else if(family===FAMILIES.air)type='dust';
   else if(family===FAMILIES.earth)type=i%4===3?'dust':'fragment';
   else if(family===FAMILIES.water)type=i%3===2?'dust':'fragment';
   else if(i===0&&preset.glints&&!quiet)type='glint';
   else if(i%5===4)type='dust';
   else if(i%3===2&&preset.fragments>.7||preset.fragments>1.1&&i%4===0)type='fragment';
   else type='spark';
   emitParticle({p:point,family,type,normal:n,power,floor,ground,blocked,index:i,preset,quiet});
  }
  return true;
 }
 function setAttr(b,a){const i=b.n++,at=b.attrs,alpha=a.alpha*(a.grounded?1-clamp(a.groundAge/a.floorLife):1)*Math.pow(1-clamp((a.age-a.life*.22)/(a.life*.78)),1.2);
  a.color.copy(a.hot).lerp(a.cool,clamp(a.age/a.life));
  const expand=a.type==='dust'?1+a.age*.85:1-.24*clamp(a.age/a.life);
  at.center.setXYZ(i,a.p.x,a.p.y,a.p.z);at.extent.setXY(i,a.size*expand,a.width*expand);at.tint.setXYZW(i,a.color.r,a.color.g,a.color.b,alpha);at.tile.setX(i,a.tile);at.travel.setXYZW(i,a.v.x,a.v.y,a.v.z,a.align?20:a.angle);
 }
 function update(dt){
  dt=clamp(Number(dt)||0,0,.10);bright.n=solid.n=0;
  for(const a of states){
   if(!a.live)continue;a.age+=dt;if(a.age>=a.life||a.grounded&&a.groundAge>=a.floorLife){a.live=false;active--;continue;}
   if(!a.grounded){a.v.y-=a.gravity*dt;const drag=Math.exp(-a.drag*dt);a.v.x*=drag;a.v.z*=drag;a.p.addScaledVector(a.v,dt);a.angle+=a.spin*dt;
    if(a.p.y<=a.ground+.035){a.p.y=a.ground+.035;landed++;if(a.type==='fragment'&&a.bounce===0&&Math.abs(a.v.y)>1){a.bounce++;a.v.y=Math.abs(a.v.y)*.25;a.v.x*=.37;a.v.z*=.37;}else{a.grounded=true;a.groundAge=0;a.v.set(0,0,0);}}
   }else{a.groundAge+=dt;}
   setAttr(a.additive?bright:solid,a);
  }
  for(const b of [bright,solid]){b.geo.instanceCount=b.n;b.mesh.visible=b.n>0;for(const a of Object.values(b.attrs))a.needsUpdate=true;}
 }
 return {burst,update,clear(){for(const a of states)a.live=false;active=0;for(const b of [bright,solid]){b.geo.instanceCount=0;b.mesh.visible=false;}},inspect:()=>({style:'cinematic',active,budget,peak,spawned,dropped,landed,draws:Number(bright.n>0)+Number(solid.n>0),events:events.slice(),particles:states.filter(a=>a.live).slice(0,24).map(a=>({type:a.type,tile:a.tile,point:a.p.toArray(),age:a.age,grounded:a.grounded}))}),async ready(renderer){await textureReady;renderer?.initTexture?.(sheet);return true;},dispose(){for(const b of [bright,solid]){b.geo.dispose();b.mesh.material.dispose();}sheet.dispose();g.removeFromParent();}};
}
