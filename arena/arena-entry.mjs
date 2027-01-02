import {createBattleIntroCamera} from '../src/battle-intro-camera.mjs?v=cdv-unified-20261231-79';
import {AIR_FLIGHT_HEIGHT} from '../src/air-hover.mjs?v=cdv-unified-20261231-84';
import {createDrainPeripheralWind} from '../src/drain-peripheral-wind.mjs?v=cdv-unified-20261231-79';
import {createDuatFilm} from '../src/duat-film.mjs';
import {createDuelCameraOrbit,smoothDuelOrbit} from '../src/duel-camera-orbit.mjs?v=cdv-unified-20261231-79';
import {createCircleGlowLine} from '../src/circle-glow-line.mjs?v=cdv-unified-20261231-79';

import * as T from 'three';
import {createMultiplayerClient} from '../multiplayer/client.mjs?v=cdv-unified-20261231-80';
import {createCircleRippleWard} from '../src/ward-area-shell.mjs?v=cdv-unified-20261231-87';
import {createWardRefractionPass} from '../src/ward-refraction-pass.mjs?v=cdv-unified-20261231-87';
import {createMageActors,createMovementPreview} from '../src/arena-mage-actors.mjs?v=cdv-unified-20261231-90';
import {buildFirstNomeArena,FIRST_NOME,duelStages,duelTeamCircles} from '../src/first-nome-arena.mjs?v=cdv-unified-20261231-89';
import {mountHudLive} from './hud-live.mjs?v=cdv-unified-20261231-90';
import {createCasaDaVidaCombat} from '../src/casadavida-combat.mjs?v=cdv-unified-20261231-90';
export async function bootArena({match,loading}){
const visualMatch=match;
let runtime=null,netMessage=null;const network=match.multiplayer?createMultiplayerClient(match.multiplayer,{onEnd:msg=>{netMessage=msg;runtime?.releaseNetworkWards?.();const el=document.createElement('div');el.style.cssText='position:fixed;z-index:10020;inset:0;display:grid;place-items:center;background:#08100de8;color:#ffe5ad;padding:28px;text-align:center';const card=document.createElement('div');card.textContent=msg;const btn=document.createElement('button');btn.textContent='Voltar ao multiplayer';btn.style.cssText='display:block;margin:20px auto;padding:12px;color:#f8da91;background:#30352c;border:1px solid #a98d51;border-radius:8px';btn.onclick=()=>location.assign('../multiplayer/');card.append(btn);el.append(card);document.body.append(el);}}):null;
loading.begin('renderer');const scene=new T.Scene();scene.background=new T.Color(0x9ec7d4);scene.fog=new T.Fog(0xddd5bd,45,115);
const render=new T.WebGLRenderer({antialias:true});render.setSize(innerWidth,innerHeight);render.setPixelRatio(Math.min(devicePixelRatio,1.5));render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.04;render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;render.shadowMap.autoUpdate=false;render.shadowMap.needsUpdate=true;document.body.append(render.domElement);
const sky=new T.HemisphereLight(0xfff6de,0x9b907c,2.4);scene.add(sky);const light=new T.DirectionalLight(0xffe5b3,2.9);light.position.set(-8,45,18);light.target.position.set(-26,16,0);light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:105});light.shadow.bias=-.0003;light.shadow.radius=4;scene.add(light,light.target);
const wardPass=createWardRefractionPass(T,render,{variant:'B',scene,reduced:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
const root=new T.Group();scene.add(root);const loader=new T.TextureLoader();loading.mark('renderer');
// Muted texture atlases are derived from the existing approved CC0 maps.
async function mutedTexture(path,alpha,repeat=1){
 const original=await loader.loadAsync(path),c=document.createElement('canvas');c.width=c.height=512;
 const ctx=c.getContext('2d');ctx.fillStyle='#fffaf2';ctx.fillRect(0,0,512,512);ctx.globalAlpha=alpha;ctx.drawImage(original.image,0,0,512,512);
 const out=new T.CanvasTexture(c);out.colorSpace=T.SRGBColorSpace;out.wrapS=out.wrapT=T.RepeatWrapping;out.repeat.set(repeat,repeat);original.dispose();return out;
}
const stoneMap=await loading.run('stone',()=>mutedTexture('../assets/textures/hall/pillar.webp',.34,2));
const floorMap=await loading.run('floor',()=>mutedTexture('../assets/textures/tile-limestone-beige/color.webp',.22,1));
const optimize=true;
loading.begin('arena');const colliders=[];const arena=buildFirstNomeArena(T,{root,stoneMap,floorMap,optimize,colliders});loading.mark('arena');
const stages=duelStages(visualMatch.mode);
const rings=[];for(const r of duelTeamCircles(visualMatch.mode)){const ring=createCircleGlowLine(T,r);scene.add(ring.mesh);const ripple=createCircleRippleWard(T,{parent:root,pass:wardPass,radius:r.radius});rings.push({team:r.team,ring,ripple});}
let mage;try{const ids=['player','rival1',...(visualMatch.mode==='2v2'?['ally','rival2']:visualMatch.mode==='ffa3'?['rival2']:[])];for(const id of ids)loading.begin('actor:'+id);mage=await createMageActors(T,{scene,stages,match:visualMatch,playBounds:FIRST_NOME.playBounds,colliders,onProgress:e=>{if(e.phase==='mage-download'&&e.total)for(const id of ids)loading.progress('actor:'+id,e.loaded/e.total*.92);}});for(const id of ids)loading.mark('actor:'+id);}catch(error){throw error;}
const camera=new T.PerspectiveCamera(innerWidth<innerHeight?72:53,innerWidth/innerHeight,.12,150);
const reduceIntro=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const intro=createBattleIntroCamera(T,{center:FIRST_NOME.center,enabled:!reduceIntro()});
let introPlaying=false,skipIntro=false,battleStarted=false;
const introOverlay=document.createElement('div');introOverlay.className='cdv-battle-intro';introOverlay.hidden=true;
introOverlay.innerHTML='<div class="cdv-intro-title" aria-hidden="true"><strong>PRIMEIRO NOMO</strong><small>CASA DA VIDA</small></div><button type="button" class="cdv-intro-skip">Pular introdução</button>';
document.body.append(introOverlay);
const introTitle=introOverlay.querySelector('.cdv-intro-title'),introButton=introOverlay.querySelector('.cdv-intro-skip');
const requestIntroSkip=e=>{e.preventDefault();e.stopPropagation();skipIntro=true;};
introButton.addEventListener('click',requestIntroSkip);
const introKey=e=>{if(!introPlaying)return;if(e.code==='Escape'){requestIntroSkip(e);e.stopImmediatePropagation();}};
document.addEventListener('keydown',introKey,true);

const lightV=new T.Vector3(),lightTargetV=new T.Vector3();let hudStudy=null,shadowFrame=0;
const movement=createMovementPreview(T,{mage,camera,playBounds:FIRST_NOME.playBounds,colliders,onJump:()=>hudStudy?.refresh(),networked:!!network,getMovementForward:out=>{out.copy(followTarget).sub(followPosition).setY(0).normalize();const portal=runtime?.duatCameraApproach?.();if(portal?.weight>0){const v=portal.look.clone().sub(portal.position).setY(0).normalize();out.lerp(v,portal.weight).normalize();}return out;}});
const movements=network?new Map(mage.actors.map(a=>[a.id,a===mage.player?movement:createMovementPreview(T,{mage,camera,playBounds:FIRST_NOME.playBounds,colliders,actor:a,networked:true,acceptKeys:false})])):null;
let chalkWide=0;let fxAge=1,fxStrength=0,fxZoom=0,stormShake=0,stormClock=0,stormDark=0,quakeShake=0,solarDark=0,drainDark=0,drainFrameLift=0,drainShake=0,solarWide=0,solarFlash=0,solarFallShake=0,solarLastFrame=null;const flash=document.createElement('div');flash.style.cssText='position:fixed;inset:0;pointer-events:none;background:#fff;opacity:0;z-index:3';document.body.append(flash);
 const onCamera=e=>{if(e.type==='portal-cross')return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(e.type==='solar-impact'){fxAge=0;fxStrength=.94;fxZoom=1.35;solarFlash=.74;flash.style.opacity=String(.74);return;}if(e.type==='storm-ground'){fxAge=0;fxStrength=Math.max(fxStrength*.55,.055+.115*(e.amount??0));fxZoom=0;flash.style.opacity=String(Math.max(Number(flash.style.opacity)||0,.045*(e.amount??0)));return;}const receiver=e.role==='recipient',impact=e.type==='hit',blocked=e.type==='blocked',amount=Math.max(0,e.amount??0);const strength=receiver?(impact?Math.min(.22,.105+amount*.004):blocked?.08:.055):impact?Math.min(.14,.05+amount*.003):e.type==='cast'?.065:.04;const zoom=receiver&&impact?Math.min(2.1,1.0+amount*.05):impact?1.1:.60;const glow=impact&&e.spell==='alyssa-earth'?(receiver?.26:.16):receiver?(impact?.13:blocked?.05:.025):impact?.055:e.type==='cast'?.024:.018;
  // Coalesce simultaneous 2x2 impacts; a lesser event cannot erase stronger
  // local feedback, and reduced-motion users receive no shake/flash.
  if(fxAge<.10&&strength<fxStrength*.75)return;fxAge=0;fxStrength=Math.max(strength,fxStrength*.30);fxZoom=zoom;flash.style.opacity=String(Math.max(Number(flash.style.opacity)||0,glow));};
 let duatRecovery=null;const normalNear=camera.near,duatFilm=createDuatFilm(T,render);let duatFilmStrength=0,duatFilmAge=0;
 const drainPeripheral=createDrainPeripheralWind(T,render,{mobile:matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0,reduced:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
 let airFrame=0,mountedFrame=0;const followPosition=new T.Vector3(),followTarget=new T.Vector3(),targetPosition=new T.Vector3(),targetLook=new T.Vector3(),stormLook=new T.Vector3(),gale=new T.Vector3(),stormSky=new T.Color(0x657c91),solarSky=new T.Color(0x332b28),drainSky=new T.Color(0x241c3b),drainFog=new T.Color(0x3e3052);
 const cameraOrbit=createDuelCameraOrbit(T,{camera,canvas:render.domElement,getPose:()=>({player:mage.player.group.position,position:followPosition,look:followTarget,airFrame}),getReady:()=>runtime?.cameraReady?.()===true,setLocked:v=>runtime?.setCameraLocked(v),selectAt:(x,y)=>{const box=render.domElement.getBoundingClientRect(),u=(x-box.left)/box.width*2-1,v=1-(y-box.top)/box.height*2,dir=camera.getWorldDirection(new T.Vector3());const picks=(runtime?.targetCandidates?.()??[]).flatMap(t=>{if(t.chest.clone().sub(camera.position).dot(dir)<=0)return [];const p=t.chest.clone().project(camera),d=Math.hypot((p.x-u)*box.width*.5,(p.y-v)*box.height*.5);return d<Math.min(65,Math.max(30,box.height*.10))?[{id:t.id,d}]:[];}).sort((a,b)=>a.d-b.d);if(picks.length)runtime.command('target',picks[0].id);}});

function renderFrame({skipActorUpdate=false}={}){
 light.getWorldPosition(lightV);light.target.getWorldPosition(lightTargetV);const dir=lightTargetV.sub(lightV).normalize();
 arena.visibility?.update(camera,{lightDirection:dir});
 if(!skipActorUpdate&&!network){mage.updateActors(0,camera);runtime?.syncMovingGear?.();}
 const vis=()=>mage.actors.map(a=>({a,visible:a.group.visible}));let actorVis=null;
 runtime?.renderDuatPortal?.(camera,{renderView:cam=>wardPass.renderPortal(scene,cam),prepareView:portalCamera=>{actorVis=vis();for(const {a} of actorVis)a.group.visible=a!==mage.player;arena.visibility?.update(portalCamera,{lightDirection:dir});},restoreView:main=>{for(const {a,visible} of actorVis??[])a.group.visible=visible;arena.visibility?.update(main,{lightDirection:dir});}});
 mage.syncHoverWorld?.();if((!skipActorUpdate&&!intro.active)||shadowFrame++%3===0)render.shadowMap.needsUpdate=true;wardPass.render(scene,camera);duatFilm.render(duatFilmStrength,duatFilmAge);drainPeripheral.render();
}
function frame({dt=0,snap=true,advanceActors=true}={}){
 const isDuo=visualMatch.mode==='2v2',portrait=innerWidth<innerHeight;
 const p=portrait?[-24.55,18.90,9.85]:isDuo?[-24.6,18.75,8.80]:[-24.70,18.65,8.40];
 const t=portrait?[-25.7,18.4,-12]:isDuo?[-24.7,innerHeight<=480?17.95:18.25,-17]:[-25.25,innerHeight<=480?17.65:18.25,-17];
 targetPosition.set(...p);targetLook.set(...t);targetLook.y-=.8;
 const d=mage.player.group.position.clone().sub(new T.Vector3(-26.05,16.875,5.10));d.y*=.30;targetPosition.add(d);targetLook.add(d);
 const snapData=runtime?.snapshot();
 if(snapData){const snap=snapData,player=mage.player.group.position,focus=snap.cameraFocus;if(focus){const dir=new T.Vector3(focus.x-player.x,0,focus.z-player.z),dist=dir.length();if(dist>.1){dir.normalize();const right=new T.Vector3(-dir.z,0,dir.x),otherAvatar=focus.y-player.y>3,nearGiant=focus.y-player.y>2.2&&dist<4&&!otherAvatar,ownGiant=snap.avatarVisualHeight>6,avatarFrame=ownGiant||otherAvatar&&dist>5,avatarHeight=ownGiant?snap.avatarVisualHeight:9;targetPosition.copy(player).addScaledVector(dir,avatarFrame?-(avatarHeight*1.30):nearGiant?-5.7:-5.35).addScaledVector(right,avatarFrame?2.5:nearGiant?1.9:1.25);targetPosition.y=player.y+(avatarFrame?avatarHeight*.51:nearGiant?2.9:2.0);targetLook.copy(player).addScaledVector(dir,nearGiant?1.5:Math.min(7,dist*.63));targetLook.y=player.y+(avatarFrame?avatarHeight*.49:nearGiant?2.5:1.15+Math.max(0,focus.y-player.y-1.0)*.40);}}}
 const freeCamera=snapData?cameraOrbit.update({isLocked:snapData.lock,player:mage.player.group.position,target:snapData.targetPoint,dt,position:targetPosition,look:targetLook}):false;
 // Air flight camera expands softly to the familiar giant-avatar framing.
 // The orbit/aim direction remains the same; capture normalizes the free
 // offset so toggling lock in midair cannot compound the zoom.
 const airHeight=mage.player.jumpState.hover?mage.player.jumpState.height:0;
 const airTarget=T.MathUtils.smoothstep(airHeight,1.0,AIR_FLIGHT_HEIGHT);
 if(dt>0)airFrame+=(airTarget-airFrame)*(1-Math.exp(-6*dt));else if(snap)airFrame=airTarget;
 if(airFrame>.001){const player=mage.player.group.position;targetPosition.sub(player).multiplyScalar(1+(1.05+(mage.player.divineWings?(portrait?.28:.08):0))*airFrame).add(player);targetLook.y-=2.15*airFrame;}

 // The Nile crocodile is wider than a mage when it turns. Give portrait
 // players a modest, eased retreat only while mounted, preserving lock/free orbit.
 const mountedTarget=portrait&&mage.player.ride?1:0;
 if(dt>0)mountedFrame+=(mountedTarget-mountedFrame)*(1-Math.exp(-7*dt));else if(snap)mountedFrame=mountedTarget;
 if(mountedFrame>.001){const back=gale.copy(targetPosition).sub(mage.player.group.position).setY(0).normalize(),forward=mage.forward(mage.player).setY(0).normalize(),broadside=1-Math.abs(back.dot(forward));targetPosition.addScaledVector(back,(1.65+2.1*broadside)*mountedFrame);targetPosition.y+=(.55+.30*broadside)*mountedFrame;targetLook.y-=.35*mountedFrame;targetLook.addScaledVector(forward,-.40*broadside*mountedFrame);}

 // Frame the actual sun and its caster after either lock/free orbit and Air
 // camera adjustments. Retain the last wide rig on release, easing back to
 // the ordinary shoulder camera rather than dropping the override abruptly.
 const dFrame=snapData?.drainFrame;
 drainFrameLift+=((dFrame?.lift??0)-drainFrameLift)*(1-Math.exp(-8*Math.max(0,dt)));
 // Preserve the shoulder camera and free orbit. Rising and a modest retreat
 // keep both the elevated mage and the grounded rival in frame. Solar is
 // applied below and retains precedence over this temporary framing.
 const drainBack=gale.copy(targetPosition).sub(targetLook).setY(0).normalize();
 targetPosition.addScaledVector(drainBack,drainFrameLift*.31);
 targetPosition.y+=drainFrameLift*.42;targetLook.y+=drainFrameLift*.52;
 const chalk=snapData?.chalkFrame;chalkWide+=((chalk?1:0)-chalkWide)*(1-Math.exp(-4.8*Math.max(0,dt)));
 if(chalk&&chalkWide>.005){const center=chalk.center,back=targetPosition.clone().sub(targetLook).setY(0).normalize();if(back.lengthSq()<.01)back.set(0,0,1);const widePos=center.clone().addScaledVector(back,portrait?15:11).add(new T.Vector3(0,portrait?16:13,0));const wideLook=center.clone().add(new T.Vector3(0,.25,0));targetPosition.lerp(widePos,chalkWide);targetLook.lerp(wideLook,chalkWide);}
 const solar=snapData?.solarFrame;
 if(solar)solarLastFrame={point:solar.point.clone(),caster:solar.caster.clone()};
 const solarK=1-Math.exp(-(solar?6.5:7.4)*Math.max(0,dt));
 solarWide+=((solar?.weight??0)-solarWide)*solarK;
 if(solarLastFrame&&solarWide>.005){
   const player=mage.player.group.position,center=solarLastFrame.point.clone(),caster=solarLastFrame.caster;
   const normalDir=targetPosition.clone().sub(targetLook).setY(0).normalize();if(normalDir.lengthSq()<.01)normalDir.set(0,0,1);
   const centerLook=center.clone();centerLook.y=(Math.min(player.y,caster.y)+center.y+4.65)*.5;
   const separation=new T.Vector3(player.x-caster.x,0,player.z-caster.z);
   // The NPC caster and player both stay readable; no forced yaw/orbit.
   centerLook.addScaledVector(separation,.45);
   const right=new T.Vector3(-normalDir.z,0,normalDir.x);
   const halfHeight=(center.y+4.65-Math.min(player.y,caster.y))*.50;
   const halfWidth=Math.max(4.65,4.65+Math.abs(separation.dot(right))*.50);
   const vTan=Math.tan(T.MathUtils.degToRad(portrait?72:53)*.5),hTan=vTan*camera.aspect;
   const depth=Math.abs(separation.dot(normalDir))*.50;
   const distance=Math.max(15.4,(halfHeight+1.1)/vTan,(halfWidth+1.1)/hTan)+depth*.8;
   const widePos=centerLook.clone().addScaledVector(normalDir,distance);widePos.y=centerLook.y+.78;
   targetPosition.lerp(widePos,solarWide);targetLook.lerp(centerLook,solarWide);
 }else if(!solar)solarLastFrame=null;

 if(snapData?.spectating){const survivors=snapData.rivals.concat(snapData.allies).filter(a=>a.health>0).map(a=>mage.actors.find(o=>o.id===a.id)?.group.position).filter(Boolean);if(survivors.length){const center=new T.Vector3();for(const p of survivors)center.add(p);center.divideScalar(survivors.length);const span=survivors.reduce((n,p)=>Math.max(n,p.distanceTo(center)),0),wide=Math.max(8,span*(portrait?2.7:1.5)+6);targetPosition.copy(center).add(new T.Vector3(wide*.55,wide*.92,wide));targetLook.copy(center).y+=1.2;}}
 if(snap&&!freeCamera){followPosition.copy(targetPosition);followTarget.copy(targetLook);}else{const k=1-Math.exp(-(freeCamera?10:6)*dt);smoothDuelOrbit(followPosition,targetPosition,mage.player.group.position,k);smoothDuelOrbit(followTarget,targetLook,mage.player.group.position,k);}
 camera.position.copy(followPosition);stormLook.copy(followTarget);if(dt>0){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,w=snapData?.stormCamera??0;stormClock+=dt;stormShake+=( (reduced?0:w)-stormShake)*(1-Math.exp(-5*dt));stormDark+=(w-stormDark)*(1-Math.exp(-1.9*dt));solarDark+=((snapData?.solarExposure??0)-solarDark)*(1-Math.exp(-3.8*dt));const solarPulse=snapData?.solarImpactPulse??0;
 // Solar retains priority over scene grading; do not compound unrelated exposure effects.
 drainDark+=((snapData?.drainExposure??0)-drainDark)*(1-Math.exp(-(reduced?12:5.6)*dt));
 const drain=drainDark*(1-T.MathUtils.smoothstep(Math.max(solarDark,solarPulse),.02,.45));
 sky.intensity=(2.4-stormDark*.85)*(1-solarDark*.72)*(1-drain*.87)+solarPulse*.78;
 light.intensity=(2.9-stormDark*1.48)*(1-solarDark*.78)*(1-drain*.92)+solarPulse*1.55;
 sky.color.setHex(0xfff6de).lerp(drainSky,drain*.38);sky.groundColor.setHex(0x9b907c).lerp(drainFog,drain*.5);
 scene.background.setHex(0x9ec7d4).lerp(stormSky,stormDark*.68).lerp(solarSky,solarDark*.72).lerp(drainSky,drain*.94);
 scene.fog.color.setHex(0xddd5bd).lerp(drainFog,drain*.85);
 drainShake+=((reduced?0:drain)-drainShake)*(1-Math.exp(-8*dt));
 if(drainShake>.0001){gale.set((Math.sin(stormClock*15.2)+.28*Math.sin(stormClock*23.1))*.036*drainShake,Math.sin(stormClock*13.3+.4)*.025*drainShake,Math.cos(stormClock*11.2)*.018*drainShake);camera.position.add(gale);stormLook.addScaledVector(gale,.28);}
 gale.set(Math.sin(stormClock*29)*.025*stormShake,Math.sin(stormClock*37+1)*.018*stormShake,Math.sin(stormClock*21)*.014*stormShake);camera.position.add(gale);stormLook.add(gale);quakeShake+=((reduced?0:snapData?.quakeCamera??0)-quakeShake)*(1-Math.exp(-9*dt));gale.set(Math.sin(stormClock*28)*.045*quakeShake,Math.sin(stormClock*39+1)*.063*quakeShake,Math.sin(stormClock*19)*.023*quakeShake);camera.position.add(gale);stormLook.add(gale);solarFallShake+=((reduced?0:snapData?.solarFallShake??0)-solarFallShake)*(1-Math.exp(-18*dt));gale.set((Math.sin(stormClock*49)+.35*Math.sin(stormClock*71))*.82*solarFallShake,Math.sin(stormClock*41+.3)*.51*solarFallShake,Math.cos(stormClock*39)*.24*solarFallShake);camera.position.add(gale);stormLook.addScaledVector(gale,.25);fxAge+=dt;const a=Math.max(0,1-fxAge/.30);camera.position.x+=Math.sin(fxAge*61)*fxStrength*a;camera.position.y+=Math.cos(fxAge*47)*fxStrength*.35*a;camera.fov=(innerWidth<innerHeight?72:53)-fxZoom*a;camera.updateProjectionMatrix();if(solarFlash>0){solarFlash=Math.max(0,solarFlash-dt*6.0);flash.style.opacity=String(solarFlash);}else flash.style.opacity=String(Math.max(0,Number(flash.style.opacity)-dt*.8));}const approach=runtime?.duatCameraApproach?.();duatFilmStrength=0;duatFilmAge+=dt;if(approach&&approach.weight>0){duatFilmStrength=approach.weight>.94?.40*T.MathUtils.smoothstep(approach.weight,.94,1):0;camera.position.lerp(approach.position,approach.weight);stormLook.lerp(approach.look,approach.weight);camera.near=.012;camera.updateProjectionMatrix();}
 else if(duatRecovery){duatRecovery.age+=dt;duatFilmStrength=Math.max(0,1-duatRecovery.age/.27)*.86;const t=Math.min(1,duatRecovery.age/.70),k=t*t*(3-2*t);camera.position.lerpVectors(duatRecovery.position,camera.position,k);stormLook.lerpVectors(duatRecovery.look,stormLook,k);camera.near=.012+(normalNear-.012)*k;camera.updateProjectionMatrix();if(t>=1)duatRecovery=null;}
 else if(camera.near!==normalNear){camera.near=normalNear;camera.updateProjectionMatrix();}
 if(!approach?.weight)runtime?.clearDuatArrivalCamera?.(camera.position);
 if(intro.active){const shot=intro.pose(followPosition,followTarget,{portrait});camera.position.copy(shot.position);stormLook.copy(shot.look);}
 camera.lookAt(stormLook);camera.updateMatrixWorld();
 drainPeripheral.update(dt,snapData?.drainExposure??0,dFrame?.point,camera,{suppressed:duatFilmStrength>.001||solarDark>.16||solarFlash>.01});
 if(dt>0&&advanceActors&&!network)mage.updateActors(dt,camera);
 if(snapData)for(const {team,ring,ripple} of rings){const st=snapData.circles?.find(c=>c.team===team);if(st?.center)ring.mesh.position.set(st.center.x,st.center.y+.035,st.center.z);ring.present({hits:st?.hits??0,flash:st?.flash??0});if(st)ripple.circle({t:14-st.seconds,center:st.center,hits:st.hits,contact:st.rippleContact,contactAge:st.rippleAge,phase:team==='ally'?.37:1.72,reduced:intro.active||matchMedia('(prefers-reduced-motion: reduce)').matches});}
 renderFrame({skipActorUpdate:dt>0&&!intro.active});
 if(snapData&&hudStudy){const point=snapData.targetPoint,v=point&&point.clone().sub(camera.position).dot(camera.getWorldDirection(new T.Vector3()))>0?point.clone().project(camera):null;snapData.targetScreen=v?{x:(v.x+1)/2,y:(1-v.y)/2}:null;hudStudy.refresh(snapData);}
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?72:53;camera.updateProjectionMatrix();render.setSize(innerWidth,innerHeight);frame();});
loading.begin('authority');
runtime=createCasaDaVidaCombat(T,{scene,camera,renderer:render,mage,movement,network,movements,wardPass,match:visualMatch,playBounds:FIRST_NOME.playBounds,colliders,onResult:r=>hudStudy?.result(r),onFeedback:m=>hudStudy?.feedback(m),onCamera,onPortalTraverse:({transform,transition})=>{
 const {entry,direction,centerY}=transition;const position=entry.clone().addScaledVector(direction,.055);position.y+=centerY;const look=position.clone().addScaledVector(direction,5);position.applyMatrix4(transform);look.applyMatrix4(transform);
 // A matched pose on the opposite plane. The aperture was filling the
 // entire field immediately before this crossing. Start just beyond the
 // destination plane, so the still-open return rift cannot occlude the
 // recovery camera; only after it do we pull
 // out from the first-person through-view to ordinary third-person framing.
 duatRecovery={position,look,age:0};for(const p of [followPosition,followTarget,targetPosition,targetLook])p.applyMatrix4(transform);camera.position.copy(position);camera.lookAt(look);camera.updateMatrixWorld(true);
 }});await runtime.ready();
loading.mark('authority');
loading.begin('hud');
hudStudy=mountHudLive({runtime,...(network?{onExit:()=>{network.leave();location.assign('../multiplayer/');},onRetry:()=>{network.leave();location.assign('../multiplayer/');}}:{})});loading.mark('hud');
loading.begin('prewarm');wardPass.prepare();await rings[0].ripple.prepareGpu(render,camera);if(typeof render.compileAsync==='function')await render.compileAsync(scene,camera);frame();await new Promise(resolve=>requestAnimationFrame(resolve));loading.mark('prewarm');
loading.begin('check');if(render.getContext().isContextLost())throw Error('Contexto gráfico perdido');if(mage.actors.length!==(match.mode==='2v2'?4:match.mode==='ffa3'?3:2))throw Error('Atores ausentes');loading.mark('check');
function actualStep(dt){mage.updateActors(dt,camera,{forceVisible:!!network});runtime.update(dt);if(movements)for(const m of movements.values())m.update(dt);else movement.update(dt);if(network){for(const a of mage.actors)a.group.updateMatrixWorld(true);}runtime.syncMovingGear?.();}
let simTick=0,networkStateTick=0;
function beginBattle(){
 if(battleStarted)return false;
 introPlaying=false;intro.finish();introOverlay.remove();document.removeEventListener('keydown',introKey,true);
 // No queued held movement, pointer or spell survives the reveal.
 movement.clear?.();hudStudy.activate();battleStarted=true;frame({dt:0,snap:true,advanceActors:false});return true;
}
function cinematicStep(dt){
 if(!introPlaying)return false;
 if(skipIntro||reduceIntro())intro.finish();else intro.advance(dt);
 // Freeze real encounter clocks and actor positions until the final view.
 // Rendering still updates visibility/LOD; all effects remain prewarmed.
 if(!intro.active){beginBattle();return false;}
 const alpha=1-T.MathUtils.smoothstep(intro.progress,.16,.68);introTitle.style.opacity=String(alpha);
 frame({dt:0,snap:true,advanceActors:false});return true;
}
if(network){loading.begin('check','Esperando os outros magos');await network.ready();if(netMessage)throw Error(netMessage);loading.mark('check');}
return {activate(){
 if(battleStarted||introPlaying)return;
 if(!network&&intro.active&&!reduceIntro()){introPlaying=true;introOverlay.hidden=false;}
 else beginBattle();
 let last=performance.now();
 function tick(now){requestAnimationFrame(tick);const realDt=Math.max(0,(now-last)/1000),dt=Math.min(.12,realDt);last=now;if(dt===0||network?.ended)return;
  if(network){
   network.sendInput(movement.inputState());
   for(const message of network.drain(3)){
    simTick=message.tick;
    for(const i of message.inputs){movements.get(i.id)?.setNetworkInput(i.move);for(const c of i.commands)runtime.networkCommand(i.id,c);}
    for(let k=0;k<3;k++)actualStep(1/60);
    if(network.isHost&&simTick-networkStateTick>=3){networkStateTick=simTick;network.state(runtime.networkState(simTick));}
    const sync=network.readState(simTick);if(sync)runtime.reconcileNetwork(sync,simTick);
   }
   const pending=network.readState(simTick);if(pending)runtime.reconcileNetwork(pending,simTick);
   if(!document.hidden)frame({dt,snap:false,advanceActors:false});return;
  }
  if(document.hidden)return;if(introPlaying){cinematicStep(Math.min(.25,realDt));return;}
  const steps=Math.ceil(dt/.033);for(let i=0;i<steps;i++)actualStep(dt/steps);frame({dt,snap:false,advanceActors:false});
 }requestAnimationFrame(tick);
}};
}
