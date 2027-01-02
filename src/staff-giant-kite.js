import {createStaffThrowArc,sampleStaffThrowArc,crossedStaffThrowApex,staffThrowForwardSpeed} from './staff-throw-arc.mjs';
import {createStaffShaftAim} from './staff-shaft-axis.mjs';
import {createSummonHitVisual} from './summon-hit-visual.mjs?v=approved-20261227-01';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {createFlightAssetBuffer,parseFlightAsset} from './flight-asset-buffer.mjs?v=approved-20261227-01';

// Staff raptor: approved Beasts Golden Eagle, original CC0 native flight and Dive.
// World trajectory and physical contact are authoritative, skeleton remains native.
export const KITE_ASSET=new URL('../assets/models/sadie/beasts-golden-eagle.glb?v=beasts-cc0-20261229',import.meta.url);
export const GIANT_KITE_WINGSPAN=4.6;
const CREDIT='Golden Eagle — Daniel Gruginski, Beasts, CC0 1.0; native flight and Dive strike.';
const MAX_HEALTH=3;
const MAX_SEEK=42;
const MAX_ACTIVE=30;
const NUMBER_STEPS=1/45;
const vulnerableState=new Set(['hunting','hovering','swooping','circling','recoiling','taking-off']);
const cleanText=m=>typeof m==='string'?m.replace(/leopardo/gi,'milhafre').replace(/Carter/g,'Sadie'):m;

function revealMaterials(root,uniform){
 root?.traverse(n=>{
  if(!n.isMesh)return;
  for(const m of Array.isArray(n.material)?n.material:[n.material]){
   if(!m?.isMeshStandardMaterial||m.userData.giantKiteReveal)continue;
   m.userData.giantKiteReveal=true;
   const original=m.onBeforeCompile,cache=m.customProgramCacheKey();
   m.onBeforeCompile=function(shader,renderer){
    original.call(this,shader,renderer);
    shader.uniforms.kiteReveal=uniform;
    shader.vertexShader='varying vec3 kiteP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkiteP=position;');
    shader.fragmentShader='uniform float kiteReveal; varying vec3 kiteP;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    if(kiteReveal<.999){
     if(kiteReveal<.001)discard;
     vec3 q=fract(floor(kiteP*74.)*.1031);
     float n=fract((q.x+q.y)*q.z+dot(q,q.yxz+33.33));
     float cut=1.-kiteReveal;
     if(n<cut)discard;
     totalEmissiveRadiance+=(1.-smoothstep(0.,.105,n-cut))*vec3(2.8,1.55,.38);
    }`);
   };
   m.customProgramCacheKey=()=>cache+':giant-kite-reveal-20261226';m.needsUpdate=true;
  }
 });
}
function disposeSource(root){
 const all=new Set();
 root?.traverse(o=>{if(o.geometry)all.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){all.add(m);for(const x of Object.values(m))if(x?.isTexture)all.add(x);}});
 for(const x of all)x.dispose?.();
}

export function createStaffGiantKite({THREE,scene,colliders=[],deferAssets=false,addInteractable=()=>{},removeInteractable=()=>{},
 getTargets=()=>[],targetVisible=()=>true,attackTarget=()=>null,onDuelMotion=()=>null,onCircleEvict=()=>null,onPickup=()=>false,onMessage=()=>{},
 assetUrl=KITE_ASSET.href,loadAsset=null}){
 const loader=new GLTFLoader(),buffer=loadAsset?null:createFlightAssetBuffer(assetUrl,{timeoutMs:60000});
 let loading=null,loadState='unloaded',loadError=null,source=null,sourceClips=[],scale=1,disposed=false;
 let state='idle',stateTime=0,elapsed=0,health=0,hitGrace=0,cooldown=0;
 let zone=null,bounds=null,floor=0,duel=false,lastFree=null,heading=new THREE.Vector3(0,0,1);
 let target=null,noTarget=0,flight=null,bird=null,mixer=null,actions={},activeAction=null,staff=null,pickup=null;
 let returnToHand=false,attack=null,misses=0,summonSerial=0,hitVisual=null,bodyCenter=null,feet=[],meleeBones=[],passes=0,orbit=null,wind=null,lastContact=null;
 const reveal={value:0},staffReveal={value:1};const up=new THREE.Vector3(0,1,0),shaftAim=createStaffShaftAim(THREE);
 const clamp=THREE.MathUtils.clamp,smooth=THREE.MathUtils.smoothstep;
 const message=m=>{if(m)onMessage(cleanText(m));};
 let motes=null;
 function vfx(){
  if(motes)return motes;
  const geometry=new THREE.BufferGeometry(),positions=new Float32Array(24*3);
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  const material=new THREE.PointsMaterial({color:0xffce7d,size:.075,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const obj=new THREE.Points(geometry,material);obj.name='Metamorfose do cajado';obj.visible=false;obj.frustumCulled=false;scene.add(obj);
  motes={obj,geometry,material,positions};return motes;
 }
 function pulse(at,p,spread){
  const m=vfx();p=clamp(p,0,1);m.obj.visible=p>.015&&p<.995;m.obj.position.copy(at);
  m.material.opacity=Math.sin(Math.PI*p)*.78;
  for(let i=0;i<24;i++){const a=i*2.399963+p*3.4,r=spread*(.18+.82*((i*17)%24)/24)*(.35+p*.65);
   m.positions[i*3]=Math.cos(a)*r;m.positions[i*3+1]=.12+Math.sin(i*1.4)*r*.34+p*.45;m.positions[i*3+2]=Math.sin(a)*r;}
  m.geometry.attributes.position.needsUpdate=true;
 }
 function hideVfx(){if(motes)motes.obj.visible=false;}
 function prepare(retry=false){
  if(disposed||loadState==='loaded')return Promise.resolve(loadState==='loaded');
  if(loading)return loading;if(loadState==='error'&&!retry)return Promise.resolve(false);
  loadState='loading';loadError=null;
  loading=(async()=>{
   let gltf=null;
   try{
    if(loadAsset)gltf=await loadAsset();else{const bytes=await buffer.take();gltf=await parseFlightAsset(()=>loader.parseAsync(bytes,new URL('.',assetUrl).href));}
    if(disposed){disposeSource(gltf?.scene);return false;}
    const root=gltf.scene,clips=gltf.animations??[];
    const names=new Set(clips.map(c=>c.name.replace(/^Eagle[_ :.-]*/i,'').toLowerCase()));
    if(!root||!names.has('fly')||!names.has('glide')||!names.has('land')||!names.has('dive'))throw Error('O modelo aprovado não tem Fly, Glide, Land e Dive.');
    const bb=new THREE.Box3().setFromObject(root),width=bb.max.x-bb.min.x;
    if(!Number.isFinite(width)||width<.1)throw Error('Malha da ave inválida.');
    scale=GIANT_KITE_WINGSPAN/width;source=root;sourceClips=clips.map(c=>new THREE.AnimationClip(c.name.replace(/^Eagle[_ :.-]*/i,''),c.duration,c.tracks.filter(t=>!/(^|[/:.])Motion[.]position$/i.test(t.name))));
    revealMaterials(source,reveal);loadState='loaded';return true;
   }catch(e){if(gltf?.scene&&gltf.scene!==source)disposeSource(gltf.scene);if(!disposed){loadState='error';loadError=e;message('Não foi possível carregar o milhafre. Tente o cajado novamente.');}return false;}
   finally{loading=null;}
  })();
  return loading;
 }
 if(!deferAssets)void prepare();
 function transition(s){state=s;stateTime=0;}
 function pointClear(p,ext=.1,span=.25,ignore=null){
  if(bounds){const [a,b,c,d]=bounds;if(p.x<a+ext||p.x>b-ext||p.z<c+ext||p.z>d-ext)return false;}
  return !colliders.some(c=>c!==ignore&&p.x>c.minX-ext&&p.x<c.maxX+ext&&p.z>c.minZ-ext&&p.z<c.maxZ+ext&&p.y+span>c.minY&&p.y<c.maxY);
 }
 function flat(v){return v.clone().setY(0);}
 function getDirection(v,fallback=heading){const a=flat(v);return a.lengthSq()>.000001?a.normalize():fallback.clone();}
 function setHeading(d){heading.copy(getDirection(d));if(bird)bird.rotation.y=Math.atan2(heading.x,heading.z);}
 // Check the whole wing corridor when moving/turning, rather than only the
 // staff's tiny center. Wings may overlap the opponent's visual mesh but
 // never the solid scenery; physical hit stays at the beak/body, not span.
 function birdClear(p,d=heading){
  if(!pointClear(p,.34,1.05))return false;
  const side=new THREE.Vector3(-d.z,0,d.x);
  for(const x of [-2.12,-1.15,1.15,2.12]){
   const q=p.clone().addScaledVector(side,x);q.y+=.47;
   if(!pointClear(q,.14,.56))return false;
  }
  return true;
 }
 function grounded(p){const q=p.clone();q.y=floor;return q;}
 function court(a,b,probe=false){return duel?onDuelMotion(grounded(a),grounded(b),{probe}):null;}
 function walkSafe(a,b,d,{probe=false,wing=true}={}){
  const len=a.distanceTo(b),steps=Math.max(1,Math.ceil(len/.20));
  let last=a.clone();
  for(let k=1;k<=steps;k++){
   const q=a.clone().lerp(b,k/steps);
   if(wing?!birdClear(q,d):!pointClear(q,.12,.14))return 'wall';
   const wall=court(last,q,probe);
   if(wall==='return'||wall==='wall')return wall;
   last=q;
  }
  return null;
 }
 function play(name,fade=.15,rate=1.22,once=false){
  const a=actions[name];if(!a||activeAction===a)return;
  a.reset();a.enabled=true;a.setEffectiveWeight(1);a.setEffectiveTimeScale(rate);a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.play();
  if(activeAction)activeAction.crossFadeTo(a,fade,false);activeAction=a;
 }
 function attach(p){
  if(!source)return false;
  const model=cloneSkeleton(source);bird=new THREE.Group();bird.name='Milhafre gigante do cajado';bird.add(model);
  // Uniform outer scale is independent of native skeleton/wing keyframes.
  bird.scale.setScalar(scale);bird.position.copy(p);model.position.y=-1.5;setHeading(heading);bird.visible=true;
  model.traverse(n=>{if(n.isMesh){n.frustumCulled=false;n.castShadow=true;n.receiveShadow=true;}});
  scene.add(bird);bodyCenter=model.getObjectByName('Hips')??model.getObjectByName('BirdBody')??null;feet=['Toe2_2L','Toe3_2L','Toe2_2R','Toe3_2R'].map(n=>model.getObjectByName(n)).filter(Boolean);
  // Native moving skeletal contact zones. Talons and inner wings are real
  // vulnerable parts of this four-metre bird, not an oversized invisible sphere.
  meleeBones=[['Head',.18],['Neck2',.19],['WingArmL',.23],['WingForearmL',.20],['WingHandL',.18],['WingArmR',.23],['WingForearmR',.20],['WingHandR',.18],...feet.map(b=>[b.name,.16])].map(([name,radius])=>({bone:model.getObjectByName(name),radius})).filter(z=>z.bone);
  hitVisual=createSummonHitVisual(THREE,{root:bird,model,height:1.02,width:.65,scale:.23,maxHealth:MAX_HEALTH});
  mixer=new THREE.AnimationMixer(model);actions={};
  for(const clip of sourceClips){const k=clip.name.toLowerCase();if(['fly','glide','land','dive','hit','death','takeoff','idle'].includes(k))actions[k]=mixer.clipAction(clip);}
  play('fly');return true;
 }
 function discardBird(){
  if(bird){hitVisual?.dispose();hitVisual=null;bodyCenter=null;scene.remove(bird);mixer?.stopAllAction();for(const action of Object.values(actions))action.stop();mixer?.uncacheRoot(bird.children[0]);}
  bird=null;mixer=null;actions={};activeAction=null;target=null;attack=null;feet=[];meleeBones=[];orbit=null;hideWind();
 }
 function removePickup(){if(pickup){removeInteractable(pickup);pickup=null;}}
 function reset(){
  staffReveal.value=1;reveal.value=0;removePickup();discardBird();hideVfx();staff=null;flight=null;zone=null;bounds=null;duel=false;health=0;returnToHand=false;stateTime=0;elapsed=0;target=null;state='idle';
 }
 function finishHand(){
  // The same held item survives the conjuration; restore its dissolve shader
  // before inventory makes it visible, or an equipped staff is invisible.
  staffReveal.value=1;
  if(onPickup()){message('O milhafre voltou à forma de cajado e retornou à mão do mago.');reset();return true;}
  transition('returning-to-hand');return false;
 }
 function beginReturn(toHand=false){
  if(state==='idle'||state==='staff-dropped'||state==='returning-to-hand')return false;
  returnToHand=returnToHand||toHand;target=null;attack=null;flight=null;
  if(bird){transition('transforming-back');play('fly');}
  else if(staff){staff.visible=false;transition('returning-to-hand');}
  return true;
 }
 function placePickup(position){
  discardBird();hideVfx();staffReveal.value=1;staff.visible=true;
  staff.position.copy(position).setY(floor+.055);staff.quaternion.setFromUnitVectors(up,heading);staff.updateMatrixWorld(true);
  transition('staff-dropped');
  pickup={name:'Cajado no chão',label:'Cajado branco',description:'O milhafre voltou a ser o cajado. Aproxime-se para recolher.',prompt:'E / INTERAGIR · recolher cajado',position:staff.position,radius:1.85,
   onInteract:()=>{
    if(state!=='staff-dropped'||!staff)return null;
    if(!onPickup())return 'Não foi possível recolher o cajado agora.';
    reset();return 'Cajado recolhido.';
   }};
  addInteractable(pickup);message('O milhafre voltou a ser o cajado. Aproxime-se para recolhê-lo.');
 }
 function summon({staff:obj,position,forward,zone:where,floor:base,bounds:limit,duel:match=false}={}){
  if(disposed||state!=='idle'||!obj||!position||!forward||!where)return false;
  if(loadState!=='loaded'){void prepare(true);return false;}
  floor=Number.isFinite(base)?base:position.y;zone=where;bounds=limit??null;duel=match;health=MAX_HEALTH;hitGrace=0;cooldown=0;elapsed=0;noTarget=0;misses=0;returnToHand=false;passes=0;orbit=null;lastContact=null;
  setHeading(forward);lastFree=position.clone().setY(floor+.075);
  // Require a plausible large-wing opening before spending energy or throwing.
  const start=obj.position.clone(),launchPad=start.clone().addScaledVector(heading,1.65);launchPad.y=Math.max(floor+.8,start.y+.15);
  let open=false;for(const shift of [0,.6,1.2]){const q=launchPad.clone().addScaledVector(heading,shift);if(birdClear(q,heading)){open=true;break;}}
  if(!open){zone=null;bounds=null;duel=false;health=0;message('É preciso espaço para abrir as asas do milhafre gigante.');return false;}
  summonSerial++;staff=obj;reveal.value=0;staffReveal.value=1;revealMaterials(staff,staffReveal);staff.visible=true;removePickup();
  const arc=createStaffThrowArc(start.y,floor);flight={arc,position:start,velocity:heading.clone().multiplyScalar(staffThrowForwardSpeed(zone)).add(new THREE.Vector3(0,arc.launchY,0)),time:0,morphAt:null};shaftAim.align(staff,flight.velocity);
  transition('staff-flight');message('O mago arremessa o cajado.');return true;
 }
 function nearest(p){
  const list=getTargets({position:p.clone(),zone,duelSummon:duel})??[];
  let best=null,dist=MAX_SEEK;
  for(const t of list){if(!t||!targetVisible(t))continue;const q=t.state?.group?.position??t.position;if(!q)continue;
   const dd=Math.hypot(q.x-p.x,q.z-p.z);if(dd<dist){dist=dd;best=t;}}
  return best;
 }
 function moveTo(goal,dt,speed=9.5,preserveHeading=false){
  const p=bird.position,d=getDirection(goal.clone().sub(p));
  const flatDistance=Math.hypot(goal.x-p.x,goal.z-p.z),q=p.clone();
  if(preserveHeading?birdClear(p,heading):birdClear(p,d)){if(!preserveHeading)setHeading(d);}
  else if(flatDistance>.025){misses+=dt;if(misses>2.1)beginReturn(false);return false;}
  if(flatDistance>.025)q.addScaledVector(d,Math.min(flatDistance,speed*dt));
  q.y+=clamp(goal.y-q.y,-(preserveHeading?18:8.5)*dt,(preserveHeading?18:8.5)*dt);
  let result=walkSafe(p,q,heading);
  if(result==='return'){beginReturn(true);return false;}
  if(result==='wall'){
   // Sidestep only into free space; no teleport through furniture or shield.
   const right=new THREE.Vector3(-heading.z,0,heading.x);
   for(const sign of [1,-1]){const alt=p.clone().addScaledVector(heading,.25*speed*dt).addScaledVector(right,sign*.88*speed*dt);
    if(walkSafe(p,alt,heading,{probe:true})==null&&walkSafe(p,alt,heading)==null){bird.position.copy(alt);lastFree=grounded(alt);misses=0;return true;}}
   misses+=dt;if(misses>2.1)beginReturn(false);return false;
  }
  bird.position.copy(q);lastFree=grounded(q);misses=0;return true;
 }
 const targetPoint=t=>t?.state?.group?.position??t?.position;
 const strikeAt=38/30,diveDuration=2.6;
 function actualTalon(){bird.updateMatrixWorld(true);const points=feet.map(b=>b.getWorldPosition(new THREE.Vector3()));return points.length?points:null;}
 function contactAt(t){const body=targetPoint(t);if(!body)return null;const q=(typeof t.chest==='function'?t.chest():t.chest)??body.clone().add(new THREE.Vector3(0,.95,0));return q;}
 function startSwoop(t,mode='near'){target=t;const q=targetPoint(t);attack={hit:false,origin:bird.position.clone(),p:q?.clone(),direction:getDirection(q.clone().sub(bird.position)),mode,previous:null};transition('swooping');play('dive',.10,1.34,true);if(mode==='near'&&activeAction)activeAction.time=.86;}
 function beginCircle(t){target=t;const q=targetPoint(t);const radial=getDirection(bird.position.clone().sub(q));orbit={angle:Math.atan2(radial.x,radial.z),age:0};transition('circling');play('fly',.18,1.32);}
 function hideWind(){if(wind)wind.forEach(g=>g.visible=false);}
 function wingWind(dt){if(!bird||!activeAction||!vulnerableState.has(state)||activeAction.getClip().name.toLowerCase()!=='fly'){hideWind();return;}const phase=activeAction.time/Math.max(.1,activeAction.getClip().duration),p=((phase+.75)%1)/.42;if(p>=1){hideWind();return;}
  if(!wind){wind=Array.from({length:4},()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(19*3),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xdfedff,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));l.frustumCulled=false;scene.add(l);return l;});}
  wind.forEach((g,i)=>{const side=i%2?1:-1,a=g.geometry.attributes.position;for(let k=0;k<19;k++){const u=k/18-.5;const v=new THREE.Vector3(side*(.9+p*1.2)+u*(1+p),-.15-p*.52-(i>1?.25:0),-.18-.55*u*u-p*.92).applyAxisAngle(up,bird.rotation.y).add(bird.position);a.setXYZ(k,v.x,v.y,v.z);}a.needsUpdate=true;g.material.opacity=.19*(1-p);g.visible=true;});
 }
 function strikeContact(t,at){const q=contactAt(t),pts=actualTalon();if(!q||!pts||!targetVisible(t))return null;
  const last=attack.previous??pts;let best=null,bestD=Infinity;
  if(t.circleProxy&&t.circleCenter&&Number.isFinite(t.circleRadius)){
   // The protected target is the actual vertical cylinder, not the mage's
   // chest. Sample the native talons along their continuous authored sweep.
   for(let i=0;i<pts.length;i++){for(let j=0;j<=8;j++){const p=last[i].clone().lerp(pts[i],j/8);const d=Math.max(0,Math.hypot(p.x-t.circleCenter.x,p.z-t.circleCenter.z)-t.circleRadius);if(d<bestD){bestD=d;best=p;}}}attack.previous=pts;
   lastContact={mode:attack.mode,distance:bestD,time:at,point:best?.toArray(),aim:q.toArray(),barrier:true};
   return bestD<=.42&&pointClear(best,.04,.12,t.state?.collider)?best:null;
  }
  for(let i=0;i<pts.length;i++){const seg=pts[i].clone().sub(last[i]),l=seg.lengthSq(),k=l?clamp(q.clone().sub(last[i]).dot(seg)/l,0,1):0,p=last[i].clone().addScaledVector(seg,k);const d=p.distanceTo(q);if(d<bestD){bestD=d;best=p;}}attack.previous=pts;
  lastContact={mode:attack.mode,distance:bestD,time:at,point:best?.toArray(),aim:q.toArray()};if(bestD>.53||!pointClear(best,.04,.12,t.state?.collider))return null;let clear=true;for(let i=1;i<4;i++){const p=best.clone().lerp(q,i/4);if(!pointClear(p,.04,.10,t.state?.collider)){clear=false;break;}}return clear?best:null;
 }
 let hitMotion=null;
 function meleeZones(){if(!bird)return [];bird.updateMatrixWorld(true);const chest=bodyCenter?.getWorldPosition(new THREE.Vector3())??bird.position.clone();return [{id:'body',point:chest,radius:.30},...meleeBones.map(z=>({id:z.bone.name,point:z.bone.getWorldPosition(new THREE.Vector3()),radius:z.radius}))];}
 function receiveHit({attacker,zone:where,reach,kind='melee',source,familiarLimb=false}={}){
  if(!bird||!vulnerableState.has(state)||hitGrace>0||!attacker||where!==zone||!Number.isFinite(reach)||reach<0)return false;
  const chest=bodyCenter?.getWorldPosition(new THREE.Vector3())??bird.position;if(familiarLimb&&kind==='melee'){if(!meleeZones().some(z=>attacker.distanceTo(z.point)<=z.radius+.15))return false;}
  else if((kind==='melee'&&Math.abs(attacker.y-chest.y)>.64)||Math.hypot(attacker.x-chest.x,attacker.z-chest.z)>reach+.35)return false;
  health=Math.max(0,health-1);hitGrace=.55;hitVisual?.trigger(attacker);
  target=null;attack=null;const direction=bird.position.clone().sub(source??attacker).setY(0);if(direction.lengthSq()<1e-6)direction.copy(heading).negate();direction.normalize();
  hitMotion={start:bird.position.clone(),startChest:chest.y,direction,dead:health<=0,physical:kind==='melee',duration:health<=0?1.28:.70};
  if(health<=0){message('O milhafre perdeu a vitalidade. O cajado retorna à mão.');returnToHand=true;transition('knocked-down');play('death',.08,2.5/1.28,true);}
  else {transition('recoiling');play('hit',.08,.6/.70,true);message('O milhafre foi atingido · vitalidade '+health+'/'+MAX_HEALTH);}return true;
 }
 function step(dt,player,forward,where){
  if(state==='idle')return;
  if(where!==zone&&state!=='returning-to-hand'){
   if(state==='transforming-back')returnToHand=true;
   else if(state==='staff-dropped'){removePickup();staff.visible=false;transition('returning-to-hand');}
   else beginReturn(true);
  }
  stateTime+=dt;elapsed+=dt;cooldown=Math.max(0,cooldown-dt);hitGrace=Math.max(0,hitGrace-dt);
  if(state==='returning-to-hand'){finishHand();return;}
  if(state==='staff-dropped')return;
  if(state!=='transforming-back')mixer?.update(dt);wingWind(dt);
  if(bird)hitVisual?.update(dt,health,duel&&vulnerableState.has(state));
  if(state==='recoiling'||state==='knocked-down'){
   if(hitMotion&&bird){const u=clamp(stateTime/hitMotion.duration,0,1),p=hitMotion.start.clone().addScaledVector(hitMotion.direction,(hitMotion.physical?.48:.22)*(1-(1-u)**2));
    const desiredY=hitMotion.startChest+(floor+(hitMotion.dead?.32:.72)-hitMotion.startChest)*u*u;
    const actual=bodyCenter?.getWorldPosition(new THREE.Vector3())??bird.position;
    p.y=bird.position.y+desiredY-actual.y;
    const candidate=new THREE.Vector3(p.x,desiredY,p.z);if(pointClear(candidate,.26,.36)&&onDuelMotion(bird.position,candidate,{probe:true})==null){bird.position.copy(p);}else bird.position.y=p.y;const evicted=duel&&onCircleEvict(bird.position);if(evicted){bird.position.copy(evicted);hitMotion.start.copy(evicted);}}
   if(state==='knocked-down'&&stateTime>=1.32){hitMotion=null;transition('transforming-back');}
   else if(state==='recoiling'&&stateTime>=.72){hitMotion=null;bird.position.y=floor+1.5*scale;transition('taking-off');play('takeoff',.08,1.75,true);}
   return;
  }
  if(state==='taking-off'){const q=duel&&onCircleEvict(bird.position);if(q)bird.position.copy(q);if(stateTime>=1.18){transition('hunting');play('fly',.14);}return;}
  if(duel&&bird&&vulnerableState.has(state)){const q=onCircleEvict(bird.position);if(q){bird.position.copy(q);lastFree=grounded(q);passes=0;target=null;attack=null;transition('hunting');play('fly',.12);}}
  if(elapsed>MAX_ACTIVE&&vulnerableState.has(state)){beginReturn(false);return;}
  if(state==='staff-flight'){
   const before=flight.time,sample=sampleStaffThrowArc(flight.arc,before+dt),advance=sample.t-before;flight.time=sample.t;
   const p=flight.position.clone();p.x+=flight.velocity.x*advance;p.z+=flight.velocity.z*advance;p.y=sample.y;flight.velocity.y=sample.vy;
   const legal=walkSafe(flight.position,p,heading,{probe:true,wing:false});
   if(legal==='return'){beginReturn(true);return;}
   if(legal==='wall'){flight.velocity.x=flight.velocity.z=0;p.x=flight.position.x;p.z=flight.position.z;}
   flight.position.copy(p);lastFree=grounded(p);staff.position.copy(p);
   if(flight.velocity.lengthSq()>.01)shaftAim.align(staff,flight.velocity);
   if(!bird&&crossedStaffThrowApex(flight.arc,before,flight.time)&&birdClear(p,heading)&&p.y>floor+.35){attach(p);flight.morphAt=flight.arc.apexTime;reveal.value=0;message('O cajado se transforma no milhafre gigante em pleno voo.');}
   if(bird){const progress=smooth(flight.time-flight.morphAt,0,.30);bird.position.copy(p);reveal.value=progress;staffReveal.value=1-smooth(progress,.10,.75);staff.visible=progress<.80;pulse(p,progress,1.48);
    // The two forms share the descending ballistic sample. Transition while
    // still airborne only after full dissolve; no stationary materialization.
    if(progress>=1){staff.visible=false;reveal.value=1;flight=null;hideVfx();transition('hunting');}
   }else {pulse(p,clamp(flight.time/.8,.02,.94),.30);if(sample.landed)placePickup(lastFree);}
   return;
  }
  if(state==='hunting'||state==='hovering'){
   if(duel&&court(bird.position,bird.position,true)==='return'){beginReturn(true);return;}
   target=nearest(bird.position);
   if(target){noTarget=0;if(state!=='hunting')transition('hunting');const q=targetPoint(target),contact=contactAt(target),dist=Math.hypot(q.x-bird.position.x,q.z-bird.position.z);
    if(passes>=2&&cooldown<=0){beginCircle(target);return;}
    const goal=q.clone().addScaledVector(getDirection(bird.position.clone().sub(q)),1.65);goal.y=contact.y+.43;
    if(dist<=1.98&&Math.abs(goal.y-bird.position.y)<.85&&cooldown<=0){startSwoop(target,'near');return;}
    moveTo(goal,dt,10.2);if(dist<2.1){setHeading(getDirection(q.clone().sub(bird.position)));}play('fly');
   }else{
    noTarget+=dt;if(state!=='hovering')transition('hovering');play('fly');if(noTarget>=7){beginReturn(false);return;}
    const p=bird.position.clone();p.y=floor+1.65+Math.sin(noTarget*3.2)*.10;moveTo(p,dt,1.4);
   }return;
  }
  if(state==='circling'){
   const q=targetPoint(target),contact=contactAt(target);if(!q||!targetVisible(target)){passes=0;transition('hunting');return;}
   orbit.age+=dt;orbit.angle+=dt*1.45;const radius=5.8,goal=q.clone().add(new THREE.Vector3(Math.sin(orbit.angle)*radius,0,Math.cos(orbit.angle)*radius));goal.y=contact.y+3.0;
   moveTo(goal,dt,12.5);if(state!=='circling')return;
   if(orbit.age>=2.5&&Math.hypot(q.x-bird.position.x,q.z-bird.position.z)>=3.2){startSwoop(target,'pass');return;}
   if(orbit.age>4.6){passes=0;transition('hunting');}return;
  }
  if(state==='swooping'){
   const q=targetPoint(target),aim=contactAt(target);if(!q||!aim||!targetVisible(target)){passes=0;attack=null;transition('hunting');return;}
   const time=activeAction?.time??0,near=attack.mode==='near',u=clamp((time-(near?.86:0))/(strikeAt-(near?.86:0)),0,1),d=getDirection(q.clone().sub(bird.position),attack.direction);
   // Fit native talons to the actual chest at the source's Strike mark. Only
   // translation changes; original neck, feet and wing rotations stay native.
   const pts=actualTalon();const center=pts?.reduce((acc,p)=>acc.add(p),new THREE.Vector3()).multiplyScalar(1/Math.max(1,pts?.length??1));
   let goal;
   if(time<=strikeAt+.10){goal=bird.position.clone();if(center)goal.add(aim.clone().sub(center).multiplyScalar(Math.min(1,.2+u*.8)));else goal.copy(aim);goal.y=clamp(goal.y,floor+.25,aim.y+4.2);if(!near&&time<strikeAt-.35)attack.direction.copy(d);setHeading(attack.direction);moveTo(goal,dt,near?15:16.5,true);}
   else if(near){goal=q.clone().addScaledVector(attack.direction,-1.7);goal.y=aim.y+.65;setHeading(attack.direction);moveTo(goal,dt,10.3,true);}
   else{goal=bird.position.clone().addScaledVector(attack.direction,12.3*dt);goal.y=aim.y+3.4;setHeading(attack.direction);moveTo(goal,dt,14.2,true);}
   if(state!=='swooping')return;
   if(!attack.hit&&time>=strikeAt-.17&&time<=strikeAt+.20){const p=strikeContact(target,time);if(p){attack.hit=true;message(attackTarget(target.state??target,heading.clone(),bodyCenter?.getWorldPosition(new THREE.Vector3())??p));}}
   if(time>=strikeAt+.25&&!attack.hit)attack.previous=null;
   if((near&&time>=1.86)||(!near&&time>=diveDuration-.04)){passes=near?passes+1:2;cooldown=near?.75:.15;attack=null;transition('hunting');play('fly',.18);if(!near)beginCircle(target);}return;
  }
  if(state==='transforming-back'){
   const p=smooth(stateTime,0,.72);reveal.value=1-p;pulse(bird.position,p,1.1);
   if(!returnToHand){
    const q=bird.position.clone();q.y=Math.max(floor+.12,q.y-dt*1.8);if(birdClear(q,heading))bird.position.copy(q);
   }
   if(p>=1){const last=lastFree??grounded(bird.position);discardBird();hideVfx();if(returnToHand){staff.visible=false;transition('returning-to-hand');}else placePickup(last);}
  }
 }
 function update(dt,p,forward,where){
  if(disposed||!Number.isFinite(dt)||dt<=0)return;
  // Stable collision and contact timing at phone and slower browser framerates.
  const capped=Math.min(dt,.16);let remaining=capped;
  while(remaining>1e-6){const x=Math.min(NUMBER_STEPS,remaining);step(x,p,forward,where);remaining-=x;}
 }
 return {summon,prepare,update,receiveHit,reset(){if(state!=='idle'){staffReveal.value=1;if(staff){staff.visible=true;onPickup();}reset();return true;}return false;},recall:({toHand=false}={})=>beginReturn(toHand),
  combatPosition(where){return bird&&where===zone&&vulnerableState.has(state)?bird.position.clone():null;},
  combatTarget(where){if(!duel||!bird||where!==zone||!vulnerableState.has(state)||health<=0)return null;
    const chest=bodyCenter?.getWorldPosition(new THREE.Vector3())??bird.position.clone().add(new THREE.Vector3(0,.38,0));
    return {id:'kite-'+summonSerial,kind:'kite',familiarForm:'giant-kite',position:chest.clone().setY(Math.max(floor,chest.y-.36)),chest,radius:.48,height:.72,contactRadius:.30,contactZones:meleeZones(),health,maxHealth:MAX_HEALTH,engaged:Boolean(target?.waltDuel&&['hunting','swooping','circling'].includes(state)),receiveHit};},
  get pickupInteractable(){return state==='staff-dropped'?pickup:null;},
  get status(){return {state,health,maxHealth:MAX_HEALTH,loadState,loadError,modelUrl:assetUrl,credit:CREDIT,lastContact,attackMode:attack?.mode??null,passes,wingspan:GIANT_KITE_WINGSPAN,zone,clip:activeAction?.getClip().name??null,visible:Boolean(bird),position:bird?.position.clone()??null,flight:flight?{elapsed:flight.time,apex:flight.arc.apexTime,morphAt:flight.morphAt,position:flight.position.toArray(),shaft:shaftAim.measure(staff,flight.velocity)}:null};},
  get active(){return state!=='idle'&&state!=='staff-dropped';},
  dispose(){disposed=true;staffReveal.value=1;buffer?.dispose();removePickup();discardBird();hideVfx();if(wind){for(const g of wind){scene.remove(g);g.geometry.dispose();g.material.dispose();}wind=null;}if(motes){scene.remove(motes.obj);motes.geometry.dispose();motes.material.dispose();}if(staff&&state!=='idle')onPickup();disposeSource(source);source=null;}
 };
}
