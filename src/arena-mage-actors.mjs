import {buildCrocodileRider} from './crocodile-rider.mjs?v=cdv-unified-20261231-85';
import {isDivineFlight,loadDivineWings,createDivineWings,DIVINE_WING_SPAN} from './divine-flight-wings.mjs?v=cdv-unified-20261231-84';
import {ANIMAL_AMULET_CLIP,ANIMAL_AMULET_STAFF_CLIP,buildAnimalAmuletThrow} from './animal-amulet-throw.mjs';
import {buildChalkClip} from './chalk-ritual.mjs?v=cdv-unified-20270102-91';
import {createDrainHover} from './mage-drain-hover.mjs?v=cdv-unified-20261231-79';
import {AIR_BASIC_CLIP,AIR_BASIC_STAFF_CLIP,buildAirTripleGust,buildAirStaffGust} from './air-basic-attack.mjs?v=cdv-unified-20261231-79';
import {buildLmunWrap} from './mage-lmun-wrap.mjs';
import {buildDuatSummonClips} from './duat-summon-motion.mjs';
import {isAir,hovering,beginAirHover,advanceAirHover,loadAirWind,createAirWind,AIR_FLIGHT_SPEED,LIFT,LAND} from './air-hover.mjs?v=cdv-unified-20261231-84';
import {buildSolarCometClip} from './mage-solar-comet.mjs';
// Arena shared actor locomotion and animation.
// Every role uses the same original Tripo-derived male mage asset; LOD meshes,
// textures and materials are shared, while skeletons and mixers are distinct.
import {createQuakeBraceGesture,buildZ5Upper,Z5_MAP} from './quake-brace-gesture.mjs?v=cdv-unified-20261231-79';
import {createArticulatedHands,removeRigidHandTriangles} from './mage-articulated-hands.mjs?v=cdv-unified-20261231-79';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {motionMarker} from './mage-motion-markers.mjs?v=cdv-unified-20261231-79';
import {retimeActionClip} from './mage-action-timing.mjs';
import {alignMageShoulders} from './mage-shoulder-posture.mjs?v=cdv-unified-20261231-79';
import {alignMageNeck} from './mage-neck-posture.mjs?v=cdv-unified-20261231-79';
import {buildWaxPlaceClip} from './wax-place-clip.mjs?v=cdv-unified-20261231-79';
import {createLightningShockReaction} from './lightning-shock-reaction.mjs?v=cdv-unified-20261231-79';
import {buildDrainClip} from './mage-drain-clip.mjs';
import {buildAvatarGroundClips} from './mage-avatar-ground-clips.mjs';
import {buildDoubleJumpClips,DOUBLE_JUMP_FLIP_DURATION} from './mage-doublejump-clip.mjs?v=cdv-unified-20261231-79';
import {createDoubleJumpMotionTrail} from './double-jump-motion-trail.mjs';
import {createJumpGroundDust} from './jump-ground-dust.mjs';
import {buildEarthTripleThrow,EARTH_THROW_CLIP} from './mage-earth-triple-throw.mjs?v=cdv-unified-20261231-79';
import {buildCarterSprint,buildCarterStaffSprint} from './carter-sprint.mjs?v=cdv-unified-20261231-79';
import {continuousNativeRun,HUMAN_RUN,HUMAN_RUN_STAFF,HUMAN_RUN_SPEED,HUMAN_RUN_STRIDE_PACE} from './mage-native-run.mjs?v=cdv-unified-20261231-79';
import {groundedMageSpeed,groundedStrideRate,combatMotionTuning} from './combat-mage-pace.mjs?v=cdv-unified-20261231-83';
import {analogMovement,fluidYaw,secondFlightPlan,secondFlightAt,flipNativePhase} from './movement-fluidity.mjs?v=cdv-unified-20261231-79';
const assetURL=new URL('../assets/models/casadavida-mage/cdv-mage-v2-lod.glb?v=cdv-unified-20261231-79',import.meta.url).href;
// Approved Mesh2Motion Push retarget, selected B only. The full braced pose is used
// while stationary, and the upper-body-only layer follows real grounded running.
const windMotionURL=new URL('../assets/animations/cdv-wind-resistance-push.json?v=cdv-unified-20261231-79',import.meta.url).href;
const STORM_WALK_SCALE=.76;
const exp=(rate,dt)=>1-Math.exp(-rate*dt);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const normAngle=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
// Uniform time compression of the second jump preserves its ballistic apex.
const JUMP_GRAVITY=11.2,SECOND_JUMP_RATE=1.28;

export async function createMageActors(T,{scene,stages,match,asset=assetURL,onProgress=()=>{},playBounds=null,colliders=[]}){
  const localId=match.multiplayer?.localId??'player',human=id=>!!match.multiplayer||id==='player';
  const profiles=[match.player,...match.rivals,match.ally].filter(Boolean);
  const airEnabled=profiles.some(meta=>isAir({meta})),divineEnabled=profiles.some(meta=>isDivineFlight({meta})),flightEnabled=airEnabled||divineEnabled;
  const animalRiderEnabled=profiles.some(m=>m.classId==='animal-charmer');
  const necroEnabled=[match.player,...match.rivals,match.ally].filter(Boolean).some(m=>m.classId==='necromancy');
  const classBasicEnabled=[match.player,...match.rivals,match.ally].filter(Boolean).some(m=>['necromancy','amulet-maker'].includes(m.classId)||m.classId==='elemental'&&['fire','water'].includes(m.elementId));
  const earthEnabled=[match.player,...match.rivals,match.ally].filter(Boolean).some(m=>m.classId==='elemental'&&m.elementId==='earth');
  const [gltf,windData,shockData,hadiData,stormData,channelData,weaponGuardData,firePrisonData,amaxBlastData,z5Data,earthHitData,stompData,fistData,shadowPrisonData,comboData,airLift,airLoop,airForward,airTex,lmunData,drainHoverData,chalkData,divineWingsData]=await Promise.all([
    new GLTFLoader().loadAsync(asset,e=>onProgress({phase:'mage-download',loaded:e.loaded,total:e.total||null})),
    fetch(windMotionURL).then(response=>{if(!response.ok)throw Error('Wind resistance motion unavailable');return response.json();}),
    fetch(new URL('../assets/animations/cdv-lightning-shakeoff.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Shock animation unavailable');return r.json();}),
    fetch(new URL('../assets/animations/cdv-hadi-knockdown.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('HA-DI recovery unavailable');return r.json();}),
    fetch(new URL('../assets/animations/cdv-storm-h-approved.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Storm H animation unavailable');return r.json();}),
    fetch(new URL('../assets/animations/cdv-lightning-channel-legs.json?v=cdv-unified-20261231-79',import.meta.url)).then(r=>{if(!r.ok)throw Error('Lightning channel animation unavailable');return r.json();}),
    fetch(new URL('../assets/animations/cdv-weapon-guard-low.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Weapon guard animation unavailable');return r.json();}),
    fetch(new URL('../assets/animations/cdv-fire-prison-raise.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Fire prison animation unavailable');return r.json();}),
    fetch(new URL('../assets/animations/cdv-amax-two-hand-blast.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Amax two-hand animation unavailable');return r.json();}),
    fetch(new URL('../assets/animations/elemental-z5-upper.ara-pack.json?v=cdv-unified-20261231-79',import.meta.url)).then(r=>{if(!r.ok)throw Error('Z5 balance animation unavailable');return r.json();}),
    earthEnabled?fetch(new URL('../assets/animations/cdv-earth-basic-hit-chest.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Earth hit animation unavailable');return r.json();}):Promise.resolve(null),
    fetch(new URL('../assets/animations/cdv-avatar-ground-stomp.json',import.meta.url)).then(r=>r.json()),
    fetch(new URL('../assets/animations/cdv-avatar-ground-fist.json',import.meta.url)).then(r=>r.json()),
    fetch(new URL('../assets/animations/cdv-shadow-prison-hit-stomach.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Shadow restraint reaction unavailable');return r.json();}),
    fetch(new URL('../assets/animations/cdv-carter-melee-combo.json',import.meta.url)).then(r=>r.json()),
    flightEnabled?fetch(new URL('../assets/animations/cdv-air-hover-lift.json',import.meta.url)).then(r=>r.json()):null,
    flightEnabled?fetch(new URL('../assets/animations/cdv-air-hover-loop.json',import.meta.url)).then(r=>r.json()):null,
    flightEnabled?fetch(new URL('../assets/animations/cdv-air-hover-forward.json',import.meta.url)).then(r=>r.json()):null,
    airEnabled?loadAirWind(T):null,
    fetch(new URL('../assets/animations/cdv-lmun-wrap-shabti.ara-pack.json',import.meta.url)).then(r=>r.json()),
    necroEnabled?fetch(new URL('../assets/animations/cdv-drain-hover-legs.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Drain hover legs unavailable');return r.json();}):null,
    fetch(new URL('../assets/animations/cdv-chalk-crouch.json',import.meta.url)).then(r=>r.json()),
    divineEnabled?loadDivineWings(T):null
  ]);
  const ninjaEnabled=profiles.some(meta=>meta.classId==='combat');
  const ninjaClips=ninjaEnabled?await Promise.all(['unarmed','sword'].map(k=>fetch(new URL('../assets/animations/cdv-combat-ninja-'+k+'.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Combat motion unavailable');return r.json();}))):[];
  onProgress({phase:'mage-ninja-motion'});
  const windClip=T.AnimationClip.parse(windData);windClip.name='WindResistanceB';
  const windUpper=new T.AnimationClip('WindResistanceBUpper',windClip.duration,windClip.tracks.filter(t=>/^(?:spine|neck|head|clavicle|upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)/.test(t.name)).map(t=>t.clone()));
  const clips=new Map(gltf.animations.map(c=>[c.name,c]));
  for(const data of ninjaClips){const clip=T.AnimationClip.parse(data);clips.set(clip.name,clip);}
  const z5Upper=buildZ5Upper(T,gltf.scene,z5Data);
  const quakeIdle=(clips.get('Idle')??clips.get('BattleIdle')).clone();quakeIdle.name='QuakeBalance';clips.set(quakeIdle.name,quakeIdle);
  if(earthEnabled||airEnabled||classBasicEnabled)clips.set(EARTH_THROW_CLIP,buildEarthTripleThrow(T,gltf.scene,clips,cloneSkeleton));
  if(earthEnabled){const earthHit=T.AnimationClip.parse(earthHitData);earthHit.name='EarthBasicHit';clips.set(earthHit.name,earthHit);}
  const stomp=T.AnimationClip.parse(stompData);clips.set(stomp.name,stomp);
  const amaxBlast=T.AnimationClip.parse(amaxBlastData);amaxBlast.name='AmaxTwoHandBlast';clips.set(amaxBlast.name,amaxBlast);if(earthEnabled||airEnabled||classBasicEnabled)clips.set(AIR_BASIC_CLIP,buildAirTripleGust(T,clips.get(EARTH_THROW_CLIP)));clips.set(AIR_BASIC_STAFF_CLIP,buildAirStaffGust(T,clips.get('AttackSword')));
  // Approved B: complete Mesh2Motion Idle Sword clip, fitted to all 66 bones.
  const weaponGuard=T.AnimationClip.parse(weaponGuardData);clips.set('WeaponGuardLow',weaponGuard);
  if([match.player,...match.rivals,match.ally].some(x=>x?.classId==='amulet-maker')){const donor=clips.get(EARTH_THROW_CLIP);clips.set(ANIMAL_AMULET_CLIP,buildAnimalAmuletThrow(T,donor,false));clips.set(ANIMAL_AMULET_STAFF_CLIP,buildAnimalAmuletThrow(T,donor,true,weaponGuard));}
  clips.set(windClip.name,windClip);
  clips.set('DrainCast',buildDrainClip(T));
  const combo=T.AnimationClip.parse(comboData);combo.name='AttackCombo';clips.set(combo.name,combo);
  if((match.multiplayer?necroEnabled:match.player.classId==='necromancy'))for(const c of buildDuatSummonClips(T,gltf.scene,clips,cloneSkeleton))clips.set(c.name,c);
  const native=clips.get('Run');if(!native)throw Error('Native fitted run unavailable');
  clips.set('Run',continuousNativeRun(T,native)); // retained for Shabti contact approach
  const bank=buildCarterSprint(T,gltf.scene,{authored:true});
  clips.set(HUMAN_RUN,bank);clips.set(HUMAN_RUN_STAFF,buildCarterStaffSprint(T,gltf.scene,bank));
  for(const clip of [...buildAvatarGroundClips(T),...buildDoubleJumpClips(T)])clips.set(clip.name,clip);
  const fist=T.AnimationClip.parse(fistData);clips.set(fist.name,fist);
  for(const [name,clip] of clips)clips.set(name,retimeActionClip(clip));
  const lmunClip=buildLmunWrap(T,gltf.scene,lmunData,clips.get('BattleIdle')??clips.get('Idle'));clips.set(lmunClip.name,lmunClip);
  const lightningChannel=T.AnimationClip.parse(channelData);lightningChannel.name='LightningDoubleMirrored';clips.set(lightningChannel.name,lightningChannel);
  const waxPlace=buildWaxPlaceClip(T,clips.get('GroundCast'),motionMarker('GroundCast','release'));if(waxPlace)clips.set('WaxPlace',waxPlace);
  clips.set('ChalkDraw',buildChalkClip(T,clips.get('GroundCast'),motionMarker('GroundCast','release'),chalkData));
  for(const id of ['Idle',HUMAN_RUN,'Jump'])if(!clips.has(id))throw Error('Missing movement clip '+id);
  for(const [name,clip] of clips)if(!name.startsWith('AttackNinja'))clips.set(name,alignMageShoulders(T,alignMageNeck(T,clip)));
  if(animalRiderEnabled)clips.set('CrocRider',buildCrocodileRider(T,gltf.scene,clips.get('BattleIdle')??clips.get('Idle')));
  const shockClip=T.AnimationClip.parse(shockData);shockClip.name='LightningShockC';clips.set(shockClip.name,shockClip);const hadiClip=T.AnimationClip.parse(hadiData);clips.set(hadiClip.name,hadiClip);const stormClip=T.AnimationClip.parse(stormData);clips.set(stormClip.name,stormClip);const firePrisonClip=T.AnimationClip.parse(firePrisonData);clips.set(firePrisonClip.name,firePrisonClip);if(clips.has('ThrowStaff'))clips.set('SolarCometCast',alignMageShoulders(T,buildSolarCometClip(T,firePrisonClip,clips.get('ThrowStaff'))));const struggleClip=T.AnimationClip.parse(shadowPrisonData);
  if(flightEnabled){for(const [name,data] of [['AirLift',airLift],['AirHover',airLoop],['AirForward',airForward]]){const c=T.AnimationClip.parse(data);c.name=name;clips.set(name,alignMageShoulders(T,alignMageNeck(T,c)));}}
  const drainHoverClip=drainHoverData?T.AnimationClip.parse(drainHoverData):null;
  removeRigidHandTriangles(T,gltf.scene);
  const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const jumpDust=await createJumpGroundDust(T,{scene,mobile:touch});
  let roles=[{id:'player',meta:match.player,team:'ally'},{id:'rival1',meta:match.rivals[0],team:'rival'},{id:'ally',meta:match.ally,team:'ally'},{id:'rival2',meta:match.rivals[1],team:'rival'}];
  if(match.mode==='ffa3')roles=roles.filter(r=>r.id!=='ally').map(r=>({...r,team:r.id}));
  const actors=stages.map((r,i)=>{
    const role=roles[i],group=new T.Group();group.name='Mage · '+role.id;
    const model=cloneSkeleton(gltf.scene),rigs=[];let high=null,low=null;
    model.traverse(n=>{
      if(!n.isSkinnedMesh)return;rigs.push(n);
      n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;
      if(/LOD0/i.test(n.name))high=n;if(/LOD1/i.test(n.name))low=n;
    });
    if(!high||!low)throw Error('Expected both actor LODs');
    low.visible=false;const verticalSurface=new T.Group();verticalSurface.add(model);group.add(verticalSurface);
    group.position.set(r.center.x,r.center.y,r.center.z);
    group.rotation.y=match.mode==='ffa3'?Math.atan2(-26.05-r.center.x,-1.43-r.center.z):role.team==='ally'?Math.PI:0;scene.add(group);
    const mixer=new T.AnimationMixer(model),actions=new Map();
    for(const [name,clip] of clips){
      const action=mixer.clipAction(clip);if(name.startsWith('DuatTear')||name==='AirLift'||name.startsWith('Jump')||name==='Hit'||name==='LightningShockC'||name==='HaDiKnockdown'||name==='StormCast'||name===EARTH_THROW_CLIP||name===AIR_BASIC_CLIP||name===AIR_BASIC_STAFF_CLIP||name===ANIMAL_AMULET_CLIP||name===ANIMAL_AMULET_STAFF_CLIP||name==='EarthBasicHit'||name==='FirePrisonRaise'||name==='SolarCometCast'||name.startsWith('Attack')||name==='Ward'||name==='GroundCast'||name==='WaxPlace'||name==='ThrowStaff'||name==='AvatarCharge'||name.startsWith('AvatarGround')||name==='DoubleJumpFlip'||name==='LmunWrapShabti'||name==='DrainCast'||name==='LightningDoubleMirrored'||name==='Cast'||name==='Cast_Enter'||name==='Cast_Exit'){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;}actions.set(name,action);
    }
    // Approved A: Fighting Idle is the existing bank's fitted BattleIdle clip.
    // All classes share the same hands-free guard; a held staff overrides it on equip.
    const idleClip=actions.has('BattleIdle')?'BattleIdle':'Idle';
    const idle=actions.get(idleClip);idle.reset().play();mixer.update(.45+i*.31);
    const a={...role,group,model,verticalSurface,high,low,mixer,actions,idleClip,current:idleClip,active:idle,lod:0,sleepTime:0,visible:true,ground:r.center.y,movedThisStep:false,runPace:0,runCycleRate:0,runActive:false,runQuiet:0,runPhase:0,runInactive:Infinity,turnVelocity:0,faceFrame:-1,lock:0,allowMovement:false,onActionComplete:null,autoIdle:true,constraint:{movement:false,jump:false,center:null,radius:null},jumpState:{remaining:2,grounded:true,height:0,velocity:0,flipTime:0,flipDuration:0,flipNativeTime:0,flipPlan:null,landingHold:0,lastFlipLanding:null,onChange:null}};
    a.hands=createArticulatedHands(T,a);
    if(role.meta.classId==='necromancy'&&drainHoverClip)a.drainHover=createDrainHover(T,a,drainHoverClip,{reduced:reduceMotion});
    if(isAir(a)||isDivineFlight(a)){a.verticalSurface.rotation.order='YXZ';if(isAir(a))a.airWind=createAirWind(T,group,airTex,{reduced:reduceMotion,variant:'D'});else a.divineWings=createDivineWings(T,a,divineWingsData,{reduced:reduceMotion});a.airFlight={weight:0,phase:0,heading:0,tracks:clips.get('AirForward').tracks.flatMap(t=>{const [name,prop]=t.name.split('.');if(prop!=='quaternion'||! /^(pelvis|spine_0[123]|neck_01|head|clavicle_[lr]|upperarm_[lr]|lowerarm_[lr]|hand_[lr]|thigh_[lr]|calf_[lr]|foot_[lr]|ball_[lr])$/.test(name))return [];const node=model.getObjectByName(name);return node?[{node,interp:t.createInterpolant(),factor:/^(clavicle|upperarm|lowerarm|hand)/.test(name)?.94:/^(neck|head)/.test(name)?.52:.73}]:[];})};a.hoverLegs=clips.get('AirHover').tracks.flatMap(t=>{const [name,prop]=t.name.split('.');if(prop!=='quaternion'||! /^(pelvis|thigh_[lr]|calf_[lr]|foot_[lr]|ball_[lr])$/.test(name))return [];const node=model.getObjectByName(name);return node?[{node,interp:t.createInterpolant()}]:[];});}
    a.quakeBrace=createQuakeBraceGesture(T,{findBone:name=>model.getObjectByName(Z5_MAP[name]),bodyForward:()=>new T.Vector3(0,0,1).applyQuaternion(group.quaternion),upperClip:z5Upper});a.quakeAge=0;
    a.wind={active:false,upper:mixer.clipAction(windUpper),upperWeight:0,upperPlaying:false};
    a.shadowPrison={remaining:0,tasRemaining:0,duration:1.8,weight:0,age:0,pulse:0,saved:[],tracks:struggleClip.tracks.map(track=>({bone:model.getObjectByName(track.name.split('.')[0]),interp:track.createInterpolant()})).filter(x=>x.bone)};

    a.wind.upper.setLoop(T.LoopRepeat,Infinity);
    a.lightningShock=createLightningShockReaction(T,a,null,{reduced:reduceMotion});
    a.flipTrail=createDoubleJumpMotionTrail(T,{scene,source:a.low,mobile:touch,enabled:!reduceMotion});
    group.userData.cdvActorId=role.id;group.userData.classId=role.meta.classId;group.userData.maleBase=true;
    return a;
  });
  onProgress({phase:'mage-cloned',loaded:actors.length,total:actors.length});
  const frustum=new T.Frustum(),mat=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),2.0);let turnFrame=0;
  function play(actor,name,{fade=.18,restart=false,scale=1}={}){
    if(actor.current==='QuakeBalance'&&name!=='QuakeBalance'){actor.quakeBrace?.restore();actor.quakeAge=0;}
    const next=actor.actions.get(name);if(!next)return false;
    if(actor.jumpState?.flipTime>0&&actor.jumpState.flipTime<actor.jumpState.flipDuration&&name!=='DoubleJumpFlip'&&name!=='Hit')return false;
    if(actor.current===name&&!restart){next.setEffectiveTimeScale(scale);return true;}
    if(actor.active===next&&restart){next.stop().reset().setEffectiveWeight(1).setEffectiveTimeScale(scale).play();}
    else {next.reset().setEffectiveWeight(1).setEffectiveTimeScale(scale).play();if(actor.active)actor.active.crossFadeTo(next,fade,false);}
    actor.active=next;actor.current=name;return true;
  }
  function getActor(id){return actors.find(a=>a.id===id)??null;}
  function actionDuration(name){return clips.get(name)?.duration??0;}
  function setReady(actor,name){if(!actor.actions.has(name))return false;actor.idleClip=name;if(actor.lock<=0&&actor.jumpState.grounded)play(actor,name);return true;}
  function playAction(actor,name,{fade=.12,restart=true,scale=1,lockSeconds,allowMovement=false,movementCast=false,onComplete=null,autoIdle=true}={}){
    if(!actor||!clips.has(name)||!actor.jumpState.grounded&&actor.jumpState.flipTime>0&&actor.jumpState.flipTime<actor.jumpState.flipDuration&&name!=='Hit')return false;
    if(hovering(actor)&&actor.current==='AirHover')actor.jumpState.hover.posePhase=actor.active.time;
    if(!play(actor,name,{fade,restart,scale}))return false;
    actor.lock=Math.max(0,Number.isFinite(lockSeconds)?lockSeconds:actionDuration(name)/Math.max(.05,scale));
    actor.allowMovement=allowMovement;actor.movementCast=movementCast;actor.onActionComplete=onComplete;actor.autoIdle=autoIdle;return true;
  }
  function releaseShock(actor){if(actor.current==='LightningShockC'||actor.current==='LightningDoubleMirrored'){actor.lock=0;actor.movementCast=false;actor.allowMovement=false;play(actor,actor.idleClip,{fade:.10});return true;}return false;}
  function forward(actor,out=new T.Vector3()){return out.set(0,0,1).applyQuaternion(actor.group.quaternion).normalize();}
  function sampleActionAt(actor,name,time){
    if(!actor||actor.current!==name||!actor.active)return false;
    actor.familiarAimPose?.restore?.();actor.staffThrowPose?.restore?.();actor.amaxAimPose?.restore?.();actor.hadiHandPose?.restore?.();actor.frontalDischarge?.restore?.();actor.impactRecoil?.restore?.();
    actor.active.time=Math.max(0,Math.min(actor.active.getClip().duration,time));
    actor.mixer.update(0);movingCastPose(actor);airFlightPose(actor);actor.impactRecoil?.apply?.(0);actor.frontalDischarge?.apply?.();actor.hadiHandPose?.apply?.();actor.amaxAimPose?.apply?.();actor.familiarAimPose?.apply?.(time);actor.group.updateWorldMatrix(true,true);return true;
  }
  function socket(actor,boneName='hand_r'){const b=actor?.model.getObjectByName(boneName);return b?.isBone?b:null;}
  function worldSocket(actor,boneName='hand_r',offset=null){const b=socket(actor,boneName);if(!b)return null;actor.group.updateMatrixWorld(true);return offset?b.localToWorld(offset.clone()):b.getWorldPosition(new T.Vector3());}
  function face(actor,target,dt=1){const p=target?.group?.position??target?.position??target;if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;const a=actor.group.position,dx=p.x-a.x,dz=p.z-a.z;if(Math.hypot(dx,dz)<.001)return true;const yaw=Math.atan2(dx,dz);if(dt>=.25){actor.group.rotation.y+=normAngle(yaw-actor.group.rotation.y)*exp(18,dt);actor.turnVelocity=0;}else if(actor.faceFrame!==turnFrame){actor.faceFrame=turnFrame;const turn=fluidYaw(actor.group.rotation.y,yaw,actor.turnVelocity,dt*combatMotionTuning(actor.meta.classId,actor.avatarActive).turnDelta,combatMotionTuning(actor.meta.classId,actor.avatarActive).turn);actor.group.rotation.y=turn.yaw;actor.turnVelocity=turn.velocity;}return true;}
  function setStormWind(actor,active){
    if(!actor?.wind)return false;actor.wind.active=!!active;return true;
  }
  function setShadowPrisonStruggle(actor,remaining=0){
    if(!actor?.shadowPrison)return false;actor.shadowPrison.remaining=Math.max(0,remaining);return true;
  }
  function setTasStruggle(actor,remaining=0){if(!actor?.shadowPrison)return false;actor.shadowPrison.tasRemaining=Math.max(0,remaining);return true;}
  function restoreShadowPrison(a){const r=a.shadowPrison;if(!r)return;for(const [bone,q] of r.saved)bone.quaternion.copy(q);r.saved.length=0;}
  function stepShadowPrison(a){
    const r=a.shadowPrison;if(!r)return;
    // Use the existing licensed native Quaternius Hit Stomach reaction
    // clip as a continuously blended restraint struggle. It does not
    // replace or change the other shadow-prison / Sau animation.
    if(r.tasRemaining>0&&a.current===a.idleClip&&!a.lightningShock?.inspect().active){
      const age=2.2-r.tasRemaining,pulse=(Math.max(0,age-.08)% .69),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
      const weight=(.43+.47*Math.sin(Math.PI*Math.min(1,pulse/.6667)))*ease(age/.18)*ease(r.tasRemaining/.18);
      r.weight=weight;r.age=age;r.pulse=1+Math.floor(Math.max(0,age-.08)/.69);
      for(const {bone,interp} of r.tracks){r.saved.push([bone,bone.quaternion.clone()]);bone.quaternion.slerp(new T.Quaternion().fromArray(interp.evaluate(Math.min(.6666,pulse))),weight);}
      return;
    }
    const elapsed=r.duration-r.remaining;
    r.age=Math.max(0,Math.min(r.duration,elapsed));r.weight=0;r.pulse=0;
    // Upper body only. Native lower body and grounded constraint continue
    // unchanged; reaction never steals a cast, shield, hit or other action.
    if(r.remaining<=0||a.lock>0||!a.jumpState.grounded||a.current!==a.idleClip||a.lightningShock?.inspect().active||a.impactRecoil?.active)return;
    const first=r.age-.10,second=r.age-.90,local=first>=0&&first<=.67?first:second>=0&&second<=.67?second:null;if(local==null)return;
    const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
    const weight=.88*smooth(local/.09)*(1-smooth((local-.53)/.14));r.weight=weight;r.pulse=local===first?1:2;
    if(weight<=0)return;
    for(const {bone,interp} of r.tracks){r.saved.push([bone,bone.quaternion.clone()]);bone.quaternion.slerp(new T.Quaternion().fromArray(interp.evaluate(local)),weight);}
  }
  function stormSpeed(actor){return actor?.wind?.active&&actor.jumpState?.grounded?STORM_WALK_SCALE:1;}
  function setAvatarActive(actor,active){if(!actor)return;active=!!active;if(actor.avatarActive===active)return;
    actor.avatarActive=active;actor.runInactive=Infinity;actor.runPhase=0;
    // Never inherit the human sprint mixer rate when the body expands.
    actor.runCycleRate=0;actor.runPace=0;
  }
  const walkSpeed=actor=>(!actor?.avatarActive&&hovering(actor)?AIR_FLIGHT_SPEED:groundedMageSpeed(actor?.meta?.classId,actor?.avatarActive,HUMAN_RUN_SPEED))*stormSpeed(actor);
  function stormPoseEligible(actor){return !!actor.wind?.active&&actor.jumpState?.grounded&&!actor.jumpState.landingHold&&actor.lock<=0&&!actor.constraint?.movement&&!actor.lightningShock?.inspect().active&&!actor.impactRecoil?.active;}
  function stepWindLayer(actor,dt){
    const w=actor.wind;if(!w)return;
    const eligible=stormPoseEligible(actor)&&([HUMAN_RUN,HUMAN_RUN_STAFF].includes(actor.current));
    const level=eligible ? .92 : 0;
    if(actor.lock>0||!actor.jumpState.grounded||actor.lightningShock?.inspect().active||actor.impactRecoil?.active||actor.constraint?.movement){
      w.upperWeight=0;w.upper.stop();w.upperPlaying=false;return;
    }
    if(eligible&&!w.upperPlaying){w.upper.reset().setEffectiveWeight(0).play();w.upperPlaying=true;}
    w.upperWeight+=(level-w.upperWeight)*exp(eligible?9:14,dt);
    if(w.upperPlaying){w.upper.setEffectiveWeight(w.upperWeight);if(!eligible&&w.upperWeight<.005){w.upper.stop();w.upperPlaying=false;w.upperWeight=0;}}
  }
  // Preserve the authored casting pose above the pelvis, while the legs follow
  // the currently selected native gait. Sampling uses the existing clip's
  // interpolants rather than restarting a mixer/action on each input frame.
  function movingCastPose(actor){
    if(hovering(actor)&&actor.lock>0&&actor.current==='AttackCombo')return;
    if(hovering(actor)&&actor.lock>0){for(const t of actor.hoverLegs??[])t.node.quaternion.fromArray(t.interp.evaluate((actor.jumpState.hover.posePhase??actor.jumpState.hover.age)%2.5));return;}
    const layer=actor.movingCast;if(!layer?.weight)return;
    const q=new T.Quaternion(),p=new T.Vector3();
    for(const {node,property,interpolant} of layer.tracks){
      const v=interpolant.evaluate(layer.phase);
      if(property==='quaternion')node.quaternion.slerp(q.fromArray(v),layer.weight);
      else if(property==='position')node.position.lerp(p.fromArray(v),layer.weight);
    }
  }
  function stepMovingCast(actor,speed,dt){
    const cycle=actor.carryStaff?HUMAN_RUN_STAFF:HUMAN_RUN;
    let layer=actor.movingCast;
    if(!layer||layer.cycle!==cycle){
      const clip=actor.actions.get(cycle)?.getClip();if(!clip)return;
      const tracks=clip.tracks.flatMap(t=>{
        const [name,property]=t.name.split('.');
        if(!/^(?:pelvis|thigh_[lr]|calf_[lr]|foot_[lr]|ball_[lr])$/.test(name)||!['position','quaternion'].includes(property))return [];
        const node=actor.model.getObjectByName(name);return node?[{node,property,interpolant:t.createInterpolant()}]:[];
      });
      layer=actor.movingCast={cycle,tracks,duration:clip.duration,phase:actor.runPhase%clip.duration,weight:layer?.weight??0};
    }
    layer.weight+=(Number(speed>.16)-layer.weight)*exp(16,dt);
    layer.phase=(layer.phase+dt*groundedStrideRate(actor.meta.classId,false,speed,HUMAN_RUN_STRIDE_PACE))%layer.duration;
    actor.runPhase=layer.phase;
    actor.runInactive=0;
  }
  function airFlightPose(actor){
    const f=actor.airFlight;if(!f||!hovering(actor)||f.weight<.001)return;
    const q=new T.Quaternion();for(const t of f.tracks){
      t.node.quaternion.slerp(q.fromArray(t.interp.evaluate(f.phase)),f.weight*t.factor);
    }
  }
  function locomotion(actor,speed,dt,worldVelocity=null){
    if(actor.ride){play(actor,'CrocRider',{fade:.16});return;}
    if(actor.jumpState.hover){
      actor.movingCast=null;const h=actor.jumpState.hover,eligible=actor.lock<=0&&hovering(actor),wx=worldVelocity?.x??0,wz=worldVelocity?.z??speed,yaw=actor.group.rotation.y;
      const localX=wx*Math.cos(yaw)-wz*Math.sin(yaw),localZ=wx*Math.sin(yaw)+wz*Math.cos(yaw),amount=clamp((speed-.14)/(AIR_FLIGHT_SPEED-.14),0,1)*(eligible?1:0);
      const f=actor.airFlight;if(f){
        // B: arms move almost completely into the original donor, while body
        // uses 73% of the prone clip. Independent smooth travel heading lets
        // the whole pose point along lateral/backward flight without changing
        // the authoritative mage/cast facing or camera's joystick basis.
        const target=amount,wanted=eligible&&speed>.22?Math.atan2(localX,localZ):0;
        f.weight+=(target-f.weight)*exp(actor.lock>0?14:9,dt);
        f.heading+=normAngle(wanted-f.heading)*exp(actor.lock>0?14:10,dt);
        f.phase=(f.phase+dt*.65)%.4166666567;
        actor.verticalSurface.rotation.y=f.heading;
        actor.verticalSurface.rotation.x+=(.14*amount-actor.verticalSurface.rotation.x)*exp(9,dt);
        actor.verticalSurface.rotation.z+=(-clamp(localX/AIR_FLIGHT_SPEED,-1,1)*.35*(eligible?1:0)-actor.verticalSurface.rotation.z)*exp(8,dt);
      }
      if(eligible){
        const old=actor.current;play(actor,'AirHover',{fade:.22,scale:.82+amount*.18});
        if(old!=='AirHover'&&h.posePhase!=null){actor.active.time=h.posePhase%2.5;delete h.posePhase;}
      }
      return;
    }
    actor.verticalSurface.rotation.x*=Math.exp(-10*dt);actor.verticalSurface.rotation.z*=Math.exp(-10*dt);
    if(actor.airFlight){actor.airFlight.weight=0;actor.airFlight.heading*=Math.exp(-13*dt);actor.verticalSurface.rotation.y=actor.airFlight.heading;}
    if(actor.allowMovement&&actor.lock>0&&!actor.avatarActive&&actor.jumpState.grounded&&actor.movementCast){stepMovingCast(actor,speed,dt);return;}
    const resumeCast=!!actor.movingCast;if(resumeCast){actor.movingCast=null;}

    if(actor.lock>0||!actor.jumpState.grounded||actor.jumpState.landingHold>0){actor.runInactive=Infinity;return;}
    if(speed>.28){actor.runActive=true;actor.runQuiet=0;}else if(speed<.13){actor.runQuiet+=dt;if(actor.runQuiet>.075)actor.runActive=false;}else actor.runQuiet=0;
    const giant=actor.avatarActive,cycle=giant?'Walk':actor.carryStaff?HUMAN_RUN_STAFF:HUMAN_RUN;
    const target=actor.runActive?groundedStrideRate(actor.meta.classId,giant,speed,HUMAN_RUN_STRIDE_PACE):0;
    actor.runCycleRate+=(target-actor.runCycleRate)*exp(combatMotionTuning(actor.meta.classId,giant).cycleResponse,dt);
    const sprint=actor.actions.get(cycle);
    if(actor.runActive){
      const resume=resumeCast||actor.current===actor.idleClip&&actor.runInactive<.28||actor.current!==cycle&&[HUMAN_RUN,HUMAN_RUN_STAFF].includes(actor.current)&&!giant;
      play(actor,cycle,{fade:giant?.30:.21,scale:Math.max(giant?.10:.20,actor.runCycleRate)});
      // A tiny release or reversal is not a new footfall. Preserve cycle
      // phase through the brief idle blend rather than snapping to frame 0.
      if(resume)sprint.time=actor.runPhase;
      actor.runPhase=sprint.time;actor.runInactive=0;
    }else{
      actor.runInactive+=dt;
      play(actor,stormPoseEligible(actor)?'WindResistanceB':actor.idleClip,{fade:giant?.30:.24,scale:giant?.58:1});
    }
  }
  function setActorConstraint(actor,{movement=false,jump=false,center=null,radius=null}={}){if(!actor)return false;actor.constraint={movement:!!movement,jump:!!jump,center:center&&Number.isFinite(center.x)&&Number.isFinite(center.z)?{x:center.x,z:center.z}:null,radius:Number.isFinite(radius)&&radius>0?radius:null};return true;}
  function constrains(actor,x,z){const c=actor.constraint;return Boolean(c?.movement||c?.center&&c?.radius&&Math.hypot(x-c.center.x,z-c.center.z)>c.radius);}
  function actorBlocked(actor,x,z){const r=hovering(actor)?.49:.34,p=actor.group.position;
    if(constrains(actor,x,z))return true;
    if(playBounds){const [lx,hx,lz,hz]=playBounds;if(x-r<lx||x+r>hx||z-r<lz||z+r>hz)return true;}
    for(const b of colliders){if(p.y+.8<b.minY||p.y>b.maxY)continue;if(x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)return true;}
    return actors.some(a=>a!==actor&&Math.abs(p.y-a.group.position.y)<1.55&&Math.hypot(x-a.group.position.x,z-a.group.position.z)<.67);
  }
  function approach(actor,target,{dt=0,stopDistance=1.7,blocked=false}={}){
    const t=target?.group?.position??target?.position??target;if(!actor||!t||!Number.isFinite(t.x)||!Number.isFinite(t.z))return {moved:false,distance:Infinity};
    const p=actor.group.position,dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);face(actor,t,dt);
    if(d<=stopDistance||blocked||actor.constraint?.movement||actor.lock>0&&!actor.allowMovement){actor.runPace*=Math.exp(-18*dt);locomotion(actor,0,dt);return {moved:false,distance:d};}
    actor.runPace+=(walkSpeed(actor)-actor.runPace)*exp(combatMotionTuning(actor.meta.classId,actor.avatarActive).acceleration,dt);
    const step=Math.min(Math.max(0,d-stopDistance),actor.runPace*dt);
    const oldX=p.x,oldZ=p.z,nx=p.x+dx/d*step,nz=p.z+dz/d*step;
    if(!actorBlocked(actor,nx,p.z))p.x=nx;if(!actorBlocked(actor,p.x,nz))p.z=nz;
    const actual=Math.hypot(p.x-oldX,p.z-oldZ),speed=dt>0?actual/dt:0;
    actor.movedThisStep=actual>.0001;
    locomotion(actor,speed,dt,{x:dt>0?(p.x-oldX)/dt:0,z:dt>0?(p.z-oldZ)/dt:0});
    return {moved:actual>.0001,distance:Math.hypot(t.x-p.x,t.z-p.z)};
  }
  // Player and every NPC share the same two-jump physics and authored flip.
  // Adapted forward somersault is complete 360° in .52s and vertical lift is not baked twice.
  function beginSwordLeap(actor,duration){const j=actor.jumpState;if(actor.constraint?.jump||actor.avatarActive||!j.grounded)return false;const span=Math.max(.65,Math.min(duration,1.15)),peak=.58;const velocity=Math.PI*peak/span;j.attackLeap={span,peak,age:0};j.remaining=Math.max(0,j.remaining-1);j.grounded=false;j.height=0;j.velocity=velocity;j.flipTime=0;j.flipDuration=0;j.flipPlan=null;j.landingHold=0;j.flipNativeTime=0;j.lastFlipLanding=null; if(actor.model.visible)jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'takeoff');j.onChange?.(j.remaining);return true;}
  function jumpActor(actor,{onChange=null}={}){
    if(!actor||actor.constraint?.jump||actor.lock>0&&!actor.allowMovement)return false;
    const j=actor.jumpState;if(j.remaining<=0||j.attackLeap)return false;
    const second=!j.grounded;
    if(second&&(isAir(actor)||isDivineFlight(actor))){beginAirHover(j);if(onChange)j.onChange=onChange;actor.flipTrail?.clear();play(actor,'AirLift',{fade:.13,restart:true,scale:.4667/LIFT});j.onChange?.(0);return true;}
    j.remaining--;j.grounded=false;j.velocity=second?6.05*SECOND_JUMP_RATE:5.3;j.flipTime=second?0.000001:0;j.landingHold=0;j.flipNativeTime=0;j.lastFlipLanding=null;
    j.flipPlan=second?secondFlightPlan(j.height,j.velocity,JUMP_GRAVITY*SECOND_JUMP_RATE**2):null;j.flipDuration=j.flipPlan?.duration??0;
    if(second)actor.flipTrail?.clear();else if(actor.model.visible)jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'takeoff');
    if(onChange)j.onChange=onChange;
    play(actor,second?'DoubleJumpFlip':'Jump',{fade:second?.045:.10,restart:true,scale:second?0:1.3});
    j.onChange?.(j.remaining);return true;
  }
  function stepJumpActor(actor,dt){
    const j=actor?.jumpState;if(!j||actor.impactKnockback||j.grounded||dt<=0)return false;
    if(j.hover){if(j.hover.posePhase!=null)j.hover.posePhase=(j.hover.posePhase+dt*.90)%2.5;const was=j.hover.phase,phase=advanceAirHover(j,dt);if(phase==='hover'&&was==='lift'&&actor.lock<=0)play(actor,'AirHover',{fade:.22,restart:true});if(phase==='landing'&&actor.lock<=0&&j.hover){if(was==='hover')play(actor,'Jump_Air',{fade:.25,restart:true,scale:.55});if(j.hover.age>LAND-.38&&actor.current!=='Jump_Land')play(actor,'Jump_Land',{fade:.16,restart:true,scale:actionDuration('Jump_Land')/.38});}if(phase==='landed'){jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'landing');j.onChange?.(2);if(actor.lock<=0)play(actor,actor.idleClip,{fade:.16});}actor.group.position.y=actor.ground+j.height;return true;}
    if(j.attackLeap){const p=j.attackLeap;p.age=Math.min(p.span,p.age+dt);const phase=p.age/p.span;j.height=Math.sin(Math.PI*phase)*p.peak;j.velocity=Math.cos(Math.PI*phase)*Math.PI*p.peak/p.span;if(phase>=1){j.attackLeap=null;j.height=0;j.velocity=0;j.grounded=true;j.remaining=2;j.landingHold=.045;if(actor.model.visible)jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'landing');j.onChange?.(2);}actor.group.position.y=actor.ground+j.height;return true;}
    if(j.flipPlan){
      const result=secondFlightAt(j.flipPlan,j.flipTime+dt);j.flipTime=result.time;j.height=result.height;j.velocity=result.velocity;
      j.flipNativeTime=DOUBLE_JUMP_FLIP_DURATION*flipNativePhase(j.flipTime/j.flipDuration);
      if(actor.current==='DoubleJumpFlip')sampleActionAt(actor,'DoubleJumpFlip',j.flipNativeTime);
      if(result.landed){
        const complete=actor.current==='DoubleJumpFlip';
        j.lastFlipLanding={duration:j.flipDuration,nativeTime:j.flipNativeTime,exact:complete,landed:true,height:0,phase:1};
        j.flipPlan=null;j.grounded=true;j.remaining=2;j.flipTime=0;j.landingHold=.075;actor.flipTrail?.clear();
        if(actor.model.visible)jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'landing');j.onChange?.(2);
      }
    }else{
      j.velocity-=JUMP_GRAVITY*dt;j.height+=j.velocity*dt;
      if(j.height<=0&&j.velocity<0){j.height=0;j.velocity=0;j.grounded=true;j.remaining=2;j.flipTime=0;j.landingHold=.045;
        if(actor.model.visible)jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'landing');j.onChange?.(2);}
    }
    actor.group.position.y=actor.ground+Math.max(0,j.height);return true;
  }
  function setQuakeSurfaceLift(actor,lift,dt){actor.quakeLift??=0;if(lift===0&&actor.quakeLift===0)return;let next=actor.quakeLift+(lift-actor.quakeLift)*(1-Math.exp(-14*dt));if(lift===0&&Math.abs(next)<.0005)next=0;if(next===actor.quakeLift)return;actor.quakeLift=next;actor.verticalSurface.position.y=next+(actor.drainHover?.lift??0);actor.group.updateWorldMatrix(true,true);}
  function groundForKnockdown(actor){
    const j=actor.jumpState;if(!j.grounded){Object.assign(j,{grounded:true,height:0,velocity:0,remaining:2,flipTime:0,flipDuration:0,flipPlan:null,attackLeap:null,hover:null,landingHold:0});actor.group.position.y=actor.ground;actor.verticalSurface.rotation.x=actor.verticalSurface.rotation.y=actor.verticalSurface.rotation.z=0;if(actor.airFlight){actor.airFlight.weight=0;actor.airFlight.heading=0;}actor.flipTrail?.clear();j.onChange?.(2);}
    actor.runPace=0;actor.turnVelocity=0;
  }
  function jumpStatus(actor){const j=actor?.jumpState;return j?{remaining:j.remaining,maxJumps:2,grounded:j.grounded,height:j.height,flipTime:j.flipTime,flipDuration:j.flipDuration,flipNativeTime:j.flipNativeTime,landingHold:j.landingHold,lastFlipLanding:j.lastFlipLanding,velocity:j.velocity,hover:j.hover?{...j.hover}:null}:null;}
  function updateActors(dt,camera,{forceVisible=false}={}){
    if(dt>0)turnFrame++;camera.updateMatrixWorld();mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(mat);
    for(const a of actors){
      a.familiarAimPose?.restore();a.chalkPose?.restore();a.quakeBrace?.restore();restoreShadowPrison(a);a.drainHover?.restore();
      if(dt>0||(a.amaxAimPose||a.frontalDischarge||a.hadiHandPose)&&!a.staffThrowPose&&!a.impactRecoil?.active){a.amaxAimPose?.restore?.();a.hadiHandPose?.restore?.();a.frontalDischarge?.restore?.();}if(dt>0){a.staffThrowPose?.restore?.();a.impactRecoil?.restore?.();a.jumpState.landingHold=Math.max(0,a.jumpState.landingHold-dt);}
      if(!human(a.id)){stepJumpActor(a,dt);if(dt>0){if(!a.movedThisStep){a.runPace*=Math.exp(-18*dt);if(a.lock<=0&&(hovering(a)||a.jumpState.grounded&&([HUMAN_RUN,HUMAN_RUN_STAFF].includes(a.current)||a.current==='Walk'||a.current==='DoubleJumpFlip'||a.current==='Jump'||a.current==='WindResistanceB'||a.current===a.idleClip)))locomotion(a,0,dt);}a.movedThisStep=false;}}
      if(a.lock>0&&dt>0){a.lock=Math.max(0,a.lock-dt);if(a.lock===0){const cb=a.onActionComplete;a.onActionComplete=null;cb?.(a);if(a.lock===0&&a.autoIdle&&a.jumpState.grounded){if(!human(a.id))locomotion(a,a.movedThisStep?a.runPace:0,dt);}}}
      if(a.drainHover){a.drainHover.step(dt,a.current==='DrainCast'&&a.lock>0&&a.jumpState.grounded);a.verticalSurface.position.y=(a.quakeLift??0)+a.drainHover.lift;}
      const distance=camera.position.distanceTo(a.group.position);
      const desired=a.lod===0?(distance>24?1:0):(distance<20?0:1);
      if(desired!==a.lod){a.lod=desired;a.high.visible=desired===0;a.low.visible=desired===1;}
      sphere.center.copy(a.group.position);sphere.center.y+=.80;sphere.radius=a.divineWings&&a.jumpState.hover?DIVINE_WING_SPAN*.57:2.0;
      const visible=forceVisible||a.id===localId||frustum.intersectsSphere(sphere);
      a.group.visible=visible;a.visible=visible;
      if(dt>0)stepWindLayer(a,dt);
      if(visible){if(dt>0||(!a.staffThrowPose&&!a.impactRecoil?.active)){a.mixer.update(dt+Math.min(a.sleepTime,.1));stepShadowPrison(a);if((a.movementCast||hovering(a))&&a.lock>0)movingCastPose(a);airFlightPose(a);a.drainHover?.apply();a.sleepTime=0;if(dt>0)a.impactRecoil?.apply?.(dt);a.frontalDischarge?.apply?.();a.hadiHandPose?.apply?.();a.amaxAimPose?.apply?.();if(a.familiarAimPose){if(a.current==='AttackCombo'&&a.lock>0)a.familiarAimPose.apply(a.active?.time??0);else a.familiarAimPose=null;}if(a.current==='QuakeBalance'){a.quakeAge+=dt;a.quakeBrace.apply(a.quakeAge); }else a.quakeAge=0;}}
      else {a.impactRecoil?.advance?.(dt);a.sleepTime+=dt;if(a.sleepTime>.3){a.mixer.update(a.sleepTime);a.sleepTime=0;}}
      a.lightningShock?.step(dt);a.airWind?.step(a.jumpState.hover,visible&&a.model.visible,camera);a.divineWings?.step(a.jumpState.hover,visible&&(a.model.visible||a.veilWeight>0),a.airFlight?.weight);a.divineWings?.setVeil(a.veilWeight??0,a.veilSight);
      a.flipTrail?.update(dt,{active:visible&&a.model.visible&&a.current==='DoubleJumpFlip'&&a.jumpState.flipTime>0&&a.jumpState.flipTime<a.jumpState.flipDuration});
    }
    jumpDust.update(dt,camera);
  }
  // Flight changes the model pivot orientation after the last mixer tick.
  // Flush its skin bind and bone palettes together before the renderer uses
  // them, including catch-up ticks when rendering was skipped.
  function syncHoverWorld(){for(const a of actors)if(a.jumpState.hover||a.drainHover?.lift>0){a.group.updateMatrixWorld(true);a.high.skeleton.update();if(a.low.skeleton!==a.high.skeleton)a.low.skeleton.update();a.divineWings?.sync();}}
  function inspect(){
    const gs=new Set(),ms=new Set(),tex=new Set(),bones=new Set(),mixers=new Set();
    const info=actors.map(a=>{
      mixers.add(a.mixer);for(const m of [a.high,a.low]){
        gs.add(m.geometry);for(const ma of Array.isArray(m.material)?m.material:[m.material]){
          ms.add(ma);for(const k of ['map','normalMap','roughnessMap','metalnessMap'])if(ma[k])tex.add(ma[k]);
        }
      }
      for(const b of a.high.skeleton.bones)bones.add(b);
      return {id:a.id,team:a.team,name:a.meta.name,classId:a.meta.classId,elementId:a.meta.elementId,position:a.group.position.toArray(),yaw:a.group.rotation.y,runCycleRate:a.runCycleRate,flightBlend:a.airFlight?.weight??0,divineWings:a.divineWings?.inspect(),drainHover:a.drainHover?.inspect(),flightLean:[a.verticalSurface.rotation.x,a.verticalSurface.rotation.z],flightHeading:a.airFlight?.heading??0,lod:a.lod,visible:a.visible,clip:a.current,time:a.active.time,lock:a.lock,idleClip:a.idleClip,jump:jumpStatus(a),flipBlur:a.flipTrail?.inspect(),lightningShock:a.lightningShock?.inspect(),stormWind:{active:a.wind.active,speedScale:stormSpeed(a),upperWeight:a.wind.upperWeight},
        shadowPrison:{remaining:a.shadowPrison.remaining,weight:a.shadowPrison.weight,pulse:a.shadowPrison.pulse},skinBones:a.high.skeleton.bones.length,highTri:a.high.geometry.index.count/3,lowTri:a.low.geometry.index.count/3};
    });
    return {actors:info,jumpDust:jumpDust.inspect(),geometryObjects:gs.size,materialObjects:ms.size,textureObjects:tex.size,uniqueBones:bones.size,mixerCount:mixers.size,assetLoads:1,activeTriangles:info.filter(a=>a.visible).reduce((s,a)=>s+(a.lod?a.lowTri:a.highTri),0)};
  }
  return {actors,beginSwordLeap,syncHoverWorld,setQuakeSurfaceLift,groundForKnockdown,releaseShock,sampleActionAt,locomotion,player:actors.find(a=>a.id===localId),rival:actors.find(a=>a.team!==actors.find(b=>b.id===localId).team),play,playAction,actionDuration,motionMarker,setReady,getActor,face,approach,socket,worldSocket,forward,setActorConstraint,setStormWind,setShadowPrisonStruggle,setTasStruggle,stormSpeed,setAvatarActive,walkSpeed,constrains,jumpActor,stepJumpActor,jumpStatus,updateActors,inspect};
}

export function createMovementPreview(T,{mage,camera,playBounds,colliders=[],onJump=()=>{},getMovementForward=null,actor=null,networked=false,acceptKeys=true}){
  const player=actor??mage.player,start=player.group.position.clone();
  const keys=new Set();let joystick={x:0,y:0},modal=false,networkInput={x:0,y:0,fx:0,fz:-1};
  const maxJumps=2;
  let state=player.jumpState;
  const velocity=new T.Vector3(),desired=new T.Vector3(),forward=new T.Vector3(),right=new T.Vector3(),facing=new T.Vector3();
  let travelHeading=null;
  const controls=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  function clear(){keys.clear();joystick={x:0,y:0};}
  function isText(e){return e.target?.closest?.('input,textarea,select,[contenteditable]');}
  const down=e=>{if(!controls.has(e.code)||modal||isText(e))return;keys.add(e.code);e.preventDefault();};
  const up=e=>{if(controls.has(e.code)){keys.delete(e.code);e.preventDefault();}};
  if(acceptKeys){window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);}
  function move(v){if(modal)return false;joystick={x:clamp(Number(v?.x)||0,-1,1),y:clamp(Number(v?.y)||0,-1,1)};return true;}
  function run(){return !modal;}
  function jump(){if(modal&&!networked)return false;return mage.jumpActor(player,{onChange:onJump});}
  function setModal(v){modal=!!v;if(modal){clear();if(!networked)velocity.set(0,0,0);}}
  function running(){return true;}
  function blocked(x,z){
    const [loX,hiX,loZ,hiZ]=playBounds,r=hovering(player)?.49:.34;
    if(mage.constrains(player,x,z))return true;
    if(x-r<loX||x+r>hiX||z-r<loZ||z+r>hiZ)return true;
    for(const b of colliders){if(player.ground+state.height+.8<b.minY||player.ground+state.height>b.maxY)continue;if(x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)return true;}
    // Do not walk through idle characters. No combat interaction.
    for(const a of mage.actors)if(a!==player&&Math.abs(player.group.position.y-a.group.position.y)<1.55&&Math.hypot(x-a.group.position.x,z-a.group.position.z)<.67)return true;
    return false;
  }
  function inputState(){
    let x=0,y=0;
    if(!modal){x=joystick.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);y=joystick.y+(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);}
    const f=new T.Vector3();if(getMovementForward)getMovementForward(f);else camera.getWorldDirection(f);f.y=0;if(f.lengthSq()<.0001)f.set(0,0,-1);else f.normalize();return{x,y,fx:f.x,fz:f.z};
  }
  function setNetworkInput(v){networkInput=v??{x:0,y:0,fx:0,fz:-1};}
  function update(dt){
    if(player.impactKnockback){velocity.set(0,0,0);travelHeading=null;return;}
    let x=0,y=0;
    if((networked||!modal)&&!player.constraint?.movement&&!(player.lock>0&&!player.allowMovement)){
      if(networked){x=networkInput.x;y=networkInput.y;}else{x=joystick.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);y=joystick.y+(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);}
    }
    const tuning=combatMotionTuning(player.meta.classId,player.avatarActive);
    const stick=analogMovement(x,y);x=stick.x;y=stick.y;const n=stick.strength;
    // Screen-relative movement, in the camera's horizontal plane.
    if(networked)forward.set(networkInput.fx,0,networkInput.fz);else if(getMovementForward)getMovementForward(forward);else camera.getWorldDirection(forward);forward.y=0;if(forward.lengthSq()<.0001)forward.set(0,0,-1);else forward.normalize();
    right.set(-forward.z,0,forward.x);const speed=mage.walkSpeed(player);
    desired.copy(forward).multiplyScalar(y*speed).addScaledVector(right,x*speed);
    if(player.ride){velocity.set(0,0,0);travelHeading=null;player.ride.drive(desired.multiplyScalar(1/Math.max(.01,speed)),dt);return;}
    // Use one continuous travel frame in every direction. The render camera can
    // shake on a hit; its transient yaw must never turn the running skeleton.
    // A 180-degree reversal briefly brakes while the body pivots, then runs
    // forward again, instead of playing a forward cycle while sliding backwards.
    const steering=!player.avatarActive&&state.grounded&&n>.02&&!player.movementCast&&player.current!=='HaDiKnockdown';
    if(steering){
      const request=Math.atan2(desired.x,desired.z);
      if(travelHeading===null)travelHeading=request;
      else {const delta=normAngle(request-travelHeading);travelHeading+=delta*exp(tuning.steerResponse,dt);}
      const turn=fluidYaw(player.group.rotation.y,travelHeading,player.turnVelocity,dt,tuning.turn??{maxTurn:8.5,response:22,gain:14});
      player.group.rotation.y=turn.yaw;player.turnVelocity=turn.velocity;
      const alignment=Math.max(0,Math.cos(normAngle(request-turn.yaw)));
      facing.set(Math.sin(turn.yaw),0,Math.cos(turn.yaw));
      // Keep translation screen-relative once aligned: blend only during pivots.
      const magnitude=desired.length();desired.lerp(facing.multiplyScalar(magnitude),1-alignment).multiplyScalar(alignment);
    }else travelHeading=null;
    velocity.lerp(desired,exp(hovering(player)&&!player.avatarActive?(n>.02?16:22):(n>.02?tuning.acceleration:tuning.braking),dt));
    if(steering&&velocity.lengthSq()>.001){
      facing.set(Math.sin(player.group.rotation.y),0,Math.cos(player.group.rotation.y));
      const vDot=velocity.dot(facing);if(vDot<0)velocity.addScaledVector(facing,-vDot);
    }
    const p=player.group.position,px=p.x+velocity.x*dt,pz=p.z+velocity.z*dt;
    if(!blocked(px,p.z))p.x=px;else velocity.x=0;
    if(!blocked(p.x,pz))p.z=pz;else velocity.z=0;
    const s=velocity.length();
    if(player.current==='HaDiKnockdown'||player.movementCast&&player.lock>0){player.turnVelocity=0;}else if(steering){}else if(s>.28){const yaw=hovering(player)?Math.atan2(forward.x,forward.z):Math.atan2(velocity.x,velocity.z),turn=fluidYaw(player.group.rotation.y,yaw,player.turnVelocity,dt*tuning.turnDelta,tuning.turn);player.group.rotation.y=turn.yaw;player.turnVelocity=turn.velocity;}else player.turnVelocity*=Math.exp(-18*dt);
    mage.stepJumpActor(player,dt);
    p.y=player.ground+Math.max(0,state.height);
    mage.locomotion(player,s,dt,velocity);
  }
  return {move,run,jump,setModal,inputState,setNetworkInput,portalTraverse(yaw=0){if(yaw){velocity.applyAxisAngle(new T.Vector3(0,1,0),yaw);if(travelHeading!=null)travelHeading+=yaw;}},setBlocked:(constraint)=>mage.setActorConstraint(player,constraint),update,clear,start,maxJumps,remaining:()=>state.remaining,inspect:()=>({position:player.group.position.toArray(),velocity:velocity.toArray(),height:state.height,grounded:state.grounded,jumps:state.remaining,maxJumps,flipTime:state.flipTime,running:running(),clip:player.current,joystick:{...joystick},movementCast:player.movementCast,castRunWeight:player.movingCast?.weight??0,castRunPhase:player.movingCast?.phase??0,castRunTracks:player.movingCast?.tracks.length??0}),destroy(){clear();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);}};
}
