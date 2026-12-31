import {GHOST_SLASH_SECONDS,ghostBladeWorld,closestBladePoint} from './shadow-clone-slash.mjs?v=cdv-unified-20261231-75';
// Original Casa da Vida authority adapter. Combat hooks remain the sole owners of HP, MP and status.
export const NECROMANCY=Object.freeze({
 'necromancy-shadow-prison':Object.freeze({id:'necromancy-shadow-prison',cost:28,cooldown:7,range:8,duration:1.8,windup:.38}),
 'necromancy-shadow-clones':Object.freeze({id:'necromancy-shadow-clones',cost:25,cooldown:6,range:9,duration:4.25,windup:.24,damage:8}),
 'necromancy-life-drain':Object.freeze({id:'necromancy-life-drain',cost:30,cooldown:9,range:3.5,duration:2.8,windup:.25,ticks:8,damage:8,healing:3,silence:3})
});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pos=a=>a?.feet??a?.position;
// Two shadows spawn once on opposite flanks; the real authority controls every step.
export const CLONE_MARKERS=Object.freeze([.95,1.62]);
export const CLONE_DASH_DURATION=.48; // retained for compatibility of native visual timing
const SEEK_SPEED=12,SLASH_SPEED=10.5,FLANK_DISTANCE=4.0;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
function ghostHeading(T,from,to,fallback=null){const d=to.clone().sub(from).setY(0);if(d.lengthSq()<1e-5)return fallback?.clone()??new T.Vector3(0,0,1);return d.normalize();}
function newGhost(T,a,b,i,canStand,lineClear){
 const towards=ghostHeading(T,a,b),side=new T.Vector3(-towards.z,0,towards.x).multiplyScalar(i===0?-1:1);
 let feet=null;
 outer:for(const dist of [FLANK_DISTANCE,3.65,3.3,2.9,2.5])for(const angle of [0,.30,-.30,.60,-.60]){
  const dir=side.clone().applyAxisAngle(new T.Vector3(0,1,0),angle),point=b.clone().setY(a.y).addScaledVector(dir,dist);
  if(canStand(point)&&lineClear(point,b)){feet=point;break outer;}
 }
 // If no lawful spawn near this opponent exists, fail quietly, never teleport through scenery.
 if(!feet)return {status:'done',done:true,feet:b.clone(),start:b.clone(),direction:towards,phase:0,moved:0,speed:0,age:0,fade:1};
 return {status:'wait',done:false,feet,start:feet.clone(),direction:ghostHeading(T,feet,b),phase:0,moved:0,speed:0,age:0,fade:0,slashAge:0,struck:false,targetPoint:null,afterHit:0,attempts:0};
}
function cloneVisualPose(T,g,t,i){
 const blade=ghostBladeWorld(T,g.feet,g.direction,g.phase);
 const opacity=g.done?0:smooth((t-.18)/.28)*(1-smooth(g.fade/.21));
 return {feet:g.feet.clone(),center:g.feet.clone().add(new T.Vector3(0,1.02,0)),start:g.start.clone(),end:g.feet.clone(),direction:g.direction.clone(),age:g.status==='wait'?t-CLONE_MARKERS[i]:g.age,marker:CLONE_MARKERS[i],phase:g.phase,status:g.status,opacity,speed:g.speed,bladeGrip:blade.grip,bladeTip:blade.tip,struck:g.struck,attempts:g.attempts,moved:g.moved};
}
function turnGhost(T,g,to,dt){
 const d=ghostHeading(T,g.feet,to,g.direction),yaw=Math.atan2(g.direction.x,g.direction.z),want=Math.atan2(d.x,d.z),delta=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw));
 const next=yaw+clamp(delta,-dt*22,dt*22);g.direction.set(Math.sin(next),0,Math.cos(next));return g.direction.dot(d);
}
function moveGhost(T,g,distance,canStand,lineClear){
 const from=g.feet.clone(),q=from.clone().addScaledVector(g.direction,distance);
 if(canStand(q)&&lineClear(from,q)){g.feet.copy(q);g.moved+=distance;return distance;}
 let lo=0,hi=distance;for(let i=0;i<9;i++){const mid=(lo+hi)/2,p=from.clone().addScaledVector(g.direction,mid);if(canStand(p)&&lineClear(from,p))lo=mid;else hi=mid;}
 if(lo>.001){g.feet.addScaledVector(g.direction,lo);g.moved+=lo;}return lo;
}
const unavailable=a=>!a||a.dead||a.health<=0||a.stunned||a.frozen;
const dist=(a,b)=>{const x=pos(a),y=pos(b);return x&&y?Math.hypot(x.x-y.x,x.y-y.y,x.z-y.z):Infinity};
export function createNecromancyAuthority({T,readActor,targets=()=>[],spend,hit,heal,transferEnergy=()=>({drained:0,restored:0}),completeDrain=()=>({drained:0,restored:0,silenced:false}),bind,beginMotion,lineClear=()=>true,canStand=()=>true,onEffect=()=>{}}){
 const jobs=new Map(),cooldowns=new Map();let seq=0;
 function key(a,s){return a+'|'+s;}
 function isLegal(a,b,s){return !unavailable(a)&&b&&!b.dead&&b.health>0&&!b.hidden&&a.team!==b.team&&dist(a,b)<=s.range&&lineClear(pos(a),pos(b),b.id);}
 function canCast(actorId,id,targetId=null){
  const s=NECROMANCY[id],a=readActor(actorId);if(!s||unavailable(a)||a.silenced||a.profile?.classId!=='necromancy'||jobs.has(actorId)||(cooldowns.get(key(actorId,id))??0)>0||a.energy<s.cost)return false;
  return targetId?isLegal(a,readActor(targetId),s):targets(actorId).some(t=>isLegal(a,typeof t==='string'?readActor(t):t,s));
 }
 function emit(phase,j,extra={}){
  const a=readActor(j.actor),b=readActor(j.target);
  onEffect(phase,{id:j.id,spell:j.s.id,actor:j.actor,target:j.target,origin:pos(a),point:pos(b),duration:j.s.duration,windup:j.s.windup,...extra});
 }
 function finish(j,reason='complete'){
  if(jobs.get(j.actor)!==j)return;
  jobs.delete(j.actor);let silenced=false;
  if(reason==='complete'&&j.s.id==='necromancy-life-drain'&&j.ticks===j.s.ticks){
   // Only an intact completed channel grants the full refill and mana lock.
   const result=completeDrain({actor:j.actor,target:j.target,duration:j.s.silence})??{};
   j.manaDrained+=clamp(Number(result.drained)||0,0,100);j.manaRestored+=clamp(Number(result.restored)||0,0,100);silenced=result.silenced===true;
  }
  emit('finish',j,{reason,ticks:j.ticks,damage:j.damage,healing:j.healing,manaDrained:j.manaDrained,manaRestored:j.manaRestored,silenced,silenceDuration:silenced?j.s.silence:0});
 }
 function cast(actorId,id,targetId=null){
  const s=NECROMANCY[id],a=readActor(actorId);if(!s||!canCast(actorId,id,targetId))return false;
  const b=targetId?readActor(targetId):targets(actorId).map(t=>typeof t==='string'?readActor(t):t).filter(t=>isLegal(a,t,s)).sort((x,y)=>dist(a,x)-dist(a,y))[0];
  if(!b||!beginMotion(actorId,id,{duration:s.duration+s.windup,hands:id==='necromancy-life-drain'?'both-low':'both',staff:false,allowMovement:false,channel:id==='necromancy-life-drain'}))return false;
  if(!spend(actorId,s.cost))return false;
  cooldowns.set(key(actorId,id),s.cooldown);
  const j={id:'necro-'+(++seq),actor:actorId,target:b.id,s,age:0,ticks:0,damage:0,healing:0,manaDrained:0,manaRestored:0,started:false,health:a.health,applied:false,cloneHp:[4,4],cloneDashes:[null,null]};
  jobs.set(actorId,j);emit('start',j);return true;
 }
 function attack(j,amount,kind,origin=null){
  const r=hit({actor:j.actor,target:j.target,damage:amount,kind,origin:origin??pos(readActor(j.actor)),point:pos(readActor(j.target)),spell:j.s.id});
  const d=clamp(Number(typeof r==='number'?r:r?.damage)||0,0,amount);j.damage+=d;
  return {damage:d,blocked:!!r?.blocked,point:r?.point};
 }
 function update(dt){
  dt=Math.max(0,Math.min(.15,Number(dt)||0));
  for(const [k,v] of cooldowns)if(v<=dt)cooldowns.delete(k);else cooldowns.set(k,v-dt);
  for(const j of [...jobs.values()]){
   const a=readActor(j.actor),b=readActor(j.target),s=j.s;
   if(s.id==='necromancy-shadow-clones'&&j.started){if(!a||a.dead||a.health<=0||!b||b.dead||b.health<=0){finish(j,'interrupted');continue;}}else if(!isLegal(a,b,s)){finish(j,'interrupted');continue;}
   if(s.id==='necromancy-life-drain'&&(a.health<j.health-.001||a.silenced)){finish(j,'hit-interrupt');continue;}
   if(s.id==='necromancy-life-drain'&&b.airborne){finish(j,'dodged');continue;}
   j.health=a.health;j.age+=dt;
   if(j.age<s.windup)continue;
   const t=j.age-s.windup;
   if(!j.started){j.started=true;emit('release',j);if(s.id==='necromancy-shadow-clones')j.cloneDashes=[0,1].map(i=>newGhost(T,pos(a),pos(b),i,canStand,lineClear));}
   if(s.id==='necromancy-shadow-prison'&&!j.applied){
    j.applied=true;const r=attack(j,0,'shadow-prison');
    if(r.blocked||b.ward||b.airborne){finish(j,'blocked');continue;}
    if(!bind(j.target,s.duration,j.actor)){finish(j,'invalid');continue;}
    emit('impact',j,{duration:s.duration});
   }else if(s.id==='necromancy-shadow-clones'){
    // Substep the actual blade sweep and pursuit, so slow frames cannot skip contact.
    for(let i=0;i<2;i++){
     const g=j.cloneDashes[i];if(!g||g.done)continue;
     if(j.cloneHp[i]<=0){g.status='fade';g.fade+=dt;g.speed=0;if(g.fade>=.21)g.done=true;emit('clone-pose',j,{index:i,pose:cloneVisualPose(T,g,t,i)});continue;}
     if(g.status==='wait'&&t>=CLONE_MARKERS[i]){g.status='seek';g.age=0;emit('clone-dash',j,{index:i});}
     const n=Math.max(1,Math.ceil(dt/.012)),step=dt/n;
     for(let k=0;k<n;k++){
      if(g.done||g.status==='wait')break;
      const target=readActor(j.target);if(!target||target.dead)break;
      const targetFeet=pos(target),targetPoint=targetFeet.clone().add(new T.Vector3(0,1.34,0));g.age+=step;
      if(g.status==='seek'){
       const gap=Math.hypot(g.feet.x-targetFeet.x,g.feet.z-targetFeet.z),alignment=turnGhost(T,g,targetFeet,step);
       g.phase=0;
       if(gap<=2.04&&alignment>.91&&Math.abs(targetFeet.y-g.feet.y)<.70&&lineClear(g.feet,targetFeet)){g.status='slash';g.slashAge=0;g.attempts++;g.direction.copy(ghostHeading(T,g.feet,targetFeet,g.direction));}
       else {const m=moveGhost(T,g,Math.min(SEEK_SPEED*step,Math.max(.02,gap-1.55)),canStand,lineClear);g.speed=m/step;
        if(m<.01){for(const sign of [1,-1]){const old=g.direction.clone();g.direction.applyAxisAngle(new T.Vector3(0,1,0),sign*.8);const detour=moveGhost(T,g,SEEK_SPEED*step*.75,canStand,lineClear);if(detour>.01){g.speed=detour/step;break;}g.direction.copy(old);}}}
      }
      if(g.status==='slash'||g.status==='through'){
       g.slashAge+=step;g.phase=clamp(g.slashAge/GHOST_SLASH_SECONDS,0,1);
       g.speed=moveGhost(T,g,SLASH_SPEED*step,canStand,lineClear)/step;
       if(!g.struck){
        const blade=ghostBladeWorld(T,g.feet,g.direction,g.phase),contact=closestBladePoint(T,blade,targetPoint);
        if(contact.distanceTo(targetPoint)<=.52&&lineClear(g.feet,contact)){
         const r=attack(j,s.damage/2,'shadow-clone',contact.clone().addScaledVector(g.direction,-.35));
         if(r.blocked||r.damage>0){g.struck=true;g.status='through';g.targetPoint=targetFeet.clone();g.afterHit=0;j.ticks++;emit('impact',j,{...r,index:i,contact:true,bladeGrip:blade.grip,bladeTip:blade.tip});}
        }
        if(!g.struck&&g.phase===1){g.status='recover';g.recoverAge=0;}
       }else{g.afterHit+=step;const passed=g.feet.clone().sub(g.targetPoint).dot(g.direction)>.72;if(g.phase===1&&g.afterHit>=.12&&(passed||g.afterHit>.35||g.speed<.1)){g.status='fade';g.fade=0;}}
      }else if(g.status==='recover'){
       g.recoverAge+=step;g.phase=1-smooth(g.recoverAge/.12);turnGhost(T,g,targetFeet,step);g.speed=moveGhost(T,g,SEEK_SPEED*step*.55,canStand,lineClear)/step;if(g.recoverAge>=.12){g.status='seek';g.phase=0;}
      }else if(g.status==='fade'){
       g.fade+=step;g.speed=moveGhost(T,g,SLASH_SPEED*step*.5,canStand,lineClear)/step;if(g.fade>=.21){g.done=true;g.status='done';}
      }
     }
     emit('clone-pose',j,{index:i,pose:cloneVisualPose(T,g,t,i)});
    }
    if(j.cloneDashes.every(g=>g?.done)){finish(j,'complete');continue;}
   }else if(s.id==='necromancy-life-drain'){
    while(j.ticks<s.ticks&&t+1e-6>=(j.ticks+1)*s.duration/s.ticks){
     const r=attack(j,s.damage/s.ticks,'life-drain');
     if(jobs.get(j.actor)!==j)break;
     if(r.blocked||r.damage<=0){finish(j,'blocked');break;}
     j.ticks++;
     // Divide current available mana over the remaining hits. Partial channels
     // share only actual mana taken and cannot complete the caster's refill.
     const remaining=s.ticks-j.ticks+1,source=readActor(j.actor),victim=readActor(j.target);
     const amountToDrain=clamp(Number(victim?.energy)||0,0,100)/remaining;
     const refillBudget=(100-clamp(Number(source?.energy)||0,0,100))/remaining;
     const energy=remaining>1?transferEnergy({actor:j.actor,target:j.target,amount:amountToDrain,ratio:.5,cap:refillBudget})??{}:{};
     const drained=clamp(Number(energy.drained)||0,0,amountToDrain),restored=clamp(Number(energy.restored)||0,0,Math.min(drained*.5,refillBudget));
     j.manaDrained+=drained;j.manaRestored+=restored;
     const amount=r.damage/s.damage*s.healing,actual=heal(j.actor,amount);
     const healed=typeof actual==='number'?clamp(actual,0,amount):actual?amount:0;
     j.healing+=healed;
     j.health=readActor(j.actor)?.health??j.health;
     emit('tick',j,{...r,index:j.ticks-1,amount:healed,drained,restored,damageTotal:j.damage,healingTotal:j.healing,manaDrained:j.manaDrained,manaRestored:j.manaRestored});
     if(readActor(j.target)?.dead){finish(j,'target-defeated');break;}
    }
   }
   if(jobs.has(j.actor)&&t>=s.duration-1e-6)finish(j);
  }
 }
 function cloneTargets(ownerId){const out=[];for(const j of jobs.values()){if(j.actor!==ownerId||j.s.id!=='necromancy-shadow-clones'||!j.started)continue;for(let i=0;i<2;i++){const g=j.cloneDashes[i];if(j.cloneHp[i]<=0||!g||g.done)continue;const pose=cloneVisualPose(T,g,Math.max(0,j.age-j.s.windup),i);if(pose.opacity<.20)continue;out.push({id:j.id+':'+i,position:pose.feet,chest:pose.center,health:j.cloneHp[i],maxHealth:4,radius:.48,owner:ownerId,receiveHit:({damage=1}={})=>{if(jobs.get(j.actor)!==j||j.cloneHp[i]<=0||!Number.isFinite(damage)||damage<=0)return false;j.cloneHp[i]=Math.max(0,j.cloneHp[i]-damage);emit(j.cloneHp[i]?'clone-hit':'clone-defeated',j,{index:i,health:j.cloneHp[i]});return true;}});}}return out;}
 function cancel(actorId,reason='cancelled'){const j=jobs.get(actorId);if(!j)return false;finish(j,reason);return true;}
 function clear(){for(const j of [...jobs.values()])finish(j,'clear');cooldowns.clear();}
 return {cast,canCast,cloneTargets,update,cancel,clear,available:Object.keys(NECROMANCY),specs:NECROMANCY,inspect:()=>({active:[...jobs.values()].map(j=>({id:j.id,actor:j.actor,target:j.target,spell:j.s.id,ticks:j.ticks,damage:j.damage,healing:j.healing,manaDrained:j.manaDrained,manaRestored:j.manaRestored,age:j.age})),cooldowns:Object.fromEntries(cooldowns)})};
}
