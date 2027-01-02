import {outsideCirclePoint,circleSegmentEnters,circleContactKey} from './absolute-circle.mjs?v=cdv-unified-20261231-89';
import {createTyetWardVfx,TYET_RADIUS,tyetContains} from './tyet-ward-vfx.mjs?v=cdv-unified-20261231-90';
import {createTasBindingVfx} from './tas-binding-vfx.mjs?v=cdv-unified-20261231-90';
import {resultFor} from '../arena/duel-formats.mjs?v=cdv-unified-20261231-89';
import {isStaffFamiliar,familiarMeleeReach,nearestFamiliarZone,createFamiliarMeleeAim} from './familiar-melee-aim.mjs?v=cdv-unified-20261231-90';
import {NPC_TEMPO,npcRecovery,npcEquipDelay,npcRetry,npcDodgeRecovery,npcOpening,npcStopDistance,npcWardFlight} from './npc-combat-tempo.mjs?v=cdv-unified-20261231-87';
import {classBasicId} from './class-basic-routing.mjs?v=cdv-unified-20261231-89';
import {CROC_RIDE} from './crocodile-rider.mjs?v=cdv-unified-20261231-85';
import {AVATAR_ATTACK_RATE} from './combat-mage-pace.mjs?v=cdv-unified-20261231-83';
import {createKhopeshSlashTrail} from './khopesh-slash-trail.mjs?v=cdv-unified-20261231-79';
import {canPerceive,spectralSight,hasDuatSight} from './divine-perception.mjs';
import {createAnimalAmuletVfx} from './animal-amulet-vfx.mjs?v=cdv-unified-20261231-84';
import {ANIMAL_AMULET_CLIP,ANIMAL_AMULET_STAFF_CLIP,ANIMAL_AMULET_MARKS,animalThrowSide,animalDrawWindow} from './animal-amulet-throw.mjs';
import {CHALK_RULES,makeChalk,planChalkCircle,chalkPath,createChalkTrace,createChalkPose} from './chalk-ritual.mjs?v=cdv-unified-20261231-89';
import {SAU_CLASS,SAU_BASIC,SAU_SPELLS,planSauTrap,createSauAuthority} from './sau-authority.mjs?v=cdv-unified-20261231-84';
import {createSauVfx} from './sau-vfx.mjs?v=cdv-unified-20261231-79';
import {ANIMAL_CLASS,ANIMAL_SPELLS,createAnimalCharmerAuthority} from './animal-charmer-authority.mjs?v=cdv-unified-20261231-89';
import {createAnimalCharmerVfx} from './animal-charmer-vfx.mjs?v=cdv-unified-20261231-85';
import {createImpactParticles} from './impact-particles.mjs?v=cdv-unified-20261231-89';
import {createWaterNativeSupport} from './water-native-support.mjs?v=cdv-unified-20261231-79';
import {createIceBasicVfx} from './ice-basic-vfx.mjs?v=cdv-unified-20261231-79';
import {createFireBasicVfx} from './fire-basic-vfx.mjs?v=cdv-unified-20261231-79';
import {AIR_BASIC,AIR_BASIC_CLIP,AIR_BASIC_STAFF_CLIP,AIR_STAFF_MARKS,AIR_GUST_MARKS,AIR_GUST_HANDS,gustDisplacement} from './air-basic-attack.mjs?v=cdv-unified-20261231-79';
import {createAirBasicVfx} from './air-basic-vfx.mjs?v=cdv-unified-20261231-79';
import {createLmunVeil} from './lmun-veil.mjs?v=cdv-unified-20261231-79';
import {validDuelLoadout} from './arena-hud-rules.mjs?v=cdv-unified-20261231-89';
import {createSolarCometVfx} from './solar-comet-vfx.mjs';
import {SOLAR_RELEASE,SOLAR_DURATION,SOLAR_GLYPH_FORM} from './mage-solar-comet.mjs';
import {DUAT_CAST} from './duat-summon-motion.mjs';
import {DUAT_PORTAL,planDuatPortal,createDuatPortal} from './duat-portal.mjs?v=cdv-unified-20261231-79';
import {MAGE_BODY_HEIGHT,COMBO_CONTACTS,NINJA_CONTACTS,bodyHeight,bodyRadius,bodyContact,downwardMelee} from './melee-scale.mjs?v=cdv-unified-20261231-79';
import {hovering} from './air-hover.mjs?v=cdv-unified-20261231-84';
import {createEarthBasicVfx} from './earth-basic-vfx.mjs?v=cdv-unified-20261231-79';
import {EARTH_THROW_CLIP,EARTH_THROW_MARKS,EARTH_RISE_LEAD,EARTH_THROW_DURATION} from './mage-earth-triple-throw.mjs?v=cdv-unified-20261231-79';
import {fitStaffWrist} from './mage-staff-wrist.mjs?v=cdv-unified-20261231-79';
import {WAX_RADIUS} from './mage-articulated-hands.mjs?v=cdv-unified-20261231-79';
import {createHadiHandPose} from './mage-hadi-hand-pose.mjs?v=cdv-unified-20261231-79';
import {createFrontalDischargePose} from './mage-frontal-discharge.mjs?v=cdv-unified-20261231-79';
import {createPalmHieroglyphs,glyphCastAxis,PALM_GLYPH_DEPTH,hasPalmGlyph} from './palm-hieroglyph-vfx.mjs?v=cdv-unified-20261231-79';
import {createAmaxTwoHandPose} from './mage-amax-two-hand.mjs?v=cdv-unified-20261231-79';
import {HUMAN_RUN_STAFF,RUN_CARRY_PALM,RUN_CARRY_AXIS} from './mage-native-run.mjs?v=cdv-unified-20261231-79';
import {LIGHTNING_RELEASE} from './mage-lightning-clip.mjs?v=cdv-unified-20261231-79';


import {createImpactRecoil} from './ward-recoil.mjs';
import {retimeActionSeconds} from './mage-action-timing.mjs';
import {circleProtectionSurface} from './circle-protection-surface.mjs';
import {DUEL_RING_RADIUS,DUEL_RING_PROTECTION_RADIUS,duelTeamCircles} from './first-nome-arena.mjs?v=cdv-unified-20261231-89';
import {createArenaShabtis,SHABTI_RULES,canAwakenShabti} from './arena-shabtis.mjs?v=cdv-unified-20261231-84';
import {createNecromancyAuthority,NECROMANCY} from './necromancy-authority.mjs?v=cdv-unified-20261231-79';
import {createNecromancyVfx} from './necromancy-vfx.mjs?v=cdv-unified-20261231-79';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js';
import {profileFromCustomSave} from './custom-player-save.mjs?v=cdv-unified-20261231-84';
import {ALL_CDV_SPELLS,CORE_SPELLS,CDV_PENDING,classLegal,allowedGear,castCatalog} from './casadavida-combat-registry.mjs?v=cdv-unified-20261231-90';
import {createElementalSpecials} from './elemental-specials.mjs?v=cdv-unified-20261231-79';
import {createFireSpecials} from './fire-specials.mjs?v=cdv-unified-20261231-89';
import {createElementalSpecialVfx} from './elemental-special-vfx.mjs?v=cdv-unified-20261231-79';
import {createWaterSpecialVfx,isWaterSpell} from './water-special-vfx.mjs';
import {createFireSpecialVfx} from './fire-special-vfx.mjs?v=cdv-unified-20261231-79';
import {createUnityAmaxVfx} from './amax-unity-vfx.mjs?v=cdv-unified-20261231-79';
import {createHawiPulseVfx} from './hawi-pulse-vfx.mjs?v=cdv-unified-20261231-89';
import {createHaDiBurst} from './hadi-burst-vfx.mjs?v=cdv-unified-20261231-89';
import {createImpactKnockback,stepImpactKnockback} from './impact-knockback.mjs?v=cdv-unified-20261231-79';
import {makeHaDiTargetMark,haDiTargetInMark,HA_DI} from './hadi-impact.mjs?v=cdv-unified-20261231-84';
import {wardIncomingSurface} from './ward-any-direction.mjs?v=cdv-unified-20261231-79';
import {WARD_HOLD,beginWardHold,renewWardHold,releaseWardHold,stepWardHold} from './ward-hold.mjs?v=cdv-unified-20261231-87';
import {createAreaWard,isWardAreaSpell} from './ward-area-shell.mjs?v=cdv-unified-20261231-87';
import {createLocalizedContactWard} from './ward-contact-impact.mjs?v=cdv-unified-20261231-87';
import {createSpellImpactResidue} from './spell-impact-residue.mjs?v=cdv-unified-20261231-79';
import {createStaffLeopard} from './staff-leopard.js?v=cdv-unified-20261231-90';
import {createStaffThrowPose} from './staff-throw-pose.mjs?v=cdv-unified-20261231-79';
import {createStaffShaftAim} from './staff-shaft-axis.mjs';
import {createStaffGiantKite} from './staff-giant-kite.js?v=cdv-unified-20261231-90';
import {createWaxGuardian} from './wax-guardian.mjs?v=cdv-unified-20261231-79';
import {createWaltSkeletons} from './walt-skeletons.mjs';
import {createHorusHandGlow} from './horus-fist-skin-glow.mjs?v=cdv-unified-20261231-79';
import {createHorusAvatarMesh} from './horus-avatar.mjs?v=cdv-avatar-c-anatomy-4';

const ZONE='first-nome',CAP=140,EXPIRE=14,WARD_HALF=53*Math.PI/180,SCALE=.65;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const point=p=>p?.isVector3&&[p.x,p.y,p.z].every(Number.isFinite);
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const alive=a=>a&&a.health>0;
const AVATAR={cost:38,hp:38,duration:18,cooldown:54,attackRate:AVATAR_ATTACK_RATE};
const DURATION=180;
const spellStaff=s=>s?.staff===true;const heldGear=a=>a.staffAway&&a.gear==='staff'?null:a.gear;
const className=p=>p?.classId===ANIMAL_CLASS?ANIMAL_CLASS:p?.classId==='elemental'?'elemental':p?.classId==='divine-words'?'divine-words':p?.classId==='necromancy'?'necromancy':p?.classId===SAU_CLASS?SAU_CLASS:'combat';
export const CLASS_BASIC_FIRE=Object.freeze({id:'fire-basic',damage:3.2,cost:3,range:20,speed:19});
export const CLASS_BASIC_NECRO=Object.freeze({id:'necro-basic',damage:3.1,cost:3,range:20,speed:28});
export const CLASS_BASIC_DIVINE=Object.freeze({id:'divine-basic',damage:3.1,cost:3,range:20,speed:26});
export const CLASS_BASIC_WATER=Object.freeze({id:'water-basic',damage:3.6,cost:3,range:24,speed:27});
const DIVINE_BOLT_COLORS=Object.freeze(['#ffe198','#efad3e','#fff4cf']);
const NECRO_BOLT_COLORS=Object.freeze(['#8736f2','#3d0caa','#b97bff','#902bfa']);
const EARTH_BASIC=Object.freeze({id:'earth-basic',damage:6,cost:3,range:20,speed:21});
export function createCasaDaVidaCombat(T,{scene,camera,renderer,mage,movement,network=null,movements=null,match,playBounds,colliders=[],wardPass=null,onResult=()=>{},onFeedback=()=>{},onCamera=()=>{},onPortalTraverse=()=>{},mobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,necromancyFactory=createNecromancyAuthority,necromancyVfxFactory=createNecromancyVfx,necromancySpecs=Object.fromEntries(Object.entries(NECROMANCY).map(([id,s])=>[id,{...s,classId:'necromancy',kind:'necro',name:({'necromancy-life-drain':'DRENAGEM VITAL','necromancy-shadow-prison':'PRISÃO SOMBRIA','necromancy-shadow-clones':'CLONES SOMBRIOS'})[id],desc:id==='necromancy-life-drain'?'Canalização a até 3,5 m: esgota a magia rival, enche sua magia e bloqueia a recuperação por 3 s.': 'Especialidade necromântica',theme:'bone'}]))}={}){
 const localId=match.multiplayer?.localId??'player',human=a=>!!a&&(!!network||a.id==='player'),moveOf=a=>movements?.get(a.id)??movement,anyNecro=network?[match.player,...match.rivals,match.ally].some(x=>x?.classId==='necromancy'):match.player.classId==='necromancy';
 const root=new T.Group();root.name='Casa da Vida · combate real';scene.add(root);
 const duatPortal=createDuatPortal(T,{root,scene,renderer,mobile,enabled:anyNecro});
 const throwShaft=createStaffShaftAim(T),staffPalmOffset=new T.Vector3(0,.055,0);
 const loader=new GLTFLoader(),texLoader=new T.TextureLoader(),tex={};const texturesReady=[];
 for(const k of ['glow','flame','spark','smoke']){const url=new URL('../assets/vfx/divine/'+k+'.webp',import.meta.url).href;tex[k]=texLoader.load(url);tex[k].colorSpace=T.SRGBColorSpace;tex[k].generateMipmaps=false;tex[k].minFilter=T.LinearFilter;}
 const vf={khopeshTrail:createKhopeshSlashTrail(T,{root,loader:texLoader}),hadi:createHaDiBurst({T,root,loader:texLoader,mobile,textures:tex,renderer,camera,enabled:[match.player,...match.rivals,match.ally].some(p=>p?.classId==='divine-words')}),amax:createUnityAmaxVfx({T,root,camera,touch:mobile,textures:tex,loader:texLoader,renderer}),hawi:createHawiPulseVfx({T,root,camera,mobile,renderer}),elemental:createElementalSpecialVfx({T,scene:root,camera,mobile,loader:texLoader,readCeiling:()=>Infinity,readRoomBounds:()=>boundsObject,readFloorMesh:()=>scene.getObjectByName('Pavimento estrutural de arenito'),reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches}),water:createWaterSpecialVfx({T,scene:root,mobile,renderer,camera,textures:tex,loader:texLoader,readRoomBounds:()=>boundsObject}),fire:createFireSpecialVfx({T,scene:root,mobile,camera,renderer,loader:texLoader}),residue:createSpellImpactResidue({T,scene:root,mobile,readFloor:()=>floor,camera,loader:texLoader})};

 vf.fireBasic=createFireBasicVfx(T,{root,renderer,camera,loader:texLoader,textures:tex,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId==='elemental'&&x.elementId==='fire')});
 vf.iceBasic=createIceBasicVfx(T,{root,mobile,textures:tex,renderer,camera,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId==='elemental'&&x.elementId==='water')});
 vf.airBasic=createAirBasicVfx(T,{root,texture:tex.smoke,mobile,renderer,camera,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId==='elemental'&&x.elementId==='air')});
 vf.solar=createSolarCometVfx({T,scene,camera,renderer,mobile,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId==='elemental'&&x.elementId==='fire'),loader:texLoader});
 vf.earth=createEarthBasicVfx({T,root,camera,loader,texLoader,renderer,mobile});
 vf.impactParticles=createImpactParticles({T,root,mobile,loader:texLoader,reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 const floor=mage.player?.ground??mage.player?.group?.position?.y??16.875,bounds=playBounds??[-48.05,-4.05,-26,26],boundsObject={min:{x:bounds[0],z:bounds[2]},max:{x:bounds[1],z:bounds[3]}};
 vf.tyet=createTyetWardVfx(T,{root,camera,renderer,mobile,floor,enabled:[match.player,...match.rivals,match.ally].some(p=>p?.classId==='divine-words')});
 vf.tas=createTasBindingVfx(T,{root,enabled:[match.player,...match.rivals,match.ally].some(p=>p?.classId==='divine-words')});
 let shabtis=null;
 vf.sau=createSauVfx(T,{root,camera,renderer,loader,texLoader,textures:tex,mobile,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId===SAU_CLASS),readActor:id=>{const a=records.get(id);return alive(a)?read(a):null;}});
 const circleVisual=createLocalizedContactWard({THREE:T,parent:root,halfAngle:WARD_HALF,worldSpace:true,circleRadius:DUEL_RING_RADIUS,maxHits:6,pass:wardPass,refraction:false});
 const overheadWard=createLocalizedContactWard({THREE:T,parent:root,halfAngle:WARD_HALF,worldSpace:true,circleRadius:1.8,maxHits:4,scale:1.35,spherical:true,pass:wardPass});
 const teamCircles=new Map(duelTeamCircles(match.mode).map(r=>[r.team,{team:r.team,center:new T.Vector3(r.center.x,r.center.y,r.center.z),hits:4,until:EXPIRE,flashAt:-Infinity}]));
 const veil=createLmunVeil(T,{root,mobile,smoke:tex.smoke,localId});
 const chalkTrace=createChalkTrace(T,root);
 const records=new Map(),gearTemplates={},flights=[],effects=[],catalogCaps=new Set(),recent=[];let localWardInput=false,wardHeartbeatAt=0;let clock=0,phase='loading',modal=false,lock=true,targetId='rival1',serial=0,outcome=null,readyPromise=null,loadout=[],started=false,dirtyResult=false;
 const actorList=mage.actors instanceof Map?[...mage.actors.values()]:Array.isArray(mage.actors)?mage.actors:Object.values(mage.actors??{});
 const metas={player:match.player,ally:match.ally,rival1:match.rivals[0],rival2:match.rivals[1]};
 for(const [i,actor] of actorList.entries()){
  const profile={...actor.meta,...metas[actor.id],classId:className(metas[actor.id]??actor.meta),elementId:metas[actor.id]?.elementId??actor.meta?.elementId,custom:true,id:'mage-cdv-'+actor.id};
  records.set(actor.id,{id:actor.id,team:actor.team,actor,group:actor.group,profile,index:i+1,health:CAP,energy:100,regenAfter:0,circle:teamCircles.get(actor.team),avatarHP:0,avatarUntil:0,avatar:null,fistUntil:0,fistGlow:null,peaceUntil:0,sanctuary:null,repairFocus:null,gear:null,gearGroup:null,staff:null,tip:null,wax:null,companion:null,skeleton:null,cast:null,cooldowns:new Map(),wardUntil:0,wardHolding:false,wardIntent:false,wardLeaseUntil:0,wardCooldownUntil:0,wardStart:0,wardHit:0,boundUntil:0,tasUntil:0,frozenUntil:0,silenceUntil:0,stunUntil:0,knockdownUntil:0,shockSources:new Map(),quakeSources:new Map(),frostSources:new Map(),prison:null,nextAi:npcOpening(i),nextDodge:1.45+i*.16,dodgeSecondAt:null,hitSerial:0,shots:0,damageDone:0,avatarContacts:[]});
 }
 const shocked=a=>(a?.shockSources?.size??0)>0;
 const palmGlyphs=createPalmHieroglyphs({T,root,camera,loader:texLoader,renderer,duatEnabled:anyNecro,ids:[...records.keys()],readPalm:(id,side)=>side==='staff-center'?amaxPalm(records.get(id)):side==='staff'?gearTip(records.get(id)):side==='hadi-left'?(records.get(id).actor.hadiHandPose?.gesture()??mage.worldSocket(records.get(id).actor,'hand_l',new T.Vector3(.006,.122,-.003))):mage.worldSocket?.(records.get(id).actor,side==='left'?'hand_l':'hand_r',staffPalmOffset),readDirection:(id,spell,p)=>visibleGlyphDirection(records.get(id),spell,p)});
 function syncPalmGlyphs(){
  if(phase!=='active'){palmGlyphs.clearAll();return;}
  for(const a of records.values()){
   if(!alive(a)||shocked(a)){palmGlyphs.clear(a.id);continue;}
   const r=a.cast,id=r?.s?.id;
   // Generic attack and staff transformation throws are not glyph spells.
   // All real spell modes share the same gold-sign preparation.
   if(r&&hasPalmGlyph(id)&&!['attack','avatar-ground','earth-basic','touch-approach'].includes(r.mode)){
    const release=Number.isFinite(r.releaseAt)?r.releaseAt:necromancySpecs[id]?.windup??(id==='wax-craft'?Math.min(.34,r.total):null);
    if(release!=null){palmGlyphs.sync(a.id,id,r.age,id==='fire-comet'&&r.age<1.25?SOLAR_GLYPH_FORM:release);continue;}
   }

   palmGlyphs.clear(a.id);
  }
 }

 const player=()=>records.get(localId);
 const pos=a=>a.actor.group.position;
 const forward=a=>mage.forward?.(a.actor)??new T.Vector3(Math.sin(a.actor.group.rotation.y),0,Math.cos(a.actor.group.rotation.y));
 const hand=(a,side='hand_r')=>{const p=mage.worldSocket?.(a.actor,side);return point(p)?p:null;};
 const chest=a=>a.avatarHP>0&&point(a.avatar?.center)?a.avatar.center.clone():pos(a).clone().add(new T.Vector3(0,1.04,0));
 function personalWardSurface(tar,origin,impact){
  const avatar=tar.avatarHP>0?tar.avatar?.diagnostic:null;
  return wardIncomingSurface(T,{position:pos(tar),origin,impact,avatarHeight:avatar?.height??0,avatarWidth:avatar?.width??0,fallback:forward(tar)});
 }

 const clearPoint=(p,r=.28)=>p&&p.x>=bounds[0]+r&&p.x<=bounds[1]-r&&p.z>=bounds[2]+r&&p.z<=bounds[3]-r&&!colliders.some(c=>Number.isFinite(c.minX)&&p.x>c.minX-r&&p.x<c.maxX+r&&p.z>c.minZ-r&&p.z<c.maxZ+r&&p.y<c.maxY&&p.y+1.55>c.minY);
 function lineClear(a,b){if(!a||!b||![a.x,a.y,a.z,b.x,b.y,b.z].every(Number.isFinite))return false;const av=new T.Vector3(a.x,a.y,a.z),bv=new T.Vector3(b.x,b.y,b.z),delta=bv.sub(av);for(const c of colliders){
  if(![c.minX,c.maxX,c.minY,c.maxY,c.minZ,c.maxZ].every(Number.isFinite))continue;let lo=0,hi=1;for(const axis of ['x','y','z']){const d=delta[axis],p=a[axis],n=c['min'+axis.toUpperCase()],m=c['max'+axis.toUpperCase()];if(Math.abs(d)<1e-7){if(p<n||p>m){lo=2;break;}}else {const x=(n-p)/d,y=(m-p)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));if(lo>hi)break;}}if(lo<=hi&&hi>.03&&lo<.98)return false;}return true;}
 const actorHeight=a=>a.avatarHP>0&&a.avatar?.ready?(a.avatar?.diagnostic?.height??9):MAGE_BODY_HEIGHT;
 function enemyRecords(a){return [...records.values()].filter(b=>alive(b)&&b.team!==a.team);}
 function companionTargets(a){return enemyRecords(a).flatMap(b=>{
  const result=[];for(const clone of necromancy?.cloneTargets?.(b.id)??[])result.push({...clone,id:b.id+':shadow:'+clone.id,owner:b.id,team:b.team,zone:ZONE,alive:true,kind:'summon',clone:true,height:bodyHeight({...clone,kind:'summon'})});for(const sk of b.skeleton?.alliedTargets?.()??[])result.push({...sk,id:b.id+':bone:'+sk.id,owner:b.id,zone:ZONE,alive:true,kind:'summon',height:bodyHeight({...sk,kind:'summon'}),team:b.team});const c=b.companion?.combatTarget(ZONE);if(c)result.push({...c,id:b.id+':staff:'+c.id,owner:b.id,zone:ZONE,alive:true,kind:'summon',height:bodyHeight({...c,kind:'summon'}),team:b.team,receiveHit:c.receiveHit});const wax=b.wax?.combatTarget?.(ZONE);if(wax)result.push({...wax,id:b.id+':wax:'+wax.id,owner:b.id,zone:ZONE,alive:true,kind:'summon',height:bodyHeight({...wax,kind:'summon'}),team:b.team});
  for(const t of animalAuthority.targetsOf(b.id))result.push({...t,id:b.id+':animal:'+t.id,owner:b.id,team:b.team,zone:ZONE,alive:true});
  return result;});}
 function targets(a,{includeSummons=true}={}){const base=enemyRecords(a).filter(b=>canPerceive(a,b,veil.hidden(b.id,clock))).map(b=>({id:b.id,zone:ZONE,position:pos(b).clone(),chest:chest(b),alive:true,kind:'actor',classId:b.profile.classId,elementId:b.profile.elementId,team:b.team,height:actorHeight(b),contactRadius:b.avatarHP>0?Math.max(.85,(b.avatar?.diagnostic?.width??4.1)*.22):.35,radius:b.avatarHP>0?Math.max(1.48,(b.avatar?.diagnostic?.width??4.1)*.36):.68}));return includeSummons?[...base,...companionTargets(a),...(shabtis?.targets()??[]).filter(t=>t.alive&&t.team!==a.team)]:base;}
 function closest(a,target=null){const list=targets(a),locked=target&&list.find(t=>t.id===target);if(locked)return locked;return list.filter(t=>human(a)||t.team!=null||t.kind!=='shabti').sort((x,y)=>flat(pos(a),x.position)-flat(pos(a),y.position))[0]??null;}
 vf.waterNative=createWaterNativeSupport(T,{root,camera,renderer,mobile,floor,bounds:boundsObject,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId==='elemental'&&x.elementId==='water')});
 vf.animal=createAnimalCharmerVfx(T,{root,renderer,camera,mobile,loader,cloneRig,textures:tex,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId===ANIMAL_CLASS),ground:floor,bounds:boundsObject});
 vf.amulet=createAnimalAmuletVfx(T,{root,loader,mage,renderer,camera,textures:tex,mobile,floor,enabled:[match.player,...match.rivals,match.ally].some(x=>x?.classId===SAU_CLASS)});
 const animalAuthority=createAnimalCharmerAuthority({T,readActor:id=>{const a=records.get(id);return a?read(a):null;},readTargets:owner=>{const a=records.get(owner);return a?targets(a):[];},canStand:clearPoint,avoidCircle:(owner,p,r)=>circleEvict(records.get(owner),p,r),canMove:(owner,from,to,r)=>!circleMotion(records.get(owner),from,to,r),protectedTarget:(owner,t,p)=>{const b=records.get(t.id);if(!b||!circleActive(b))return t;const q=outsideCirclePoint(T,b.circle.center,p,DUEL_RING_RADIUS,.03,t.position.y);return {...t,position:q,chest:q.clone().setY(t.chest.y),circleProxy:true};},canRide:(owner,p,r)=>!circleMotion(records.get(owner),p,p,r)&&![...records.values()].some(a=>a.id!==owner&&alive(a)&&Math.abs(pos(a).y-floor)<1.65&&flat(p,pos(a))<r+.34),lineClear,hit,bind:(id,seconds)=>{const a=records.get(id);if(!a||!alive(a)||circleActive(a))return false;a.boundUntil=Math.max(a.boundUntil,clock+seconds);return true;},onEvent:(phase,e)=>{vf.animal.event(phase,e);if(phase==='phase'&&e.phase==='boardable'){const a=records.get(e.owner);if(a)note(a,'Pule sobre o dorso do crocodilo para montar.');}},zone:ZONE,ground:floor});
 function syncRider(a,r){if(!r)return;const at=animalAuthority.seat(r),j=a.actor.jumpState;
  pos(a).copy(at);a.actor.group.rotation.y=Math.atan2(r.direction.x,r.direction.z);j.height=at.y-floor;j.grounded=true;j.velocity=0;j.flipPlan=null;j.flipTime=0;j.landingHold=0;
  const moving=r.phase==='ridden-walk',biting=r.phase==='ridden-strike';const beat=r.phaseAge*Math.PI*2/1.20;
  a.actor.verticalSurface.rotation.z=moving?.035*Math.sin(beat):0;a.actor.verticalSurface.rotation.x=biting?.12*Math.sin(Math.PI*Math.min(1,r.phaseAge/1.32)):moving?.06:0;
  a.actor.verticalSurface.position.y=moving?.025*Math.sin(beat*2):0;
  mage.play(a.actor,'CrocRider',{fade:.16,scale:r.phase==='ridden-walk'?1.1:.75});a.actor.group.updateWorldMatrix(true,true);
 }
 function startRide(a,r){if(a.wardHolding)endHeldWard(a);a.mountJump=null;cancelCast(a,'mount');a.actor.lock=0;a.actor.allowMovement=false;a.actor.jumpState.remaining=2;
  a.actor.ride={id:r.id,firstJump:-Infinity,drive:(direction,dt)=>{const next=animalAuthority.ride(a.id,direction,dt);if(next)syncRider(a,next);}};syncRider(a,r);note(a,'Montado · ataque para morder, pule duas vezes para desmontar.');}
 function finishRide(a,jump=false){const old=a.actor.ride;if(!old)return false;animalAuthority.unmount(a.id);a.actor.ride=null;
  const j=a.actor.jumpState;if(!a.actor.impactKnockback)Object.assign(j,{grounded:false,height:Math.max(0,pos(a).y-floor),velocity:0,remaining:2,flipPlan:null,flipTime:0,flipDuration:0,landingHold:0});
  a.actor.verticalSurface.rotation.x=a.actor.verticalSurface.rotation.z=0;a.actor.verticalSurface.position.y=0;
  if(jump){a.actor.lock=0;a.actor.allowMovement=true;}
  if(jump){j.remaining=1;mage.jumpActor(a.actor);note(a,'Desmontou do crocodilo.');}
  else if(a.actor.lock<=0&&!a.actor.impactKnockback&&alive(a))mage.play(a.actor,'Jump_Air',{fade:.15,restart:true});
  return true;
 }
 function riderJump(a){const r=a.actor.ride;if(!r)return false;if(clock-r.firstJump<=CROC_RIDE.doubleTap)return finishRide(a,true);r.firstJump=clock;note(a,'Pule novamente para desmontar.');return true;}
 function stepRiders(){for(const a of records.values()){
   const r=animalAuthority.mounted(a.id);if(a.actor.ride){if(!r||!alive(a)||a.stunUntil>clock||a.knockdownUntil>clock||a.frozenUntil>clock||a.boundUntil>clock||a.prison?.until>clock||shocked(a)||quakeBalancing(a)||a.actor.impactKnockback)finishRide(a);else syncRider(a,r);}
   else if(a.profile.classId===ANIMAL_CLASS&&!a.cast&&a.actor.lock<=0&&!a.actor.constraint?.movement&&alive(a)){const board=animalAuthority.board(a.id);if(board)startRide(a,board);}
  }}
 // Selection survives a manual camera orbit. Only a missing/dead target is
 // replaced, with live enemy mages preferred over incidental constructs.
 function playerTarget(a=player()){const list=targets(a),selected=list.find(t=>t.id===(a.selectedTarget??(a===player()&&!network?targetId:null)));if(selected)return selected;const ranked=list.slice().sort((x,y)=>(x.kind==='actor'?0:1)-(y.kind==='actor'?0:1)||flat(pos(a),x.position)-flat(pos(a),y.position));a.selectedTarget=ranked[0]?.id??null;if(a===player())targetId=a.selectedTarget;return ranked[0]??null;}
 function actionTarget(a,id=null){if(human(a))return id?targets(a).find(t=>t.id===id)??playerTarget(a):playerTarget(a);return closest(a,id);}
 const sau=createSauAuthority({readActors:()=>[...records.values()].map(read),event:(phase,r)=>vf.sau.event(phase,r),trapContact:(r,t,now)=>{const a=records.get(r.owner),v=records.get(t.id);if(!alive(a)||!alive(v))return false;const spec=SAU_SPELLS['sau-containment'],p=new T.Vector3(r.point.x,r.point.y+.04,r.point.z),result=hit({actor:a.id,target:v.id,spell:spec.id,damage:spec.damage,origin:p,point:chest(v),kind:'control'});if(result.kind!=='impact')return false;v.boundUntil=Math.max(v.boundUntil,now+spec.duration);v.sauBoundUntil=Math.max(v.sauBoundUntil??0,now+spec.duration);emit('sau-trap-trigger',{actor:a.id,target:v.id,spell:spec.id,point:p});return true;}});
 const targetKinds=new Set(['sau-trap','sau-chains','elemental','fire','amax','hadi','silence','bind','pacify','skeletons','necro','animal']);
 function aimPoint(a){return a.actionAimId?targets(a).find(t=>t.id===a.actionAimId):null;}
 function glyphDirection(a,spell,p){
  if(spell==='hi-nehm'&&a.cast?.repairTarget)return {target:a.cast.repairTarget.chest,forward:forward(a)};
  const captured=a.cast?.target??a.actionAimId,t=(captured&&targets(a).find(x=>x.id===captured))??(human(a)?playerTarget(a):closest(a));
  if(spell==='alyssa-earth'||spell==='alyssa-quake'||spell==='elemental-ice-trail'||spell==='elemental-frost-field')return {target:t?.position,forward:forward(a)};
  if(['ndah','basic-heal','khefa','horus-avatar','l-mun','tyet','wax-craft','wax-place','sau-reflection'].includes(spell))return {target:null,forward:forward(a)};
  return {target:t?.chest,forward:forward(a)};
 }
 // Ground-contact clips used to point the glyph at the enemy's feet,
 // allowing the tiny vertical plane to dip into the floor. Keep its normal
 // horizontal toward the foe and its anchor just above the floor/forward from
 // the caster. This is VFX-only: the exact palm-ground contact remains the
 // spell's physical origin and its timing/path are untouched.
 function visibleGlyphDirection(a,spell,p){
  const d=glyphDirection(a,spell,p);
  if(['a-max','ha-di','amos-lightning'].includes(spell))return d;
  const ground=['alyssa-earth','alyssa-quake','elemental-ice-trail','elemental-frost-field','animal-cobra','animal-crocodile','wax-place','sau-containment'].includes(spell);
  let axis=point(d.target)?d.target.clone().sub(pos(a)).setY(0):forward(a).setY(0);
  if(axis.lengthSq()<.001)axis=forward(a).setY(0);axis.normalize();
  // TERREMOTO belongs to the ground instead of the moving hand. Capture
  // a world-space anchor on the first preparation frame and keep the same
  // upright gold sign and light in front of the mage through the release.
  // The physical palm contact still decides the nearest vertex of the field.
  if(spell==='necromancy-duat-portal'&&a.cast?.s?.id===spell){const anchor=pos(a).clone().setY(floor+1.43).addScaledVector(axis,.72-PALM_GLYPH_DEPTH);return {anchor,forward:axis,target:null,scale:.88};}
  if(['alyssa-quake','elemental-frost-field'].includes(spell)&&a.cast?.s?.id===spell){
   if(!a.cast.quakeGlyphPose){const anchor=pos(a).clone().setY(floor+.62).addScaledVector(axis,.82-PALM_GLYPH_DEPTH);a.cast.quakeGlyphPose={anchor,forward:axis.clone(),target:null,scale:.58};}
   return a.cast.quakeGlyphPose;
  }
  const anchor=p.clone();anchor.y=Math.max(anchor.y,floor+(ground?.49:.72));
  const depth=anchor.clone().sub(pos(a)).dot(axis);
  if(depth<.26)anchor.addScaledVector(axis,.26-depth);
  return {anchor,forward:axis,target:null,scale:ground?.58:.50};
 }
 function lineGlyphPose(a,spell,anchor,target){const d=glyphDirection(a,spell,anchor);if(spell==='a-max'){const axis=(target??d.target)?.clone().sub(anchor).normalize()??d.forward;return glyphCastAxis(T,anchor.clone().addScaledVector(axis,-PALM_GLYPH_DEPTH),target??d.target,axis);}return glyphCastAxis(T,anchor,target??d.target,d.forward);}
 function amaxVisualStart(a,origin,target){return lineGlyphPose(a,'a-max',origin,target)?.muzzle??origin;}
 function lightningVisualHands(a,end){const hands=lightningPalms(a);if(!hands)return null;const center=hands[0].clone().lerp(hands[1],.5),pose=lineGlyphPose(a,'amos-lightning',center,end);if(!pose)return hands;const separation=hands[0].clone().sub(hands[1]).addScaledVector(pose.axis,-hands[0].clone().sub(hands[1]).dot(pose.axis));if(separation.lengthSq()>.0001)separation.normalize().multiplyScalar(.045);else separation.set(0,0,0);const age=Math.max(0,(a.cast?.age??0)-(a.cast?.releaseAt??0)),blend=clamp((age-.13)/.15,0,1);// After the glyph fades the beams return to two separate palms, but their emission
  // starts in open air IN FRONT of each hand, not from the back/inside the mesh.
  const front=hands.map(h=>{const d=point(end)?end.clone().sub(h):pose.axis.clone();if(d.lengthSq()<.0001)d.copy(pose.axis);return h.clone().addScaledVector(d.normalize(),.145);});
  return [pose.muzzle.clone().add(separation).lerp(front[0],blend),pose.muzzle.clone().sub(separation).lerp(front[1],blend)];}
 function aimForward(a){const t=aimPoint(a);if(!t)return forward(a);const d=t.position.clone().sub(pos(a)).setY(0);return d.lengthSq()>.001?d.normalize():forward(a);}
 function stepActionAim(a,dt){if(!human(a))return;if(!a.cast){a.actionAimId=null;return;}let t=aimPoint(a);if(!t&&a.cast.mode==='attack'){t=playerTarget(a);a.actionAimId=t?.id??null;a.cast.target=t?.id??null;}if(!t)return;const dx=t.position.x-pos(a).x,dz=t.position.z-pos(a).z;if(Math.hypot(dx,dz)<.02)return;const bias=a.cast?.mode==='avatar-ground'&&!a.cast?.sword?(a.cast.stomp?.30:.27):0;const yaw=Math.atan2(dx,dz)+bias,diff=Math.atan2(Math.sin(yaw-a.actor.group.rotation.y),Math.cos(yaw-a.actor.group.rotation.y));const step=clamp(diff*(1-Math.exp(-22*dt)),-17*dt,17*dt);a.actor.group.rotation.y+=step;a.actor.turnVelocity=0;}

 const has=(clip)=>Number.isFinite(mage.actionDuration?.(clip))&&mage.actionDuration(clip)>0;
 const canSpend=(a,cost)=>alive(a)&&a.energy>=cost;
 function spend(a,cost){if(!canSpend(a,cost))return false;a.energy-=cost;a.regenAfter=clock+1.25;return true;}
 const read=a=>({id:a.id,profile:a.profile,position:pos(a).clone(),feet:pos(a).clone(),forward:forward(a),health:a.health,maxHealth:CAP,energy:a.energy,silenced:a.silenceUntil>clock,dead:!alive(a),alive:alive(a),team:a.team,zone:ZONE,chest:chest(a),hidden:veil.hidden(a.id,clock),stunned:a.stunUntil>clock||shocked(a),frozen:a.frozenUntil>clock,avatarActive:a.avatarHP>0,height:actorHeight(a),contactRadius:a.avatarHP>0?Math.max(.85,(a.avatar?.diagnostic?.width??4.1)*.22):.35,circleProtected:circleActive(a),ward:a.wardUntil>clock,gear:heldGear(a),grounded:Math.abs(pos(a).y-floor)<.14||!!a.actor.ride,falling:a.actor.jumpState.velocity<0&&!a.actor.jumpState.grounded});
 const emit=(type,data={})=>{if(type==='cast'&&data.spell==='ha-wi'){const a=records.get(data.actor);a?.actor.impactRecoil?.trigger({kind:'cast',direction:forward(a)});}recent.push({type,time:clock,...data,point:data.point?.clone?.()??data.point});if(recent.length>64)recent.shift();if((data.actor===localId||data.target===localId)&&!(data.channelTick&&data.strike>0))onCamera({type,spell:data.spell,role:data.target===localId?'recipient':'caster',point:data.point,amount:(data.damage??0)+(data.avatarDamage??0)});};
 function note(a,msg){if(a.id===localId)onFeedback(msg);}
 function setCooldown(a,s){a.cooldowns.set(s.id,clock+(s.cooldown??s.recover??2));}
 function quakeBalancing(a){return !!a&&[...a.quakeSources.values(),...a.frostSources.values()].some(until=>until>clock);}
 function canAct(a,{spell=false,move=false,airAttack=false}={}){return phase==='active'&&alive(a)&&a.tasUntil<=clock&&a.frozenUntil<=clock&&a.stunUntil<=clock&&!shocked(a)&&!quakeBalancing(a)&&(!spell||a.silenceUntil<=clock)&&(!move||a.boundUntil<=clock)&&(airAttack||hovering(a.actor)||Math.abs(pos(a).y-floor)<.20);}
 function lockMotion(a,clip,seconds,mobile=false){if(!has(clip))return false;return mage.playAction?.(a.actor,clip,{fade:retimeActionSeconds(clip,.09),restart:true,scale:1,lockSeconds:seconds??mage.actionDuration(clip),allowMovement:mobile,movementCast:mobile})!==false;}
 function playCast(a,s,release,{ground=false}={}){
  if(a.cast||!canAct(a,{spell:true}))return false;
  const mobile=hovering(a.actor)||human(a)&&!a.avatarHP&&!ground&&!['avatar','repair','skeletons','fire','necro','portal'].includes(s.kind)&&s.motion!=='storm-charge';
  if(s.kind==='veil'){const clip='LmunWrapShabti',total=1.03;if(!has(clip)||!lockMotion(a,clip,total,mobile))return false;a.cast={s,mobile,mode:'cast',age:0,released:false,releaseAt:.76,total,stage:'cast',enter:total,release,ground:true,clip};return true;}
  if(s.kind==='sau-chains'&&has('AvatarCharge')){const clip='AvatarCharge',total=mage.actionDuration(clip),releaseAt=mage.motionMarker?.(clip,'release')??total*.72;if(!total||!lockMotion(a,clip,total,mobile))return false;a.cast={s,mobile,mode:'cast',age:0,released:false,releaseAt,total,stage:'cast',enter:total,release,ground:true,clip};return true;}
  if(s.kind==='portal'){const {clip,release:releaseAt,total}=DUAT_CAST;if(!has(clip)||!lockMotion(a,clip,total,false))return false;a.cast={s,mobile:false,mode:'cast',age:0,released:false,releaseAt,total,stage:'cast',enter:total,release,ground:true,clip};return true;}
  if(s.motion==='storm-charge'){const clip='StormCast',total=mage.actionDuration(clip);if(!total||!lockMotion(a,clip,total,mobile))return false;a.cast={s,mobile,mode:'cast',age:0,released:false,releaseAt:3.05,total,stage:'cast',enter:total,release,ground:true,clip};return true;}
  if(s.id==='fire-comet'){const clip='SolarCometCast';if(!has(clip)||!lockMotion(a,clip,SOLAR_DURATION,false))return false;a.cast={s,mobile:false,mode:'cast',age:0,released:false,releaseAt:SOLAR_RELEASE,total:SOLAR_DURATION,stage:'cast',enter:SOLAR_DURATION,release,ground:true,clip};return true;}
  if(s.id==='fire-prison'){const clip='FirePrisonRaise',total=mage.actionDuration(clip);if(!total||!lockMotion(a,clip,total,false))return false;a.cast={s,mobile:false,mode:'cast',age:0,released:false,releaseAt:.90,total,stage:'cast',enter:total,release,ground:true,clip};return true;}
  if(s.id==='amos-lightning'){const clip='LightningDoubleMirrored',total=mage.actionDuration(clip);if(!total||!lockMotion(a,clip,total,mobile))return false;a.cast={s,mobile,mode:'cast',age:0,released:false,releaseAt:LIGHTNING_RELEASE,total,stage:'cast',enter:total,release,ground:true,clip};return true;}
  const clip=s.kind==='avatar'&&has('AvatarCharge')?'AvatarCharge':ground?'GroundCast':s.motion==='storm-charge'&&has('StormCast')?'StormCast':'Cast_Enter';
  if(!has(clip))return false;
  const enter=mage.actionDuration(clip),groundMarker=mage.motionMarker?.(clip,'release')??(ground?null:enter);
  if(ground&&groundMarker==null)return false;
  if(!lockMotion(a,clip,ground?enter:enter+0.035,mobile))return false;
  a.cast={s,mobile,mode:'cast',age:0,released:false,releaseAt:ground?groundMarker:clip==='AvatarCharge'?(mage.motionMarker?.(clip,'release')??enter*.75):enter+(mage.motionMarker?.('Cast','release')??.10),total:ground||clip==='AvatarCharge'?enter:enter+(mage.actionDuration('Cast')||.567)+(mage.actionDuration('Cast_Exit')||.5),stage:'enter',enter,release,ground:ground||clip==='AvatarCharge',clip};return true;
 }
 function canStartWard(a){return !!a&&!a.actor.ride&&canAct(a,{spell:true,airAttack:true})&&!a.cast&&!a.wardHolding&&a.wardUntil<=clock&&clock>=a.wardCooldownUntil&&clock>=(a.cooldowns.get('ndah')??0)&&canSpend(a,human(a)?WARD_HOLD.activation:WARD_HOLD.npcCost);}
 function canCast(a,id){if(a.actor.ride)return false;if(id==='ndah')return canStartWard(a);if(a.wardHolding)return false;if(ANIMAL_SPELLS[id]&&(heldGear(a)!=null||animalAuthority.isActive(a.id,id)))return false;if(id==='sau-reflection'&&sau.activeReflection(a.id,clock))return false;if(id==='necromancy-life-drain'&&!necromancy?.canCast?.(a.id,id))return false;if(id==='l-mun'&&(heldGear(a)!=null||veil.status(a.id)))return false;if(id===DUAT_PORTAL.id&&(!human(a)||heldGear(a)!=null||!duatPortal.available()||a.prison?.until>clock||!a.actor.jumpState.grounded))return false;const s=ALL_CDV_SPELLS[id]??necromancySpecs[id];if(!s||(!catalogCaps.has(id)&&!necromancy?.canCast?.(a.id,id))||!classLegal(a.profile,s)||!canAct(a,{spell:true})||a.cast||clock<(a.cooldowns.get(id)??0)||!canSpend(a,s.cost))return false;if(id==='horus-avatar'&&(poolActive(a.circle)||!a.avatar?.ready||a.avatarHP>0))return false;if(spellStaff(s)&&heldGear(a)!=='staff')return false;if(s.kind==='fist'&&(heldGear(a)||a.fistUntil>clock||!a.fistGlow?.count))return false;if(s.kind==='repair'&&!shabtis?.remainsTargets?.().some(t=>flat(pos(a),t.position)<=s.range&&lineClear(chest(a),t.chest)))return false;if(a.peaceUntil>clock&&['elemental','fire','amax','hadi','silence','bind','pacify','necro','skeletons','fist','sau-trap','sau-chains','animal'].includes(s.kind))return false;if((s.kind==='elemental'||s.kind==='fire'||s.kind==='necro'||s.kind.startsWith('sau-'))&&heldGear(a)!=null)return false;return true;}
 function poolActive(circle){return !!circle&&circle.hits>0&&clock<circle.until;}
 function insideCircle(a){return !!a&&alive(a)&&!!a.circle&&flat(pos(a),a.circle.center)<=DUEL_RING_PROTECTION_RADIUS;}
 function circleActive(a){return !!a&&poolActive(a.circle)&&insideCircle(a);}
 function circleState(circle){const protectedIds=poolActive(circle)?[...records.values()].filter(a=>a.circle===circle&&insideCircle(a)).map(a=>a.id):[];return {team:circle.team,center:circle.center.clone(),radius:DUEL_RING_RADIUS,hits:poolActive(circle)?circle.hits:0,maxHits:4,seconds:poolActive(circle)?Math.max(0,circle.until-clock):0,active:poolActive(circle),protectedIds,flash:Math.max(0,1-(clock-circle.flashAt)/.72),rippleContact:circle.rippleContact??null,rippleAge:circle.rippleContact?clock-circle.rippleAt:null};}
 function circleSurface(a,origin,p,source=null){const c=a.circle.center;const from=flat(origin,c)>=DUEL_RING_RADIUS?origin:source&&flat(source,c)>=DUEL_RING_RADIUS?source:outsideCirclePoint(T,c,source??origin,DUEL_RING_RADIUS,.2,origin.y);const surface=circleProtectionSurface(T,{center:c,radius:DUEL_RING_RADIUS,origin:from,point:p,targetPosition:pos(a),forward:forward(a)});if(surface?.kind==='boundary')return surface;
  const q=outsideCirclePoint(T,c,from,DUEL_RING_RADIUS,0,p.y),n=q.clone().sub(c).setY(0).normalize();return {point:q,normal:n,kind:'boundary',fraction:0};}
 function hadiExterior(c,origin,y){for(const margin of [HA_DI.hitRadius+.14,HA_DI.hitRadius*.70,1.0,.22]){const q=outsideCirclePoint(T,c.center,origin,DUEL_RING_RADIUS,margin,y);if(clearPoint(q,.22))return q;}return outsideCirclePoint(T,c.center,origin,DUEL_RING_RADIUS,.22,y);}
 function hostileCircles(owner){return [...teamCircles.values()].filter(c=>c.team!==owner.team&&poolActive(c));}
 function circleEvict(owner,p,r=.26){for(const c of hostileCircles(owner)){if(flat(p,c.center)>=DUEL_RING_RADIUS+r)continue;const base=outsideCirclePoint(T,c.center,p,DUEL_RING_RADIUS,r+.12,p.y);for(const deg of [0,.18,-.18,.36,-.36,.6,-.6,1,-1]){const dir=base.clone().sub(c.center).setY(0).applyAxisAngle(new T.Vector3(0,1,0),deg),q=c.center.clone().add(dir).setY(p.y);if(clearPoint(q,r))return q;}}return null;}
 function circleMotion(owner,from,to,r=.26){return hostileCircles(owner).some(c=>circleSegmentEnters(from,to,c.center,DUEL_RING_RADIUS+r))?'wall':null;}
 function circleProxy(a,t,observer){if(!circleActive(t))return {id:t.id,position:pos(t).clone(),state:t,chest:()=>chest(t),waltDuel:true};const q=outsideCirclePoint(T,t.circle.center,observer,DUEL_RING_RADIUS,.03,pos(t).y),proxy={...t,group:{...t.group,position:q},circleProxy:true};return {id:t.id,position:q,state:proxy,circleProxy:true,circleCenter:t.circle.center.clone(),circleRadius:DUEL_RING_RADIUS,chest:()=>q.clone().setY(chest(t).y),waltDuel:true};}
 function blockCircle(req,from,tar,origin,p){
   const c=tar.circle,key=circleContactKey(req,clock),same=key&&c?.lastBlockKey===key;
   if(!insideCircle(tar)||!poolActive(c)&&!same)return null;
   if(!same){c.hits=Math.max(0,c.hits-1);c.flashAt=clock;c.lastBlockKey=key;}
   const surface=circleSurface(tar,origin,p,pos(from)),q=surface.point,n=surface.normal;
   tar.actor.impactRecoil?.trigger({kind:'block',direction:n});circleVisual.impactWorld({point:q,normal:n,clock});c.rippleContact=q.clone();c.rippleAt=clock;
   particleContact(req,q,origin,'blocked',n);emit('blocked',{actor:from.id,target:tar.id,spell:req.spell,point:q,protection:'circle',surface:'boundary',castId:req.castId});
   return {damage:0,blocked:true,kind:'blocked',point:q,normal:n,localizedWard:true,circle:true};
 }
 function startKnockback(a,source,options){
   if(a.actor.impactKnockback||!alive(a)||a.avatarHP>0)return false;
   const state=createImpactKnockback({position:pos(a),origin:source,ground:a.actor.ground,...options,clearSegment:(from,to)=>{
    const q=new T.Vector3(to.x,to.y,to.z),p=new T.Vector3(from.x,from.y,from.z);
    // Conservatively reserve the feet/body footprint along the entire ground path.
    // Neither an airborne arc nor a low frame rate can jump over a solid wall.
    if(!clearPoint(q,.38)||!lineClear(p.clone().add(new T.Vector3(0,.23,0)),q.clone().add(new T.Vector3(0,.23,0))))return false;
    if(a.prison?.until>clock&&flat(q,a.prison.center)>a.prison.radius)return false;
    return ![...records.values()].some(b=>b!==a&&alive(b)&&flat(pos(b),q)<.67&&flat(pos(b),q)<flat(pos(b),p)-1e-6);
   }});
   if(!state)return false;a.actor.impactKnockback=state;if(state.startHeight>0){pos(a).y=state.ground+state.startHeight;a.actor.jumpState.height=state.startHeight;}
   a.actor.jumpState.hover=null;a.actor.verticalSurface.rotation.x=a.actor.verticalSurface.rotation.y=a.actor.verticalSurface.rotation.z=0;if(a.actor.airFlight){a.actor.airFlight.weight=0;a.actor.airFlight.heading=0;}a.actor.jumpState.grounded=false;a.actor.jumpState.remaining=0;a.actor.jumpState.velocity=0;a.actor.jumpState.onChange?.(0);
   return true;
 }
 function stepKnockback(a,dt){
   const state=a.actor.impactKnockback;if(!state)return;
   const r=stepImpactKnockback(state,dt,pos(a));a.actor.jumpState.height=r.height;
   a.actor.jumpState.grounded=r.landed;
   a.lastKnockback={...r,start:state.start,position:pos(a).toArray()};
   if(r.landed){a.actor.impactKnockback=null;mage.groundForKnockdown(a.actor);a.actor.jumpState.remaining=2;a.actor.jumpState.onChange?.(2);}
 }
 function particleContact(req,p,origin,kind='hit',normal=null,ground=false){return vf.impactParticles.burst({point:p,origin,normal,spell:req.spell??req.kind??'melee',kind,floor,ground,channelTick:req.channelTick===true,strike:req.strike??0});}
 function hit(req){
  const from=records.get(req.owner??req.actor),tar=records.get(req.target),originRaw=req.origin??(from&&pos(from)),pointRaw=req.point??(tar&&chest(tar)),origin=point(originRaw)?originRaw:originRaw&&new T.Vector3(originRaw.x,originRaw.y,originRaw.z),p=point(pointRaw)?pointRaw:pointRaw&&new T.Vector3(pointRaw.x,pointRaw.y,pointRaw.z);if(!from||!alive(from)||phase!=='active'||!point(origin)||!point(p))return {damage:0,kind:'miss',point:p};
  if(!tar){const st=shabtis?.targets().find(t=>t.id===req.target);if(st){if(!lineClear(origin,p))return {damage:0,kind:'miss',point:p};const r=shabtis.hit(st.id,{source:from.id,damage:Math.max(0,Number(req.damage)||0)*SCALE,kind:['a-max',CLASS_BASIC_FIRE.id].includes(req.spell)?'fire':req.kind??'magic',castId:req.castId??String(++serial)});if(r.ok&&r.damage>0)particleContact(req,p,origin);return {damage:r.damage??0,kind:r.ok?'impact':'miss',point:p};}const s=companionTargets(from).find(t=>t.id===req.target),amount=(s?.clone||s?.animal)?Math.min(s.health,Math.max(0,Number(req.damage)||0)*SCALE):1;if(!s||!lineClear(origin,p)||!s.receiveHit?.({attacker:origin,source:pos(from),zone:ZONE,reach:flat(origin,s.position)+.20,kind:req.kind??'projectile',damage:amount,familiarLimb:!!req.familiarLimb}))return {damage:0,kind:'miss',point:p};particleContact(req,p,origin);emit('hit',{actor:from.id,target:s.id,summonOwner:s.owner,spell:req.spell,damage:amount,point:p});return {damage:amount,kind:'impact',point:p};}
  if(!alive(tar)||tar.team===from.team||!lineClear(origin,p))return {damage:0,kind:'miss',point:p};
  const ringBlock=blockCircle(req,from,tar,origin,p);if(ringBlock)return ringBlock;
  const tyetGuardian=req.spell==='animate-shabti'&&[...records.values()].find(a=>a.team===tar.team&&a.sanctuary?.until>clock&&tyetContains(pos(tar),a.sanctuary.center));
  if(tyetGuardian){vf.tyet.hit(tyetGuardian.id,p);particleContact({spell:'tyet'},p,origin,'blocked',origin.clone().sub(p).normalize());emit('blocked',{actor:from.id,target:tar.id,spell:'tyet',point:p});return {damage:0,blocked:true,kind:'blocked',point:p};}
  const ref=sau.activeReflection(tar.id,clock);
  if(ref&&req.kind==='projectile'&&req.spell!=='sau-reflected-bolt'){
   const surf=personalWardSurface(tar,origin,p),q=surf?.point??p,n=surf?.normal??origin.clone().sub(p).normalize();
   if(sau.consume(tar.id,clock,{kind:req.kind,spell:req.spell,origin,point:q})){
    const end=chest(from),shot={...SAU_BASIC,id:'sau-reflected-bolt',cost:0,damage:Math.max(0,Number(req.damage)||0),range:Math.max(24,flat(q,end)+2),speed:24},id=++serial,d=end.clone().sub(q).normalize();
    flights.push({id,actor:tar.id,target:from.id,spell:shot.id,origin:q.clone(),point:end.clone(),current:q.clone(),aimHeight:end.y,age:0,duration:Math.max(.10,q.distanceTo(end)/shot.speed),s:shot,strike:0});vf.sau.launch(id,q,d);
    particleContact({spell:'sau-reflection'},q,origin,'blocked',n);emit('reflect',{actor:tar.id,target:from.id,spell:shot.id,reflectedSpell:req.spell,point:q});return {damage:0,blocked:true,reflected:true,kind:'blocked',point:q,normal:n,localizedWard:true};
   }
  }
  // Area spell protection is distinct from the existing localized incoming
  // patch. Personal N’DAH takes precedence for an explicitly invoked ward
  // against area damage; no additional shared circle charge is spent.
  if(tar.wardUntil>clock&&isWardAreaSpell(req.spell)){
   tar.wardHit=clock;
   const above=req.spell==='fire-comet'||req.spell==='amos-storm',source=above?chest(tar).clone().add(new T.Vector3(0,8,0)):origin;
   const surf=personalWardSurface(tar,source,p),q=above?pos(tar).clone().add(new T.Vector3(0,tar.avatarHP>0?(tar.avatar?.diagnostic?.height??9)*1.13:2.34,0)):surf?.point??p,n=surf?.normal??source.clone().sub(chest(tar)).normalize();
   tar.areaWard?.impact(clock,tar.wardUntil,n);presentWard(tar);tar.actor.impactRecoil?.trigger({kind:'block',direction:n});
   particleContact(req,q,origin,'blocked',n);emit('blocked',{actor:from.id,target:tar.id,spell:req.spell,point:q,protection:'ward',surface:'dome'});
   return {damage:0,blocked:true,kind:'blocked',point:q,normal:n,areaWard:true};
  }
  // Downward giant strikes contact a localized canopy before reaching the mage.
  if(req.downward&&tar.avatarHP<=0&&tar.wardUntil>clock){
   const circle=false;tar.wardHit=clock;
   const q=new T.Vector3(pos(tar).x,Math.max(pos(tar).y+1.92,origin.y),pos(tar).z),n=new T.Vector3(0,1,0);
   if(req.contactSurface){q.copy(req.contactSurface);}
   overheadWard.impactWorld({point:q,normal:n,clock});
   tar.actor.impactRecoil?.trigger({kind:'block',direction:new T.Vector3(0,1,0)});
   particleContact(req,q,origin,'blocked',n);emit('blocked',{actor:from.id,target:tar.id,spell:req.spell,point:q,protection:circle?'circle':'ward',surface:'overhead'});return {damage:0,blocked:true,kind:'blocked',point:q,normal:n,localizedWard:true};
  }
  if(tar.wardUntil>clock){
   tar.wardHit=clock;
   const surf=personalWardSurface(tar,origin,p),q=surf?.point??p,n=surf?.normal??origin.clone().sub(chest(tar)).normalize();
   // A single transparent patch at the actual incoming side. No dependence on
   // current actor yaw, no always-visible bubble; keep the approved hit window.
   tar.actor.impactRecoil?.trigger({kind:'block',direction:n});
   tar.wardVisual?.impactWorld({point:q,normal:n,clock,scale:surf?.scale??1,follow:()=>pos(tar)});tar.wardAimDir=n.clone();tar.wardAimUntil=clock+.22;presentWard(tar);
   particleContact(req,q,origin,'blocked',n);emit('blocked',{actor:from.id,target:tar.id,spell:req.spell,point:q,protection:'ward',surface:'localized'});
   return {damage:0,blocked:true,kind:'blocked',point:q,normal:n,localizedWard:true};
  }
  const sourceDamage=Math.max(0,Number(req.damage)||0),scaled=req.necroExact||req.spell==='animate-shabti'?sourceDamage:sourceDamage*SCALE;
  if(scaled<=0)return {damage:0,kind:'impact',point:p};
  let hpDamage=scaled,avatarDamage=0;
  if(tar.avatarHP>0&&clock<tar.avatarUntil){const through=Math.max(0,scaled-tar.avatarHP);avatarDamage=Math.min(tar.avatarHP,scaled);tar.avatarHP=Math.max(0,tar.avatarHP-scaled);hpDamage=through;if(!tar.avatarHP){tar.avatarUntil=0;mage.setAvatarActive?.(tar.actor,false);}}
  const old=tar.health;tar.health=Math.max(0,tar.health-hpDamage);const damage=old-tar.health;tar.hitSerial++;tar.stunUntil=Math.max(tar.stunUntil,clock+(req.spell===AIR_BASIC.id?.05:.22));from.damageDone+=damage;
  if(tar.cast&&(!tar.cast.released||tar.cast.s.id==='amos-lightning'))cancelCast(tar,'hit');
  if(alive(tar)){
   if((req.spell==='ha-di'||req.spell==='alyssa-quake'||req.spell==='alyssa-earth'||req.downward)&&damage>0&&!tar.avatarHP&&!shocked(tar)&&tar.knockdownUntil<=clock&&has('HaDiKnockdown')){
    // Do not cancel already released persistent magic (only its caster pose).
    if(tar.cast){if(tar.cast.released){clearAmaxAim(tar);clearStaffThrow(tar);tar.actionAimId=null;tar.cast=null;}else cancelCast(tar,'hit');}
    const grip=tar.gearGroup&&mage.socket?.(tar.actor,'hand_r');
    tar.knockdownGearAxis=grip?new T.Vector3(0,1,0).applyQuaternion(tar.gearGroup.quaternion).applyQuaternion(grip.getWorldQuaternion(new T.Quaternion()).invert()):null;
    const airHeight=req.spell==='ha-di'?Math.max(0,pos(tar).y-tar.actor.ground):0;mage.groundForKnockdown?.(tar.actor);mage.face(tar.actor,req.spell==='ha-di'?pos(from):origin,1);
    const len=mage.actionDuration('HaDiKnockdown');if(lockMotion(tar,'HaDiKnockdown',len)){tar.knockdownUntil=clock+len;tar.stunUntil=Math.max(tar.stunUntil,tar.knockdownUntil);if(req.spell==='ha-di')startKnockback(tar,pos(from),{distance:HA_DI.push,duration:HA_DI.knockbackDuration,peak:HA_DI.knockbackPeak,startHeight:airHeight});else if(req.spell==='alyssa-earth')startKnockback(tar,origin,{distance:4.5,duration:.92,peak:1.55});else if(req.spell==='fire-comet')startKnockback(tar,pos(tar).distanceTo(req.pushOrigin??origin)<.20?pos(from):(req.pushOrigin??origin),{distance:4.8,duration:.96,peak:1.8});}
   }else if(req.spell==='elemental-water-wave'){
    const dir=pos(tar).clone().sub(origin).setY(0).normalize();if(dir.lengthSq()>.001){tar.waterPush={dir,distance:req.push??2.5,age:0};if(!shocked(tar)&&!quakeBalancing(tar))lockMotion(tar,'Hit',mage.actionDuration('Hit')||.5);}
   }else if(req.spell===AIR_BASIC.id){
    const dir=pos(tar).clone().sub(origin).setY(0).normalize();
    if(dir.lengthSq()>.001){tar.airPush={dir,distance:AIR_BASIC.push*(tar.avatarHP?.40:1),age:0};if(tar.actor.jumpState.grounded&&!shocked(tar)&&!quakeBalancing(tar)&&tar.knockdownUntil<=clock){mage.face(tar.actor,origin,.3);if(tar.actor.current!=='WindResistanceB'){cancelCast(tar,'wind');lockMotion(tar,'WindResistanceB',.70);}else tar.actor.lock=Math.max(tar.actor.lock,.70);tar.stunUntil=Math.max(tar.stunUntil,clock+.30);}}
   }else if(tar.knockdownUntil<=clock&&!req.channelTick&&!shocked(tar)&&!quakeBalancing(tar)){const reaction=req.spell===EARTH_BASIC.id&&has('EarthBasicHit')?'EarthBasicHit':'Hit';lockMotion(tar,reaction,mage.actionDuration(reaction)||retimeActionSeconds('Hit',.37));}
  }else{cancelCast(tar,'defeated');lockMotion(tar,has('Defeat')?'Defeat':'Hit',has('Defeat')?mage.actionDuration('Defeat'):(mage.actionDuration('Hit')||retimeActionSeconds('Hit',.37)));}
  
  if(req.freezeDuration)tar.frozenUntil=clock+req.freezeDuration;
  if(req.push&&!['ha-di','elemental-water-wave'].includes(req.spell)){const d=pos(tar).clone().sub(req.downward?(req.pushOrigin??pos(from)):origin).setY(0).normalize();const q=pos(tar).clone().addScaledVector(d,req.push);if(clearPoint(q)&&lineClear(pos(tar).clone().add(new T.Vector3(0,.2,0)),q.clone().add(new T.Vector3(0,.2,0))))pos(tar).copy(q);}
  if(req.spell==='a-max'||req.spell==='fire-comet')vf.residue.hit({point:p,zone:ZONE,spell:req.spell,follow:()=>chest(tar),floor,kind:'hit'});
  if(damage+avatarDamage>0)particleContact(req,p,origin);
  emit('hit',{actor:from.id,target:tar.id,spell:req.spell,damage,avatarDamage,point:p,channelTick:req.channelTick===true,strike:req.strike??0});checkResult();return {damage,avatarDamage,kind:'impact',point:p,freezeDuration:req.freezeDuration??0,targetPoint:pos(tar).clone()};
 }
 function heal(a,n){if(!alive(a)||a.health>=CAP)return false;a.health=Math.min(CAP,a.health+n);return true;}
 function transferDrainEnergy({actor,target,amount,ratio,cap=100}){const a=records.get(actor),b=records.get(target);if(!alive(a)||!alive(b)||phase!=='active'||a.team===b.team||circleActive(b))return {drained:0,restored:0};const drained=Math.min(Math.max(0,b.energy),Math.max(0,amount)),restored=Math.min(Math.max(0,100-a.energy),drained*ratio,cap);b.energy=Math.max(0,b.energy-drained);a.energy=Math.min(100,a.energy+restored);a.regenAfter=Math.max(a.regenAfter,clock+1.25);b.regenAfter=Math.max(b.regenAfter,clock+1.25);return {drained,restored};}
 function completeDrain({actor,target,duration}){const a=records.get(actor),b=records.get(target);if(!alive(a)||!alive(b)||phase!=='active'||a.team===b.team||circleActive(b))return {drained:0,restored:0,silenced:false};const drained=b.energy,restored=100-a.energy;b.energy=0;a.energy=100;b.regenAfter=Math.max(b.regenAfter,clock+duration);return {drained,restored,silenced:drainSilence(target,duration,actor)};}
 function drainSilence(target,duration,source){const a=records.get(target);if(!alive(a)||phase!=='active'||circleActive(a))return false;a.silenceUntil=Math.max(a.silenceUntil,clock+duration);const r=a.cast;
  // Silence prevents new magic and unfinished magic attacks. It does not
  // confiscate physical sword/fist attacks or already released fields.
  if(r&&((r.mode==='attack'&&r.s.id==='ha-wi')||r.mode==='earth-basic'||r.mode==='air-basic'||r.mode==='animal-amulet'||r.mode==='throw'||r.mode==='touch'||r.mode==='touch-approach'||!r.released&&r.mode==='cast'||r.s.id==='amos-lightning')){
   if(r.s.id==='necromancy-life-drain')necromancy?.cancel?.(a.id,'silenced');
   cancelCast(a,'silenced');a.actor.lock=0;mage.play(a.actor,a.actor.idleClip,{fade:.12});
  }
  emit('silenced',{actor:source,target,spell:'necromancy-life-drain',duration,point:chest(a)});note(a,'Magia esgotada por 3 s · movimento e golpes físicos livres.');return true;
 }
 function checkResult(){if(phase!=='active'||network&&!network.isHost)return;const r=resultFor([...records.values()],player().team);if(r)finish(r.outcome);}
 function finish(result){if(phase!=='active')return;phase='resolved';outcome=result;dirtyResult=true;localWardInput=false;veil.clear(records.values());for(const c of teamCircles.values()){c.hits=0;c.rippleContact=null;}for(const a of records.values()){if(a.actor.ride)finishRide(a);cancelCast(a,'end');if(a.actor.impactKnockback){a.actor.impactKnockback=null;mage.groundForKnockdown(a.actor);}mage.setStormWind?.(a.actor,false);mage.setShadowPrisonStruggle?.(a.actor,false);a.elemental?.cancel?.('end');a.fire?.cancel?.('end');a.prison=null;a.boundUntil=0;a.frozenUntil=0;a.silenceUntil=0;endHeldWard(a);a.wardUntil=0;a.avatarHP=0;mage.setAvatarActive?.(a.actor,false);a.fistGlow?.set(false,clock,0);a.fistUntil=0;a.sanctuary=null;a.skeleton?.reset?.();a.companion?.reset?.();a.wax?.dismiss?.();a.avatar?.update?.({active:false,size:9,reveal:0,immediate:true});a.wardVisual?.hide?.();a.areaWard?.hide();a.shockSources.clear();a.quakeSources.clear();a.frostSources.clear();a.actor.quakeBrace?.restore();mage.setQuakeSurfaceLift?.(a.actor,0,1);a.actor.lightningShock?.clear?.();a.actor.impactRecoil?.clear();a.actor.model.visible=true;}flights.length=0;duatPortal.clear();circleVisual.hide();overheadWard.hide();vf.hawi.clear();vf.earth.clear();vf.impactParticles.clear();vf.airBasic.clear();vf.fireBasic.clear();vf.iceBasic.clear();vf.waterNative.clear();sau.clear();vf.sau.clear();animalAuthority.clear();vf.animal.clear();vf.amulet.clear();vf.khopeshTrail.clear();vf.tyet.clear();vf.tas.clear();vf.hadi.update(0,false);vf.amax.cancelCharges();palmGlyphs.clearAll();for(const a of records.values())vf.amax.cancel(a.id);vf.elemental.clear();vf.fire.clear();vf.solar.clear();vf.water.update(0,'ended');vf.residue.update(0,'ended');vf.amax.update(0,'ended');for(const e of effects.splice(0)){e.m.removeFromParent();e.m.material.dispose();e.m.geometry.dispose();e.tex?.dispose();}necromancy?.clear?.();necromancyVfx?.clear?.();shabtis?.reset?.();movement.setBlocked?.({movement:true,jump:true});movement.clear?.();onResult({outcome:result,detail:result==='victory'?'Todos os rivais foram derrotados.':result==='defeat'?(match.mode==='ffa3'?'Você foi eliminado.':'Seu time ficou sem vitalidade.'):'O duelo terminou sem vencedor.'});}
 function clearStaffThrow(a){a.actor.staffThrowPose?.restore?.();a.actor.staffThrowPose=null;}
 function clearAmaxAim(a){a.actor.amaxAimPose?.restore?.();a.actor.amaxAimPose=null;a.actor.hadiHandPose?.restore?.();a.actor.hadiHandPose=null;a.actor.frontalDischarge?.restore?.();a.actor.frontalDischarge=null;}
 function cancelCast(a,reason){a.actor.familiarAimPose?.restore();a.actor.familiarAimPose=null;if(a.cast?.mode==='chalk-draw')finishChalk(a,reason);vf.fireBasic.clearCharge(a.id);vf.earth.cancelOwner(a.id);clearAmaxAim(a);a.actionAimId=null;clearStaffThrow(a);if(a.cast?.s?.kind==='elemental')a.elemental?.cancel?.(reason);if(a.cast?.s?.id==='amos-lightning')mage.releaseShock?.(a.actor);if(a.cast?.s?.kind==='fire')a.fire?.cancel?.(reason);a.cast=null;if(reason==='end'||reason==='defeated')vf.amax.cancel(a.id);else vf.amax.cancelCharge(a.id);}
 function projectileBarrier(r){
  const tar=records.get(r.target);if(!alive(tar)||chest(tar).distanceTo(r.point)>(tar.avatarHP>0?Math.max(1.48,(tar.avatar?.diagnostic?.width??4.1)*.36):.68)||!lineClear(r.origin,r.point))return null;
  if(circleActive(tar))return circleSurface(tar,r.origin,r.point,pos(records.get(r.actor)))?.point??null;
  if(r.spell!=='sau-reflected-bolt'&&r.spell!=='ha-di'&&sau.activeReflection(tar.id,clock))return personalWardSurface(tar,r.origin,r.point)?.point??null;
  if(tar.wardUntil<=clock)return null;
  return personalWardSurface(tar,r.origin,r.point)?.point??null;
 }
 const projectile=(a,s,t,origin,point,duration,id)=>{
  const r={id:id??++serial,actor:a.id,target:t?.id??null,spell:s.id,origin:origin.clone(),point:point.clone(),age:0,duration,s};flights.push(r);
  const barrier=()=>projectileBarrier(r);
  if(s.id==='a-max'){const pose=lineGlyphPose(a,s.id,r.origin,r.point);palmGlyphs.captureRelease(a.id,s.id,pose);const visualOrigin=pose?.muzzle??r.origin;if(a.lastAmaxRelease){a.lastAmaxRelease.glyph=pose?.center.toArray();a.lastAmaxRelease.visualOrigin=visualOrigin.toArray();}vf.amax.launch(a.id,visualOrigin,r.point,ZONE,duration,barrier);}
  else if(s.id==='ha-wi'){const pose=lineGlyphPose(a,s.id,r.origin,r.point);vf.hawi.event('launch',{id:r.id,origin:pose?.muzzle??r.origin,point:r.point,duration,swing:1,wardContact:barrier});}
  return r;
 };
 function releaseProjectile(a,s,t){const isAmax=s.id==='a-max',origin=isAmax?amaxPalm(a):gearTip(a);if(!origin)return false;const valid=t&&flat(pos(a),t.position)<=s.range&&lineClear(origin,t.chest),end=valid?t.chest.clone():origin.clone().addScaledVector(human(a)?aimForward(a):forward(a),Math.min(20,s.range));if(!valid&&s.id!=='ha-wi')return false;
  if(!lineClear(origin,end)){let lo=0,hi=1;for(let i=0;i<10;i++){const m=(lo+hi)/2;if(lineClear(origin,origin.clone().lerp(end,m)))lo=m;else hi=m;}end.lerpVectors(origin,end,lo);}
  if(!spend(a,s.cost))return false;if(isAmax){const right=hand(a,'hand_r'),tip=gearTip(a);a.lastAmaxRelease={frontal:a.actor.frontalDischarge?.inspect(),twoHand:a.actor.amaxAimPose?.inspect?.(),actualGrip:amaxGripAudit(a),origin:origin.toArray(),palm:amaxPalm(a)?.toArray(),rightHand:right?.toArray(),staffTip:tip?.toArray(),gear:heldGear(a),marker:a.cast?.releaseAt,aim:{dir:end.clone().sub(origin).normalize().toArray(),shaft:a.actor.amaxAimPose?.pose?.axis.toArray()??null,dot:a.actor.amaxAimPose?.pose?.aimDot??null}};}a.shots++;setCooldown(a,s);projectile(a,s,valid?t:null,origin,end,clamp(origin.distanceTo(end)/(s.id==='ha-wi'?17:12),.16,1.75));emit('cast',{actor:a.id,spell:s.id,point:origin});return true;
 }

 function classBasic(a){const id=classBasicId(a.profile,heldGear(a),{avatar:!!a.avatarHP});return [AIR_BASIC,CLASS_BASIC_FIRE,CLASS_BASIC_NECRO,CLASS_BASIC_DIVINE,SAU_BASIC,CLASS_BASIC_WATER].find(s=>s.id===id)??null;}
 function beginAir(a,t,s=AIR_BASIC){
  const staff=heldGear(a)==='staff',amulet=s.id===SAU_BASIC.id,clip=amulet?(staff?ANIMAL_AMULET_STAFF_CLIP:ANIMAL_AMULET_CLIP):(staff?AIR_BASIC_STAFF_CLIP:AIR_BASIC_CLIP);
  if(!canAct(a,{spell:true})||!canSpend(a,s.cost*3)||!has(clip))return false;
  const mobile=human(a)||hovering(a.actor),len=mage.actionDuration(clip);
  if(!mage.playAction?.(a.actor,clip,{fade:.09,restart:true,lockSeconds:len,allowMovement:mobile,movementCast:mobile}))return false;
  if(human(a))a.actionAimId=t?.id??null;
  a.cast={s,mode:amulet?'animal-amulet':'air-basic',mobile,clip,staff,age:0,total:len,marks:amulet?ANIMAL_AMULET_MARKS:staff?AIR_STAFF_MARKS:AIR_GUST_MARKS,next:0,target:t?.id??null,released:false};return true;
 }

 function stepAnimalAmuletCast(a,r){
  if(a.actor.current!==r.clip){a.cast=null;return;}
  let sampled=false;
  while(r.next<3&&r.age>=r.marks[r.next]){
   const i=r.next++,t=actionTarget(a,r.target);sampled=sampleContact(a,r.clip,r.marks[i])||sampled;
   const side=animalThrowSide(i,r.staff),origin=mage.worldSocket?.(a.actor,side,new T.Vector3(0,.055,0))??hand(a,side);
   if(!origin||!canSpend(a,r.s.cost))continue;
   spend(a,r.s.cost);a.shots++;r.released=true;
   const inReach=t&&flat(pos(a),t.position)<=r.s.range,dir=(inReach?t.position.clone().sub(origin):forward(a)).setY(0).normalize(),right=new T.Vector3(-dir.z,0,dir.x);
   let land=(inReach?t.position.clone().addScaledVector(dir,-.82).addScaledVector(right,(i-1)*.28):origin.clone().addScaledVector(dir,r.s.range)).setY(floor+.06);
   for(let j=0;j<8&&!clearPoint(land,.16);j++)land.lerp(pos(a).clone().setY(floor+.06),.15);
   const duration=clamp(flat(origin,land)/r.s.speed,.25,1.28),id=++serial,bounceEnd=land.clone().addScaledVector(dir,.54).setY(floor+.09);
   flights.push({id,actor:a.id,target:inReach?t.id:null,spell:r.s.id,origin:origin.clone(),land,bounceEnd,current:origin.clone(),dir,age:0,duration,bounceTime:.40,bounced:false,s:r.s,strike:i});
   vf.amulet.launch(id,origin,dir);emit('cast',{actor:a.id,spell:r.s.id,point:origin,strike:i,side,land:land.toArray(),drawFrom:'necklace'});
  }
  if(sampled&&r.age<r.total)sampleContact(a,r.clip,r.age);
  if(r.age>=r.total)a.cast=null;
 }
 function stepAnimalAmuletFlight(r,dt){
  const a=records.get(r.actor);if(!alive(a)){vf.amulet.resolve(r.id,'miss',r.current);return true;}
  const flight=clamp(r.age/r.duration,0,1),bouncing=flight>=1,prev=r.current.clone();
  if(!bouncing){const peak=clamp(flat(r.origin,r.land)*.105,.44,1.85);r.current.copy(r.origin).lerp(r.land,flight);r.current.y+=4*peak*flight*(1-flight);}
  else {if(!r.bounced){r.bounced=true;vf.amulet.bounce(r.id,r.land);emit('amulet-bounce',{actor:r.actor,spell:r.spell,point:r.land,strike:r.strike});}const u=clamp((r.age-r.duration)/r.bounceTime,0,1);r.current.copy(r.land).lerp(r.bounceEnd,u);r.current.y+=.72*Math.sin(Math.PI*u);}
  const protectedVictim=records.get(r.target);if(circleActive(protectedVictim)&&circleSegmentEnters(prev,r.current,protectedVictim.circle.center,DUEL_RING_RADIUS)){
   const res=hit({actor:r.actor,target:r.target,spell:r.spell,damage:r.s.damage,origin:r.origin,point:chest(protectedVictim),kind:'projectile',castId:r.id,strike:r.strike});vf.amulet.resolve(r.id,res.kind,res.point??prev);emit('amulet-explode',{actor:r.actor,target:r.target,spell:r.spell,point:res.point??prev,strike:r.strike,result:res.kind});return true;
  }
  const direction=r.current.clone().sub(prev);if(direction.lengthSq()>.00001)direction.normalize();else direction.copy(r.dir);if(!lineClear(prev,r.current)){vf.amulet.resolve(r.id,'miss',prev);return true;}vf.amulet.move(r.id,r.current,direction,r.age);
  if(bouncing&&r.age>=r.duration+r.bounceTime*.68){const t=targets(a).find(q=>q.id===r.target),valid=t&&flat(r.current,t.position)<=1.32+(t.contactRadius??.35)&&Math.abs(t.position.y-floor)<1.68&&lineClear(r.current,t.chest);
   const res=valid?hit({actor:r.actor,target:t.id,spell:r.spell,damage:r.s.damage,origin:r.origin,point:t.chest,kind:'projectile',strike:r.strike}):{kind:'miss',point:r.current};vf.amulet.resolve(r.id,res.kind,res.point??r.current);emit('amulet-explode',{actor:r.actor,target:t?.id,spell:r.spell,point:r.current,strike:r.strike,result:res.kind});return true;
  }return false;
 }
 function stepAirCast(a,r){
  if(a.actor.current!==r.clip){vf.fireBasic.clearCharge(a.id);a.cast=null;return;}
  let sampled=false;
  const source=i=>r.staff?gearTip(a):mage.worldSocket?.(a.actor,AIR_GUST_HANDS[i],new T.Vector3(0,.055,0))??hand(a,AIR_GUST_HANDS[i]);
  if(r.s.id===CLASS_BASIC_FIRE.id&&r.next<r.marks.length){const lead=r.marks[r.next]-r.age;if(lead>0&&lead<=.14){const i=r.next;vf.fireBasic.charge(a.id,()=>source(i),1-lead/.14);}else vf.fireBasic.clearCharge(a.id);}

  while(r.next<r.marks.length&&r.age>=r.marks[r.next]){
   const i=r.next++,t=actionTarget(a,r.target);sampled=sampleContact(a,r.clip,r.marks[i])||sampled;
   const side=AIR_GUST_HANDS[i],origin=source(i);
   if(!origin)continue;
   if(!canSpend(a,r.s.cost))continue;spend(a,r.s.cost);a.shots++;r.released=true;
   const necro=r.s.id===CLASS_BASIC_NECRO.id,divine=r.s.id===CLASS_BASIC_DIVINE.id,ice=r.s.id===CLASS_BASIC_WATER.id,inReach=t&&flat(pos(a),t.position)<=r.s.range;
   const valid=inReach&&(necro||lineClear(origin,t.chest));
   // A locked necromancer shot always points at the selected enemy even
   // when an obstacle/range prevents a hit; it never follows camera yaw.
   const aim=(necro||divine||ice)&&t?t.chest.clone().sub(origin).normalize():forward(a),p=valid?t.chest.clone():origin.clone().addScaledVector(aim,r.s.range);
   const id=++serial,dir=p.clone().sub(origin).normalize();
   flights.push({id,actor:a.id,target:valid?t.id:null,spell:r.s.id,origin:origin.clone(),point:p,current:origin.clone(),aimHeight:p.y,age:0,duration:Math.max(.10,p.distanceTo(origin)/r.s.speed),s:r.s,strike:i});
   if(r.s.id===CLASS_BASIC_FIRE.id){vf.fireBasic.clearCharge(a.id);vf.fireBasic.launch(id,origin,dir);}
   else if(necro||divine){const flight=flights.at(-1);vf.hawi.event('launch',{id,origin,point:p,duration:flight.duration,colors:divine?DIVINE_BOLT_COLORS:NECRO_BOLT_COLORS,...(divine?{backdrop:"dark"}:{}),worldTracked:true,wardContact:()=>projectileBarrier(flight)??flight.point});}
   else if(ice){vf.iceBasic.launch(id,origin,dir);vf.waterNative.launch(id,origin,dir);}
   else vf.airBasic.launch(id,origin,dir);
   emit('cast',{actor:a.id,spell:r.s.id,point:origin,strike:i,side,localSide:origin.clone().sub(pos(a)).dot(new T.Vector3(1,0,0).applyQuaternion(a.actor.group.quaternion))});
  }
  if(sampled&&r.age<r.total)sampleContact(a,r.clip,r.age);
  if(r.age>=r.total){vf.fireBasic.clearCharge(a.id);a.cast=null;}
 }
 function stepAirFlight(r,dt){
  const a=records.get(r.actor);
  const fire=r.spell===CLASS_BASIC_FIRE.id,necro=r.spell===CLASS_BASIC_NECRO.id,divine=r.spell===CLASS_BASIC_DIVINE.id,ice=r.spell===CLASS_BASIC_WATER.id,sauBolt=r.spell==='sau-reflected-bolt';
  const resolve=(kind,p,normal,localized)=>fire?vf.fireBasic.resolve(r.id,kind,p,normal):(necro||divine)?vf.hawi.event(kind,{id:r.id,point:p,normal,localizedWard:localized===true}):ice?(vf.iceBasic.resolve(r.id,kind,p,normal),vf.waterNative.resolve(r.id,kind,p)):sauBolt?vf.sau.resolve(r.id,kind,p):vf.airBasic.resolve(r.id,kind,p);
  if(!alive(a)){resolve('miss',r.current);return true;}
  const t=targets(a).find(q=>q.id===r.target);
  if(t&&flat(r.origin,t.position)<=r.s.range+2)r.point.set(t.chest.x,(necro||divine||ice||sauBolt)?t.chest.y:r.aimHeight,t.chest.z);
  const dest=projectileBarrier(r)??r.point,dir=dest.clone().sub(r.current),distance=dir.length(),step=r.s.speed*dt;
  if(distance>.001)dir.multiplyScalar(1/distance);else dir.copy(forward(a));
  const next=r.current.clone().addScaledVector(dir,Math.min(distance,step));
  if(!lineClear(r.current,next)){resolve('miss',r.current);return true;}
  r.current.copy(next);if(fire)vf.fireBasic.move(r.id,next,dir,r.age);else if(necro||divine)vf.hawi.move(r.id,next,dir);else if(ice)vf.iceBasic.move(r.id,next,dir,r.age);else if(sauBolt)vf.sau.move(r.id,next,dir,r.age);else vf.airBasic.move(r.id,next,dir,r.age);
  if(distance<=step+.001||r.age>=(sauBolt?Math.max(1.5,r.duration+.35):1.5)){
   const valid=t&&t.chest.distanceTo(r.point)<=Math.max(.82,t.radius??0)&&lineClear(r.origin,t.chest)&&distance<=step+.001;
   const res=valid?hit({actor:r.actor,target:t.id,spell:r.spell,damage:r.s.damage,origin:r.origin,point:t.chest,kind:'projectile',strike:r.strike}):{kind:'miss',point:r.current};
   if(divine&&['impact','blocked'].includes(res.kind))vf.hadi.sparkle(res.point??r.current,res.kind);resolve(res.kind,res.point??r.current,res.normal,res.localizedWard);return true;
  }return false;
 }
 function stepFrostSlide(a,dt){
  const r=a.frostSlide;if(!r||!a.frostSources.size||!a.actor.jumpState.grounded||!alive(a))return;
  r.age+=dt;const pulse=Math.max(0,Math.sin(r.age*4.2));const move=(.12+.48*pulse)*dt;
  const p=pos(a),next=p.clone().addScaledVector(r.dir,move);
  if(clearPoint(next,.35)&&(!a.prison||a.prison.until<=clock||flat(next,a.prison.center)<=a.prison.radius)&&lineClear(p.clone().add(new T.Vector3(0,.2,0)),next.clone().add(new T.Vector3(0,.2,0))))p.copy(next);
 }
 function stepWaterPush(a,dt){const r=a.waterPush;if(!r)return;const distance=r.distance*gustDisplacement(r.age,dt,.48);r.age+=dt;const p=pos(a),next=p.clone().addScaledVector(r.dir,distance);if(clearPoint(next)&&lineClear(p.clone().add(new T.Vector3(0,.2,0)),next.clone().add(new T.Vector3(0,.2,0))))p.copy(next);if(r.age>=.48)a.waterPush=null;}
 function stepAirPush(a,dt){
  const r=a.airPush;if(!r)return;
  const distance=r.distance*gustDisplacement(r.age,dt);r.age+=dt;
  const p=pos(a),next=p.clone().addScaledVector(r.dir,distance);
  if(clearPoint(next)&&lineClear(p.clone().add(new T.Vector3(0,.2,0)),next.clone().add(new T.Vector3(0,.2,0))))p.copy(next);
  if(r.age>=AIR_BASIC.pushSeconds)a.airPush=null;
 }
 function earthEligible(a){return classBasicId(a.profile,heldGear(a),{avatar:!!a.avatarHP})===EARTH_BASIC.id;}
 function earthGround(a,t,index){
  const d=t?.position?.clone().sub(pos(a)).setY(0)??forward(a);if(d.lengthSq()<.001)d.copy(forward(a));d.normalize();
  const side=new T.Vector3(-d.z,0,d.x),sign=index===1?-1:1;
  for(const [l,f] of [[.72,.30],[.52,.38],[.40,.22]]){
   const p=pos(a).clone().addScaledVector(side,l*sign).addScaledVector(d,f).setY(floor);
   if(clearPoint(p,.26)&&lineClear(chest(a),p.clone().add(new T.Vector3(0,1,0))))return p;
  }return null;
 }
 function beginEarth(a,t){
  const staff=heldGear(a)==='staff',clip=staff?AIR_BASIC_STAFF_CLIP:EARTH_THROW_CLIP,marks=staff?AIR_STAFF_MARKS:EARTH_THROW_MARKS;
  if(!vf.earth.ready||!canAct(a,{spell:true})||!canSpend(a,EARTH_BASIC.cost*3)||!has(clip))return false;
  const mobile=human(a),len=mage.actionDuration(clip);
  if(!mage.playAction?.(a.actor,clip,{fade:.09,restart:true,scale:1,lockSeconds:len,allowMovement:mobile,movementCast:mobile}))return false;
  if(human(a))a.actionAimId=t?.id??null;
  a.cast={s:EARTH_BASIC,mode:'earth-basic',mobile,staff,clip,age:0,total:len,marks,next:0,rises:0,pending:new Map(),target:t?.id??null,released:false};
  return true;
 }
 function stepEarthCast(a,r){
  if(a.actor.current!==r.clip){vf.earth.cancelOwner(a.id);a.cast=null;return;}
  while(r.rises<r.marks.length&&r.age>=r.marks[r.rises]-EARTH_RISE_LEAD){
   const i=r.rises++,t=actionTarget(a,r.target),g=earthGround(a,t,i);
   if(!g)continue;const id=++serial,origin=g.clone().add(new T.Vector3(0,1,0));
   if(vf.earth.start({id,owner:a.id,ground:g,lead:EARTH_RISE_LEAD}))r.pending.set(i,{id,origin});
  }
  let sampled=false;
  while(r.next<r.marks.length&&r.age>=r.marks[r.next]){
   const i=r.next++,pending=r.pending.get(i),t=actionTarget(a,r.target);sampled=sampleContact(a,r.clip,r.marks[i])||sampled;
   if(!pending)continue;r.pending.delete(i);
   if(!canSpend(a,r.s.cost)||!t||flat(pos(a),t.position)>r.s.range||!lineClear(pending.origin,t.chest)){vf.earth.resolve(pending.id,'miss',pending.origin);continue;}
   if(!spend(a,r.s.cost)){vf.earth.resolve(pending.id,'miss',pending.origin);continue;}
   a.shots++;r.released=true;
   const p=t.chest.clone(),distance=p.distanceTo(pending.origin);
   flights.push({id:pending.id,actor:a.id,target:t.id,spell:r.s.id,origin:pending.origin.clone(),point:p,current:pending.origin.clone(),aimHeight:p.y,age:0,duration:Math.max(.10,distance/r.s.speed),s:r.s,tracked:true});
   vf.earth.launch(pending.id,pending.origin);emit('cast',{actor:a.id,spell:r.s.id,point:pending.origin,strike:i});
  }
  if(sampled&&r.age<r.total)sampleContact(a,r.clip,r.age);
  if(r.age>=r.total){vf.earth.cancelOwner(a.id);a.cast=null;}
 }
 function stepEarthFlight(r,dt){
  const a=records.get(r.actor);if(!alive(a)){vf.earth.resolve(r.id,'miss',r.current);return true;}
  const t=targets(a).find(q=>q.id===r.target);
  // Track the moving target horizontally without following their jump
  // vertically, so the familiar double-jump dodge still works.
  if(t&&flat(r.origin,t.position)<=r.s.range+2)r.point.set(t.chest.x,r.aimHeight,t.chest.z);
  const barrier=projectileBarrier(r),dest=barrier??r.point,dir=dest.clone().sub(r.current),distance=dir.length(),step=r.s.speed*dt;
  if(distance>.001)dir.multiplyScalar(1/distance);else dir.set(0,0,1);
  const next=r.current.clone().addScaledVector(dir,Math.min(distance,step));
  if(!lineClear(r.current,next)){let lo=0,hi=1;for(let i=0;i<7;i++){const m=(lo+hi)/2;if(lineClear(r.current,r.current.clone().lerp(next,m)))lo=m;else hi=m;}vf.earth.resolve(r.id,'miss',r.current.clone().lerp(next,lo));return true;}
  r.current.copy(next);vf.earth.move(r.id,next,dir,r.age);
  if(distance<=step+.001||r.age>=1.35){const valid=t&&t.chest.distanceTo(r.point)<=Math.max(.82,t.radius??0)&&lineClear(r.origin,t.chest)&&distance<=step+.001;
   const res=valid?hit({actor:r.actor,target:t.id,spell:r.spell,damage:r.s.damage,origin:r.origin,point:t.chest,push:.18,kind:'projectile'}):{kind:'miss',point:r.current};
   vf.earth.resolve(r.id,res.kind,res.point??r.current);return true;
  }
  return false;
 }
 // The left-hand release fixes the warning at a world coordinate. No tracking
 // after release: everyone has the same deterministic escape window online.
 function resolveHadi(r,a){
  if(!alive(a)){vf.hadi.clearCharge(r.id);return;}
  const mark={x:r.mark.x,y:r.mark.y,z:r.mark.z,airborne:r.markAirborne};
  const target=records.get(r.target),ring=circleActive(target)?target.circle:null;
  const redirected=ring&&(r.circleMark===ring||haDiTargetInMark(targets(a).find(t=>t.id===r.target),mark));
  const blast=redirected?hadiExterior(ring,r.origin,r.mark.y):r.mark.clone();if(!r.markAirborne)blast.y=floor+.04;
  const contactMark={x:blast.x,y:r.markAirborne?blast.y:floor,z:blast.z,airborne:r.markAirborne};
  const candidates=targets(a).filter(t=>(haDiTargetInMark(t,contactMark)||redirected&&t.id===r.target&&circleActive(records.get(t.id)))&&lineClear(r.origin,t.chest));
  const outcomes=candidates.map(t=>hit({actor:r.actor,target:t.id,spell:r.spell,damage:r.s.damage,origin:r.origin,point:t.chest,push:HA_DI.push,kind:'hadi',castId:r.id}));
  const struck=outcomes.some(res=>res.kind==='impact');
  // The announced area always explodes once, even when the target escapes or
  // shields; individual shield contact visuals remain handled by hit().
  vf.hadi.impact(blast,struck?'hit':r.markAirborne?'air':'ground',r.id,r.markAirborne);
  if(!r.markAirborne){vf.residue.hit({point:blast,zone:ZONE,spell:'ha-di',floor,kind:'solid'});particleContact({spell:'ha-di'},blast,r.origin,'ground',null,true);}
  emit('impact',{actor:r.actor,spell:r.spell,point:blast});
 }
 function updateFlights(dt){for(let i=flights.length-1;i>=0;i--){const r=flights[i];r.age+=dt;if(r.spell===SAU_BASIC.id){if(stepAnimalAmuletFlight(r,dt))flights.splice(i,1);continue;}if([AIR_BASIC.id,CLASS_BASIC_FIRE.id,CLASS_BASIC_NECRO.id,CLASS_BASIC_DIVINE.id,CLASS_BASIC_WATER.id,'sau-reflected-bolt'].includes(r.spell)){if(stepAirFlight(r,dt))flights.splice(i,1);continue;}if(r.spell===EARTH_BASIC.id){if(stepEarthFlight(r,dt))flights.splice(i,1);continue;}
  if(r.age<r.duration)continue;flights.splice(i,1);const a=records.get(r.actor);if(r.spell==='ha-di'){resolveHadi(r,a);continue;}if(!alive(a))continue;const t=targets(a).find(q=>q.id===r.target);const eligible=t&&t.chest.distanceTo(r.point)<=(r.s.id==='ha-wi'?(t.radius??.85):Math.max(1.10,t.radius??0))&&lineClear(r.origin,r.point);
  const res=eligible?hit({actor:r.actor,target:r.target,spell:r.spell,damage:r.s.damage,origin:r.origin,point:r.point,push:r.s.id==='ha-wi'?.22:.64,kind:'projectile'}):{kind:'miss',point:r.point};
  if(r.spell==='a-max')vf.amax.resolve(r.actor,res.kind==='impact'?'hit':res.kind,res.point,ZONE,res.normal,res.localizedWard===true);else if(r.spell==='ha-wi')vf.hawi.event(res.kind,{id:r.id,point:res.point,normal:res.normal,localizedWard:res.localizedWard===true});
 }}
 function followGear(a,dt=0){if(a.cast?.mode==='chalk-draw')a.actor.chalkPose?.apply(a.cast.path?.tip,a.cast.age);a.actor.carryStaff=a.gear==='staff'&&!a.staffAway;
  const held=heldGear(a),r0=a.cast,spell=r0?.s?.id,open=!!r0&&r0.mode!=='attack'&&r0.mode!=='avatar-ground';
  const waxPhase=held==='wax_lump'&&a.wax?.active?a.wax.status().phase:null;
  const carryingWax=!!waxPhase&&['shaping','settling','placing','recalling'].includes(waxPhase)&&!(spell==='wax-place'&&r0.released);
  const placing=held==='wax_lump'&&!!waxPhase&&!carryingWax;
  const powerFists=a.fistUntil>clock&&!held&&!open;
  const animalGrip=r0?.mode==='animal-amulet'&&r0.next<3&&animalDrawWindow(r0.age,r0.next).held?animalThrowSide(r0.next,r0.staff):null;
  const right=animalGrip==='hand_r'?'wax_lump':held&&!placing?held:spell==='ha-di'?'relaxed':open?'open':['attack','avatar-ground'].includes(r0?.mode)||powerFists?'fist':'relaxed';
  const two=spell==='a-max'&&held==='staff'?a.actor.amaxAimPose?.pose:null;
  const left=animalGrip==='hand_l'?'wax_lump':spell==='sau-reflection'&&!r0.released?'khopesh':two&&two.weight>.75?'staff':spell==='ha-di'?'hadi':spell==='l-mun'?'relaxed':open?'open':['attack','avatar-ground'].includes(r0?.mode)||powerFists?'fist':'relaxed';
  a.actor.hands?.set(right,left,dt);
  if(a.profile.classId===SAU_CLASS){const wrist=mage.socket?.(a.actor,'hand_l'),p=spell==='sau-reflection'&&!r0.released?mage.worldSocket?.(a.actor,'hand_l',a.actor.hands?.gripPosition('khopesh')??new T.Vector3(0,.06,0)):null;vf.sau.hold(a.id,p,wrist?.getWorldQuaternion(new T.Quaternion()),!!p);}
  if(a.profile.classId===SAU_CLASS)vf.amulet.follow(a,dt,alive(a)&&!veil.hidden(a.id,clock));
  if(!a.gearGroup||a.staffAway&&a.gear==='staff')return;
  // Amax uses its own bilateral fitted shaft constraint; do not reorient either wrist independently.
  if(two){
   // Use the final live socket after movement/turning, not a cached world
   // point from the previous skeletal update. In the arm-space constraint
   // the shaft never moves longitudinally relative to its gripping hand.
   const grip=mage.worldSocket(a.actor,'hand_r',a.actor.hands.gripPosition('staff')),axis=two.axisLocal.clone().applyQuaternion(a.actor.group.getWorldQuaternion(new T.Quaternion())).normalize();
   a.gearGroup.visible=alive(a);a.gearGroup.position.copy(grip).addScaledVector(axis,-two.rearOffset);a.gearGroup.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);a.gearGroup.updateMatrixWorld(true);return;
  }
  const r=a.cast,throwPose=r?.throwPose;
  const carrying=name=>{const ac=a.actor.actions?.get?.(name);return a.actor.carryStaff&&!r&&ac?.isRunning?.()?clamp(ac.getEffectiveWeight?.()??0,0,1)*(1-(a.actor.wind?.upperWeight??0)):0;};
  const carryWeight=carrying(HUMAN_RUN_STAFF);
  const flipAction=a.actor.actions?.get?.('DoubleJumpFlip'),flipping=a.actor.current==='DoubleJumpFlip',flipWeight=flipping?1:clamp(flipAction?.getEffectiveWeight?.()??0,0,1);
  if(a.actor.carryStaff&&flipping&&!a.staffFlipGrip){
    // Sample the ready/carry grip in the hand's local frame, then preserve it
    // throughout the somersault. Never keep the shaft pointing at world up.
    a.staffFlipGrip=(a.staffGripAxisLocal??new T.Vector3(...RUN_CARRY_AXIS)).clone();
  }
  if(!a.actor.carryStaff||(!flipping&&flipWeight<.005))a.staffFlipGrip=null;

  const hadiPose=a.cast?.s.id==='ha-di'?a.actor.hadiHandPose:null;
  const palm=carryWeight>0?staffPalmOffset.clone().lerp(new T.Vector3(...RUN_CARRY_PALM),carryWeight):staffPalmOffset;
  const p=mage.worldSocket?.(a.actor,'hand_r',a.actor.hands?.gripPosition(a.gear)??palm)??hand(a);if(!p){a.gearGroup.visible=false;return;}a.gearGroup.visible=!!a.gear&&alive(a)&&!(a.gear==='wax_lump'&&a.wax?.active);a.gearGroup.position.copy(p);const aim=forward(a);
  if(a.gear==='staff'){// B low guard holds the long staff diagonally to the side, not vertical past the floor.
  const readyAxis=spell==='ha-di'?new T.Vector3(0,1,0).addScaledVector(new T.Vector3().crossVectors(aim,new T.Vector3(0,1,0)).normalize(),.28).addScaledVector(aim,.06).normalize():aim.clone().add(new T.Vector3(0,.27,0)).addScaledVector(new T.Vector3().crossVectors(aim,new T.Vector3(0,1,0)),.07).normalize(),b=mage.socket?.(a.actor,'hand_r');

  if(carryWeight>0&&b){const axis=new T.Vector3(...RUN_CARRY_AXIS).applyQuaternion(b.getWorldQuaternion(new T.Quaternion())).normalize();readyAxis.lerp(axis,carryWeight).normalize();}
  if(a.staffFlipGrip&&b&&flipWeight>0){
    const axis=a.staffFlipGrip.clone().applyQuaternion(b.getWorldQuaternion(new T.Quaternion())).normalize();
    // Quaternion interpolation is stable even when the flipped shaft is
    // almost exactly opposite the idle shaft during landing crossfade.
    const turn=new T.Quaternion().setFromUnitVectors(readyAxis,axis);
    readyAxis.applyQuaternion(new T.Quaternion().slerp(turn,flipWeight)).normalize();
  }
  const d=throwPose?throwPose.axis(r.poseAge??r.age):readyAxis;if(throwPose&&r.released&&!r.releasing)d.lerp(readyAxis,clamp(((r.poseAge??r.age)-r.releaseAt)/retimeActionSeconds('ThrowStaff',.28),0,1)).normalize();a.gearGroup.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);if(!throwPose&&!a.cast){const b=mage.socket?.(a.actor,'hand_r');if(b)a.staffGripAxisLocal=d.clone().applyQuaternion(b.getWorldQuaternion(new T.Quaternion()).invert());}if(['air-basic','earth-basic','attack'].includes(a.cast?.mode)&&a.cast.staff&&b){const axis=new T.Vector3(-1,0,0).applyQuaternion(b.getWorldQuaternion(new T.Quaternion())).normalize();
   // The longer staff follows the sword donor wrist, but cannot penetrate the
   // arena floor during its low preparation. Clamp elevation, retain azimuth.
   const h=Math.max(.02,p.y-floor-.06),y=clamp(axis.y,-Math.min(1,h/.797484),Math.min(1,h/.91));
   if(Math.abs(y-axis.y)>.001){const horizontal=axis.clone().setY(0);if(horizontal.lengthSq()<.001)horizontal.copy(aim);axis.copy(horizontal.normalize().multiplyScalar(Math.sqrt(Math.max(0,1-y*y)))).setY(y);}
   a.gearGroup.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);}else if(a.cast?.mode==='attack'&&a.equipHandRest){const b=mage.socket?.(a.actor,'hand_r');if(b){const q=a.actor.group.getWorldQuaternion(new T.Quaternion()),local=q.clone().invert().multiply(b.getWorldQuaternion(new T.Quaternion())),delta=local.multiply(a.equipHandRest.clone().invert());a.gearGroup.quaternion.premultiply(q.clone().multiply(delta).multiply(q.invert()));}}}
  else if(a.gear==='khopesh'){
   // Vinish's native blade runs along +X; the fixed hilt is the prop origin.
   // Follow the animated wrist so the sword swings with the strike, including
   // the double jump and recoil, rather than pointing independently at the rival.
   const wrist=mage.socket?.(a.actor,'hand_r');
   if(wrist){
    const q=wrist.getWorldQuaternion(new T.Quaternion()),axis=new T.Vector3(-1,0,0).applyQuaternion(q);
    a.gearGroup.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0).applyQuaternion(q),axis,new T.Vector3(0,0,1).applyQuaternion(q)));
    const activeStrike=['attack','avatar-ground'].includes(a.cast?.mode)||a.actor.current==='DoubleJumpFlip'||a.actor.current==='HaDiKnockdown';
    if(!activeStrike){const desired=aim.clone().add(new T.Vector3(0,.20,0)).normalize();a.gearGroup.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(axis,desired));}
   }
  }
  else if(a.gear==='chalk'){const r=a.cast?.mode==='chalk-draw'?a.cast:null,b=mage.socket?.(a.actor,'hand_r');const axis=r?a.gearGroup.position.clone().sub(r.path.tip):new T.Vector3(-1,0,0).applyQuaternion(b?.getWorldQuaternion(new T.Quaternion())??new T.Quaternion());if(r){a.gearGroup.scale.y=clamp(axis.length()/.185,.80,1.40);a.gearGroup.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());a.gearGroup.updateMatrixWorld(true);r.tipError=new T.Vector3(0,-.185,0).applyMatrix4(a.gearGroup.matrixWorld).distanceTo(r.path.tip);return;}a.gearGroup.scale.y=1;a.gearGroup.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());}
  else a.gearGroup.quaternion.identity();
  if(a.knockdownGearAxis&&(a.gear==='staff'||a.gear==='khopesh')){
   const ac=a.actor.actions?.get('HaDiKnockdown'),w=a.actor.current==='HaDiKnockdown'?1:clamp(ac?.getEffectiveWeight?.()??0,0,1),b=mage.socket?.(a.actor,'hand_r');
   if(w>.005&&b){const base=new T.Vector3(0,1,0).applyQuaternion(a.gearGroup.quaternion),axis=a.knockdownGearAxis.clone().applyQuaternion(b.getWorldQuaternion(new T.Quaternion())).normalize();const flatAxis=axis.clone().setY(0);if(flatAxis.lengthSq()<.001)flatAxis.copy(aim);flatAxis.normalize();axis.lerp(flatAxis,1-clamp((p.y-floor-.12)/.55,0,1)).normalize();
    const q=new T.Quaternion().setFromUnitVectors(base,axis);base.applyQuaternion(new T.Quaternion().slerp(q,w)).normalize();a.gearGroup.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),base);
   }else a.knockdownGearAxis=null;
  }
  if(a.gear==='khopesh'){
   const axis=new T.Vector3(0,1,0).applyQuaternion(a.gearGroup.quaternion).normalize();
   const bladeCurve=new T.Vector3(0,0,1).applyQuaternion(a.gearGroup.quaternion).normalize();
   const retain=['attack','avatar-ground'].includes(a.cast?.mode)||a.actor.current==='DoubleJumpFlip'||a.actor.current==='Jump'||a.actor.current==='HaDiKnockdown';
   if(!retain||a.khopeshRoll==null){
    const down=new T.Vector3(0,-1,0).addScaledVector(axis,axis.y);if(down.lengthSq()>.001){down.normalize();a.khopeshRoll=Math.atan2(new T.Vector3().crossVectors(bladeCurve,down).dot(axis),bladeCurve.dot(down));}
   }
   if(a.khopeshRoll!=null)a.gearGroup.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,a.khopeshRoll));
  }
  // The item is constrained to the SAME fitted hand, not the actor heading.
  // Respect the established throw/attack/HA-DI axes; make the wrist follow
  // the handle, then recompute the socket in that final wrist frame.
  const wrist=mage.socket?.(a.actor,'hand_r');
  if(wrist&&a.actor.hands){
   if(a.gear!=='wax_lump'){
    const current=new T.Vector3(-1,0,0).applyQuaternion(wrist.getWorldQuaternion(new T.Quaternion())).normalize();
    const wanted=new T.Vector3(0,1,0).applyQuaternion(a.gearGroup.quaternion).normalize();
    let q=new T.Quaternion().setFromUnitVectors(current,wanted).multiply(wrist.getWorldQuaternion(new T.Quaternion()));
    if(a.gear==='staff'&&!throwPose&&!hadiPose&&a.actor.current!=='HaDiKnockdown'){
     const lower=mage.socket?.(a.actor,'lowerarm_r'),fit=fitStaffWrist(T,{lower,wrist,shaft:wanted,prefer:new T.Vector3(0,-1,0)});
     if(fit){q=wrist.getWorldQuaternion(new T.Quaternion());a.lastStaffWrist={angle:fit.angle,forearm:fit.forearm.toArray(),hand:fit.hand.toArray(),shaft:fit.shaft.toArray()};}
    }
    wrist.quaternion.copy(wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)).normalize();
    wrist.updateWorldMatrix(false,true);
    if(a.gear==='staff'&&!a.cast)a.staffGripAxisLocal=new T.Vector3(-1,0,0);
   }
   if(a.gear==='wax_lump'&&!r0&&a.actor.jumpState.grounded){
    const elbow=mage.worldSocket(a.actor,'lowerarm_r'),wp=wrist.getWorldPosition(new T.Vector3());
    if(elbow){const hy=wp.clone().sub(elbow).normalize(),inward=new T.Vector3().crossVectors(new T.Vector3(0,1,0),aim).normalize(),hz=inward.clone().negate().addScaledVector(hy,inward.dot(hy));if(hz.lengthSq()>.01){hz.normalize();const hx=new T.Vector3().crossVectors(hy,hz).normalize(),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(hx,hy,hz));wrist.quaternion.copy(wrist.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)).normalize();wrist.updateWorldMatrix(false,true);}}
   }
   a.gearGroup.position.copy(wrist.localToWorld(a.actor.hands.gripPosition(a.gear)));
   // Keep idle/carry grip on the same physical staff midpoint as Amax.
   // Explicit throw, HA-DI and swing marker poses retain their authored pivots.
   if(a.gear==='staff'&&(!a.cast||spell==='a-max'||spell==='ha-di'))a.gearGroup.position.addScaledVector(new T.Vector3(0,1,0).applyQuaternion(a.gearGroup.quaternion),.056258);
   if(a.gear==='wax_lump')a.gearGroup.quaternion.copy(wrist.getWorldQuaternion(new T.Quaternion()));
  }
  a.gearGroup.updateMatrixWorld(true);
 }
 // Amax's authoritative origin is the midpoint of the actual staff shaft.
 function amaxPalm(a){if(a?.gear==='staff'&&!a.staffAway&&a.gearGroup){followGear(a);return a.gearGroup.localToWorld(new T.Vector3(0,-.056258,0));}return null;}
 function amaxGripAudit(a){
  if(a.gear!=='staff'||a.staffAway||a.cast?.s.id!=='a-max'||!a.gearGroup||!a.actor.hands)return null;
  followGear(a);
  const prop=a.gearGroup.getWorldPosition(new T.Vector3()),axis=new T.Vector3(0,1,0).applyQuaternion(a.gearGroup.getWorldQuaternion(new T.Quaternion())).normalize(),center=prop.clone().addScaledVector(axis,-.056258);
  const r=mage.worldSocket(a.actor,'hand_r',a.actor.hands.gripPosition('staff')),l=mage.worldSocket(a.actor,'hand_l',a.actor.hands.gripPosition('staff'));
  const rad=p=>{const v=p.clone().sub(prop),long=v.dot(axis);return {long,radius:v.addScaledVector(axis,-long).length()};};
  const target=glyphDirection(a,'a-max',center).target;
  return {right:rad(r),left:rad(l),rightPalm:r.toArray(),leftPalm:l.toArray(),center:center.toArray(),shaft:axis.toArray(),aimDot:point(target)?target.clone().sub(center).normalize().dot(axis):null};
 }
 function gearTip(a){followGear(a);return a.gear==='staff'&&!a.staffAway&&a.tip?.getWorldPosition(new T.Vector3())||null;}
 function equip(a,id){const gear=id==='none'?null:id;if(a.knockdownUntil>clock||!allowedGear(a.profile,gear)||a.staffAway&&gear==='staff'||a.cast||!alive(a))return false;if(gear&&!gearTemplates[gear])return false;
  if(a.gearGroup){root.remove(a.gearGroup);a.gearGroup=null;a.tip=null;}
  a.gear=gear;a.khopeshRoll=null;a.staffFlipGrip=null;a.staffGripAxisLocal=null;const bone=mage.socket?.(a.actor,'hand_r');a.equipHandRest=bone?a.actor.group.getWorldQuaternion(new T.Quaternion()).invert().multiply(bone.getWorldQuaternion(new T.Quaternion())):null;mage.setReady?.(a.actor,(gear==='staff'||gear==='khopesh')&&has('WeaponGuardLow')?'WeaponGuardLow':has('BattleIdle')?'BattleIdle':'Idle');if(gear){const g=new T.Group();g.name=a.id+' · '+gear;g.add(cloneRig(gearTemplates[gear]));root.add(g);a.gearGroup=g;if(gear==='khopesh'){const tip=new T.Object3D();tip.name='KhopeshRealTip';tip.position.set(-.0,.53338,.10);g.add(tip);a.tip=tip;}else if(gear==='staff'){const tip=new T.Object3D();tip.name='RuneStaffRealTip';tip.position.y=.797484;const base=new T.Object3D();base.name='RuneStaffRealBase';base.position.y=-.91;g.add(tip,base);a.tip=tip;}}followGear(a);return true;}
 function lightningPalms(a){const offset=new T.Vector3(0,.055,0),l=mage.worldSocket?.(a.actor,'hand_l',offset),r=mage.worldSocket?.(a.actor,'hand_r',offset);return point(l)&&point(r)?[l,r]:null;}
 function caster(a){return {...read(a),grounded:read(a).grounded||hovering(a.actor),forward:human(a)&&a.actionAimId?aimForward(a):forward(a),strictTarget:human(a)&&!!a.actionAimId,blocked:phase!=='active'||a.frozenUntil>clock||a.stunUntil>clock||shocked(a)||a.silenceUntil>clock||heldGear(a)!=null,targetId:human(a)?(a.actionAimId??playerTarget(a)?.id??null):a.actionAimId??null};}
 function makeSpecials(a){
  const base={T,readCaster:()=>caster(a),readTargets:()=>targets(a),readFloor:()=>floor,readCeiling:()=>Infinity,readRoomBounds:()=>boundsObject,isGroundOccupied:p=>!clearPoint(p,.75),lineClear,canSpend:cost=>canSpend(a,cost),spend:(cost,_c,s)=>{if(!spend(a,cost))return false;setCooldown(a,s);return true;},beginMotion:(s,cb)=>playCast(a,s,cb,{ground:['earth-palm','earth-quake','ice-trail','frost-field'].includes(s.motion)}),stopMotion:()=>{a.cast=null;},resolveContact:req=>hit({...req,damage:req.damage,push:ALL_CDV_SPELLS[req.spell]?.push,freezeDuration:ALL_CDV_SPELLS[req.spell]?.freezeDuration}),previewContact:({spell,actor,target,origin,point:p})=>{if(!['amos-lightning','alyssa-quake','alyssa-earth','elemental-water-wave','elemental-ice-trail','elemental-frost-field','fire-prison','fire-comet'].includes(spell))return null;const tar=records.get(target);if(!tar||!alive(tar))return null;if(circleActive(tar)||insideCircle(tar)&&tar.circle.lastBlockKey?.startsWith([clock,a.id,spell].join('|')+'|'))return circleSurface(tar,origin,p,pos(a));if(tar.wardUntil>clock&&isWardAreaSpell(spell))return personalWardSurface(tar,origin,p);if(tar.wardUntil>clock)return personalWardSurface(tar,origin,p);return null;}};
  a.elemental=createElementalSpecials({...base,canUseSpell:(_c,s)=>classLegal(a.profile,ALL_CDV_SPELLS[s.id]),onGroundStrike:d=>{if(d.groundContact===true)particleContact({spell:d.spell,strike:d.strike},d.point,pos(a),'ground',null,true);vf.elemental.groundStrike(d.point);const distance=flat(pos(player()),d.point);if(distance<=9)onCamera({type:'storm-ground',spell:d.spell,point:d.point,amount:Math.max(0,1-distance/9),role:'environment'});},onBalance:({target,active,duration,castId,spell,origin})=>{const v=records.get(target);if(!v)return;const key=a.id+':'+castId,frost=spell==='elemental-frost-field',sources=frost?v.frostSources:v.quakeSources;
   if(active&&alive(v)&&!circleActive(v)){const fresh=!quakeBalancing(v);sources.set(key,clock+(duration??8.8));if(frost){const d=pos(v).clone().sub(origin??pos(a)).setY(0);if(d.lengthSq()>.001)d.normalize();else d.copy(forward(v));v.frostSlide={dir:d,age:0};}
    if(fresh){if(v.cast?.released&&v.cast.s.id!=='amos-lightning'){clearAmaxAim(v);clearStaffThrow(v);v.cast=null;v.actionAimId=null;}else cancelCast(v,frost?'ice':'quake');if(!shocked(v)&&v.knockdownUntil<=clock){lockMotion(v,'QuakeBalance',duration+.04);}}}
   else{sources.delete(key);if(!v.frostSources.size)v.frostSlide=null;if(!quakeBalancing(v)&&v.actor.current==='QuakeBalance'){v.actor.quakeBrace?.restore();v.actor.lock=0;v.actor.quakeAge=0;mage.play(v.actor,v.actor.idleClip,{fade:.16});}}},readLightningHands:()=>lightningPalms(a),onShock:({target,active,castId,duration})=>{const v=records.get(target);if(!v)return;const key=a.id+':'+castId;if(active&&alive(v)&&!circleActive(v)){const fresh=!shocked(v);v.shockSources.set(key,clock+(duration??3));if(fresh){if(v.cast?.released&&v.cast.s.id!=='amos-lightning'){v.cast=null;v.actionAimId=null;}else cancelCast(v,'electrified');v.actor.lightningShock?.play(duration);lockMotion(v,'LightningShockC',duration);}else{v.actor.lightningShock?.play(duration);v.actor.lock=Math.max(v.actor.lock,duration);} }else{v.shockSources.delete(key);if(!shocked(v)){v.actor.lightningShock?.clear?.();if(alive(v))mage.releaseShock?.(v.actor);}}},onEffect:(phase,d)=>{const event={...d,id:a.index*100000+d.id};if(d.spell==='amos-lightning'){if(phase==='release'){const h=lightningPalms(a);if(h){const center=h[0].clone().lerp(h[1],.5);palmGlyphs.captureRelease(a.id,d.spell,lineGlyphPose(a,d.spell,center,d.point));}event.hands=lightningVisualHands(a,d.point);event.readHands=(endpoint)=>a.cast?.s.id==='amos-lightning'&&a.actor.current==='LightningDoubleMirrored'?lightningVisualHands(a,endpoint):null;}if(phase==='lightning-follow')event.hands=lightningVisualHands(a,d.point);if(phase==='end'&&a.cast?.s.id==='amos-lightning'&&d.reason!=='complete'){mage.releaseShock?.(a.actor);a.cast=null;a.actionAimId=null;}}(isWaterSpell(d.spell)?vf.water:vf.elemental).event(phase,event);if(isWaterSpell(d.spell))vf.waterNative.event(phase,event);if(phase==='release')emit('cast',{actor:a.id,spell:d.spell,point:d.origin});}});
  a.fire=createFireSpecials({...base,protectedMark:(_c,t,s,origin)=>{const v=records.get(t.id);return circleActive(v)?outsideCirclePoint(T,v.circle.center,origin,DUEL_RING_RADIUS,s.id==='fire-prison'?s.radius+.12:.22,floor):null;},onGroundStrike:d=>{if(d.spell==='fire-comet')particleContact({spell:d.spell},d.point,pos(a),'ground',null,true);if(d.spell==='fire-comet'&&flat(pos(player()),d.point)<24)onCamera({type:'solar-impact',spell:d.spell,point:d.point,amount:1,role:'environment'});},onPrison:({target,active,...d})=>{const v=records.get(target);if(v)v.prison=active&&!circleActive(v)?{...d,until:clock+d.duration}:null;},onEffect:(phase,d)=>{(d.spell==='fire-comet'?vf.solar:vf.fire).event(phase,{...d,actor:a.id,id:a.id+':'+d.id});if(phase==='release')emit('cast',{actor:a.id,spell:d.spell,point:d.origin});}});
 }
 function presentWard(a){
  if(!a.wardVisual||!a.areaWard)return;const wardActive=alive(a)&&a.wardUntil>clock;
  a.areaWard.step({t:clock,position:pos(a),avatarHeight:a.avatarHP>0?(a.avatar?.diagnostic?.height??9):0,avatarWidth:a.avatarHP>0?(a.avatar?.diagnostic?.width??5):0,active:wardActive});
  const aim=wardActive?((a.wardAimUntil??0)>clock&&a.wardAimDir?chest(a).addScaledVector(a.wardAimDir,5):actionTarget(a)?.chest??chest(a).add(forward(a).multiplyScalar(5))):null,surface=aim?personalWardSurface(a,aim,chest(a)):null;
  a.wardVisual.step({yaw:a.actor.group.rotation.y,position:pos(a),clock,heldState:{active:wardActive&&!a.areaWard.isVisible(),point:surface?.point,normal:surface?.normal,scale:surface?.scale}});
 }
 function startNpcWard(a){if(!canStartWard(a)||!spend(a,WARD_HOLD.npcCost))return false;a.wardStart=clock;a.wardUntil=clock+WARD_HOLD.npcDuration;a.cooldowns.set('ndah',clock+WARD_HOLD.npcCooldown);if(has('Ward'))lockMotion(a,'Ward',Math.min(.42,mage.actionDuration('Ward')),false);emit('cast',{actor:a.id,spell:'ndah',point:pos(a)});presentWard(a);return true;}
 function startHeldWard(a){if(a.wardHolding)return renewWardHold(a,clock,{networked:!!network});if(a.wardIntent)return false;if(!canStartWard(a)){a.wardIntent=true;return false;}if(!beginWardHold(a,clock,{networked:!!network}))return false;emit('cast',{actor:a.id,spell:'ndah',point:pos(a)});presentWard(a);return true;}
 function endHeldWard(a){const had=releaseWardHold(a,clock);if(had)a.wardVisual?.releaseContacts?.(clock);presentWard(a);return had;}
 function cast(a,id,target=null){const s=ALL_CDV_SPELLS[id]??necromancySpecs[id];if(!canCast(a,id))return false;const t=actionTarget(a,target),aimed=(human(a)||id==='amos-storm')&&targetKinds.has(s.kind);if(aimed&&!t)return false;const previous=a.actionAimId;a.actionAimId=aimed?t.id:null;const accepted=castSelected(a,id,s,t);if(accepted&&a.cast&&t)a.cast.target=t.id;if(!accepted)a.actionAimId=previous;else if(!a.cast)a.actionAimId=null;return accepted;}
 function portalCanStand(a,p,r=.45){return clearPoint(p,r)&&![...records.values()].some(b=>b!==a&&alive(b)&&flat(pos(b),p)<r+.55);}
 function stepDuatPortal(dt){if(duatPortal.available())return;const travelers=[...records.values()].filter(alive).map(a=>({id:a.id,feet:pos(a),canTraverse:canAct(a,{move:true})&&!a.cast&&!(a.prison?.until>clock)&&a.actor.jumpState.grounded}));duatPortal.update(dt,travelers,(id,p,mouth)=>portalCanStand(records.get(id),p,.42)&&lineClear(mouth.clone().add(new T.Vector3(0,.5,0)),p.clone().add(new T.Vector3(0,.5,0))),(id,dest,transform,yaw,transition,event)=>{
  const a=records.get(id);if(!a||!alive(a))return;pos(a).copy(dest);a.actor.group.rotation.y+=yaw;a.actor.turnVelocity=0;a.actor.group.updateWorldMatrix(true,true);if(human(a))moveOf(a).portalTraverse?.(yaw);if(id===localId){lock=true;onPortalTraverse({transform,yaw,transition});note(a,'Travessia do Duat concluída.');}followGear(a);emit('portal-cross',{actor:id,spell:DUAT_PORTAL.id,point:dest,from:event.from,to:event.to});
 });}
 function castSelected(a,id,s,t){
  if(s.kind==='animal'){if(!t||!animalAuthority.canCast(a.id,id,t.id))return false;if(!human(a))mage.face(a.actor,t.position,1);return playCast(a,s,()=>{if(!canSpend(a,s.cost)||!animalAuthority.summon(a.id,id,t.id))return false;spend(a,s.cost);setCooldown(a,s);emit('cast',{actor:a.id,spell:id,point:pos(a)});return true;},{ground:id!=='animal-scarab-swarm'});}
  if(id===DUAT_PORTAL.id){
   // A shared escape/repositioning rift, aimed by the player's heading
   // rather than auto-teleporting or attaching to an enemy actor.
   const direction=t?.position.clone().sub(pos(a)).setY(0).normalize()??forward(a);
   const plan=planDuatPortal(T,{feet:pos(a),direction,target:t?.position??playerTarget(a)?.position,bounds:boundsObject,ground:floor,canStand:(p,r)=>portalCanStand(a,p,r),clearSegment:(x,y)=>lineClear(x.clone().add(new T.Vector3(0,.5,0)),y.clone().add(new T.Vector3(0,.5,0)))});
   if(!plan){note(a,'Não há espaço seguro para abrir a fenda.');return false;}
   mage.face(a.actor,plan.entry,1);
   return playCast(a,s,()=>{if(!canSpend(a,s.cost)||!portalCanStand(a,plan.exit,.60)||!duatPortal.open(plan,a.id))return false;spend(a,s.cost);setCooldown(a,s);emit('cast',{actor:a.id,spell:id,point:plan.entry});note(a,'Atravesse a fenda.');return true;});
  }

  if(s.kind==='sau-trap'){
   const d=t?.position.clone().sub(pos(a)).setY(0)??forward(a),plan=planSauTrap({feet:pos(a),direction:d,target:t?.position,clear:(p,r)=>{const q=new T.Vector3(p.x,floor,p.z);return clearPoint(q,r)&&lineClear(chest(a),q.clone().add(new T.Vector3(0,.15,0)));}});
   if(!plan){note(a,'Sem espaço livre para inscrever o selo.');return false;}
   if(!human(a))mage.face(a.actor,new T.Vector3(plan.x,floor,plan.z),1);
   return playCast(a,s,()=>{const p=new T.Vector3(plan.x,floor,plan.z);if(!clearPoint(p,s.radius)||!spend(a,s.cost))return false;setCooldown(a,s);sau.plant(a.id,a.team,p,clock);emit('cast',{actor:a.id,spell:id,point:p});return true;},{ground:true});
  }
  if(s.kind==='sau-reflect')return playCast(a,s,()=>{if(!canSpend(a,s.cost)||!sau.reflect(a.id,clock))return false;spend(a,s.cost);setCooldown(a,s);emit('cast',{actor:a.id,spell:id,point:chest(a)});return true;});
  if(s.kind==='sau-chains'){
   if(!t||t.kind!=='actor'||flat(pos(a),t.position)>s.range||!lineClear(chest(a),t.chest))return false;
   if(!human(a))mage.face(a.actor,t.position,1);
   return playCast(a,s,()=>{const current=targets(a,{includeSummons:false}).find(q=>q.id===t.id),victim=records.get(t.id);if(!current||!alive(victim)||flat(pos(a),current.position)>s.range+.35||!lineClear(chest(a),current.chest)||!spend(a,s.cost))return false;setCooldown(a,s);
    const p=chest(victim),origin=hand(a,'hand_r')??chest(a),result=hit({actor:a.id,target:victim.id,spell:id,damage:s.damage,origin,point:p,kind:'control'});
    if(result.kind==='impact'&&alive(victim)){victim.boundUntil=Math.max(victim.boundUntil,clock+s.duration);victim.sauBoundUntil=Math.max(victim.sauBoundUntil??0,clock+s.duration);sau.bind(a.id,victim.id,pos(victim),clock);}
    emit('cast',{actor:a.id,target:victim.id,spell:id,point:p});return true;});
  }
  if(s.kind==='elemental')return a.elemental.cast(id).ok;
  if(s.kind==='fire')return a.fire.cast(id).ok;
  if(id.startsWith('necromancy-')&&id!=='necromancy-skeletons')return !!necromancy?.cast?.(a.id,id,human(a)?(t?.kind==='actor'?t.id:undefined):enemyRecords(a).filter(b=>!veil.hidden(b.id,clock)).sort((x,y)=>flat(pos(a),pos(x))-flat(pos(a),pos(y)))[0]?.id);
  if(s.kind==='ward'){return startNpcWard(a);}
  if(s.kind==='heal'&&a.health>=CAP)return false;
  if(s.kind==='avatar'&&(poolActive(a.circle)||!a.avatar?.ready||a.avatarHP>0))return false;
  if(s.kind==='skeletons')return summonSkeleton(a,t);
  if(s.kind==='repair'){const r=repairCandidate(a);if(!r){note(a,'Aproxime-se dos fragmentos de um Shabti destruído.');return false;}mage.face?.(a.actor,r.position,1);const ok=playCast(a,s,()=>{if(!canSpend(a,s.cost)||!shabtis.repair(r.id,r.version,a.id))return false;spend(a,s.cost);setCooldown(a,s);a.repairFocus={until:clock+2.1,point:r.position.clone().add(new T.Vector3(0,2,0))};showSigil(r.position,0xffd275,1.8,1.8);note(a,'HI-NEHM · Reconstituindo Shabti…');emit('cast',{actor:a.id,spell:id,point:r.position});return true;});if(ok)a.cast.repairTarget=r;return ok;}
  if(s.kind==='pacify'&&t?.kind==='shabti'&&t.state!=='ally')return false;
  if(['silence','bind','hadi','amax','pacify'].includes(s.kind)&&(!t||flat(pos(a),t.position)>s.range||!lineClear(chest(a),t.chest)))return false;
  if(t&&!human(a)&&['silence','bind','hadi','amax','pacify'].includes(s.kind))mage.face?.(a.actor,t.position,1);
  const ok=playCast(a,s,()=>{if(!canSpend(a,s.cost))return false;const current=t&&targets(a).find(q=>q.id===t.id);
    if(s.kind==='amax')return releaseProjectile(a,s,current);
    if(s.kind==='hadi'){
      const origin=a.actor.hadiHandPose?.gesture()??mage.worldSocket(a.actor,'hand_l',new T.Vector3(.006,.122,-.003));if(!origin||!current)return false;const mark=makeHaDiTargetMark(pos(a),current,floor);if(!mark||!lineClear(origin,current.chest)||!spend(a,s.cost))return false;setCooldown(a,s);const victim=records.get(current.id),circleMark=circleActive(victim)?victim.circle:null,p=circleMark?hadiExterior(circleMark,origin,mark.y):new T.Vector3(mark.x,mark.y,mark.z),hp=lineGlyphPose(a,id,origin,current.chest);palmGlyphs.captureRelease(a.id,id,hp);a.lastHadiRelease={glyph:hp?.center.toArray(),glyphHand:origin.toArray(),glyphAnchor:origin.toArray(),leftGesture:a.actor.hadiHandPose?.inspect(),origin:origin.toArray(),tip:gearTip(a)?.toArray(),marker:a.cast?.releaseAt,frontal:a.actor.frontalDischarge?.inspect(),target:current.chest.toArray()};const flightId=++serial;flights.push({id:flightId,actor:a.id,target:current.id,spell:id,s,origin,point:current.chest.clone(),mark:p,markAirborne:mark.airborne,circleMark,age:0,duration:HA_DI.telegraph});vf.hadi.charge(flightId,p,HA_DI.telegraph,mark.airborne);emit('cast',{actor:a.id,spell:id,point:origin});return true;
    }
    if(['silence','bind','pacify'].includes(s.kind)&&!current)return false;
    if(!spend(a,s.cost))return false;setCooldown(a,s);
    if(s.kind==='veil'){veil.begin(a,clock);}
    if(s.kind==='heal'){heal(a,s.heal);showSigil(pos(a),0xb9ef83,1.15,.6);}
    if(s.kind==='fist'){a.fistUntil=clock+s.duration;showSigil(pos(a),0xffcb69,1.1,.38);}
    if(s.kind==='sanctuary'){a.sanctuary={center:pos(a).clone().setY(floor),until:clock+s.duration,radius:TYET_RADIUS};vf.tyet.start(a.id,a.sanctuary.center,a.sanctuary.until,clock);}
    if(s.kind==='avatar'){a.avatarHP=AVATAR.hp;mage.setAvatarActive?.(a.actor,true);a.avatarUntil=clock+AVATAR.duration;showSigil(pos(a),0xffc368,2.3,.65);}
    if(s.kind==='silence'||s.kind==='bind'||s.kind==='pacify'){if(s.kind==='pacify'&&current?.kind==='shabti'&&shabtis.pacify(current.id,s.duration)){showSigil(current.position,0xffd9a0,1.45,.65);emit('cast',{actor:a.id,spell:id,point:current.position});return true;}const victim=records.get(current?.id);if(!victim||!lineClear(chest(a),chest(victim)))return false;const r=hit({actor:a.id,target:victim.id,spell:id,damage:s.damage??0,origin:chest(a),point:chest(victim)});if(r.kind==='impact'){if(s.kind==='silence'){victim.silenceUntil=clock+s.duration;cancelCast(victim,'silenced');}if(s.kind==='bind'){victim.boundUntil=Math.max(victim.boundUntil,clock+s.duration);victim.tasUntil=clock+s.duration;if(victim.cast)cancelCast(victim,'bound');victim.actor.lock=0;victim.actor.movementCast=false;victim.actor.allowMovement=false;mage.play(victim.actor,victim.actor.idleClip,{fade:.12});}if(s.kind==='pacify'){victim.peaceUntil=clock+s.duration;cancelCast(victim,'pacified');}showSigil(pos(victim),s.kind==='silence'?0xb9dbfd:0xffcb69,1.05,.65);}}
    emit('cast',{actor:a.id,spell:id,point:pos(a)});return true;
  });if(ok&&s.kind==='hadi')a.actor.hadiHandPose=createHadiHandPose(T,{actor:a.actor,mage,held:()=>heldGear(a),target:()=>targets(a).find(q=>q.id===t?.id)?.chest??null,releaseAt:a.cast.releaseAt,total:a.cast.total});if(ok&&['amax','hadi'].includes(s.kind))a.actor.frontalDischarge=createFrontalDischargePose(T,{actor:a.actor,mage,releaseAt:a.cast.releaseAt,total:a.cast.total});if(s.kind==='amax'){if(ok){a.actor.amaxAimPose=createAmaxTwoHandPose(T,{actor:a.actor,mage,target:()=>targets(a).find(q=>q.id===t?.id)?.chest??null,releaseAt:a.cast.releaseAt,total:a.cast.total});vf.amax.charge(a.id,()=>{const p=amaxPalm(a);return p?amaxVisualStart(a,p,targets(a).find(q=>q.id===t?.id)?.chest):null;},ZONE,a.cast.releaseAt);}else vf.amax.cancel(a.id);}return ok;}
 function showSigil(p,color,size,life){const m=new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.copy(p).setY(floor+.045);m.scale.setScalar(size);root.add(m);effects.push({m,age:0,life,size});}
 function attack(a){if(a.wardHolding)return false;if(a.actor.ride){const t=actionTarget(a);return !!(t&&alive(a)&&a.stunUntil<=clock&&!shocked(a)&&animalAuthority.bite(a.id,t.id));}const ninjaAir=a.profile.classId==='combat'&&!a.avatarHP&&heldGear(a)==='khopesh'&&!a.actor.jumpState.flipPlan;if(!canAct(a,{airAttack:ninjaAir})||a.cast||a.peaceUntil>clock)return false;const t=actionTarget(a);if(t&&!human(a))mage.face?.(a.actor,t.position,1);
  // NPCs out of magic may resort to their existing physical clips; no free
  // elemental shots. Human attack routing remains exactly unchanged.
  const familiarTarget=!a.avatarHP&&isStaffFamiliar(t),familiarCombo=familiarTarget&&heldGear(a)==null;
  const classAttack=classBasic(a);if(!familiarTarget&&classAttack&&a.silenceUntil<=clock&&(human(a)||canSpend(a,classAttack.cost*3)))return beginAir(a,t,classAttack);
  if(!familiarTarget&&earthEligible(a)&&a.silenceUntil<=clock&&(human(a)||canSpend(a,EARTH_BASIC.cost*3)))return beginEarth(a,t);
  const sword=heldGear(a)==='khopesh',avatar=a.avatarHP>0&&a.avatar?.ready,staff=!avatar&&heldGear(a)==='staff';
  const height=actorHeight(a),groundSlam=!staff&&!familiarTarget&&downwardMelee({height,position:pos(a)},t),stomp=groundSlam&&!sword&&((a.giantAttacks??0)%2===1),combo=!staff&&!sword&&!groundSlam;
  const ninja=a.profile.classId==='combat'&&!avatar&&!groundSlam&&!staff&&!familiarCombo;
  const clip=groundSlam?(sword?'AvatarGroundSword':stomp?'AvatarGroundStomp':'AvatarGroundFist'):staff?AIR_BASIC_STAFF_CLIP:ninja?sword?'AttackNinjaSword':'AttackNinjaUnarmed':sword?'AttackSword':'AttackCombo';
  const rate=avatar?AVATAR.attackRate:1,mobile=hovering(a.actor)&&!groundSlam||human(a)&&!avatar&&!groundSlam&&!combo;
  if(!has(clip)||avatar&&groundSlam&&sword&&!a.avatar.weaponReady||!mage.playAction?.(a.actor,clip,{fade:retimeActionSeconds(clip,avatar?.17:.09),restart:true,scale:rate,lockSeconds:mage.actionDuration(clip)/rate,allowMovement:mobile,movementCast:mobile&&!combo&&!ninja}))return false;
  if(groundSlam&&!sword){a.giantAttacks=(a.giantAttacks??0)+1;if(!human(a))a.actor.group.rotation.y+=stomp?.30:.27;}
  if(human(a))a.actionAimId=t?.id??null;
  const nativeLen=mage.actionDuration(clip),len=nativeLen/rate,nativeMarks=staff?AIR_STAFF_MARKS:mage.motionMarker?.(clip,'strikes')??[nativeLen*.45],marks=(Array.isArray(nativeMarks)?nativeMarks:[nativeMarks]).map(t=>t/rate);
  a.cast={s:staff?{id:'staff-melee',damage:7,range:2.25}:{id:groundSlam?(avatar?'avatar-ground-slam':'ground-melee'):avatar?(sword?'avatar-khopesh':'avatar-punch'):sword?'khopesh':a.fistUntil>clock?'khefa':'melee',damage:combo?(avatar?44:a.fistUntil>clock?42:20):avatar?(sword?28:22):sword?12:a.fistUntil>clock?18:groundSlam?10:7,range:avatar?(sword?4:3.4):sword?2:a.fistUntil>clock?2.35:1.45},mode:groundSlam?'avatar-ground':'attack',mobile,clip,avatar,sword,staff,stomp,combo,ninja,height,rate,age:0,total:len,marks,next:0,released:true,target:t?.id};
  if(familiarCombo&&combo){a.cast.familiarCombo=true;a.actor.familiarAimPose?.restore();a.actor.familiarAimPose=createFamiliarMeleeAim(T,a.actor,{marks:nativeMarks,contacts:COMBO_CONTACTS,target:()=>targets(a).find(x=>x.id===a.cast?.target)});}
  if(ninja&&sword&&a.actor.jumpState.grounded)mage.beginSwordLeap?.(a.actor,len);
  return true;}
 function meleeLimb(a,r,mark=0){
  const c=(r.ninja?NINJA_CONTACTS:COMBO_CONTACTS)[mark],bone=r.familiarCombo&&c?.limb==='calf_r'?'foot_r':r.combo?c?.limb:r.stomp?'foot_r':'hand_r',avatarBone=r.combo?c?.avatar:r.stomp?'RightFoot':'RightHand';
  if(r.avatar){if(r.sword)return a.avatar.weaponTip;return a.avatar.worldSocket?.(avatarBone)??(r.combo&&c?.limb==='calf_r'?a.avatar.worldSocket?.('RightFoot'):null);}
  if(r.sword)return a.gearGroup?.localToWorld(new T.Vector3(0,.533,.108))??hand(a);
  return mage.worldSocket?.(a.actor,bone);
 }
 function familiarContact(limb,t){if(!point(limb)||!isStaffFamiliar(t)||!point(t.chest))return null;const z=nearestFamiliarZone(t,limb);if(!z)return null;const off=limb.clone().sub(z.point),r=z.radius,d=off.length();return d<=r+.15?z.point.clone().addScaledVector(off,d<=r?1:r/Math.max(.001,d)):null;}
 function sampleContact(a,clip,seconds){
  if(a.actor.amaxAimPose&&a.cast?.s.id==='a-max')a.actor.amaxAimPose.setAge(clip==='Cast'?a.cast.enter+seconds:seconds);
  if(a.actor.frontalDischarge&&a.cast)a.actor.frontalDischarge.setAge(clip==='Cast'?a.cast.enter+seconds:seconds);
  if(a.actor.hadiHandPose&&a.cast)a.actor.hadiHandPose.setAge(clip==='Cast'?a.cast.enter+seconds:seconds);
  const ok=mage.sampleActionAt?.(a.actor,clip,seconds)===true;
  if(ok&&a.avatarHP>0&&a.avatar?.ready)a.avatar.update({active:true,size:9,dt:0,weapon:heldGear(a)==='khopesh'?'khopesh':'none',reveal:clamp((clock-(a.avatarUntil-AVATAR.duration))/.8,0,1)});
  if(ok)followGear(a);return ok;
 }
 function updateCast(a,dt){const r=a.cast;if(!r)return;const previous=r.age;r.age+=dt;a.actor.amaxAimPose?.setAge(r.age);a.actor.frontalDischarge?.setAge(r.age);a.actor.hadiHandPose?.setAge(r.age);
  if(r.mode==='chalk-draw'){stepChalk(a,r);return;}
  if(r.mode==='animal-amulet'){stepAnimalAmuletCast(a,r);return;}if(r.mode==='air-basic'){stepAirCast(a,r);return;}
  if(r.mode==='earth-basic'){stepEarthCast(a,r);return;}
  // A hit reaction can interrupt a strike. Never resolve a later contact
  // against the wrong animation; already released projectiles remain live.
  if((r.mode==='attack'||r.mode==='avatar-ground')&&a.actor.current!==r.clip){a.actor.familiarAimPose?.restore();a.actor.familiarAimPose=null;a.cast=null;return;}
  if(r.mode==='avatar-ground'){
   if(r.rebound){const back=Math.max(0,r.rebound.phase-Math.max(0,clock-r.rebound.at-.14)*r.rate*1.25);sampleContact(a,r.clip,back);if(back<=.001){a.cast=null;a.actor.lock=0;mage.setReady(a.actor,a.actor.idleClip);}return;}
   const victim=records.get(r.target);
   if(r.avatar&&victim&&victim.avatarHP<=0&&(circleActive(victim)||victim.wardUntil>clock)&&r.next===0){
    const mark=r.marks[0],at=Math.min(mark,r.age);
    sampleContact(a,r.clip,at*r.rate);
    const socket=()=>r.sword?a.avatar.weaponTip:a.avatar.worldSocket?.(r.stomp?'RightFoot':'RightHand');
    const handNow=socket(),ceiling=pos(victim).y+(r.stomp?2.34:2.48);
    if(handNow&&handNow.y<=ceiling&&flat(handNow,pos(victim))<=1.85&&r.age<mark+.001){
     let lo=Math.max(0,previous)*r.rate,hi=at*r.rate;sampleContact(a,r.clip,lo);const pre=socket();
     if(pre&&pre.y>ceiling){
      for(let i=0;i<8;i++){const m=(lo+hi)/2;sampleContact(a,r.clip,m);if(socket()?.y>ceiling)lo=m;else hi=m;}
      sampleContact(a,r.clip,lo);const q=socket();if(q&&flat(q,pos(victim))<=1.85){const res=hit({actor:a.id,target:victim.id,spell:r.s.id,damage:r.s.damage,origin:q,point:q,downward:true,contactSurface:q.clone().add(new T.Vector3(0,-(r.stomp?.38:.44),0))});if(res.blocked){r.rebound={at:clock,phase:lo};r.next=r.marks.length;return;}}
     }
    }
   }
   let sampled=false;while(r.next<r.marks.length&&r.age>=r.marks[r.next]){const mark=r.marks[r.next++];if(r.avatar&&a.avatarHP<=0)break;sampled=sampleContact(a,r.clip,mark*(r.rate??1))||sampled;const t=targets(a).find(o=>o.id===r.target),contact=meleeLimb(a,r);if(!point(contact))continue;const p=contact.clone().setY(floor+.03),height=contact.y-floor,reach=r.avatar?1.45:.48,threshold=r.avatar?(r.sword?1.35:r.stomp?1.45:1.10):.48;const groundedStrike=height<=threshold&&height>=-.30;if(groundedStrike){showSigil(p,0xffda76,r.avatar?1.45:.38,.32);if(r.avatar)vf.residue.hit({point:p,zone:ZONE,spell:'ha-di',floor,kind:'hit'});emit('impact',{actor:a.id,spell:r.s.id,point:p});if(t&&downwardMelee({height:r.height,position:pos(a)},t)&&flat(t.position,p)<=reach+bodyRadius(t)&&Math.abs(t.position.y-floor)<.90&&lineClear(pos(a).clone().add(new T.Vector3(0,.5,0)),p))hit({actor:a.id,target:t.id,spell:r.s.id,damage:r.s.damage,origin:contact,point:t.chest,push:r.avatar?1.65:.32,kind:'melee',downward:true});} }
   if(sampled&&r.age<r.total)sampleContact(a,r.clip,r.age*(r.rate??1));if(r.age>=r.total){a.actor.familiarAimPose?.restore();a.actor.familiarAimPose=null;a.cast=null;}return;}
  if(r.mode==='attack'&&r.avatar&&a.avatarHP<=0){a.cast=null;return;}
  // The short aerial combo sweeps the equipped blade continuously through each
  // authored impact window. A strike is paid at most once and only when the
  // actual sword segment overlaps the opponent's body, including while airborne.
  if(r.mode==='attack'&&r.ninja&&r.sword){
   r.hitMarks??=new Set();const t=targets(a).find(o=>o.id===r.target);
   if(t&&a.gearGroup&&a.tip){for(let k=0;k<r.marks.length;k++){
    const mark=r.marks[k];if(r.hitMarks.has(k)||r.age<mark-.10||r.age>mark+.095)continue;
    sampleContact(a,r.clip,r.age*r.rate);const h=a.gearGroup.getWorldPosition(new T.Vector3()),tip=a.tip.getWorldPosition(new T.Vector3());let contact=null,blade=null;
    for(let i=0;i<=10;i++){const q=h.clone().lerp(tip,i/10),p=bodyContact(q,t,r.height);if(p){blade=q;contact=new T.Vector3(p.x,p.y,p.z);break;}}
    if(contact&&blade&&lineClear(chest(a),contact)){r.hitMarks.add(k);hit({actor:a.id,target:t.id,spell:r.s.id,damage:r.s.damage,origin:blade,point:contact,kind:'melee',strike:k});}
   }}
   if(r.age>=r.total)a.cast=null;return;
  }
  if(r.mode==='attack'&&r.staff){
   r.hitMarks??=new Set();const t=targets(a).find(o=>o.id===r.target);
   if(t&&a.gearGroup&&a.tip&&flat(pos(a),t.position)<=r.s.range){
    const k=r.marks.findIndex((m,i)=>!r.hitMarks.has(i)&&r.age>=m-.20&&r.age<=m+.20);
    if(k>=0){sampleContact(a,r.clip,r.age*r.rate);const base=a.gearGroup.getObjectByName('RuneStaffRealBase')?.getWorldPosition(new T.Vector3()),tip=a.tip.getWorldPosition(new T.Vector3());
     if(base)for(let j=0;j<=20;j++){const q=base.clone().lerp(tip,j/20),p=bodyContact(q,t,r.height);if(!p)continue;const contact=new T.Vector3(p.x,p.y,p.z);if(lineClear(chest(a),contact)){r.hitMarks.add(k);hit({actor:a.id,target:t.id,spell:r.s.id,damage:r.s.damage,origin:q,point:contact,kind:'melee',strike:k});}break;}
    }
   }if(r.age>=r.total)a.cast=null;return;
  }
  // A moving familiar can cross the animated limb between the nominal
  // combo keyframes. Check the actual posed strike over a short window,
  // once per native mark, without extending the reach or awarding fake hits.
  if(r.mode==='attack'&&r.familiarCombo){
   r.hitMarks??=new Set();const t=targets(a).find(o=>o.id===r.target);
   if(t&&familiarMeleeReach(t,pos(a))){
    const k=r.marks.map((m,i)=>({i,d:Math.abs(r.age-m)})).filter(x=>!r.hitMarks.has(x.i)&&x.d<=.095).sort((x,y)=>x.d-y.d)[0]?.i;
    if(k!=null&&sampleContact(a,r.clip,r.age*(r.rate??1))){
     const limb=meleeLimb(a,r,k),contact=familiarContact(limb,t);
     if(contact&&forward(a).dot(contact.clone().sub(pos(a)).setY(0).normalize())>.10){
      const result=hit({actor:a.id,target:t.id,spell:r.s.id,damage:r.s.damage*(COMBO_CONTACTS[k]?.weight??.25),origin:limb,point:contact,kind:'melee',familiarLimb:true,strike:k,castId:r.s.id+':'+a.id+':'+clock+':'+k});
      if(result.damage>0)r.hitMarks.add(k);
     }
    }
   }
   if(r.age>=r.total){a.actor.familiarAimPose?.restore();a.actor.familiarAimPose=null;a.cast=null;}return;
  }
  if(r.mode==='attack'){let sampled=false;while(r.next<r.marks.length&&r.age>=r.marks[r.next]){const mark=r.marks[r.next++];sampled=sampleContact(a,r.clip,mark*(r.rate??1))||sampled;{const t=targets(a).find(o=>o.id===r.target);if(r.combo){const contacts=r.ninja?NINJA_CONTACTS:COMBO_CONTACTS,limb=meleeLimb(a,r,r.next-1);if(!r.familiarCombo&&point(limb)&&contacts[r.next-1]?.limb==='calf_r')limb.addScaledVector(forward(a),.065*r.height/MAGE_BODY_HEIGHT);const p=t&&(r.familiarCombo?familiarContact(limb,t):bodyContact(limb,t,r.height));if(point(limb)&&p&&forward(a).dot(t.position.clone().sub(pos(a)).setY(0).normalize())>.30){const contact=new T.Vector3(p.x,p.y,p.z);hit({actor:a.id,target:t.id,spell:r.s.id,damage:r.s.damage*(contacts[r.next-1]?.weight??.25),origin:limb,point:contact,kind:'melee',strike:r.next-1,castId:r.s.id+':'+a.id+':'+clock+':'+r.next});}continue;}let origin=r.avatar?(r.sword?a.avatar?.weaponTip:a.avatar?.worldSocket?.('RightHand')):chest(a);if(r.avatar&&t&&point(origin)){const hilt=r.sword?a.avatar?.weaponHilt:null;if(point(hilt))origin=new T.Line3(hilt,origin).closestPointToPoint(t.chest,true,new T.Vector3());const distance=origin.distanceTo(t.chest);a.avatarContacts.push({clock,target:t.id,point:origin.toArray(),targetPoint:t.chest.toArray(),distance});if(a.avatarContacts.length>12)a.avatarContacts.shift();}if(t&&point(origin)&&flat(pos(a),t.position)<=r.s.range&&forward(a).dot(t.position.clone().sub(pos(a)).setY(0).normalize())>.45&&(!r.avatar||origin.distanceTo(t.chest)<=Math.max(2.50,(t.radius??.68)+.85))&&(!hovering(a.actor)||origin.distanceTo(t.chest)<=r.s.range)&&(!records.get(t.id)?.actor.jumpState.hover||origin.distanceTo(t.chest)<=r.s.range))hit({actor:a.id,target:t.id,spell:r.s.id,damage:r.s.damage,origin,point:t.chest,kind:'melee'});}}if(sampled&&r.age<r.total)sampleContact(a,r.clip,r.age*(r.rate??1));if(r.age>=r.total){a.actor.familiarAimPose?.restore();a.actor.familiarAimPose=null;a.cast=null;}return;}
  if(r.mode==='touch-approach'){updateTouchApproach(a,r,dt);return;}
  if(r.mode==='touch'){if(!r.released&&r.age>=r.releaseAt){r.released=true;const sampled=sampleContact(a,'Cast_Enter',r.releaseAt);r.release();if(sampled&&r.age<r.enter)sampleContact(a,'Cast_Enter',r.age);}if(r.age>=r.enter&&!r.exit){r.exit=true;lockMotion(a,'Cast_Exit',mage.actionDuration('Cast_Exit'));}if(r.age>=r.total)a.cast=null;return;}
  if(r.mode==='throw'){
   if(r.throwPose){
    let remaining=null;
    const sample=t=>{mage.sampleActionAt?.(a.actor,'ThrowStaff',t);r.poseAge=t;r.throwPose.apply(t);};
    if(!r.released&&r.age>=r.releaseAt){
     sample(r.releaseAt);r.releasing=true;
     followGear(a);const d=r.throwPose.inspect(),axis=throwShaft.measure(a.gearGroup,r.throwPose.axis(r.releaseAt)),p=r.throwPose.palm(),grip=a.gearGroup.getWorldPosition(new T.Vector3());
     a.lastStaffThrow={...d,marker:r.releaseAt,grip:grip.toArray(),gripError:p.distanceTo(grip),shaftDot:axis.dot,launchAxis:r.throwPose.axis(r.releaseAt).toArray(),tip:axis.tip,base:axis.base};
     r.released=true;r.release();r.releasing=false;
     // Newly released familiar receives only the elapsed fraction after the
     // exact marker, not the full preceding simulation step.
     remaining=Math.max(0,r.age-r.releaseAt);a.lastStaffThrow.advanced=remaining;
    }
    if(r.age<r.total){sample(r.age);followGear(a);}
    else{clearStaffThrow(a);a.cast=null;}
    return remaining;
   }
   if(!r.released&&r.age>=r.releaseAt){r.released=true;r.release();}if(r.age>=r.total)a.cast=null;return;
  }
  if(r.mode==='cast'){if(!r.ground&&r.stage==='enter'&&r.age>=r.enter){r.stage='cast';lockMotion(a,'Cast',mage.actionDuration('Cast')||.57,r.mobile);}
   if(!r.released&&r.age>=r.releaseAt){r.released=true;const releaseClip=r.ground?r.clip:'Cast',localMarker=r.ground?r.releaseAt:r.releaseAt-r.enter,sampled=sampleContact(a,releaseClip,localMarker);const offset=r.clip==='GroundCast'?mage.motionMarker?.('GroundCast','palmOffset'):null;const p=offset?mage.worldSocket?.(a.actor,'hand_r',new T.Vector3(...offset)):hand(a);if(r.s.id==='amos-lightning'||r.s.id==='fire-prison'||r.s.id==='fire-comet'||r.s.id==='elemental-water-wave'){const hands=lightningPalms(a);if(hands)r.release({position:hands[0].clone().lerp(hands[1],.5),hands});else r.release({});}else if(p)r.release({position:p});else if(!r.ground)r.release?.({});if(!a.cast)return;if(sampled&&r.age<r.total){const localAge=r.ground?r.age:r.age-r.enter;sampleContact(a,releaseClip,localAge);}}
   if(!r.ground&&r.stage==='cast'&&r.age>=r.enter+(mage.actionDuration('Cast')||.57)){r.stage='exit';lockMotion(a,'Cast_Exit',mage.actionDuration('Cast_Exit')||.5,r.mobile);}if(r.age>=r.total){clearAmaxAim(a);a.cast=null;}}
 }
 function waxTarget(b){
  const socket=name=>mage.worldSocket?.(b.actor,name),crown=socket('head'),head=mage.socket?.(b.actor,'head'),hip=socket('pelvis'),shoulder=socket('spine_03'),back=socket('spine_02'),waist=socket('spine_01'),belly=point(waist)&&point(back)?waist.clone().lerp(back,.85):back??waist,left=socket('calf_l'),right=socket('calf_r'),footL=socket('foot_l'),footR=socket('foot_r');
  if(!point(crown)||!head)return null;
  return {id:b.id,position:pos(b).clone(),crown,forward:forward(b),latch:{position:crown.clone(),quaternion:head.getWorldQuaternion(new T.Quaternion())},climbSockets:{hip,shoulder,back,belly,shoulderRight:socket('upperarm_r'),shoulderLeft:socket('upperarm_l'),knees:point(left)&&point(right)?left.clone().lerp(right,.5):null,feet:point(footL)&&point(footR)?footL.clone().lerp(footR,.5):null},health:b.health,grip:.38};
 }
 function makeCompanion(a){
  const opts={THREE:T,scene:root,colliders,deferAssets:true,getTargets:({position=pos(a)}={})=>enemyRecords(a).filter(b=>!veil.hidden(b.id,clock)).map(b=>circleProxy(a,b,position)),targetVisible:t=>alive(records.get(t.id))&&!veil.hidden(t.id,clock),attackTarget:(t,dir,origin)=>{const b=records.get(t.id);if(!alive(b))return null;const res=hit({actor:a.id,target:t.id,spell:a.companionForm==='giant-kite'?'staff-kite':'staff-leopard',damage:10,origin,point:chest(b),push:.4,kind:'summon'});return res.damage?'Familiar · impacto':res.kind==='blocked'?'Familiar bloqueado':null;},onDuelMotion:(from,to)=>circleMotion(a,from,to,.22)??(clearPoint(to,.33)?null:'wall'),onCircleEvict:p=>circleEvict(a,p,.20),onPickup:()=>{if(!a.staffAway)return true;a.staffAway=false;const saved=a.awayStaff;a.awayStaff=null;if(saved){if(!a.gear&&!a.cast){a.gear='staff';a.gearGroup=saved.group;a.tip=saved.tip;mage.setReady?.(a.actor,has('WeaponGuardLow')?'WeaponGuardLow':'BattleIdle');followGear(a);}else{root.remove(saved.group);}}else followGear(a);return true;},onMessage:m=>note(a,m)};
  a.companionForm=a.profile.classId==='divine-words'?'giant-kite':a.index%2===0?'giant-kite':'leopard';
  a.familiars={leopard:createStaffLeopard(opts),'giant-kite':createStaffGiantKite(opts)};
  // Selection is locked until the one active familiar restores its staff.
  a.companion=a.familiars[a.companionForm];
  a.wax=createWaxGuardian({THREE:T,scene:root,deferAssets:true,read:()=>({...read(a),palm:mage.worldSocket?.(a.actor,'hand_r',a.actor.hands?.gripPosition('wax_lump')??new T.Vector3(0,.055,0))??hand(a),duel:true,available:phase==='active'&&alive(a),action:a.cast?.mode??null}),ground:(x,z)=>clearPoint(new T.Vector3(x,floor,z),.15)?floor:null,clear:(from,to)=>clearPoint(new T.Vector3(to.x,to.y,to.z),.12)&&lineClear(new T.Vector3(from.x,from.y+.15,from.z),new T.Vector3(to.x,to.y+.15,to.z)),targets:()=>enemyRecords(a).filter(b=>!veil.hidden(b.id,clock)&&!circleActive(b)).map(waxTarget).filter(Boolean),hit:(id,originRaw,p,pose)=>{const tid=typeof id==='string'?id:id.id,b=records.get(tid),origin=point(originRaw)?originRaw:new T.Vector3(originRaw.x,originRaw.y,originRaw.z);if(!alive(b)||!point(p)||!point(origin)||!pose?.attached||!point(pose.contact))return null;const socketName={head:'head',back:'spine_02',belly:'spine_01'}[pose.site??'head'],anchor=pose.site==='belly'?waxTarget(b)?.climbSockets.belly:socketName&&mage.worldSocket?.(b.actor,socketName);if(!point(anchor)||origin.distanceTo(anchor)>.29||p.distanceTo(anchor)>.29||p.distanceTo(pose.contact)>.17)return null;const r=hit({actor:a.id,target:b.id,spell:'wax-guardian',damage:pose.arenaRoute?4.5:9,origin,point:p,kind:'melee',strike:pose.cycle});return r.kind==='impact'?{kind:'wax-guardian',remaining:b.health}:null;},canSummon:()=>a.actor.jumpState.grounded&&canAct(a)&&!a.cast&&a.gear==='wax_lump',craft:()=>{const d=mage.actionDuration('Cast_Enter');if(!lockMotion(a,'Cast_Enter',d+.05))return false;a.cast={s:{id:'wax-craft'},mode:'throw',age:0,total:d+.07,released:true};return true;},place:cb=>{if(!has('WaxPlace')||mage.motionMarker?.('GroundCast','release')==null||!lockMotion(a,'WaxPlace'))return false;a.cast={s:{id:'wax-place'},mode:'throw',age:0,total:mage.actionDuration('WaxPlace'),releaseAt:mage.motionMarker('GroundCast','release'),released:false,release:()=>{const r=a.cast,marker=mage.motionMarker('GroundCast','release');mage.sampleActionAt?.(a.actor,'WaxPlace',marker);const p=mage.worldSocket?.(a.actor,'hand_r',new T.Vector3(...(mage.motionMarker?.('GroundCast','palmOffset')??[0,.055,0])));if(p){a.lastWaxPlace={marker,palm:p.toArray(),height:p.y-floor};cb({position:p});}mage.sampleActionAt?.(a.actor,'WaxPlace',r?.age??marker);}};return true;},markHand:()=>mage.worldSocket?.(a.actor,'hand_r',a.actor.hands?.gripPosition('wax_lump')??new T.Vector3(...(mage.motionMarker?.('GroundCast','palmOffset')??[0,.055,0])))??hand(a),steerFacing:p=>mage.face?.(a.actor,p,1),notify:m=>note(a,m)});
  if(a.profile.classId==='necromancy')a.skeleton=createWaltSkeletons({THREE:T,root,canStand:clearPoint,allowed:p=>clearPoint(p,.24),lineOfSight:(p,q)=>lineClear(new T.Vector3(p.x,p.y+.5,p.z),new T.Vector3(q.x,q.y+.5,q.z)),hit:()=>false,rival:()=>closest(a)?.position??null,rivalVisible:()=>!!closest(a),hitRival:(p)=>{const b=closest(a);if(!b||flat(p,b.position)>1.2)return false;return hit({actor:a.id,target:b.id,spell:'necromancy-skeletons',damage:7,origin:p.clone(),point:b.chest,kind:'melee'}).damage>0;}});
  if(a.profile.classId==='combat'){a.avatar=createHorusAvatarMesh({THREE:T,root:a.actor.group,hero:a.actor.model,mobile});a.fistGlow=createHorusHandGlow(T,a.actor.model);}
 }
 function summonSkeleton(a,t){if(!a.skeleton||!t||!a.skeleton.canSummon(pos(a),t.position)||!canSpend(a,32)||!playCast(a,CORE_SPELLS['necromancy-skeletons'],()=>{if(!a.skeleton.summon(pos(a),t.position,0,'ally'))return false;spend(a,32);a.cooldowns.set('necromancy-skeletons',clock+12);emit('cast',{actor:a.id,spell:'necromancy-skeletons',point:pos(a)});return true;}))return false;return true;}
 function finishChalk(a,reason,complete=false){const r=a.cast;if(r?.mode!=='chalk-draw')return false;chalkTrace.clear();a.actor.chalkPose?.restore();a.actor.chalkPose=null;a.cast=null;a.actor.lock=0;if(alive(a)&&reason!=='hit'&&reason!=='defeated')mage.play?.(a.actor,a.actor.idleClip,{fade:.2});if(complete){const c=a.circle;c.center.copy(r.plan.center);c.hits=CHALK_RULES.hits;c.until=clock+CHALK_RULES.protection;c.flashAt=clock;c.rippleContact=null;emit('chalk-complete',{actor:a.id,spell:'chalk',point:c.center});note(a,'Círculo recriado · proteção restaurada.');}else if(reason!=='end')note(a,'Traço interrompido. Recomece o círculo.');return true;}
 function startChalk(a){if(!human(a)||poolActive(a.circle)){note(a,'O círculo já está protegido. Aguarde o fim.');return false;}if(!a.actor.jumpState.grounded||!has('ChalkDraw'))return false;
  const plan=planChalkCircle(T,{feet:pos(a),forward:forward(a),ground:floor,canStand:(p,r)=>clearPoint(p,r)&&![...records.values()].some(b=>b!==a&&alive(b)&&Math.abs(pos(b).y-floor)<.85&&flat(pos(b),p)<r+.42)});
  if(!plan){note(a,'Sem espaço para desenhar o círculo.');return false;}
  const total=CHALK_RULES.prepare+CHALK_RULES.draw+CHALK_RULES.recover;
  if(!lockMotion(a,'ChalkDraw',total,false))return false;
  a.actor.chalkPose=createChalkPose(T,a.actor,mage);a.cast={s:{id:'chalk'},mode:'chalk-draw',mobile:false,released:false,age:0,total,plan,progress:0,path:chalkPath(T,plan,0),startYaw:a.actor.group.rotation.y,clip:'ChalkDraw'};a.actionAimId=null;chalkTrace.clear();emit('chalk-start',{actor:a.id,spell:'chalk',point:plan.center});note(a,'Desenhando círculo · não deixe o traço ser interrompido.');return true;}
 function stepChalk(a,r){if(!canAct(a,{move:true})||heldGear(a)!=='chalk'||a.actor.current!=='ChalkDraw'){finishChalk(a,'hit');return;}
  const p=clamp((r.age-CHALK_RULES.prepare)/CHALK_RULES.draw,0,1),path=chalkPath(T,r.plan,p);r.progress=p;r.path=path;
  if(r.age<CHALK_RULES.prepare){const goal=Math.atan2(path.facing.x,path.facing.z),delta=Math.atan2(Math.sin(goal-r.startYaw),Math.cos(goal-r.startYaw)),u=clamp(r.age/CHALK_RULES.prepare,0,1);a.actor.group.rotation.y=r.startYaw+delta*u*u*(3-2*u);a.actor.group.updateWorldMatrix(true,true);}
  if(r.age>=CHALK_RULES.prepare){if(!clearPoint(path.feet,.34)){finishChalk(a,'obstructed');return;}const conflict=[...records.values()].some(b=>b!==a&&alive(b)&&Math.abs(pos(b).y-floor)<.85&&flat(pos(b),path.feet)<.64);if(conflict){finishChalk(a,'obstructed');return;}
   pos(a).copy(path.feet);a.actor.group.rotation.y=Math.atan2(path.facing.x,path.facing.z);a.actor.group.updateWorldMatrix(true,true);chalkTrace.draw(r.plan,p);followGear(a,1/60);}
  if(p>=1){finishChalk(a,'complete',true);}
 }
 function objectUse(a,form=null){if(!canAct(a,{spell:true})||a.cast)return false;a.actionAimId=null;
  if(a.gear==='chalk')return startChalk(a);
  if(a.gear==='wax_lump'){if(!a.wax?.status().ready){a.wax?.prepare();return false;}const invoked=a.wax.use();if(invoked){followGear(a);}return invoked;}
  if(a.gear!=='staff'||a.staffAway||!a.companion||!has('ThrowStaff')||mage.motionMarker?.('ThrowStaff','release')==null||!canSpend(a,24))return false;
  const selected=form??a.companionForm;if(!['leopard','giant-kite'].includes(selected))return false;
  const familiar=a.familiars?.[selected];if(!familiar||familiar.status.loadState!=='loaded'||familiar.active)return false;
  a.companionForm=selected;a.companion=familiar;
  const t=actionTarget(a);if(t)mage.face?.(a.actor,t.position,1);
  const direction=t?t.position.clone().sub(pos(a)).setY(0).normalize():forward(a).clone().setY(0).normalize();
  if(direction.lengthSq()<.5)direction.copy(forward(a));followGear(a);
  const releaseAt=mage.motionMarker('ThrowStaff','release');
  if(!lockMotion(a,'ThrowStaff'))return false;
  const throwPose=createStaffThrowPose(T,{actor:a.actor,mage,gripAxisLocal:a.staffGripAxisLocal,forward:direction,releaseAt,zone:ZONE});
  a.actor.staffThrowPose=throwPose;a.lastStaffThrow=null;
  a.cast={s:{id:'throw'},mode:'throw',throwPose,poseAge:0,age:0,total:mage.actionDuration('ThrowStaff'),releaseAt,released:false,release:()=>{followGear(a);if(!a.gearGroup||!canSpend(a,24))return;a.staffAway=true;const start=a.gearGroup.getWorldPosition(new T.Vector3());const ok=a.companion.summon({staff:a.gearGroup,position:pos(a).clone(),forward:direction,zone:ZONE,floor,bounds,duel:true});if(!ok){a.staffAway=false;followGear(a);return;}a.awayStaff={group:a.gearGroup,tip:a.tip};a.gearGroup=null;a.tip=null;a.gear=null;a.actor.carryStaff=false;spend(a,24);if(a.lastStaffThrow)a.lastStaffThrow.origin=start.toArray();emit('cast',{actor:a.id,spell:a.companionForm==='giant-kite'?'staff-kite':'staff-leopard',point:start});}};return true;
 }
 const necromancyVfx=necromancyVfxFactory?.({T,scene:root,mage,mobile,renderer,camera,necromancerCount:[...records.values()].filter(a=>a.profile.classId==='necromancy').length})??null;
 const necromancy=necromancyFactory?.({T,readActor:id=>{const a=records.get(id);return a?{...read(a),airborne:Math.abs(pos(a).y-floor)>.2}:null;},targets:id=>enemyRecords(records.get(id)).map(read),spend:(id,v)=>spend(records.get(id),v),hit:req=>{const a=records.get(req.actor),b=records.get(req.target);return hit({...req,origin:req.kind==='shadow-clone'&&point(req.origin)?req.origin:chest(a),point:chest(b),necroExact:req.spell==='necromancy-life-drain'});},heal:(id,v)=>{const a=records.get(id),before=a?.health??0;heal(a,v);return Math.max(0,(a?.health??0)-before);},transferEnergy:transferDrainEnergy,completeDrain,bind:(id,d)=>{const a=records.get(id);if(!alive(a)||circleActive(a))return false;a.boundUntil=clock+d;a.shadowPrisonUntil=clock+d;mage.setShadowPrisonStruggle?.(a.actor,d);return true;},beginMotion:(id,spell,opt)=>{const a=records.get(id);if(!a||heldGear(a)||a.cast||!canAct(a,{spell:true}))return false;const clip=spell==='necromancy-life-drain'?'DrainCast':has('SummonCast')?'SummonCast':'Cast_Enter';if(!has(clip))return false;const duration=spell==='necromancy-shadow-clones'?Math.min(opt.duration,.72):opt.duration;if(!lockMotion(a,clip,duration))return false;a.cast={s:{id:spell},mode:'throw',age:0,total:duration,released:true};return true;},canStand:p=>clearPoint(p,.33),lineClear:(a,b)=>lineClear(a.clone().add(new T.Vector3(0,.9,0)),b.clone().add(new T.Vector3(0,.9,0))),onEffect:(phase,d)=>{necromancyVfx?.event(phase,d);if(phase==='finish'){const caster=records.get(d.actor);if(caster?.cast?.s?.id===d.spell){caster.cast=null;if(d.spell==='necromancy-life-drain'){caster.actor.lock=0;mage.play(caster.actor,caster.actor.idleClip,{fade:.13});}}if(d.spell==='necromancy-life-drain'){emit('drain-finish',{actor:d.actor,target:d.target,spell:d.spell,point:d.point,reason:d.reason,damage:d.damage,healing:d.healing,manaDrained:d.manaDrained,manaRestored:d.manaRestored,silenced:d.silenced,ticks:d.ticks});if(caster)note(caster,d.silenced?'Drenagem concluída · magia cheia · rival sem magia por 3 s.':'Drenagem interrompida.');}if(d.spell==='necromancy-shadow-prison'){const victim=records.get(d.target);if(victim){victim.shadowPrisonUntil=0;mage.setShadowPrisonStruggle?.(victim.actor,0);}}}if(phase==='release'||phase==='impact'&&d.spell==='necromancy-shadow-prison')emit(phase==='release'?'cast':'hit',{actor:d.actor,target:phase==='release'?null:d.target,spell:d.spell,point:d.point,damage:d.damage??0});}})??null;
 const touchReach=Math.hypot(.206,.547),touchTolerance=.11;
 function repairCandidate(a){if(a.profile.classId!=='divine-words'||!shabtis)return null;return shabtis.remainsTargets().filter(t=>flat(pos(a),t.position)<=CORE_SPELLS['hi-nehm'].range&&lineClear(chest(a),t.chest)).sort((x,y)=>flat(pos(a),x.position)-flat(pos(a),y.position))[0]??null;}
 function touchCandidate(a){if(!canAwakenShabti(a.profile)||!shabtis)return null;return shabtis.targets().filter(t=>shabtis.canSelect(t.id,a.id)&&flat(pos(a),t.position)<=3.2).sort((x,y)=>flat(pos(a),x.position)-flat(pos(a),y.position))[0]??null;}
 function touchReady(a,t){return a.actor.jumpState.grounded&&!!t&&flat(pos(a),t.position)<=SHABTI_RULES.range&&canAct(a,{move:true,spell:true})&&!a.cast&&(heldGear(a)==null||!a.staffAway)&&has('Cast_Enter');}
 // The native palm must actually contact the sculpt. Choose a grounded stance
 // OUTSIDE the entire pedestal collider and walk there rather than requiring
 // a player to hit a sub-centimetre band using an analogue stick.
 function touchSpot(a,t,q){
  if(!clearPoint(q,.35)||[...records.values()].some(b=>b!==a&&alive(b)&&flat(pos(b),q)<.67))return null;
  const hypothetical={...read(a),position:q},p=shabtis.contactPoint(t.id,hypothetical);
  return p&&Math.abs(flat(q,p)-touchReach)<=touchTolerance&&shabtis.canAwaken(t.id,hypothetical)?p:null;
 }
 function touchTravelClear(a,from,to){
  const n=Math.max(1,Math.ceil(flat(from,to)/.12)),prison=a.prison?.until>clock?a.prison:null;
  for(let i=1;i<=n;i++){const q=from.clone().lerp(to,i/n);if(!clearPoint(q,.34)||[...records.values()].some(b=>b!==a&&alive(b)&&flat(pos(b),q)<.67)||prison&&flat(q,prison.center)>prison.radius)return false;}
  return true;
 }
 function planTouch(a,t){
  const from=pos(a).clone(),center=t.position.clone().setY(floor),base=Math.atan2(from.x-center.x,from.z-center.z),stances=[];
  if(touchSpot(a,t,from))return [];
  // Side and diagonal candidates plus a perimeter routing point avoid the
  // front stair and adjacent walls. Prefer the shortest useful route.
  for(const offset of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8]){
   const angle=base+offset*Math.PI/8;
   for(const radius of [.82,.88,.94,1.01,1.08,1.18]){
    const q=center.clone().add(new T.Vector3(Math.sin(angle)*radius,0,Math.cos(angle)*radius));
    if(touchSpot(a,t,q)){stances.push(q);break;}
   }
  }
  // Route around the actual plinth footprint. A corner approach may need
  // two or more short segments; a direct ray across the stair is invalid.
  const points=[from],standIndex=stances.length+1;points.push(...stances);
  for(let i=0;i<24;i++){const angle=base+i*Math.PI/12,w=center.clone().add(new T.Vector3(Math.sin(angle)*1.72,0,Math.cos(angle)*1.72));if(clearPoint(w,.35))points.push(w);}
  const distance=points.map(()=>Infinity),prev=points.map(()=>-1),seen=new Set();distance[0]=0;
  for(let i=0;i<points.length;i++){
   let best=-1;for(let j=0;j<points.length;j++)if(!seen.has(j)&&(best<0||distance[j]<distance[best]))best=j;
   if(best<0||!Number.isFinite(distance[best]))return null;
   if(best>0&&best<standIndex){const path=[];for(let j=best;j>0;j=prev[j])path.unshift(points[j]);return path;}
   seen.add(best);
   for(let j=1;j<points.length;j++){if(seen.has(j))continue;const d=flat(points[best],points[j]),length=distance[best]+d;if(length<distance[j]&&touchTravelClear(a,points[best],points[j])){distance[j]=length;prev[j]=best;}}
  }
  return null;
 }
 function beginTouch(a,target){
  const p=touchSpot(a,target,pos(a));if(!p)return false;
  const dir=p.clone().sub(pos(a)).setY(0),yaw=Math.atan2(dir.x,dir.z)-Math.atan2(.206,.547);
  const aim=pos(a).clone().add(new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)));mage.face?.(a.actor,aim,2);const enter=mage.actionDuration('Cast_Enter'),touchMarker=mage.motionMarker?.('Cast_Enter','touch')??retimeActionSeconds('Cast_Enter',.4667);if(!lockMotion(a,'Cast_Enter',enter+.035))return false;
  a.cast={s:{id:'shabti-touch',kind:'interaction'},mode:'touch',target:target.id,age:0,total:enter+mage.actionDuration('Cast_Exit'),enter,releaseAt:touchMarker,released:false,release:()=>{const palm=mage.worldSocket?.(a.actor,'hand_l',new T.Vector3(0,.055,0));if(!palm||!shabtis.awaken(target.id,a.id,{hand:palm})){note(a,'Aproxime a mão da estátua.');return false;}note(a,a.profile.classId==='divine-words'?'Estátuas disponíveis despertadas.':'Shabti despertado.');emit('interaction',{actor:a.id,spell:'shabti-touch',point:palm});return true;}};return true;
 }
 function touchShabti(a){const target=touchCandidate(a);if(!touchReady(a,target))return false;
  const path=planTouch(a,target);if(!path){note(a,'Aproxime-se por um lado do pedestal.');return false;}
  a.actionAimId=null;if(heldGear(a)&&!equip(a,null))return false;
  if(human(a))moveOf(a).clear?.();
  if(!path.length)return beginTouch(a,target);
  // A short actual grounded approach, never teleport and never cross stone.
  mage.playAction?.(a.actor,'Run',{fade:.12,scale:.69,lockSeconds:3,autoIdle:true});
  a.cast={s:{id:'shabti-touch',kind:'interaction'},mode:'touch-approach',target:target.id,path,age:0,total:3,released:false};return true;
 }
 function updateTouchApproach(a,r,dt){
  const target=shabtis.targets().find(t=>t.id===r.target&&shabtis.canSelect(t.id,a.id)),q=r.path[0];
  if(!target||!q||!canAct(a,{move:true})||r.age>r.total){a.cast=null;return;}
  const p=pos(a),d=flat(p,q),step=Math.min(d,2.35*dt),next=d<.001?q:p.clone().lerp(q,step/d);
  if(!touchTravelClear(a,p,next)){a.cast=null;note(a,'Caminho bloqueado. Tente pelo lado do pedestal.');return;}
  mage.face?.(a.actor,q,dt);p.copy(next);
  if(d-step<.001){r.path.shift();if(!r.path.length){a.cast=null;if(!beginTouch(a,target))note(a,'Aproxime-se por um lado do pedestal.');}}
 }
 function itemAction(a){if(a.staffAway&&a.gear==='staff')return null;const currentlyAble=canAct(a,{spell:true})&&!a.cast;if(a.gear==='chalk'){const drawing=a.cast?.mode==='chalk-draw';return {kind:'chalk',caption:drawing?'Desenhando · '+Math.round(a.cast.progress*100)+'%':poolActive(a.circle)?'Círculo ativo · aguarde o fim':'Desenhar círculo',aria:drawing?'Desenhando círculo':'Desenhar círculo protetor',ready:currentlyAble&&a.actor.jumpState.grounded&&!poolActive(a.circle)};}if(a.gear==='staff'){const choices=[{id:'leopard',label:'Felino',ready:a.familiars?.leopard?.status.loadState==='loaded'},{id:'giant-kite',label:'Milhafre',ready:a.familiars?.['giant-kite']?.status.loadState==='loaded'}];return {kind:'staff-forms',caption:'Transformar cajado',aria:'Escolher familiar',choices,ready:currentlyAble&&canSpend(a,24)&&has('ThrowStaff')&&mage.motionMarker?.('ThrowStaff','release')!=null&&choices.some(c=>c.ready)}};if(a.gear==='wax_lump')return {kind:'wax-guardian',caption:'Guardião',aria:'Invocar guardião de cera',ready:currentlyAble&&!!a.wax?.status().ready&&has('WaxPlace')&&mage.motionMarker?.('GroundCast','release')!=null&&!a.cast};return null;}
 // NPC initiative is paced after real actions, not after a failed attempt.
 // Each actor keeps its own recovery so 2v2 attacks do not synchronize.
 const aiOffensive=new Set(['sau-trap','sau-chains','elemental','fire','amax','hadi','silence','bind','pacify','necro','animal']);
 function aiWait(a,accepted,delay=null){
   if(!accepted)return false;
   const stagger=npcRecovery(a.index),duration=Math.max(a.cast?.total??0,a.actor.lock??0);
   a.aiBusy=delay==null&&duration>.04;
   a.nextAi=clock+(delay??(duration+stagger));
   return true;
 }
 function aiEquip(a,gear){if(!equip(a,gear))return false;a.lastGearChange=clock;return aiWait(a,true,npcEquipDelay(a.index));}
 function aiReach(a){
   if(a.avatarHP>0)return heldGear(a)==='khopesh'?3.25:2.65;
   const classAttack=classBasic(a);if(classAttack&&a.silenceUntil<=clock)return canSpend(a,classAttack.cost*3)?classAttack.range:heldGear(a)==='staff'?1.35:.88;
   if(earthEligible(a)&&a.silenceUntil<=clock)return canSpend(a,EARTH_BASIC.cost*3)?EARTH_BASIC.range:heldGear(a)==='staff'?1.35:.88;
   if(heldGear(a)==='staff')return 1.35;
   // Native ninja sword hits are sampled against the real blade and enemy
   // mesh. The old 2m NPC decision range was only the broad legality limit,
   // leaving the fighter repeatedly slashing empty air from ~1.95m.
   if(a.profile.classId==='combat'&&heldGear(a)==='khopesh')return 1.26;
   return heldGear(a)==='khopesh'?2.0:a.fistUntil>clock?1.05:.88;
 }
 function ai(a,dt){if(!alive(a)||human(a)||modal||shocked(a))return;
  if(a.actor.ride){const r=animalAuthority.mounted(a.id),t=closest(a);if(r&&t){const d=t.position.clone().sub(r.position).setY(0);if(d.length()<=r.spec.reach+.45)attack(a);else a.actor.ride.drive(d.normalize(),dt);}return;}
  if(a.mountJump){const j=a.actor.jumpState,m=a.mountJump;if(clock>m.until||a.stunUntil>clock||a.boundUntil>clock||a.frozenUntil>clock){a.mountJump=null;}else{if(!m.second&&clock>=m.secondAt&&!j.grounded){m.second=true;mage.jumpActor(a.actor);}if(!j.grounded||!m.second)return;a.mountJump=null;}}
  const jump=mage.jumpStatus?.(a.actor),mobileFree=a.stunUntil<=clock&&a.knockdownUntil<=clock&&!shocked(a)&&!quakeBalancing(a)&&a.frozenUntil<=clock&&a.boundUntil<=clock&&!a.cast&&!(a.actor.lock>0);
  if(mobileFree&&jump&&a.avatarHP<=0){
   const croc=animalAuthority.ownCroc(a.id);if(croc&&['boardable','pursue'].includes(croc.phase)&&jump.grounded&&flat(pos(a),animalAuthority.seat(croc))<4.0&&clock>(a.nextMountTry??0)){const seat=animalAuthority.seat(croc);if(flat(pos(a),seat)>.46){mage.approach(a.actor,seat,{dt,stopDistance:.25});return;}a.nextMountTry=clock+4;mage.face(a.actor,seat,dt);if(mage.jumpActor(a.actor)){a.mountJump={secondAt:clock+.28,until:clock+1.65,second:false};return;}}
   const upcoming=enemyRecords(a).map(b=>b.cast).filter(r=>r?.mode==='avatar-ground'&&r.target===a.id&&!r.rebound&&r.next===0).map(r=>r.marks[0]-r.age);
   for(const s of shabtis?.targets()??[])if(s.team!==a.team&&s.attack?.target===a.id&&/^ground-/.test(s.attack.style)&&!s.attack.struck)upcoming.push(s.attack.contact-s.attack.age);
   const imminent=upcoming.some(x=>x>.28&&x<.64);
   const wardFlight=flights.some(f=>f.target===a.id&&npcWardFlight(f,a.index));
   if(a.profile.classId===SAU_CLASS&&heldGear(a)==null&&canCast(a,'sau-reflection')&&flights.some(f=>f.target===a.id&&f.spell!=='ha-di'&&f.spell!=='sau-reflected-bolt'&&f.duration-f.age>.44)&&aiWait(a,cast(a,'sau-reflection')))return;
   if(!circleActive(a)&&a.wardUntil<=clock&&a.energy>=NPC_TEMPO.defenseManaReserve&&canCast(a,'ndah')&&(wardFlight||imminent&&((a.index+Math.floor(clock))%2===0))&&aiWait(a,cast(a,'ndah')))return;
if(a.dodgeSecondAt!=null&&clock>=a.dodgeSecondAt){a.dodgeSecondAt=null;if(!jump.grounded&&jump.remaining>0&&mage.jumpActor?.(a.actor)){emit('dodge',{actor:a.id,spell:'double-jump',point:pos(a)});return;}}
   if(jump.grounded&&clock>=a.nextDodge){const incoming=flights.find(f=>f.target===a.id&&f.duration-f.age>.14&&(!circleActive(a)||f.spell==='ha-di'||(f.s?.damage??0)>=18)&&(f.spell!=='ha-wi'||(f.id+a.index)%3===0)),slam=upcoming.some(x=>x>.40&&x<.72)||enemyRecords(a).some(b=>b.cast?.mode==='avatar-ground'&&b.cast.target===a.id&&b.cast.age>retimeActionSeconds(b.cast.clip,.12)/(b.cast.rate??1)&&b.cast.age<retimeActionSeconds(b.cast.clip,.45)/(b.cast.rate??1));if((incoming||slam)&&mage.jumpActor?.(a.actor)){a.nextDodge=clock+npcDodgeRecovery(a.index);a.dodgeSecondAt=clock+.32;emit('dodge',{actor:a.id,spell:'jump',point:pos(a)});return;}}}
  const t=closest(a);if(!t)return;if(a.knockdownUntil>clock)return;if(a.cast?.mode!=='avatar-ground')mage.face?.(a.actor,t.position,dt);
  if(!canAct(a,{move:true})||a.cast||a.actor.lock>0)return;
  // On an actual interrupted animation do not wait out a nonexistent cast.
  if(a.aiBusy){a.aiBusy=false;a.nextAi=Math.min(a.nextAi,clock+npcRecovery(a.index));}
  const shortcut=a.actor.jumpState.grounded&&!(a.prison?.until>clock)?duatPortal.routeFor(a.id,pos(a),t.position):null;
  if(shortcut&&lineClear(chest(a),shortcut.source.clone().add(new T.Vector3(0,.5,0)))){mage.approach?.(a.actor,shortcut.point,{dt,stopDistance:.15});return;}
  const gap=flat(pos(a),t.position),protectedNow=circleActive(a),gear=heldGear(a),reach=aiReach(a),los=lineClear(chest(a),t.chest);
  if(a.silenceUntil>clock&&gear==='staff'&&!a.avatarHP&&aiEquip(a,null))return;
  if(protectedNow&&clock<.65)return;
  if(!a.avatarHP&&isStaffFamiliar(t)&&gear==null){if(familiarMeleeReach(t,pos(a))&&gap<=.98&&los&&clock>=a.nextAi&&aiWait(a,attack(a)))return;if(gap>.85)mage.approach?.(a.actor,t.position,{dt,stopDistance:.72});return;}
  const specs=registeredFor(a).filter(s=>aiOffensive.has(s.kind)&&Number.isFinite(s.range)&&canCast(a,s.id));
  // Approach on every free update if the current loadout cannot reach. The
  // fixed 8.5m gate used to make ranged mages walk needlessly and wait again.
  const desiredRange=a.avatarHP>0?reach:Math.max(reach,...specs.map(s=>s.range));
  const closeIn=()=>{
   const stopDistance=npcStopDistance(desiredRange,gap,los);
   if(a.npcFlank&&clock<a.npcFlank.until&&flat(pos(a),a.npcFlank.point)>.28)return mage.approach?.(a.actor,a.npcFlank.point,{dt,stopDistance:.25});
   a.npcFlank=null;
   const step=mage.approach?.(a.actor,t.position,{dt,stopDistance});
   if(!step?.moved&&gap>stopDistance+.30&&a.actor.jumpState.grounded&&!(a.prison?.until>clock)&&clock>=(a.nextFlank??0)){
    // Re-route around a column or another combatant instead of running in
    // place; choose a short clear waypoint and let normal locomotion reach it.
    a.nextFlank=clock+.65;
    const f=t.position.clone().sub(pos(a)).setY(0).normalize(),side=(a.index%2===0?1:-1);
    for(const sign of [side,-side]){const p=pos(a).clone().addScaledVector(f,.75).add(new T.Vector3(f.z*sign,0,-f.x*sign).multiplyScalar(1.65));
     if(clearPoint(p,.50)&&lineClear(chest(a),p.clone().add(new T.Vector3(0,1.04,0)))&&![...records.values()].some(b=>b!==a&&alive(b)&&flat(pos(b),p)<.72)){a.npcFlank={point:p,until:clock+.9};break;}}
   }
   return step;
  };
  // The giant's original sword lands ~3.1m in front of its feet. A mage
  // already crowded against the avatar after materialization is inside the
  // blade's arc. Use an ordinary short step back to restore contact range;
  // preserve actual contact markers, collision limits and native pace.
  const giantSword=a.avatarHP>0&&gear==='khopesh'&&downwardMelee({height:actorHeight(a),position:pos(a)},t);
  if(giantSword&&los&&a.actor.jumpState.grounded&&!(a.prison?.until>clock)&&(gap<1.90||a.giantSpaceTarget===t.id&&gap<2.48)){
   a.giantSpaceTarget=t.id;
   const away=pos(a).clone().sub(t.position).setY(0);
   if(away.lengthSq()<.001)away.copy(forward(a)).multiplyScalar(-1);away.normalize();
   const dest=pos(a).clone().addScaledVector(away,Math.max(.10,2.68-gap));
   if(clearPoint(dest,.65)&&lineClear(chest(a),dest.clone().add(new T.Vector3(0,1.04,0)))&&mage.approach?.(a.actor,dest,{dt,stopDistance:.10})?.moved)return;
  }
  a.giantSpaceTarget=null;
  if(clock<a.nextAi){if(gap>desiredRange||!los)closeIn();return;}
  // Giants fight with their own ponderous attacks, not ordinary ranged
  // staff casting. Their visible contact is still validated at the marker.
  if(a.avatarHP>0){if(gap<=reach&&los&&aiWait(a,attack(a)))return;closeIn();return;}
  if(a.silenceUntil>clock){if(gap<=reach&&los&&aiWait(a,attack(a)))return;closeIn();return;}
  if((a.profile.classId==='necromancy'||a.profile.classId===SAU_CLASS||a.profile.classId===ANIMAL_CLASS)&&gear!=null&&clock-a.lastGearChange>5&&aiEquip(a,null))return;
  if(a.profile.classId==='elemental'&&a.profile.elementId==='fire'&&los){
   const targetMage=records.get(t.id),solar=ALL_CDV_SPELLS['fire-comet'],solarOpening=targetMage&&(circleActive(a)||targetMage.energy<30||targetMage.boundUntil>clock+2.2||targetMage.knockdownUntil>clock+2.2),canSolar=solarOpening&&!circleActive(targetMage)&&gap<=solar.range&&a.energy>=solar.cost&&clock>10&&clock>=(a.cooldowns.get('fire-comet')??0);
   // Rare purposeful kit rotation, never a damage or cooldown bonus. A fire
   // mage at long range can invoke the same telegraphed solar attack as a
   // human; the old 9m gate made ranged opponents repeat A'MAX forever.
   if(gear==='staff'&&clock-a.lastGearChange>7&&canSolar&&Math.floor(clock/5+a.index)%4===0&&aiEquip(a,null)){a.aiSolarPlan=clock+2;return;}
   if(gear==null&&canSolar&&(a.aiSolarPlan>clock||gap<9)&&canCast(a,'fire-comet')&&aiWait(a,cast(a,'fire-comet',t?.id))){a.aiSolarPlan=0;return;}
   if(gear==='staff'&&gap<9&&clock-a.lastGearChange>7&&clock>8&&clock>=(a.cooldowns.get('fire-prison')??0)&&canSpend(a,42)&&Math.floor(clock/3)%3===0&&aiEquip(a,null))return;
   if(gear==null&&clock-a.lastGearChange>7&&clock<(a.cooldowns.get('fire-prison')??0)&&aiEquip(a,'staff'))return;
  }
  // A'MAX's approved bilateral grip has a physical staff-centre muzzle.
  // A fire rival holding nothing may re-equip after its hand-only specialties;
  // choose the staff only when this ranged spell is affordable and ready.
  if(a.profile.classId==='elemental'&&a.profile.elementId==='fire'&&gear==null&&!a.staffAway&&gap<=CORE_SPELLS['a-max'].range&&los&&clock-a.lastGearChange>7&&canSpend(a,CORE_SPELLS['a-max'].cost)&&clock>=(a.cooldowns.get('a-max')??0)&&aiEquip(a,'staff'))return;
  if(a.profile.classId==='elemental'&&a.profile.elementId==='fire'&&gear==='staff'&&gap<=CORE_SPELLS['a-max'].range&&los&&canCast(a,'a-max')&&aiWait(a,cast(a,'a-max',t.id)))return;
  if(a.profile.classId==='combat'&&gap<2.35&&clock-a.lastGearChange>9&&gear==='staff'&&Math.floor(clock/4)%2===0&&aiEquip(a,a.energy>=25?null:'khopesh'))return;
  if(a.profile.classId==='combat'&&!poolActive(a.circle)&&a.avatar?.ready&&canCast(a,'horus-avatar')&&aiWait(a,cast(a,'horus-avatar')))return;
  if(a.profile.classId==='combat'&&gear==='khopesh'&&gap<1.35&&clock-a.lastGearChange>12&&canSpend(a,25)&&clock>=(a.cooldowns.get('khefa')??0)&&aiEquip(a,null))return;
  if(a.profile.classId==='combat'&&gear==null&&gap>1.35&&clock-a.lastGearChange>12&&a.fistUntil<=clock&&aiEquip(a,'khopesh'))return;
  if(a.profile.classId==='combat'&&a.fistGlow?.count&&gear==null&&gap<2.35&&canCast(a,'khefa')&&aiWait(a,cast(a,'khefa')))return;
  if(repairCandidate(a)&&canCast(a,'hi-nehm')&&aiWait(a,cast(a,'hi-nehm')))return;
  const nearbyShabti=touchCandidate(a);if(nearbyShabti&&touchReady(a,nearbyShabti)&&aiWait(a,touchShabti(a)))return;
  if(a.health<CAP*.56&&canCast(a,'basic-heal')&&Math.floor(clock+a.index)%3===0&&aiWait(a,cast(a,'basic-heal')))return;
  if(!poolActive(a.circle)&&a.avatar?.ready&&canCast(a,'horus-avatar')&&aiWait(a,cast(a,'horus-avatar')))return;
  if(a.profile.classId===SAU_CLASS&&gear==null&&canCast(a,'sau-reflection')&&!sau.activeReflection(a.id,clock)&&gap<18&&Math.floor(clock+a.index)%4===0&&aiWait(a,cast(a,'sau-reflection')))return;
  if((earthEligible(a)||classBasic(a))&&gap<=reach&&los&&Math.floor(clock/2+a.index)%2===0&&aiWait(a,attack(a)))return;
  const inRange=specs.filter(s=>s.range>=gap&&los);
  if(inRange.length){const start=Math.floor(clock+a.index)%inRange.length;
   for(let i=0;i<inRange.length;i++)if(aiWait(a,cast(a,inRange[(start+i)%inRange.length].id,t.id)))return;
  }
  // If a mage is temporarily out of magic, use their physical weapon; never
  // begin empty staff swings. Return to elemental handcasting only when a
  // specialty is actually affordable and range-appropriate.
  if(a.profile.classId==='elemental'&&a.profile.elementId!=='fire'&&gear==='staff'&&clock-a.lastGearChange>5){
   const handSpell=registeredFor(a).some(s=>s.kind==='elemental'&&s.range>=gap&&canSpend(a,s.cost)&&clock>=(a.cooldowns.get(s.id)??0));
   if((handSpell||(a.profile.elementId==='earth'&&canSpend(a,EARTH_BASIC.cost*3)||a.profile.elementId==='air'&&canSpend(a,AIR_BASIC.cost*3)))&&aiEquip(a,null))return;
  }
  if(a.profile.classId==='elemental'&&gear==null&&gap>3&&(!(earthEligible(a)||classBasic(a))||reach<=0)&&!specs.some(s=>s.kind==='elemental')&&clock-a.lastGearChange>5&&aiEquip(a,'staff'))return;
  if(gear==='staff'&&reach<=0&&clock-a.lastGearChange>2&&aiEquip(a,null))return;
  if(gear==='staff'&&!a.staffAway&&Math.floor(clock+a.index)%7===0){
    const desired=t?.position?.y>floor+1.25?'giant-kite':a.companionForm;
    const familiar=a.familiars?.[desired];if(familiar?.status.loadState==='unloaded')void familiar.prepare?.();
    if(familiar?.status.loadState==='loaded'&&aiWait(a,objectUse(a,desired)))return;
  }
  if(reach>0&&gap<=reach&&los&&aiWait(a,attack(a)))return;
  // Failed choice or unavailable spell must not create another multi-second
  // idle window. Still leave space for a natural footstep and a short retry.
  closeIn();a.nextAi=clock+npcRetry(a.index);
 }
 const registeredFor=a=>[...castCatalog(a.profile,catalogCaps),...Object.values(necromancySpecs).filter(s=>catalogCaps.has(s.id)&&classLegal(a.profile,s))];
 function stat(a){return {id:a.id,duatSight:hasDuatSight(a.profile),spectralToPlayer:spectralSight(player(),a,veil.hidden(a.id,clock)),veiled:veil.hidden(a.id,clock),name:a.profile.name??a.actor.meta?.name??a.id,health:a.health,maxHealth:CAP,energy:a.energy,maxEnergy:100,silenceRemaining:Math.max(0,a.silenceUntil-clock),circleHits:circleActive(a)?a.circle.hits:0,circleFlash:circleActive(a)?Math.max(0,1-(clock-a.circle.flashAt)/.72):0,circleMax:4,circleSeconds:circleActive(a)?Math.max(0,a.circle.until-clock):0,quakeBalancing:quakeBalancing(a),frozenRemaining:Math.max(0,a.frozenUntil-clock),frostBalancing:[...a.frostSources.values()].some(until=>until>clock),avatarActive:a.avatarHP>0,avatarHealth:a.avatarHP,maxAvatarHealth:AVATAR.hp};}
 function snapshot(){const a=player(),target=playerTarget(),v=target?.chest.clone().project(camera);return {localId,active:phase!=='loading',enabled:phase==='active'&&alive(a),spectating:phase==='active'&&!alive(a),chalkFrame:a.cast?.mode==='chalk-draw'?{center:a.cast.plan.center.clone(),progress:a.cast.progress,radius:CHALK_RULES.radius}:null,solarExposure:phase==='active'?vf.solar.exposure():0,drainExposure:phase==='active'?(necromancyVfx?.exposure?.(a.id)??0):0,drainFrame:phase==='active'?(necromancyVfx?.frame?.(a.id)??null):null,solarFallShake:phase==='active'?vf.solar.fallShake(pos(a)):0,solarImpactPulse:phase==='active'?vf.solar.impactPulse(pos(a)):0,solarFrame:phase==='active'?vf.solar.framing(pos(a)):null,stormCamera:phase==='active'?stormCamera:0,quakeCamera:phase==='active'&&[...a.quakeSources.values()].some(until=>until>clock)?1:0,mode:match.mode,circles:[...teamCircles.values()].map(circleState),allies:[...records.values()].filter(x=>x.team===a.team).map(stat).sort((x,y)=>Number(y.id===localId)-Number(x.id===localId)),rivals:[...records.values()].filter(x=>x.team!==a.team).map(stat),equipped:heldGear(a),staffAway:Boolean(a.staffAway),primaryAttack:a.actor.ride?'crocodile-bite':classBasicId(a.profile,heldGear(a),{avatar:!!a.avatarHP,silenced:a.silenceUntil>clock}),jumpRemaining:a.actor.ride?(clock-a.actor.ride.firstJump<=CROC_RIDE.doubleTap?1:2):movement.remaining?.()??2,airHover:a.actor.jumpState.hover?{phase:a.actor.jumpState.hover.phase,remaining:Math.ceil(a.actor.jumpState.hover.remaining)}:null,lock,targetId:target?.id??null,targetPoint:target?.chest??null,avatarVisualHeight:a.avatarHP>0?(a.avatar?.diagnostic?.height??9):0,ownAvatarCenter:a.avatarHP>0?a.avatar?.center:null,cameraFocus:lock?(a.repairFocus?.until>clock?a.repairFocus.point:a.cast?.s.id==='shabti-touch'?shabtis.targets().find(t=>t.id===a.cast.target)?.chest??target?.chest:target?.chest??null):null,targetScreen:v?{x:(v.x+1)/2,y:(1-v.y)/2}:null,wardReady:canCast(a,'ndah'),wardHolding:!!a.wardHolding,wardActive:a.wardUntil>clock,spellDisabled:loadout.filter(id=>id&&!canCast(a,id)),spellCooldowns:Object.fromEntries(loadout.filter(Boolean).map(id=>[id,Math.max(0,(a.cooldowns.get(id)??0)-clock)])),objectAction:itemAction(a),interactAction:(()=>{const r=repairCandidate(a);if(r||a.cast?.s.id==='hi-nehm'){return {kind:'hi-nehm',caption:a.cast?.s.id==='hi-nehm'?'HI-NEHM · Reconstituindo…':'HI-NEHM · Reconstituir Shabti',aria:'Reconstituir Shabti com HI-NEHM',ready:!!r&&canCast(a,'hi-nehm')};}const t=touchCandidate(a);if(!t)return null;const ready=touchReady(a,t),interacting=a.cast?.s.id==='shabti-touch',caption=interacting?'Despertando Shabti…':ready?(a.profile.classId==='divine-words'?'Despertar todas as estátuas':'Tocar Shabti'):'Aproxime-se da estátua';return {kind:'shabti-touch',caption,aria:ready?(a.profile.classId==='divine-words'?'Despertar todas as estátuas':'Despertar Shabti'):caption,ready};})(),summons:[...records.values()].flatMap(x=>{const c=x.companion?.combatTarget(ZONE),w=x.wax?.combatTarget(ZONE),b=x.skeleton?.alliedTargets?.()??[];return [...(c?[{id:x.id+':staff:'+c.id,name:x.profile.classId==='divine-words'?'Milhafre':'Leopardo',health:c.health,maxHealth:c.maxHealth}]:[]),...(w?[{id:x.id+':wax:'+w.id,name:'Guardião',health:w.health,maxHealth:w.maxHealth}]:[]),...animalAuthority.targetsOf(x.id).map(o=>({id:x.id+':animal:'+o.id,name:'Animal invocado',health:o.health,maxHealth:o.maxHealth})),...b.map(o=>({id:x.id+':bone:'+o.id,name:'Esqueleto',health:o.health,maxHealth:o.maxHealth})),...(necromancy?.cloneTargets?.(x.id)??[]).map(o=>({id:x.id+':shadow:'+o.id,name:'Sombra',health:o.health,maxHealth:o.maxHealth}))].map(t=>({...t,team:x.team,owner:x.id,team:x.team===a.team?'ally':'rival'}));}),outcome,seconds:Math.ceil(DURATION-clock),feedback:recent.at(-1)};}
 // Wind follows only actual live hostile storm fields (not the charge or
 // atmospheric particles outside the damaging radius). No damage, root push,
 // ward charge consumption, or extra stun is introduced.
 let stormCamera=0;
 function updateStormWind(){
  const storm=ALL_CDV_SPELLS['amos-storm'],fields=[];
  for(const a of records.values())if(alive(a))for(const f of a.elemental?.status?.().live??[]){
   if(f.spell==='amos-storm'&&f.age>=0&&f.age<storm.duration&&Array.isArray(f.point)&&f.point.every(Number.isFinite))fields.push({team:a.team,center:f.point});
  }
  stormCamera=fields.reduce((n,f)=>Math.max(n,clamp((storm.radius-flat(pos(player()),{x:f.center[0],z:f.center[2]}))/4,0,1)),0);
  for(const a of records.values()){
   const inside=alive(a)&&fields.some(f=>f.team!==a.team&&Math.hypot(pos(a).x-f.center[0],pos(a).z-f.center[2])<=storm.radius);
   const defended=inside&&(a.wardUntil>clock||circleActive(a));if(defended&&a.wardUntil>clock)a.areaWard?.impact(clock,a.wardUntil);mage.setStormWind?.(a.actor,inside&&!defended);
  }
 }
 function update(dt){dt=clamp(Number(dt)||0,0,.12);if(!started||phase!=='active')return;clock+=dt;
  if(network&&localWardInput&&clock>=wardHeartbeatAt){wardHeartbeatAt=clock+WARD_HOLD.heartbeat;network.enqueue('ward','hold');}
  for(const a of records.values()){const was=a.wardHolding;stepWardHold(a,clock,dt,{networked:!!network,eligible:!a.actor.ride&&canAct(a,{spell:true,airAttack:true})});if(was&&!a.wardHolding)a.wardVisual?.releaseContacts?.(clock);}
  updateStormWind();
  // One departing partner loses personal protection, not the teammate's pool.
  for(const circle of teamCircles.values())if(clock>=circle.until||![...records.values()].some(a=>a.circle===circle&&insideCircle(a)))circle.hits=0;
  for(const a of records.values()){if(circleActive(a)){
   a.prison=null;a.shadowPrisonUntil=0;a.sauBoundUntil=0;a.tasUntil=0;a.boundUntil=Math.min(a.boundUntil,clock);a.airPush=null;a.waterPush=null;a.frostSlide=null;
   if( quakeBalancing(a)){a.quakeSources.clear();a.frostSources.clear();a.actor.quakeBrace?.restore();if(a.actor.current==='QuakeBalance'){a.actor.lock=0;mage.play(a.actor,a.actor.idleClip,{fade:.16});}}
   if(shocked(a)){a.shockSources.clear();a.actor.lightningShock?.clear?.();mage.releaseShock?.(a.actor);}
  }stepKnockback(a,dt);stepAirPush(a,dt);stepWaterPush(a,dt);stepFrostSlide(a,dt);if(!alive(a)&&a.actor.jumpState.hover)mage.groundForKnockdown(a.actor);if(quakeBalancing(a)&&alive(a)&&!shocked(a)&&a.knockdownUntil<=clock&&a.actor.current!=='QuakeBalance'&&a.actor.jumpState.grounded)lockMotion(a,'QuakeBalance',Math.max(.05,Math.max(...a.quakeSources.values(),...a.frostSources.values())-clock));if(shocked(a)&&alive(a)&&a.knockdownUntil<=clock&&a.actor.current!=='LightningShockC'&&a.actor.jumpState.grounded)lockMotion(a,'LightningShockC',Math.max(.05,Math.max(...a.shockSources.values())-clock));if(a.avatarHP&&clock>a.avatarUntil)a.avatarHP=0;mage.setAvatarActive?.(a.actor,a.avatarHP>0);
   if(alive(a)&&!a.wardHolding&&clock>=a.regenAfter)a.energy=Math.min(100,a.energy+6*dt);
   mage.setTasStruggle?.(a.actor,alive(a)?Math.max(0,a.tasUntil-clock):0);mage.setShadowPrisonStruggle?.(a.actor,alive(a)?Math.max(0,Math.max(a.shadowPrisonUntil??0,a.sauBoundUntil??0)-clock):0);const blocked=!alive(a)||a.stunUntil>clock||shocked(a)||quakeBalancing(a)||a.frozenUntil>clock||a.boundUntil>clock,prison=a.prison?.until>clock?a.prison:null;
   const constraint={movement:blocked||!!a.cast&&!a.cast.mobile,jump:blocked||!!a.cast,center:prison?.center??null,radius:prison?.radius??null};mage.setActorConstraint?.(a.actor,constraint);if(human(a))moveOf(a).setBlocked?.(constraint);
   stepActionAim(a,dt);if(a.avatar?.ready)a.avatar.update({active:a.avatarHP>0,size:9,dt,weapon:heldGear(a)==='khopesh'?'khopesh':'none',reveal:clamp((clock-(a.avatarUntil-AVATAR.duration))/.8,0,1)});followGear(a,dt);
   veil.update(a,clock,spectralSight(player(),a,!!veil.status(a.id)));const swords=a.cast?.sword&&a.gear==='khopesh',giant=a.avatarHP>0&&a.avatar?.ready;vf.khopeshTrail.step(a.id,{cast:a.cast,avatar:giant,visible:!!(swords&&alive(a)&&!veil.hidden(a.id,clock)),hilt:swords?(giant?a.avatar.weaponHilt:a.gearGroup?.getWorldPosition(new T.Vector3())):null,tip:swords?(giant?a.avatar.weaponTip:a.tip?.getWorldPosition(new T.Vector3())):null,dt});const familiarStep=updateCast(a,dt);a.elemental.update(dt);a.fire.update(dt);
   a.companion?.update(familiarStep??dt,pos(a),forward(a),ZONE);if(a.staffAway&&a.companion?.status.state==='staff-dropped')a.companion.pickupInteractable?.onInteract?.();a.wax?.tick(dt);if(a.gear==='wax_lump')followGear(a);if(a.skeleton)a.skeleton.update(dt,closest(a)?.position??pos(a),true);
   if(a.fistGlow)a.fistGlow.set(a.fistUntil>clock&&!heldGear(a),clock,clamp((a.fistUntil-clock)/.38,0,1));
   
   presentWard(a);
   if(!human(a))ai(a,dt);
  }
  veil.step(dt);stepDuatPortal(dt);sau.update(clock);updateFlights(dt);animalAuthority.update(dt);stepRiders();vf.animal.update(dt);vf.amulet.update(dt);vf.khopeshTrail.update(dt);circleVisual.step({clock});overheadWard.step({clock});shabtis?.update(dt);necromancy?.update(dt);necromancyVfx?.update(dt,camera);
  vf.tas.update(clock,[...records.values()].map(a=>({alive:alive(a),visible:canPerceive(player(),a,veil.hidden(a.id,clock)),actor:a.actor,tasUntil:a.tasUntil})));syncPalmGlyphs();vf.tyet.update(dt,clock);vf.hadi.update(dt);vf.amax.update(dt,ZONE);vf.hawi.update(dt,true,true);vf.earth.update(dt);vf.impactParticles.update(dt);vf.airBasic.update(dt);vf.fireBasic.update(dt);vf.iceBasic.update(dt);vf.sau.update(dt,clock);vf.elemental.update(dt,ZONE);for(const a of records.values()){const lift=a.actor.jumpState.grounded&&!circleActive(a)?vf.elemental.quakeSurfaceOffset(pos(a),ZONE):0;mage.setQuakeSurfaceLift?.(a.actor,lift,dt);}vf.water.update(dt,ZONE);vf.waterNative.update(dt);vf.fire.update(dt,ZONE);vf.solar.update(dt,ZONE);vf.residue.update(dt,ZONE);
  for(let i=effects.length-1;i>=0;i--){const r=effects[i];r.age+=dt;r.m.material.opacity=.85*(1-r.age/r.life);if(r.age>=r.life){r.m.removeFromParent();r.m.geometry.dispose();r.m.material.dispose();r.tex?.dispose();effects.splice(i,1);}}
  if(clock>=DURATION&&(!network||network.isHost)){finish(resultFor([...records.values()],player().team,true).outcome);}
 }
 function perform(a,name,value,target=null){if(!a||phase!=='active'||!alive(a))return false;if(a.tasUntil>clock&&['attack','cast','jump','equip','object','interact','ward'].includes(name)&&!(name==='ward'&&value==='release'))return false;
  if(target&&targets(a).some(t=>t.id===target))a.selectedTarget=target;
  if(name==='loadout'){const list=registeredFor(a),legal=new Set(list.map(s=>s.id));if(!Array.isArray(value)||value.length!==4||value.some(id=>id!=null&&!legal.has(id))||new Set(value.filter(Boolean)).size!==value.filter(Boolean).length)return false;a.netLoadout=validDuelLoadout(value,list,a.profile);return true;}
  if(a.actor.ride){if(name==='jump')return alive(a)&&a.stunUntil<=clock&&!shocked(a)&&a.frozenUntil<=clock&&a.boundUntil<=clock&&riderJump(a);if(name==='attack')return attack(a);if(['equip','object','interact','ward','cast'].includes(name))return false;}
  if(name==='equip'){if(a.wardHolding)return false;const requested=value==='staff'&&heldGear(a)==='staff'?'none':value;return !shocked(a)&&equip(a,requested);}
  if(!network&&modal)return false;
  if(name==='ward'){if(value==='release')return endHeldWard(a);if(value==='hold')return startHeldWard(a);return startNpcWard(a);}
  if(name==='cast')return (network?a.netLoadout:loadout).includes(value)&&cast(a,value,playerTarget(a)?.id??null);
  if(name==='interact')return !a.wardHolding&&(repairCandidate(a)?cast(a,'hi-nehm'):touchShabti(a));if(name==='attack')return attack(a);if(name==='object')return !a.wardHolding&&objectUse(a,value);
  if(name==='jump')return alive(a)&&a.avatarHP<=0&&a.stunUntil<=clock&&!shocked(a)&&a.frozenUntil<=clock&&a.boundUntil<=clock&&!quakeBalancing(a)&&!a.cast&&moveOf(a).jump?.()!==false;
  return false;
 }
 function command(name,value){const a=player();if(name==='retry'||name==='exit'||phase!=='active'||!alive(a))return false;
  if(name==='lock'){lock=!lock;playerTarget();return true;}
  if(name==='target'){const t=targets(a).find(t=>t.id===value);if(!t)return false;a.selectedTarget=targetId=t.id;lock=true;return true;}
  if(name==='target-next'){const list=targets(a,{includeSummons:false});if(!list.length)return false;const i=list.findIndex(t=>t.id===playerTarget()?.id);a.selectedTarget=targetId=list[(i+1)%list.length].id;lock=true;return true;}
  if(name==='move'){movement.move?.(value);return true;}if(name==='run')return movement.run?.()!==false;
  if(name==='ward'&&value==='release'){localWardInput=false;return network?network.enqueue(name,value):endHeldWard(a);}
  if(name==='ward'&&value==='hold'){if(modal||a.actor.ride)return false;localWardInput=true;wardHeartbeatAt=clock+WARD_HOLD.heartbeat;return network?network.enqueue(name,value):startHeldWard(a);}
  if(network){if(modal&&name!=='equip')return false;return network.enqueue(name,value,playerTarget()?.id??null);}
  return perform(a,name,value);
 }
 function networkCommand(id,command){if(!network)return false;const a=records.get(id);return perform(a,command.name,command.value,command.target);}
 function networkState(tick){return {tick,phase,outcome,winner:phase==='resolved'?resultFor([...records.values()],player().team,true).winner:null,actors:[...records.values()].map(a=>({id:a.id,position:pos(a).toArray(),yaw:a.actor.group.rotation.y,health:a.health,energy:a.energy,avatarHP:a.avatarHP,avatarUntil:a.avatarUntil,regenAfter:a.regenAfter,wardUntil:a.wardUntil,wardStart:a.wardStart??0,wardHolding:!!a.wardHolding,wardIntent:!!a.wardIntent,wardLeaseUntil:a.wardLeaseUntil??0,wardCooldownUntil:a.wardCooldownUntil??0,stunUntil:a.stunUntil,boundUntil:a.boundUntil,tasUntil:a.tasUntil,frozenUntil:a.frozenUntil,silenceUntil:a.silenceUntil,damageDone:a.damageDone,jump:{height:a.actor.jumpState.height,velocity:a.actor.jumpState.velocity,grounded:a.actor.jumpState.grounded,remaining:a.actor.jumpState.remaining}})),circles:[...teamCircles.values()].map(c=>({team:c.team,hits:c.hits,until:c.until,center:c.center.toArray()}))};}
 function reconcileNetwork(s,tick){if(!network||network.isHost||!s||s.tick>tick||(tick-s.tick>3&&s.phase!=='resolved')||!Array.isArray(s.actors))return false;
  for(const v of s.actors){const a=records.get(v.id);if(!a||!Array.isArray(v.position)||v.position.length!==3||!v.position.every(Number.isFinite))continue;
   // Host result is decisive. Small pose offsets are retained to avoid jitter;
   // only snapshots for the current tick correct physical divergence.
   if(s.tick===tick&&pos(a).distanceTo(new T.Vector3(...v.position))>.18){pos(a).set(...v.position);a.actor.group.rotation.y=v.yaw;if(v.jump)Object.assign(a.actor.jumpState,v.jump);a.actor.group.updateWorldMatrix(true,true);}
   if(s.tick===tick||s.phase==='resolved'){for(const key of ['health','energy','avatarHP','avatarUntil','regenAfter','wardUntil','wardStart','wardLeaseUntil','wardCooldownUntil','stunUntil','boundUntil','tasUntil','frozenUntil','silenceUntil','damageDone'])if(Number.isFinite(v[key]))a[key]=v[key];if(typeof v.wardHolding==='boolean')a.wardHolding=v.wardHolding;if(typeof v.wardIntent==='boolean')a.wardIntent=v.wardIntent;}
  }
  if(s.tick===tick)for(const c of s.circles??[]){const a=teamCircles.get(c.team);if(a&&Array.isArray(c.center)&&c.center.every(Number.isFinite)){a.hits=c.hits;a.until=c.until;a.center.set(...c.center);}}
  if(s.phase==='resolved'){finish(s.outcome==='draw'?'draw':s.winner?player().team===s.winner?'victory':'defeat':player().team==='ally'?s.outcome:s.outcome==='victory'?'defeat':'victory');}return true;
 }
 let profile;
 async function ready(){if(readyPromise)return readyPromise;readyPromise=(async()=>{
  const [staff,blade]=await Promise.all([loader.loadAsync(new URL('../assets/models/rune-staff-vinish.glb',import.meta.url).href),loader.loadAsync(new URL('../assets/models/khopesh-vinish.glb',import.meta.url).href)]);staff.scene.position.y=-.91;const sword=blade.scene.getObjectByName('Sword');if(!sword)throw Error('Khopesh hilt unavailable');const fittedSword=sword.clone();fittedSword.position.set(0,.015,0);fittedSword.rotation.set(0,0,Math.PI/2);gearTemplates.staff=staff.scene;gearTemplates.khopesh=fittedSword;gearTemplates.chalk=makeChalk(T);gearTemplates.wax_lump=new T.Mesh(new T.IcosahedronGeometry(WAX_RADIUS,2),new T.MeshStandardMaterial({color:0xdcb56c,roughness:.83}));
  if([...records.values()].some(a=>a.profile.classId==='combat'))await vf.khopeshTrail.prepare();
  for(const a of records.values()){makeSpecials(a);makeCompanion(a);a.actor.impactRecoil=createImpactRecoil(T,a.actor);a.lastGearChange=-100;a.areaWard=createAreaWard(T,{parent:root,pass:wardPass});a.wardVisual=createLocalizedContactWard({THREE:T,parent:root,halfAngle:WARD_HALF,worldSpace:true,circleRadius:1.25,spherical:true,pass:wardPass,holdable:true});equip(a,a.profile.classId==='combat'?(human(a)?null:'khopesh'):a.profile.classId==='necromancy'||a.profile.classId===SAU_CLASS||a.profile.classId===ANIMAL_CLASS||a.profile.classId==='elemental'&&a.profile.elementId!=='fire'?null:'staff');}
  await Promise.all([circleVisual.ready,overheadWard.ready,...[...records.values()].map(a=>a.wardVisual.ready)]);
  await player().areaWard.prepareGpu(renderer,camera);await player().wardVisual.prepareGpu(renderer,camera);await overheadWard.prepareGpu(renderer,camera);
  shabtis=createArenaShabtis({T,root,scene:root,loader,readActors:()=>[...records.values()].map(read),readTargets:()=>{const out=new Map();for(const a of records.values()){out.set(a.id,read(a));for(const t of companionTargets(a))out.set(t.id,t);}return [...out.values()];},lineClear,canWalk:clearPoint,damageActor:req=>hit(req),groundImpact:e=>{const p=new T.Vector3(e.point.x,e.point.y,e.point.z);showSigil(p,0xffda76,1.45,.32);vf.residue.hit({point:p,zone:ZONE,spell:'ha-di',floor,kind:'hit'});emit('impact',{actor:e.actor,spell:'animate-shabti',point:p});},onEvent:e=>{if(e.actor===localId)onFeedback(e.type??'Shabti');}});await shabtis.ready;for(const c of shabtis.pedestals?.()??[])colliders.push(c);
  const always=[...Object.keys(SAU_SPELLS).filter(id=>id!=='sau-containment'||has('GroundCast')&&mage.motionMarker?.('GroundCast','release')!=null),DUAT_PORTAL.id,'ha-wi','ha-di','a-max','ndah','l-mun','basic-heal','hah-ri','tas','ha-tep','tyet','hi-nehm','fire-prison','fire-comet','amos-lightning','amos-storm','elemental-water-wave'];for(const id of always)catalogCaps.add(id);
  if([...records.values()].some(a=>a.fistGlow?.count)&&has('AttackMelee'))catalogCaps.add('khefa');
  if(has('GroundCast')&&mage.motionMarker?.('GroundCast','release')!=null)for(const id of ['alyssa-earth','alyssa-quake','elemental-ice-trail','elemental-frost-field'])catalogCaps.add(id);
  for(const s of Object.values(necromancySpecs)){if(s.id!=='necromancy-life-drain'||has('DrainCast'))catalogCaps.add(s.id);}
  const a=player(),p=profileFromCustomSave({id:'mage-cdv-player',name:a.profile.name??'Seu mago',classId:a.profile.classId,elementId:a.profile.elementId,appearance:{bodyType:'male'}});
  // Actual ready assets; optional features remain unavailable rather than showing decorative controls.
  await Promise.all(Object.values(a.familiars).map(f=>f.prepare?.()));for(let i=0;i<200&&Object.values(a.familiars).some(f=>f.status.loadState==='loading');i++)await new Promise(r=>setTimeout(r,60));await a.wax.prepare?.();if(a.skeleton){await a.skeleton.prepare?.();if(a.skeleton.snapshot().status==='ready')catalogCaps.add('necromancy-skeletons');}if(a.avatar&&has('AvatarCharge')&&await a.avatar.ensureReady?.())catalogCaps.add('horus-avatar');
  // NPCs can use the exact same equipment and creature capabilities, lazy-loaded where possible.
  for(const b of records.values())if(b!==a){if(network){await Promise.all(Object.values(b.familiars).map(f=>f.prepare?.()));await b.wax.prepare();if(b.skeleton){await b.skeleton.prepare?.();if(b.skeleton.snapshot().status==='ready')catalogCaps.add('necromancy-skeletons');}if(b.avatar&&await b.avatar.ensureReady?.())catalogCaps.add('horus-avatar');}else {void b.companion.prepare?.();if(b.skeleton)void b.skeleton.prepare?.().then(()=>catalogCaps.add('necromancy-skeletons'));if(b.avatar)void b.avatar.ensureReady?.().then(ok=>{if(ok)catalogCaps.add('horus-avatar');});}}
  if([...records.values()].some(v=>v.profile.classId===ANIMAL_CLASS)){if(!await vf.animal.prepare())throw Error('Animais indisponíveis');for(const s of Object.values(ANIMAL_SPELLS))if(s.id==='animal-scarab-swarm'?has('Cast_Enter'):has('GroundCast')&&mage.motionMarker?.('GroundCast','release')!=null)catalogCaps.add(s.id);}
  if([...records.values()].some(v=>v.profile.classId===SAU_CLASS)){if(!await vf.amulet.prepare())throw Error('Amuletos indisponíveis');for(const b of records.values())if(b.profile.classId===SAU_CLASS){vf.amulet.attach(b);vf.amulet.follow(b,0,true);}}

 const list=registeredFor(a);profile={...p,...a.profile,implementedSpells:list.map(s=>s.id),specialtySpells:list.filter(s=>s.classId).map(s=>s.id),waxGuardian:true,staffSummon:a.companionForm,staffSummonReady:Object.values(a.familiars).some(f=>f.status.loadState==='loaded')&&has('ThrowStaff'),staffSummonChoices:[{id:'leopard',label:'Felino',ready:a.familiars.leopard.status.loadState==='loaded'},{id:'giant-kite',label:'Milhafre',ready:a.familiars['giant-kite'].status.loadState==='loaded'}],maxJumps:2};
  loadout=validDuelLoadout(null,list,a.profile);if(network)for(const b of records.values())b.netLoadout=validDuelLoadout(null,registeredFor(b),b.profile);
  if([...records.values()].some(a=>a.profile.classId==='elemental'&&a.profile.elementId==='earth'))await vf.earth.prepare();
  await [...records.values()].find(a=>a.fistGlow?.count)?.fistGlow.prepareGpu(renderer,camera);
  await vf.impactParticles.ready(renderer);await duatPortal.ready;await palmGlyphs.prepareGpu();await vf.elemental.prepareLightningGpu(renderer);vf.elemental.prepare('amos-storm');if(!await vf.amax.prepareGpu())throw Error('Não foi possível carregar o efeito visual de A’MAX. Tente novamente.');await vf.hawi.prepareGpu();await vf.airBasic.prepareGpu();await vf.iceBasic.prepareGpu();if(!await vf.sau.prepareGpu())throw Error('Recursos dos amuletos indisponíveis');await vf.waterNative.prepareGpu();if([...records.values()].some(a=>a.profile.elementId==='water'))if(!await vf.water.prepareGpu?.())throw Error('Material de gelo indisponível');if(!await vf.fireBasic.prepareGpu())throw Error('Bola de fogo básica indisponível');await vf.tyet.prepareGpu();await vf.hadi.prepareGpu();if(!await vf.solar.prepareGpu())throw Error('Esfera solar indisponível');if(!await vf.fire.prepareGpu())throw Error("Não foi possível carregar a parede de fogo. Tente novamente.");if(necromancyVfx?.prepareGpu&&!await necromancyVfx.prepareGpu())throw Error('Não foi possível carregar o portal sombrio. Tente novamente.');return true;
 })();return readyPromise;}
 function setLoadout(ids){const a=player(),legal=new Set(registeredFor(a).map(s=>s.id));if(!Array.isArray(ids)||ids.length!==4||ids.some(id=>id!=null&&!legal.has(id))||new Set(ids.filter(Boolean)).size!==ids.filter(Boolean).length)return false;loadout=validDuelLoadout(ids,registeredFor(a),a.profile);if(network)network.enqueue('loadout',loadout,null);return true;}
 return {releaseNetworkWards(){localWardInput=false;for(const a of records.values())endHeldWard(a);},networkCommand,networkState,reconcileNetwork,perception:(viewerId,targetId)=>{const v=records.get(viewerId),t=records.get(targetId);return !!v&&!!t&&canPerceive(v,t,veil.hidden(targetId,clock));},sauStatus:()=>({authority:sau.status(),visual:vf.sau.inspect()}),veilStatus:id=>({hidden:veil.hidden(id,clock),...veil.status(id)}),ready,duatCameraApproach:()=>duatPortal.approachPose(pos(player())),clearDuatArrivalCamera:view=>duatPortal.clearArrivalCamera(pos(player()),view),renderDuatPortal:(cam,options)=>duatPortal.render(cam,options),cameraReady:()=>phase==='active'&&!modal&&alive(player()),setCameraLocked(v){if(phase!=='active'||modal||!alive(player()))return false;lock=!!v;return true;},targetCandidates:()=>targets(player()),start(){if(!profile||started)return false;phase='active';started=true;return true;},command,update,snapshot,syncMovingGear(){if(phase==='active'){for(const a of network?records.values():[player()])if(alive(a)){followGear(a);veil.update(a,clock,spectralSight(player(),a,!!veil.status(a.id)));vf.amax.syncCharge?.(a.id);}syncPalmGlyphs();}},setModal(v){if(v&&localWardInput){localWardInput=false;if(network)network.enqueue('ward','release');else endHeldWard(player());}modal=!!v;movement.setModal?.(modal);if(modal)movement.clear?.();},setLoadout,get registered(){return registeredFor(player());},get profile(){return profile;},get loadout(){return loadout.slice();},get itemCatalog(){return [{id:'staff',label:'Cajado',icon:'staff'},{id:'none',label:'Mãos livres',icon:'fist'},{id:'wax_lump',label:'Massa de cera',icon:'wax-guardian'},{id:'chalk',label:'Giz',icon:'chalk'},...(player().profile.classId==='combat'?[{id:'khopesh',label:'Khopesh',icon:'sword'}]:[])];},inspect:()=>({phase,clock,actors:[...records.values()].map(a=>({...stat(a),gear:a.gear,cast:a.cast?.s.id,knockdownRemaining:Math.max(0,a.knockdownUntil-clock),knockback:a.lastKnockback??null,shockSources:[...a.shockSources.keys()],shock:a.actor.lightningShock?.inspect(),lightningHandAudit:a.cast?.s?.id==='amos-lightning'?(()=>{const palms=lightningPalms(a),t=glyphDirection(a,'amos-lightning',palms?.[0]).target,starts=lightningVisualHands(a,t);return palms&&starts?{palms:palms.map(p=>p.toArray()),starts:starts.map(p=>p.toArray()),distances:starts.map((p,i)=>p.distanceTo(palms[i])),forwardDots:starts.map((p,i)=>p.clone().sub(palms[i]).normalize().dot(t?t.clone().sub(palms[i]).normalize():forward(a)))}:null;})():null,peaceRemaining:Math.max(0,a.peaceUntil-clock),sanctuaryRemaining:Math.max(0,(a.sanctuary?.until??0)-clock),fistRemaining:Math.max(0,a.fistUntil-clock),fistGlow:a.fistGlow?.inspect(),jump:mage.jumpStatus?.(a.actor),avatarContacts:a.avatarContacts,shots:a.shots,damageDone:a.damageDone,staffThrow:a.lastStaffThrow,amaxRelease:a.lastAmaxRelease,hadiRelease:a.lastHadiRelease,hadiGrip:a.actor.hadiHandPose?.inspect(),frontalDischarge:a.actor.frontalDischarge?.inspect(),amaxPalm:a.cast?.s.id==='a-max'?amaxPalm(a)?.toArray():null,amaxTwoHand:a.actor.amaxAimPose?.inspect?.(),amaxActualGrip:amaxGripAudit(a),impactRecoil:a.actor.impactRecoil?.inspect(),areaWard:a.areaWard?.inspect(),wardContact:a.wardVisual?.inspect(),familiarAim:a.actor.familiarAimPose?.inspect()??null,companion:a.companion?.status,wax:a.wax?.status(),waxPlacement:a.lastWaxPlace,avatar:a.avatar?.diagnostic})),flights:flights.map(f=>({id:f.id,spell:f.spell,target:f.target,age:f.age,duration:f.duration})),recent:recent.slice(-18),pending:CDV_PENDING.filter(id=>!catalogCaps.has(id)&&!['staff-leopard','wax-guardian'].includes(id)),shabtis:shabtis?.snapshot(),necromancy:necromancy?.inspect?.(),animal:animalAuthority.inspect(),vfx:{khopesh:vf.khopeshTrail.inspect(),chalk:chalkTrace.inspect(),necromancy:necromancyVfx?.inspect?.(),duatPortal:duatPortal.inspect(),wardRefraction:wardPass?.inspect(),palmGlyphs:palmGlyphs.inspect(),circle:circleVisual.inspect(),overhead:overheadWard.inspect(),tyet:vf.tyet.inspect(),tas:vf.tas.inspect(),hadi:vf.hadi.status(),divineBasicSparkles:vf.hadi.sparkleStatus(),hadiCharge:vf.hadi.chargeStatus(),hawi:vf.hawi.snapshot(),earthBasic:vf.earth.inspect(),impactParticles:vf.impactParticles.inspect(),airBasic:vf.airBasic.inspect(),fireBasic:vf.fireBasic.inspect(),iceBasic:vf.iceBasic.inspect(),waterNative:vf.waterNative.inspect(),animal:vf.animal.inspect(),amulet:vf.amulet.inspect(),water:vf.water.status(),amax:vf.amax.status(),elemental:vf.elemental.status(),fire:vf.fire.status(),solar:vf.solar.status()}}),dispose(){if(phase==='active')finish('interrupted');for(const a of records.values()){a.wardVisual?.dispose();a.areaWard?.dispose();a.actor.impactRecoil?.clear();a.wax?.dismiss();if(a.staffAway)a.companion?.pickupInteractable?.onInteract?.();a.avatar?.dispose?.();a.fistGlow?.dispose?.();Object.values(a.familiars??{}).forEach(f=>f.dispose?.());a.skeleton?.reset();}shabtis?.dispose?.();duatPortal.dispose();necromancyVfx?.destroy?.();circleVisual.dispose();overheadWard.dispose();vf.tyet.dispose();vf.tas.dispose();vf.hadi.dispose();vf.amax.dispose();vf.fire.dispose();vf.solar.dispose();vf.hawi.release();vf.earth.dispose();vf.impactParticles.dispose();vf.airBasic.dispose();vf.fireBasic.dispose();vf.iceBasic.dispose();vf.waterNative.dispose();sau.clear();vf.sau.clear();animalAuthority.clear();vf.animal.dispose();vf.amulet.dispose();vf.khopeshTrail.dispose();vf.water.dispose();palmGlyphs.dispose();root.removeFromParent();}};
}
