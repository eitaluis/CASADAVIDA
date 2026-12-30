// Original approved 3D audition (water-original-prototype), no downloaded
// textures/mesh sheets. Water and ice use depth-tested physical geometry;
// presentation subscribes to authoritative elemental events only.
export const WATER_SPELL_IDS=Object.freeze(['elemental-water-wave','elemental-ice-trail','elemental-frost-field']);
export const isWaterSpell=id=>WATER_SPELL_IDS.includes(id);
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const rand=i=>{const n=Math.sin(i*127.1+78.23)*43758.5453;return n-Math.floor(n);};
export function createWaterSpecialVfx({T,scene,mobile=false,readRoomBounds=()=>null,textures,loader=new T.TextureLoader(),renderer,camera}){
 const live=new Map(),pool=[],max=8,U=mobile?28:44,V=mobile?17:28,dropCount=mobile?82:168,foamCount=mobile?105:212,iceCount=mobile?154:234,trailGroups=mobile?23:34;
 const iceGeo=new T.CylinderGeometry(.018,.48,1,5,1,false).translate(0,.5,0),frostGeo=new T.CircleGeometry(1,10),dropGeo=new T.SphereGeometry(1,6,4),lineGeo=new T.BoxGeometry(1,1,1);
 const profile=new T.CatmullRomCurve3([[-1.62,.01],[-1.4,.25],[-1.05,.95],[-.7,1.8],[-.08,2.38],[.75,2.3],[1.32,1.87],[1.43,1.38],[1.16,1.32],[1.02,1.82],[.58,2.01],[.03,1.75],[-.28,1.05],[-.13,.36],[.85,.05]].map(([z,y])=>new T.Vector3(0,y,z)),true,'catmullrom',.35);
 const upright=new T.Vector3(0,1,0),dummy=new T.Object3D(),right=new T.Vector3(),center=new T.Vector3(),probe=new T.Vector3(),hidden=new T.Matrix4().makeScale(0,0,0);

 // Actual CC0 ambientCG Ice002 color/normal/roughness texture. Apply on the
 // arena itself, not a billboard. The advancing radial mask and thaw alpha
 // exactly follow authority's field progress and duration.
 const iceMap={},iceLoads=[];let iceTextureReady=false;
 function loadIce(){
  if(iceLoads.length)return;
  for(const [key,file] of Object.entries({map:'ice002-color.webp',normalMap:'ice002-normalgl.webp',roughnessMap:'ice002-roughness.webp'})){
   iceLoads.push(new Promise(resolve=>{const t=loader.load(new URL('../assets/vfx/water/'+file,import.meta.url).href,()=>resolve(true),undefined,()=>resolve(false));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(9,9);if(key==='map')t.colorSpace=T.SRGBColorSpace;iceMap[key]=t;}));
  }
 }
 const fieldGeo=new T.PlaneGeometry(1,1);
 function fieldMaterial(){
  loadIce();
  const u={center:{value:new T.Vector2()},front:{value:0},fade:{value:0},time:{value:0}};
  const mat=new T.MeshStandardMaterial({...iceMap,color:0x9cdafa,roughness:.43,metalness:.16,normalScale:new T.Vector2(.45,.45),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  mat.onBeforeCompile=shader=>{
   shader.uniforms.fieldCenter=u.center;shader.uniforms.fieldFront=u.front;shader.uniforms.fieldFade=u.fade;shader.uniforms.fieldTime=u.time;
   shader.vertexShader='varying vec2 vFieldWorld;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvFieldWorld=(modelMatrix*vec4(transformed,1.0)).xz;');
   shader.fragmentShader='varying vec2 vFieldWorld;uniform vec2 fieldCenter;uniform float fieldFront,fieldFade,fieldTime;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float d=length(vFieldWorld-fieldCenter);float jitter=0.30*sin(vFieldWorld.x*2.6)*cos(vFieldWorld.y*2.9)+0.13*sin(vFieldWorld.x*8.0+vFieldWorld.y*4.0);
     float frost=1.-smoothstep(fieldFront-.75,fieldFront,d+jitter);
     float lip=(1.-smoothstep(0.,1.0,abs(fieldFront-d+jitter)))*frost;
     float luma=dot(outgoingLight,vec3(.2126,.7152,.0722));
     vec3 iceTone=mix(vec3(.31,.48,.63),vec3(.78,.89,.96),pow(clamp(luma*1.65,0.,1.),.62));
     outgoingLight=mix(iceTone,vec3(.9,.97,1.),lip*.40);
     diffuseColor.a*=max(0.,frost)*fieldFade*.91;
     if(diffuseColor.a<.005)discard;
     #include <opaque_fragment>
    `);
  };mat.customProgramCacheKey=()=> 'ambientIceField1';return {mat,u};
 }
 let reflect=null;
 function reflection(){if(reflect)return reflect;const w=128,h=64,data=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,window=Math.exp(-((u-.21)**2/.003+(v-.34)**2/.012)),window2=Math.exp(-((u-.73)**2/.002+(v-.39)**2/.009)),sky=Math.pow(Math.max(0,1-v),2);
   const i=4*(y*w+x),light=window*.77+window2*.5;data[i]=Math.round(Math.min(255,45+100*sky+170*light));data[i+1]=Math.round(Math.min(255,51+110*sky+174*light));data[i+2]=Math.round(Math.min(255,56+122*sky+184*light));data[i+3]=255;
  }reflect=new T.DataTexture(data,w,h);reflect.mapping=T.EquirectangularReflectionMapping;reflect.colorSpace=T.SRGBColorSpace;reflect.needsUpdate=true;return reflect;}
 function makeGeo(){const g=new T.BufferGeometry(),p=new Float32Array((U+1)*(V+1)*3),idx=[];for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j,b=a+V+1;idx.push(a,a+1,b,b,a+1,b+1);}g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(idx);return g;}
 function instance(g,m,n){const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;o.visible=false;return o;}
 function makeRecord(){
  const root=new T.Group();root.name='Approved 3D water affinity VFX';root.visible=false;scene.add(root);
  // Physical transmission remains active even on handheld; fewer vertices and
  // instances bound cost rather than substituting sprites. Depth write off only
  // for the shallow frost haze. The ice retains the same crystal silhouettes.
  const waterMat=new T.MeshPhysicalMaterial({envMap:reflection(),color:0xb3dae9,metalness:.04,roughness:.105,transmission:mobile?.54:.76,thickness:.28,ior:1.333,envMapIntensity:.9,attenuationColor:0x58b8d3,attenuationDistance:1.8,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide});
  const iceMat=new T.MeshPhysicalMaterial({envMap:reflection(),color:0x75b8dc,roughness:.17,transmission:mobile?.32:.56,thickness:.30,ior:1.31,metalness:.02,envMapIntensity:1.4,attenuationColor:0x7bbde7,attenuationDistance:1.3,flatShading:true,clearcoat:.8});
  const foamMat=new T.MeshBasicMaterial({color:0xe7f7ff,transparent:true,opacity:.72,depthWrite:false});
  const dropsMat=new T.MeshPhysicalMaterial({envMap:reflection(),color:0x9cd0d9,roughness:.10,metalness:.12,clearcoat:1,envMapIntensity:1.1});
  const frostMat=new T.MeshStandardMaterial({color:0xabcdda,roughness:.36,transparent:true,opacity:.62,depthWrite:false});
  const lineMat=new T.MeshStandardMaterial({color:0xe4f6fe,emissive:0x465d70,emissiveIntensity:.2,transparent:true,opacity:.7,depthWrite:false});
  const wave=new T.Mesh(makeGeo(),waterMat);wave.visible=false;wave.frustumCulled=false;
  const ice=instance(iceGeo,iceMat,iceCount),frost=instance(frostGeo,frostMat,mobile?31:45),lines=instance(lineGeo,lineMat,mobile?43:66),drops=instance(dropGeo,dropsMat,dropCount),foam=instance(dropGeo,foamMat,foamCount);
  const fieldInfo=fieldMaterial(),field=new T.Mesh(fieldGeo,fieldInfo.mat);field.rotation.x=-Math.PI/2;field.renderOrder=6;field.visible=false;field.frustumCulled=false;
  root.add(wave,ice,frost,lines,drops,foam,field);return {root,wave,ice,frost,lines,drops,foam,field,fieldInfo};
 }
 function releaseRecord(r){r.root.visible=false;r.wave.visible=false;r.field.visible=false;for(const a of [r.ice,r.frost,r.lines,r.drops,r.foam]){a.count=0;a.visible=false;}live.delete(r.id);}
 function borrow(e){let r=pool.find(q=>!q.root.visible);if(!r&&pool.length<max){r=makeRecord();pool.push(r);}if(!r){r=pool[0];releaseRecord(r);}
  Object.assign(r,{id:e.id,spell:e.spell,zone:e.zone,origin:e.origin?.clone(),forward:e.forward?.clone(),phase:'charge',age:0,progress:0,length:0,path:[],hit:null,endAge:0,rootVisible:true,speed:1,radius:0,total:0});
  r.root.visible=true;live.set(r.id,r);return r;
 }
 function event(phase,e){
  if(!isWaterSpell(e?.spell)||e.id==null)return;
  if(phase==='charge'){borrow(e);return;}
  const r=live.get(e.id);if(!r)return;
  if(phase==='cancel'){releaseRecord(r);return;}
  if(phase==='release'){Object.assign(r,{phase:'release',age:0,origin:e.origin.clone(),forward:e.forward.clone().setY(0).normalize(),path:e.path??[],length:e.length??0,speed:e.speed??6,width:e.width??1.95,radius:e.radius??0,total:e.total??0});}
  else if(phase==='progress'){r.progress=e.distance??r.progress;r.length=e.length??r.length;}
  else if(phase==='impact'||phase==='blocked'||phase==='miss'){r.hit={kind:phase,age:r.age,point:e.point?.clone(),targetPoint:e.targetPoint?.clone(),freezeDuration:e.freezeDuration??0};}
  else if(phase==='end'){if(e.reason!=='complete'){releaseRecord(r);return;}r.phase='ending';r.endAge=0;}
 }
 function surfaceAt(r,s,out){if(r.path.length<2)return out.copy(r.origin);const q=Math.max(0,Math.min(r.length,s));const j=Math.min(r.path.length-2,Math.floor(q/.20));return out.copy(r.path[j]).lerp(r.path[j+1],clamp((q-j*.20)/.20));}
 function inBounds(r,p,pad=.04){const b=readRoomBounds(r.zone);return !b||p.x>=b.min.x+pad&&p.x<=b.max.x-pad&&p.z>=b.min.z+pad&&p.z<=b.max.z-pad;}
 function put(mesh,i,p,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0){dummy.position.copy(p);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}
 function flush(mesh,n){mesh.count=Math.min(n,mesh.instanceMatrix.count);mesh.visible=mesh.count>0;if(mesh.count>0)mesh.instanceMatrix.needsUpdate=true;}
 function wave(r){
  const stop=r.hit?Math.max(0,1-smooth((r.age-r.hit.age)/.70)):1,fade=r.phase==='ending'?1-smooth(r.endAge/.30):1;
  const grow=smooth(r.age/.28)*stop*fade;if(grow<.01||r.length<.12){r.wave.visible=false;return;}
  r.wave.visible=true;right.copy(r.forward).cross(upright).normalize();
  const offset=Math.max(0,r.progress-.62*grow);surfaceAt(r,offset,center);
  const width=2*r.width;const p=r.wave.geometry.attributes.position;
  function at(u,v,out){const x=(u-.5)*width,edge=Math.max(.02,1-.97*Math.pow(Math.abs(2*u-1),6)),q=profile.getPoint(v),
    w=.075*Math.sin(x*5.8+r.age*6+v*15)+.04*Math.sin(x*13.6-v*18+r.age*10);
   out.copy(center).addScaledVector(right,x).addScaledVector(r.forward,(q.z*.72+.16*Math.sin(u*6.28+r.age*2)+w*.4)*grow);
   out.y+=(q.y*1.04*edge+w*edge*Math.min(q.y,1))*grow;
   const b=readRoomBounds(r.zone);if(b){out.x=Math.max(b.min.x+.05,Math.min(b.max.x-.05,out.x));out.z=Math.max(b.min.z+.05,Math.min(b.max.z-.05,out.z));}
   return out;
  }
  let k=0;for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){at(i/U,j/V,probe);p.setXYZ(k++,probe.x,probe.y,probe.z);}p.needsUpdate=true;r.wave.geometry.computeVertexNormals();
  let n=0;for(let i=0;i<foamCount;i++){const u=rand(i*4),v=.22+.20*rand(i*4+1);at(u,v,probe);probe.y+=.021;const scale=(.034+.063*rand(i*4+2))*grow;put(r.foam,n++,probe,scale*2.1,scale*.65,scale*1.2);}
  flush(r.foam,n);n=0;for(let i=0;i<dropCount;i++){const u=rand(i*3),age=(r.age*.95+rand(i*3+1))%1;at(u,.43,probe);const vel=.8+1.5*rand(i*3+2);probe.addScaledVector(right,(u-.5)*age*.7);probe.addScaledVector(r.forward,age*(.68+vel)*grow);probe.y=Math.max(center.y+.035,probe.y+age*vel-age*age*3.2);
   if(!inBounds(r,probe))continue;const s=(.014+.026*rand(i+8))*grow*(1-age*.6);put(r.drops,n++,probe,s);}
  flush(r.drops,n);
 }
 function iceTrail(r){
  r.wave.visible=false;right.copy(r.forward).cross(upright).normalize();
  const groups=Math.max(4,Math.min(trailGroups,Math.round(r.length/.85))),shards=Math.max(4,Math.floor((mobile?110:183)/groups)),freeze=r.hit?.kind==='impact'&&r.hit.freezeDuration>0&&r.hit.targetPoint,fade=r.phase==='ending'?1-smooth(r.endAge/.32):1;
  let n=0,f=0,l=0,d=0;
  function crystal(i,pos,age,life,h,w,lean=true){const rise=smooth(age/.24),breakT=clamp((age-life)/.34),amount=rise*(1-smooth(breakT))*fade;
   if(amount<.005||n>=iceCount||!inBounds(r,pos))return;
   pos.y+=-.04+breakT*.24-breakT*breakT*.42;const s=(rand(i+600)-.5)*.63;
   put(r.ice,n++,pos,w*amount,h*amount,w*amount,lean?s*.32+breakT*.6:0,rand(i+200)*Math.PI*2,s+breakT*s);
  }
  const total=Math.max(.25,r.length);
  for(let j=0;j<groups;j++){
   const along=.23+(total-.23)*j/Math.max(1,groups-1);if(along>r.progress+.13||along>r.length+.10)continue;
   const age=r.age-along/r.speed;if(age<-.025)continue;
   for(let i=0;i<shards;i++){const seed=j*19+i,p=surfaceAt(r,along,probe);p.addScaledVector(right,(rand(seed+8)-.5)*(.55+.35*j/groups)).addScaledVector(r.forward,(rand(seed+3)-.5)*.31);
    crystal(seed,p,age,freeze?1.63:1.0,.38+rand(seed*11+7)*.95+(j/(groups-1))*.42,.20+.24*rand(seed+72));}
   const rise=smooth(age/.28)*(1-smooth((age-1.7)/.45))*fade;
   if(rise>.005){for(let i=0;i<3&&f<r.frost.instanceMatrix.count;i++){surfaceAt(r,along,probe).addScaledVector(right,(rand(j*3+i)-.5)*.57);probe.y+=.013+i*.0003;if(inBounds(r,probe))put(r.frost,f++,probe,(.27+.17*rand(j+i))*rise,(.19+.16*rand(j+i+4))*rise,1,-Math.PI/2,0,j*.37);}
   for(let i=0;i<3&&l<r.lines.instanceMatrix.count;i++){surfaceAt(r,along,probe).addScaledVector(right,(rand(j*5+i)-.5)*.7);probe.y+=.024;if(inBounds(r,probe))put(r.lines,l++,probe,(.20+.33*rand(j+i+19))*rise,.007,.015,0,(rand(j+i+28)-.5)*2.5,0);}
   }
   for(let i=0;i<4&&d<dropCount;i++){const burst=age<.45?age/.45:age>1.0?(age-1)/.45:2,s=Math.max(0,1-burst)*(.016+.022*rand(j*7+i));if(burst<0||burst>1)continue;surfaceAt(r,along,probe).addScaledVector(right,(rand(j*3+i)-.5)*(1+burst));probe.y+=.08+Math.max(0,burst*(1.4+rand(i+j))-burst*burst*2.2);put(r.drops,d++,probe,s,s*1.8,s);}
  }
  if(freeze){const age=r.age-r.hit.age,life=r.hit.freezeDuration;
   for(let i=0;i<(mobile?23:32);i++){const az=i*2.3999,rr=.24+rand(i+90)*.28;probe.copy(r.hit.targetPoint).add(new T.Vector3(rr*Math.cos(az),0,rr*Math.sin(az)));crystal(i+100,probe,age-.12-rand(i)*.10,life-.20,.34+.76*rand(i*17+10),.17+.13*rand(i+31),false);}
  }
  flush(r.ice,n);flush(r.frost,f);flush(r.lines,l);flush(r.drops,d);flush(r.foam,0);
 }
 function frozenField(r){
  const b=readRoomBounds(r.zone),radius=r.radius||27,front=r.progress;
  const x0=b?.min.x??r.origin.x-radius,x1=b?.max.x??r.origin.x+radius,z0=b?.min.z??r.origin.z-radius,z1=b?.max.z??r.origin.z+radius;
  const fade=(r.phase==='ending'?1-smooth(r.endAge/.34):1-smooth(Math.max(0,r.age-r.total+.45)/.45));
  r.field.visible=front>.02&&fade>.01;
  r.field.position.set((x0+x1)*.5,r.origin.y+.018,(z0+z1)*.5);r.field.scale.set(x1-x0,z1-z0,1);
  r.fieldInfo.u.center.value.set(r.origin.x,r.origin.z);r.fieldInfo.u.front.value=front;r.fieldInfo.u.fade.value=fade;r.fieldInfo.u.time.value=r.age;
  let n=0,d=0;const count=mobile?84:140;
  for(let i=0;i<count;i++){
    const a=i*2.399963,rr=radius*Math.sqrt(rand(i*9+744)),p=probe.copy(r.origin).add(new T.Vector3(Math.cos(a)*rr,.007,Math.sin(a)*rr));
    if(rr>front||!inBounds(r,p,.30))continue;
    const grow=smooth((front-rr)/.70)*fade,scale=(.16+.43*rand(i+21))*grow;
    if(scale<.01)continue;put(r.ice,n++,p,scale*.43,scale*.94,scale*.43,.18*Math.sin(i*2.3),a,.12*Math.cos(i*4.4));
    if(front<radius-.01&&front-rr<1.8&&d<dropCount){p.y+=.16+rand(i+84)*.26;put(r.drops,d++,p,.022*grow,.06*grow,.022*grow);}
  }flush(r.ice,n);flush(r.drops,d);flush(r.frost,0);flush(r.lines,0);flush(r.foam,0);r.wave.visible=false;
 }
 function update(dt,zone){const d=Math.min(.12,Math.max(0,Number.isFinite(dt)?dt:0));for(const r of [...live.values()]){
  if(zone!==r.zone){releaseRecord(r);continue;}
  if(r.phase==='charge')continue;r.age+=d;if(r.phase==='ending')r.endAge+=d;
  if(r.spell===WATER_SPELL_IDS[0])wave(r);else if(r.spell===WATER_SPELL_IDS[1])iceTrail(r);else frozenField(r);
  if(r.phase==='ending'&&r.endAge>=.34)releaseRecord(r);
 }}
 function dispose(){for(const r of pool){scene.remove(r.root);r.wave.geometry.dispose();for(const a of [r.wave,r.ice,r.frost,r.lines,r.drops,r.foam,r.field])a.material.dispose();}for(const g of [iceGeo,frostGeo,dropGeo,lineGeo])g.dispose();reflect?.dispose();reflect=null;fieldGeo.dispose();for(const t of Object.values(iceMap))t.dispose();live.clear();pool.length=0;}
 async function prepareGpu(){
  if(!pool.length)pool.push(makeRecord());iceTextureReady=(await Promise.all(iceLoads)).every(Boolean);
  if(!renderer||!camera)return iceTextureReady;for(const t of Object.values(iceMap))renderer.initTexture?.(t);
  const stage=new T.Scene();for(const m of pool[0].root.children){const sample=m.clone();sample.frustumCulled=false;sample.visible=true;if(sample.isInstancedMesh)sample.count=1;stage.add(sample);}
  try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);}finally{stage.clear();}return iceTextureReady;
 }
 return {prepareGpu,prepare(){if(!pool.length)pool.push(makeRecord());return pool[0].root;},event,update,dispose,status:()=>[...live.values()].map(r=>({id:r.id,spell:r.spell,phase:r.phase,progress:r.progress,age:r.age,hit:r.hit?.kind??null,freezeSeconds:r.hit?.freezeDuration??0,waveVisible:r.wave.visible,crystals:r.ice.count,droplets:r.drops.count,foam:r.foam.count,fieldVisible:r.field.visible,fieldTextureReady:iceTextureReady}))};
}
