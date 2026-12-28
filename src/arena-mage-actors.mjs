// Arena shared actor locomotion and animation.
// Every role uses the same original Tripo-derived male mage asset; LOD meshes,
// textures and materials are shared, while skeletons and mixers are distinct.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {motionMarker} from './mage-motion-markers.mjs?v=cdv-unified-20261228-8';
import {retimeActionClip} from './mage-action-timing.mjs';
import {buildWaxPlaceClip} from './wax-place-clip.mjs?v=cdv-unified-20261228-8';
import {buildDrainClip} from './mage-drain-clip.mjs';
import {buildAvatarGroundClips} from './mage-avatar-ground-clips.mjs';
import {buildDoubleJumpClips,DOUBLE_JUMP_FLIP_DURATION} from './mage-doublejump-clip.mjs?v=cdv-unified-20261228-8';
import {createDoubleJumpMotionTrail} from './double-jump-motion-trail.mjs';
import {createJumpGroundDust} from './jump-ground-dust.mjs';
import {buildCarterSprint,CARTER_RUN_SPEED,CARTER_CYCLE_PACE} from './carter-sprint.mjs';
const assetURL=new URL('../assets/models/casadavida-mage/cdv-mage-v2-lod.glb',import.meta.url).href;
const exp=(rate,dt)=>1-Math.exp(-rate*dt);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const normAngle=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
// Uniform time compression of the second jump preserves its ballistic apex.
const JUMP_GRAVITY=11.2,SECOND_JUMP_RATE=1.28;

export async function createMageActors(T,{scene,stages,match,asset=assetURL,onProgress=()=>{},playBounds=null,colliders=[]}){
  const gltf=await new GLTFLoader().loadAsync(asset,e=>onProgress({phase:'mage-download',loaded:e.loaded,total:e.total||null}));
  const clips=new Map(gltf.animations.map(c=>[c.name,c]));
  clips.set('DrainCast',buildDrainClip(T));
  clips.set('CarterSprint',buildCarterSprint(T,gltf.scene));
  for(const clip of [...buildAvatarGroundClips(T),...buildDoubleJumpClips(T)])clips.set(clip.name,clip);
  for(const [name,clip] of clips)clips.set(name,retimeActionClip(clip));
  const waxPlace=buildWaxPlaceClip(T,clips.get('GroundCast'),motionMarker('GroundCast','release'));if(waxPlace)clips.set('WaxPlace',waxPlace);
  for(const id of ['Idle','CarterSprint','Jump'])if(!clips.has(id))throw Error('Missing movement clip '+id);
  const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const jumpDust=await createJumpGroundDust(T,{scene,mobile:touch});
  const roles=[{id:'player',meta:match.player,team:'ally'},{id:'rival1',meta:match.rivals[0],team:'rival'},{id:'ally',meta:match.ally,team:'ally'},{id:'rival2',meta:match.rivals[1],team:'rival'}];
  const actors=stages.map((r,i)=>{
    const role=roles[i],group=new T.Group();group.name='Mage · '+role.id;
    const model=cloneSkeleton(gltf.scene),rigs=[];let high=null,low=null;
    model.traverse(n=>{
      if(!n.isSkinnedMesh)return;rigs.push(n);
      n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;
      if(/LOD0/i.test(n.name))high=n;if(/LOD1/i.test(n.name))low=n;
    });
    if(!high||!low)throw Error('Expected both actor LODs');
    low.visible=false;group.add(model);
    group.position.set(r.center.x,r.center.y,r.center.z);
    group.rotation.y=role.team==='ally'?Math.PI:0;scene.add(group);
    const mixer=new T.AnimationMixer(model),actions=new Map();
    for(const [name,clip] of clips){
      const action=mixer.clipAction(clip);if(name.startsWith('Jump')||name==='Hit'||name.startsWith('Attack')||name==='Ward'||name==='GroundCast'||name==='WaxPlace'||name==='ThrowStaff'||name==='AvatarCharge'||name.startsWith('AvatarGround')||name==='DoubleJumpFlip'||name==='DrainCast'||name==='Cast'||name==='Cast_Enter'||name==='Cast_Exit'){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;}actions.set(name,action);
    }
    const idleClip=role.meta.classId==='combat'&&actions.has('BattleIdle')?'BattleIdle':actions.has('SpellReady')?'SpellReady':'Idle';
    const idle=actions.get(idleClip);idle.reset().play();mixer.update(.45+i*.31);
    const a={...role,group,model,high,low,mixer,actions,idleClip,current:idleClip,active:idle,lod:0,sleepTime:0,visible:true,ground:r.center.y,movedThisStep:false,runPace:0,lock:0,allowMovement:false,onActionComplete:null,autoIdle:true,constraint:{movement:false,jump:false,center:null,radius:null},jumpState:{remaining:2,grounded:true,height:0,velocity:0,flipTime:0,onChange:null}};
    a.flipTrail=createDoubleJumpMotionTrail(T,{scene,source:a.low,mobile:touch,enabled:!reduceMotion});
    group.userData.cdvActorId=role.id;group.userData.classId=role.meta.classId;group.userData.maleBase=true;
    return a;
  });
  onProgress({phase:'mage-cloned',loaded:actors.length,total:actors.length});
  const frustum=new T.Frustum(),mat=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),2.0);
  function play(actor,name,{fade=.18,restart=false,scale=1}={}){
    const next=actor.actions.get(name);if(!next)return false;
    if(actor.jumpState?.flipTime>0&&actor.jumpState.flipTime<DOUBLE_JUMP_FLIP_DURATION&&name!=='DoubleJumpFlip'&&name!=='Hit')return false;
    if(actor.current===name&&!restart){next.setEffectiveTimeScale(scale);return true;}
    if(actor.active===next&&restart){next.stop().reset().setEffectiveWeight(1).setEffectiveTimeScale(scale).play();}
    else {next.reset().setEffectiveWeight(1).setEffectiveTimeScale(scale).play();if(actor.active)actor.active.crossFadeTo(next,fade,false);}
    actor.active=next;actor.current=name;return true;
  }
  function getActor(id){return actors.find(a=>a.id===id)??null;}
  function actionDuration(name){return clips.get(name)?.duration??0;}
  function setReady(actor,name){if(!actor.actions.has(name))return false;actor.idleClip=name;if(actor.lock<=0&&actor.jumpState.grounded)play(actor,name);return true;}
  function playAction(actor,name,{fade=.12,restart=true,scale=1,lockSeconds,allowMovement=false,onComplete=null,autoIdle=true}={}){
    if(!actor||!clips.has(name)||!actor.jumpState.grounded&&actor.jumpState.flipTime>0&&actor.jumpState.flipTime<DOUBLE_JUMP_FLIP_DURATION&&name!=='Hit')return false;
    if(!play(actor,name,{fade,restart,scale}))return false;
    actor.lock=Math.max(0,Number.isFinite(lockSeconds)?lockSeconds:actionDuration(name)/Math.max(.05,scale));
    actor.allowMovement=allowMovement;actor.onActionComplete=onComplete;actor.autoIdle=autoIdle;return true;
  }
  function forward(actor,out=new T.Vector3()){return out.set(0,0,1).applyQuaternion(actor.group.quaternion).normalize();}
  function sampleActionAt(actor,name,time){
    if(!actor||actor.current!==name||!actor.active)return false;
    actor.staffThrowPose?.restore?.();
    actor.active.time=Math.max(0,Math.min(actor.active.getClip().duration,time));
    actor.mixer.update(0);actor.group.updateWorldMatrix(true,true);return true;
  }
  function socket(actor,boneName='hand_r'){const b=actor?.model.getObjectByName(boneName);return b?.isBone?b:null;}
  function worldSocket(actor,boneName='hand_r',offset=null){const b=socket(actor,boneName);if(!b)return null;actor.group.updateMatrixWorld(true);return offset?b.localToWorld(offset.clone()):b.getWorldPosition(new T.Vector3());}
  function face(actor,target,dt=1){const p=target?.group?.position??target?.position??target;if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;const a=actor.group.position,dx=p.x-a.x,dz=p.z-a.z;if(Math.hypot(dx,dz)<.001)return true;const yaw=Math.atan2(dx,dz);actor.group.rotation.y+=normAngle(yaw-actor.group.rotation.y)*exp(18,Math.max(0,dt));return true;}
  function setActorConstraint(actor,{movement=false,jump=false,center=null,radius=null}={}){if(!actor)return false;actor.constraint={movement:!!movement,jump:!!jump,center:center&&Number.isFinite(center.x)&&Number.isFinite(center.z)?{x:center.x,z:center.z}:null,radius:Number.isFinite(radius)&&radius>0?radius:null};return true;}
  function constrains(actor,x,z){const c=actor.constraint;return Boolean(c?.movement||c?.center&&c?.radius&&Math.hypot(x-c.center.x,z-c.center.z)>c.radius);}
  function actorBlocked(actor,x,z){const r=.34,p=actor.group.position;
    if(constrains(actor,x,z))return true;
    if(playBounds){const [lx,hx,lz,hz]=playBounds;if(x-r<lx||x+r>hx||z-r<lz||z+r>hz)return true;}
    for(const b of colliders){if(p.y+.8<b.minY||p.y>b.maxY)continue;if(x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)return true;}
    return actors.some(a=>a!==actor&&Math.hypot(x-a.group.position.x,z-a.group.position.z)<.67);
  }
  function approach(actor,target,{dt=0,stopDistance=1.7,blocked=false}={}){
    const t=target?.group?.position??target?.position??target;if(!actor||!t||!Number.isFinite(t.x)||!Number.isFinite(t.z))return {moved:false,distance:Infinity};
    const p=actor.group.position,dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);face(actor,t,dt);
    if(d<=stopDistance||blocked||actor.constraint?.movement||actor.lock>0&&!actor.allowMovement){actor.runPace=0;if(actor.lock<=0&&actor.jumpState.grounded)play(actor,actor.idleClip);return {moved:false,distance:d};}
    actor.runPace+=(CARTER_RUN_SPEED-actor.runPace)*exp(13,dt);
    const step=Math.min(Math.max(0,d-stopDistance),actor.runPace*dt);
    const oldX=p.x,oldZ=p.z,nx=p.x+dx/d*step,nz=p.z+dz/d*step;
    if(!actorBlocked(actor,nx,p.z))p.x=nx;if(!actorBlocked(actor,p.x,nz))p.z=nz;
    const actual=Math.hypot(p.x-oldX,p.z-oldZ),speed=dt>0?actual/dt:0;
    actor.movedThisStep=actual>.0001;
    if(actor.lock<=0&&actor.jumpState.grounded)play(actor,actual>.0001?'CarterSprint':actor.idleClip,{fade:.15,scale:Math.max(.10,speed/CARTER_CYCLE_PACE)});
    return {moved:actual>.0001,distance:Math.hypot(t.x-p.x,t.z-p.z)};
  }
  // Player and every NPC share the same two-jump physics and authored flip.
  // Adapted forward somersault is complete 360° in .52s and vertical lift is not baked twice.
  function jumpActor(actor,{onChange=null}={}){
    if(!actor||actor.constraint?.jump||actor.lock>0&&!actor.allowMovement)return false;
    const j=actor.jumpState;if(j.remaining<=0)return false;
    const second=!j.grounded;
    j.remaining--;j.grounded=false;j.velocity=second?6.05*SECOND_JUMP_RATE:5.3;j.flipTime=second?0.000001:0;
    if(second)actor.flipTrail?.clear();else if(actor.model.visible)jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'takeoff');
    if(onChange)j.onChange=onChange;
    play(actor,second?'DoubleJumpFlip':'Jump',{fade:second?.045:.10,restart:true,scale:second?1:1.3});
    j.onChange?.(j.remaining);return true;
  }
  function stepJumpActor(actor,dt){
    const j=actor?.jumpState;if(!j||j.grounded||dt<=0)return false;
    const gravity=JUMP_GRAVITY*(j.remaining===0?SECOND_JUMP_RATE**2:1);
    j.velocity-=gravity*dt;j.height+=j.velocity*dt;
    if(j.flipTime>0&&j.flipTime<DOUBLE_JUMP_FLIP_DURATION){
      j.flipTime=Math.min(DOUBLE_JUMP_FLIP_DURATION,j.flipTime+dt);
      if(j.flipTime>=DOUBLE_JUMP_FLIP_DURATION&&actor.current==='DoubleJumpFlip'){
        // Give the original 360° clip its exact final native frame before
        // blending to the existing mid-air posture. Even if a physics step
        // crosses the boundary, the animation can never be truncated.
        sampleActionAt(actor,'DoubleJumpFlip',DOUBLE_JUMP_FLIP_DURATION);
        play(actor,'Jump_Air',{fade:.12,restart:true,scale:1});
      }
    }
    if(j.height<=0&&j.velocity<0){
      // Ballistic duration is longer than the flip even when the second jump
      // starts on the last airborne frame; no premature idle transition.
      if(j.flipTime>0&&j.flipTime<DOUBLE_JUMP_FLIP_DURATION){j.height=.015;}
      else {j.height=0;j.velocity=0;j.grounded=true;j.remaining=2;j.flipTime=0;actor.flipTrail?.clear();
       if(actor.model.visible)jumpDust.emit(new T.Vector3(actor.group.position.x,actor.ground,actor.group.position.z),'landing');j.onChange?.(2);if(actor.lock<=0)play(actor,actor.idleClip,{fade:.14});}
    }
    actor.group.position.y=actor.ground+Math.max(0,j.height);return true;
  }
  function jumpStatus(actor){const j=actor?.jumpState;return j?{remaining:j.remaining,maxJumps:2,grounded:j.grounded,height:j.height,flipTime:j.flipTime,flipDuration:DOUBLE_JUMP_FLIP_DURATION,velocity:j.velocity}:null;}
  function updateActors(dt,camera,{forceVisible=false}={}){
    camera.updateMatrixWorld();mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(mat);
    for(const a of actors){
      if(dt>0)a.staffThrowPose?.restore?.();
      if(a.id!=='player'){stepJumpActor(a,dt);if(dt>0){if(!a.movedThisStep){a.runPace*=Math.exp(-18*dt);if(a.current==='CarterSprint'&&a.lock<=0&&a.jumpState.grounded)play(a,a.idleClip,{fade:.16});}a.movedThisStep=false;}}
      if(a.lock>0&&dt>0){a.lock=Math.max(0,a.lock-dt);if(a.lock===0){const cb=a.onActionComplete;a.onActionComplete=null;cb?.(a);if(a.lock===0&&a.autoIdle&&a.jumpState.grounded)play(a,a.idleClip);}}
      const distance=camera.position.distanceTo(a.group.position);
      const desired=a.lod===0?(distance>24?1:0):(distance<20?0:1);
      if(desired!==a.lod){a.lod=desired;a.high.visible=desired===0;a.low.visible=desired===1;}
      sphere.center.copy(a.group.position);sphere.center.y+=.80;
      const visible=forceVisible||a.id==='player'||frustum.intersectsSphere(sphere);
      a.group.visible=visible;a.visible=visible;
      if(visible){if(dt>0||!a.staffThrowPose){a.mixer.update(dt+Math.min(a.sleepTime,.1));a.sleepTime=0;}}
      else {a.sleepTime+=dt;if(a.sleepTime>.3){a.mixer.update(a.sleepTime);a.sleepTime=0;}}
      a.flipTrail?.update(dt,{active:visible&&a.model.visible&&a.current==='DoubleJumpFlip'&&a.jumpState.flipTime>0&&a.jumpState.flipTime<DOUBLE_JUMP_FLIP_DURATION});
    }
    jumpDust.update(dt,camera);
  }
  function inspect(){
    const gs=new Set(),ms=new Set(),tex=new Set(),bones=new Set(),mixers=new Set();
    const info=actors.map(a=>{
      mixers.add(a.mixer);for(const m of [a.high,a.low]){
        gs.add(m.geometry);for(const ma of Array.isArray(m.material)?m.material:[m.material]){
          ms.add(ma);for(const k of ['map','normalMap','roughnessMap','metalnessMap'])if(ma[k])tex.add(ma[k]);
        }
      }
      for(const b of a.high.skeleton.bones)bones.add(b);
      return {id:a.id,team:a.team,name:a.meta.name,classId:a.meta.classId,elementId:a.meta.elementId,position:a.group.position.toArray(),yaw:a.group.rotation.y,lod:a.lod,visible:a.visible,clip:a.current,time:a.active.time,lock:a.lock,idleClip:a.idleClip,jump:jumpStatus(a),flipBlur:a.flipTrail?.inspect(),
        skinBones:a.high.skeleton.bones.length,highTri:a.high.geometry.index.count/3,lowTri:a.low.geometry.index.count/3};
    });
    return {actors:info,jumpDust:jumpDust.inspect(),geometryObjects:gs.size,materialObjects:ms.size,textureObjects:tex.size,uniqueBones:bones.size,mixerCount:mixers.size,assetLoads:1,activeTriangles:info.filter(a=>a.visible).reduce((s,a)=>s+(a.lod?a.lowTri:a.highTri),0)};
  }
  return {actors,sampleActionAt,player:actors[0],rival:actors[1],play,playAction,actionDuration,motionMarker,setReady,getActor,face,approach,socket,worldSocket,forward,setActorConstraint,constrains,jumpActor,stepJumpActor,jumpStatus,updateActors,inspect};
}

export function createMovementPreview(T,{mage,camera,playBounds,colliders=[],onJump=()=>{}}){
  const player=mage.player,start=player.group.position.clone();
  const keys=new Set();let joystick={x:0,y:0},modal=false;
  const maxJumps=2;
  let state=player.jumpState;
  const velocity=new T.Vector3(),desired=new T.Vector3(),forward=new T.Vector3(),right=new T.Vector3();
  const controls=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  function clear(){keys.clear();joystick={x:0,y:0};}
  function isText(e){return e.target?.closest?.('input,textarea,select,[contenteditable]');}
  const down=e=>{if(!controls.has(e.code)||modal||isText(e))return;keys.add(e.code);e.preventDefault();};
  const up=e=>{if(controls.has(e.code)){keys.delete(e.code);e.preventDefault();}};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);
  function move(v){if(modal)return false;joystick={x:clamp(Number(v?.x)||0,-1,1),y:clamp(Number(v?.y)||0,-1,1)};return true;}
  function run(){return !modal;}
  function jump(){if(modal)return false;return mage.jumpActor(player,{onChange:onJump});}
  function setModal(v){modal=!!v;if(modal){clear();velocity.set(0,0,0);}}
  function running(){return true;}
  function blocked(x,z){
    const [loX,hiX,loZ,hiZ]=playBounds,r=.34;
    if(mage.constrains(player,x,z))return true;
    if(x-r<loX||x+r>hiX||z-r<loZ||z+r>hiZ)return true;
    for(const b of colliders){if(player.ground+state.height+.8<b.minY||player.ground+state.height>b.maxY)continue;if(x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)return true;}
    // Do not walk through idle characters. No combat interaction.
    for(const a of mage.actors)if(a!==player&&Math.hypot(x-a.group.position.x,z-a.group.position.z)<.67)return true;
    return false;
  }
  function update(dt){
    let x=0,y=0;
    if(!modal&&!player.constraint?.movement&&!(player.lock>0&&!player.allowMovement)){
      x=joystick.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
      y=joystick.y+(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
    }
    const n=Math.hypot(x,y);if(n>.10){x/=n;y/=n;}else{x=0;y=0;}
    // Screen-relative movement, in the camera's horizontal plane.
    camera.getWorldDirection(forward);forward.y=0;if(forward.lengthSq()<.0001)forward.set(0,0,-1);else forward.normalize();
    right.set(-forward.z,0,forward.x);const speed=CARTER_RUN_SPEED;
    desired.copy(forward).multiplyScalar(y*speed).addScaledVector(right,x*speed);
    velocity.lerp(desired,exp(n>.02?13:18,dt));
    const p=player.group.position,px=p.x+velocity.x*dt,pz=p.z+velocity.z*dt;
    if(!blocked(px,p.z))p.x=px;else velocity.x=0;
    if(!blocked(p.x,pz))p.z=pz;else velocity.z=0;
    const s=velocity.length();
    if(s>.14){const yaw=Math.atan2(velocity.x,velocity.z);p.y=player.ground+state.height;player.group.rotation.y+=normAngle(yaw-player.group.rotation.y)*exp(18,dt);}
    mage.stepJumpActor(player,dt);
    p.y=player.ground+Math.max(0,state.height);
    if(state.grounded&&player.lock<=0){
      if(s<.12)mage.play(player,player.idleClip,{fade:.21});
      else mage.play(player,'CarterSprint',{fade:.15,scale:clamp(s/CARTER_CYCLE_PACE,.10,1.58)});
    }
  }
  return {move,run,jump,setModal,setBlocked:(constraint)=>mage.setActorConstraint(player,constraint),update,clear,start,maxJumps,remaining:()=>state.remaining,inspect:()=>({position:player.group.position.toArray(),velocity:velocity.toArray(),height:state.height,grounded:state.grounded,jumps:state.remaining,maxJumps,flipTime:state.flipTime,running:running(),clip:player.current}),destroy(){clear();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);}};
}
