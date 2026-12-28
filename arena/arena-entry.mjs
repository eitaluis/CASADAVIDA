
import * as T from 'three';
import {createMageActors,createMovementPreview} from '../src/arena-mage-actors.mjs?v=cdv-unified-20261228-3';
import {buildFirstNomeArena,FIRST_NOME} from '../src/first-nome-arena.mjs?v=cdv-visibility-20261228-1';
import {mountHudLive} from './hud-live.mjs?v=cdv-combat-1';
import {createCasaDaVidaCombat} from '../src/casadavida-combat.mjs?v=cdv-unified-20261228-3';
export async function bootArena({match,loading}){
const visualMatch=match;
loading.begin('renderer');const scene=new T.Scene();scene.background=new T.Color(0x9ec7d4);scene.fog=new T.Fog(0xddd5bd,45,115);
const render=new T.WebGLRenderer({antialias:true});render.setSize(innerWidth,innerHeight);render.setPixelRatio(Math.min(devicePixelRatio,1.5));render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.04;render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;render.shadowMap.autoUpdate=false;render.shadowMap.needsUpdate=true;document.body.append(render.domElement);
const sky=new T.HemisphereLight(0xfff6de,0x9b907c,2.4);scene.add(sky);const light=new T.DirectionalLight(0xffe5b3,2.9);light.position.set(-8,45,18);light.target.position.set(-26,16,0);light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:105});light.shadow.bias=-.0003;light.shadow.radius=4;scene.add(light,light.target);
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
const stages=Object.values(FIRST_NOME.rings);if(visualMatch.mode==='2v2'){stages.push({center:{...stages[0].center,x:stages[0].center.x+3.0,z:stages[0].center.z-2.6},radius:1.4},{center:{...stages[1].center,x:stages[1].center.x+4},radius:1.4});}
const rings=[];for(const [i,r] of stages.entries()){const mat=new T.MeshBasicMaterial({color:i%2?0xe5b75c:0x7cdacd,transparent:true,opacity:.91});const ring=new T.Mesh(new T.RingGeometry(r.radius-.035,r.radius+.035,80),mat);ring.rotation.x=-Math.PI/2;ring.position.set(r.center.x,r.center.y+.035,r.center.z);scene.add(ring);rings.push(ring);}
let mage;try{const ids=['player','rival1',...(visualMatch.mode==='2v2'?['ally','rival2']:[])];for(const id of ids)loading.begin('actor:'+id);mage=await createMageActors(T,{scene,stages,match:visualMatch,onProgress:e=>{if(e.phase==='mage-download'&&e.total)for(const id of ids)loading.progress('actor:'+id,e.loaded/e.total*.92);}});for(const id of ids)loading.mark('actor:'+id);}catch(error){throw error;}
const camera=new T.PerspectiveCamera(innerWidth<innerHeight?72:53,innerWidth/innerHeight,.12,150);
const lightV=new T.Vector3(),lightTargetV=new T.Vector3();let hudStudy=null,runtime=null,shadowFrame=0;
const movement=createMovementPreview(T,{mage,camera,playBounds:FIRST_NOME.playBounds,colliders,onJump:()=>hudStudy?.refresh()});
let fxAge=1,fxStrength=0,fxZoom=0;const flash=document.createElement('div');flash.style.cssText='position:fixed;inset:0;pointer-events:none;background:#fff;opacity:0;z-index:3';document.body.append(flash);
 const onCamera=e=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const receiver=e.role==='recipient',impact=e.type==='hit',blocked=e.type==='blocked',amount=Math.max(0,e.amount??0);const strength=receiver?(impact?Math.min(.22,.105+amount*.004):blocked?.08:.055):impact?Math.min(.14,.05+amount*.003):e.type==='cast'?.065:.04;const zoom=receiver&&impact?Math.min(2.1,1.0+amount*.05):impact?1.1:.60;const glow=receiver?(impact?.13:blocked?.05:.025):impact?.055:e.type==='cast'?.024:.018;
  // Coalesce simultaneous 2x2 impacts; a lesser event cannot erase stronger
  // local feedback, and reduced-motion users receive no shake/flash.
  if(fxAge<.10&&strength<fxStrength*.75)return;fxAge=0;fxStrength=Math.max(strength,fxStrength*.30);fxZoom=zoom;flash.style.opacity=String(Math.max(Number(flash.style.opacity)||0,glow));};
 const followPosition=new T.Vector3(),followTarget=new T.Vector3(),targetPosition=new T.Vector3(),targetLook=new T.Vector3();
function renderFrame({skipActorUpdate=false}={}){
 light.getWorldPosition(lightV);light.target.getWorldPosition(lightTargetV);const dir=lightTargetV.sub(lightV).normalize();
 arena.visibility?.update(camera,{lightDirection:dir});
 if(!skipActorUpdate)mage.updateActors(0,camera);
 if(!skipActorUpdate||shadowFrame++%3===0)render.shadowMap.needsUpdate=true;render.render(scene,camera);
}
function frame({dt=0,snap=true,advanceActors=true}={}){
 const isDuo=visualMatch.mode==='2v2',portrait=innerWidth<innerHeight;
 const p=portrait?[-24.55,18.90,9.85]:isDuo?[-24.6,18.75,8.80]:[-24.70,18.65,8.40];
 const t=portrait?[-25.7,18.4,-12]:isDuo?[-24.7,innerHeight<=480?17.95:18.25,-17]:[-25.25,innerHeight<=480?17.65:18.25,-17];
 targetPosition.set(...p);targetLook.set(...t);targetLook.y-=.8;
 const d=mage.player.group.position.clone().sub(movement.start);d.y*=.30;targetPosition.add(d);targetLook.add(d);
 const snapData=runtime?.snapshot();
 if(snapData){const snap=snapData,player=mage.player.group.position,focus=snap.cameraFocus;if(focus){const dir=new T.Vector3(focus.x-player.x,0,focus.z-player.z),dist=dir.length();if(dist>.1){dir.normalize();const right=new T.Vector3(-dir.z,0,dir.x),otherAvatar=focus.y-player.y>3,nearGiant=focus.y-player.y>2.2&&dist<4&&!otherAvatar,ownGiant=snap.avatarVisualHeight>6,avatarFrame=ownGiant||otherAvatar&&dist>5,avatarHeight=ownGiant?snap.avatarVisualHeight:9;targetPosition.copy(player).addScaledVector(dir,avatarFrame?-(avatarHeight*1.30):nearGiant?-5.7:-5.35).addScaledVector(right,avatarFrame?2.5:nearGiant?1.9:1.25);targetPosition.y=player.y+(avatarFrame?avatarHeight*.51:nearGiant?2.9:2.0);targetLook.copy(player).addScaledVector(dir,nearGiant?1.5:Math.min(7,dist*.63));targetLook.y=player.y+(avatarFrame?avatarHeight*.49:nearGiant?2.5:1.15+Math.max(0,focus.y-player.y-1.0)*.40);}}}
 if(snap){followPosition.copy(targetPosition);followTarget.copy(targetLook);}else{const k=1-Math.exp(-6*dt);followPosition.lerp(targetPosition,k);followTarget.lerp(targetLook,k);}
 camera.position.copy(followPosition);if(dt>0){fxAge+=dt;const a=Math.max(0,1-fxAge/.30);camera.position.x+=Math.sin(fxAge*61)*fxStrength*a;camera.position.y+=Math.cos(fxAge*47)*fxStrength*.35*a;camera.fov=(innerWidth<innerHeight?72:53)-fxZoom*a;camera.updateProjectionMatrix();flash.style.opacity=String(Math.max(0,Number(flash.style.opacity)-dt*.8));}camera.lookAt(followTarget);camera.updateMatrixWorld();
 if(dt>0&&advanceActors)mage.updateActors(dt,camera);
 if(snapData)for(const [i,a] of mage.actors.entries()){const st=[...snapData.allies,...snapData.rivals].find(s=>s.id===a.id);rings[i].visible=!!st?.circleHits;rings[i].material.opacity=.42+.14*(st?.circleHits??0);}
 renderFrame({skipActorUpdate:dt>0});
 if(snapData&&hudStudy){const v=snapData.targetPoint?.clone().project(camera);snapData.targetScreen=v?{x:(v.x+1)/2,y:(1-v.y)/2}:null;hudStudy.refresh(snapData);}
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?72:53;camera.updateProjectionMatrix();render.setSize(innerWidth,innerHeight);frame();});
loading.begin('authority');
runtime=createCasaDaVidaCombat(T,{scene,camera,mage,movement,match:visualMatch,playBounds:FIRST_NOME.playBounds,colliders,onResult:r=>hudStudy?.result(r),onFeedback:m=>hudStudy?.feedback(m),onCamera});await runtime.ready();
loading.mark('authority');
loading.begin('hud');
hudStudy=mountHudLive({runtime});loading.mark('hud');
loading.begin('prewarm');if(typeof render.compileAsync==='function')await render.compileAsync(scene,camera);frame();await new Promise(resolve=>requestAnimationFrame(resolve));loading.mark('prewarm');
loading.begin('check');if(render.getContext().isContextLost())throw Error('Contexto gráfico perdido');if(mage.actors.length!==(match.mode==='2v2'?4:2))throw Error('Atores ausentes');loading.mark('check');
function actualStep(dt){mage.updateActors(dt,camera);runtime.update(dt);movement.update(dt);}
return {activate(){hudStudy.activate();let last=performance.now();function tick(now){requestAnimationFrame(tick);const dt=Math.min(.12,Math.max(0,(now-last)/1000));last=now;if(document.hidden||dt===0)return;const steps=Math.ceil(dt/.033);for(let i=0;i<steps;i++)actualStep(dt/steps);frame({dt,snap:false,advanceActors:false});}requestAnimationFrame(tick);}};
}
